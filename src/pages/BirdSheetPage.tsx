import type { ReactNode } from 'react'
import { useCallback, useEffect, useMemo, useRef } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import {
  CategoryBadge,
  KnowledgeSheet,
  ProgressPill,
  SourcedField,
} from '@pedagokit/sdk/ui'
import { BirdImage } from '../components/BirdImage'
import { WildRangeMap } from '../components/WildRangeMap'
import { useSheetBrowseSwipe } from '../hooks/useSheetBrowseSwipe'
import { resolveBrowse } from '../lib/browse'
import { getBirdById } from '../lib/birds'
import { orderAccent, orderCategorySlot } from '../lib/orders'
import { resolveBirdImageUrl } from '../lib/media'
import { statusOf } from '../lib/progress'
import {
  renderInlineMarkdown,
  shortSourceLabel,
  stripInlineMarkdown,
} from '../lib/text'
import type { SourceRef, SourcedText } from '../types/bird'

type LocationState = { from?: string }

/** Sections affichées dans les cases du gabarit (pas dans « En savoir plus »). */
const FIELD_SECTION_LABELS = new Set(['Dimorphisme', 'Comportement', 'Habitat'])

/** Régime sauvage + description statut restent hors cases captivité / morphologie. */
const MORE_SECTION_LABELS = new Set(['Description', 'Régime', 'Chant'])

export function BirdSheetPage() {
  const { slug = '' } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const from =
    typeof (location.state as LocationState | null)?.from === 'string'
      ? (location.state as LocationState).from
      : undefined
  const fromQuiz = Boolean(from?.startsWith('/entrainement/'))
  const sheetRef = useRef<HTMLDivElement>(null)
  const bird = getBirdById(slug)
  const browse = useMemo(() => resolveBrowse(slug), [slug])

  const goPrev = useCallback(() => {
    if (browse.prevId) navigate(`/espece/${browse.prevId}`, { replace: true })
  }, [browse.prevId, navigate])

  const goNext = useCallback(() => {
    if (browse.nextId) navigate(`/espece/${browse.nextId}`, { replace: true })
  }, [browse.nextId, navigate])

  useSheetBrowseSwipe(sheetRef, {
    enabled: Boolean(bird) && !fromQuiz,
    onPrev: goPrev,
    onNext: goNext,
    canPrev: Boolean(browse.prevId),
    canNext: Boolean(browse.nextId),
  })

  useEffect(() => {
    if (!bird || fromQuiz) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'ArrowLeft') {
        e.preventDefault()
        goPrev()
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        goNext()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [bird, fromQuiz, goPrev, goNext])

  if (!bird) {
    return (
      <div className="sheet" aria-hidden="false">
        <Link to={from ?? '/collection'} className="sheet__back">
          {fromQuiz ? '← Quiz' : '← Collection'}
        </Link>
        <p className="sources">Espèce introuvable.</p>
      </div>
    )
  }

  const hasPhoto = Boolean(resolveBirdImageUrl(bird.image))
  const photoSource = bird.imageSourceId
    ? bird.sources.find((s) => s.id === bird.imageSourceId)
    : undefined
  const photoCredit =
    bird.imageCredit ||
    (photoSource
      ? [photoSource.title, photoSource.note].filter(Boolean).join(' — ')
      : undefined)
  const posLabel = `${browse.index + 1} / ${browse.ids.length}`
  const localAudio = bird.audio?.find((a) => a.startsWith('/audio/'))
  const sourceById = new Map(bird.sources.map((s) => [s.id, s]))
  const byLabel = sectionMap(bird.sheet.sections)
  const moreSections = bird.sheet.sections.filter(
    (s) =>
      s.text.trim().length > 0 &&
      (!s.label || MORE_SECTION_LABELS.has(s.label) || !FIELD_SECTION_LABELS.has(s.label)),
  )
  const hasRange = Boolean(bird.wildRange?.regions?.length)
  const iucnLabel = bird.iucn
    ? `${bird.iucn.category}${bird.iucn.year ? ` (${bird.iucn.year})` : ''}`
    : null
  const progress = statusOf(bird.id)
  const orderSlot = orderCategorySlot(bird.order)
  const pkPoints = bird.coursePoints.map((point) => ({
    ...point,
    text: stripInlineMarkdown(point.text),
  }))

  return (
    <div
      className="sheet"
      ref={sheetRef}
      aria-hidden="false"
      style={{ '--ordre': orderAccent(bird.order) } as React.CSSProperties}
    >
      <Link to={from ?? '/collection'} className="sheet__back">
        {fromQuiz ? '← Quiz' : '← Collection'}
      </Link>
      {!fromQuiz ? (
        <p className="sheet__pos" aria-label="Position dans la liste">
          {posLabel}
        </p>
      ) : null}
      <p className="sheet__live" aria-live="polite">
        {bird.commonName}
      </p>

      <KnowledgeSheet
        title={bird.commonName}
        subtitle={bird.scientificName}
        badges={
          <>
            <CategoryBadge label={bird.order} cat={orderSlot} />
            <CategoryBadge label={bird.family} />
            {bird.iucn ? (
              <CategoryBadge label={`UICN ${iucnLabel}`} />
            ) : null}
            <ProgressPill status={progress} />
          </>
        }
        coursePoints={pkPoints}
        sources={bird.sources}
        media={
          hasPhoto ? (
            <figure className="sheet__photo">
              <div className="sheet__photo-frame">
                <BirdImage
                  src={bird.image}
                  birdId={bird.id}
                  variant="photo"
                  alt={`Photo — ${bird.commonName}`}
                  order={bird.order}
                  loading="eager"
                />
              </div>
              <figcaption className="sheet__photo-credit">
                {photoCredit
                  ? `Photo : ${photoCredit}`
                  : 'Photo sourcée (voir Sources)'}
              </figcaption>
            </figure>
          ) : (
            <SourcedField label="Photo" value={null} />
          )
        }
        fields={
          <div className="sheet__fields pk-sheet-fields">
            <MarkdownField
              label="Description morphologique"
              {...citedProps(bird.school?.morphology)}
            />
            <div className="sheet__pair">
              <MarkdownField
                label="Taille adulte"
                {...citedProps(bird.measurements?.adultSize)}
              />
              <MarkdownField
                label="Longévité"
                {...citedProps(bird.measurements?.longevity)}
              />
            </div>
            <MarkdownField label="Poids" {...citedProps(bird.measurements?.mass)} />
            <MarkdownField
              label="Période (milieu naturel)"
              {...citedProps(bird.reproduction?.season)}
            />
            <div className="sheet__pair">
              <MarkdownField
                label="Nombre d'œufs (milieu naturel)"
                {...citedProps(bird.reproduction?.clutch)}
              />
              <MarkdownField
                label="Couvaison (milieu naturel)"
                {...citedProps(bird.reproduction?.incubation)}
              />
            </div>
            <MarkdownField
              label="Taille de cage ou volière"
              {...citedProps(bird.school?.cageSize)}
            />
            <MarkdownField
              label="Prix en animalerie"
              {...citedProps(bird.school?.shopPrice)}
            />
            <MarkdownField
              label="Prix sur internet"
              {...citedProps(bird.school?.webPrice)}
            />
            <MarkdownField
              label="Dimorphisme sexuel"
              value={sectionText(byLabel, 'Dimorphisme')}
            />
            <MarkdownField
              label="Comportement"
              value={sectionText(byLabel, 'Comportement')}
            />
            <MarkdownField
              label="Habitat naturel"
              value={sectionText(byLabel, 'Habitat')}
            />
            <SourcedField
              label="Origine géographique"
              value={
                hasRange ? (
                  <WildRangeMap bird={bird} sourceById={sourceById} />
                ) : null
              }
            />
            <div className="sheet__pair">
              <MarkdownField label="Statut UICN" value={iucnLabel} />
              <MarkdownField
                label="Statut CITES"
                {...citedProps(bird.school?.cites)}
              />
            </div>
            <MarkdownField
              label="Variétés domestiques"
              {...citedProps(bird.school?.domesticVarieties)}
            />
            <MarkdownField
              label="Alimentation en captivité"
              {...citedProps(bird.school?.captiveDiet)}
            />
            <MarkdownField
              label="Conseils captivité"
              {...citedProps(bird.school?.captiveAdvice)}
            />
            <MarkdownField
              label="Compatibilité"
              {...citedProps(bird.school?.compatibility)}
            />
          </div>
        }
      >
        {localAudio ? (
          <div className="sheet__audio">
            <p className="sheet__audio-label">Écouter</p>
            <audio controls preload="metadata" src={localAudio}>
              Lecteur audio non supporté
            </audio>
          </div>
        ) : null}

        {moreSections.length > 0 ? (
          <details className="sheet__more">
            <summary>En savoir plus</summary>
            <div className="sheet__sections">
              {moreSections.map((section) => (
                <section
                  key={`${section.label ?? 'section'}-${section.text.slice(0, 24)}`}
                  className="sheet__section"
                >
                  {section.label ? (
                    <h4>
                      {section.label === 'Régime'
                        ? 'Régime (sauvage)'
                        : section.label === 'Description'
                          ? 'Description (statut)'
                          : section.label}
                    </h4>
                  ) : null}
                  <p>{renderInlineMarkdown(section.text)}</p>
                  {section.sourceIds.length > 0 ? (
                    <p className="sheet__section-src">
                      {formatSourceIds(section.sourceIds, sourceById)}
                    </p>
                  ) : null}
                </section>
              ))}
            </div>
          </details>
        ) : null}
      </KnowledgeSheet>
    </div>
  )
}

function sectionMap(sections: SourcedText[]): Map<string, SourcedText> {
  const map = new Map<string, SourcedText>()
  for (const section of sections) {
    if (section.label) map.set(section.label, section)
  }
  return map
}

function sectionText(
  byLabel: Map<string, SourcedText>,
  label: string,
): string | null {
  const text = byLabel.get(label)?.text.trim()
  return text ? text : null
}

function citedProps(field?: { value: string; undocumented?: boolean }): {
  value: string | null
  undocumented: boolean
} {
  if (!field?.value) return { value: null, undocumented: false }
  return { value: field.value, undocumented: Boolean(field.undocumented) }
}

function MarkdownField({
  label,
  value,
  undocumented = false,
}: {
  label: string
  value: string | null
  undocumented?: boolean
}) {
  const empty = !value || undocumented
  const rendered: ReactNode = empty || !value ? null : renderInlineMarkdown(value)
  return <SourcedField label={label} value={rendered} />
}

function formatSourceIds(
  ids: string[],
  sourceById: Map<string, SourceRef>,
): string {
  if (!ids.length) return ''
  const labels = ids.map((id) => shortSourceLabel(sourceById.get(id), id))
  return [...new Set(labels)].join(' · ')
}
