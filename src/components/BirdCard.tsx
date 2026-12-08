import type { MouseEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { CollectionCard, ProgressPill } from '@pedagokit/sdk/ui'
import type { Bird } from '../types/bird'
import { orderAccent, orderCategorySlot, orderMediaStyle } from '../lib/orders'
import { statusOf, type ProgressStatus } from '../lib/progress'
import { BirdImage } from './BirdImage'
import { resolveBirdImageUrl } from '../lib/media'

type Props = {
  bird: Bird
  /** Ligne dans la grille, pour le décalage du fondu. */
  row?: number
  reveal?: boolean
  loading?: 'lazy' | 'eager'
  onReady?: () => void
  /** Avant navigation : persister le contexte de parcours swipe. */
  onOpen?: () => void
  /** Statut progression (évite N lectures storage si fourni par le parent). */
  progress?: ProgressStatus
}

export function BirdCard({
  bird,
  row = 0,
  reveal = true,
  loading = 'eager',
  onReady,
  onOpen,
  progress,
}: Props) {
  const navigate = useNavigate()
  const illustrationUrl = resolveBirdImageUrl(bird.illustration)
  const hasIllustration = Boolean(illustrationUrl)
  const status = progress ?? statusOf(bird.id)
  const cat = orderCategorySlot(bird.order)

  function openCard(event: MouseEvent) {
    event.preventDefault()
    onOpen?.()
    navigate(`/espece/${bird.id}`)
  }

  return (
    <div
      className="bird-card"
      style={
        {
          '--row': row,
          '--ordre': orderAccent(bird.order),
        } as React.CSSProperties
      }
    >
      <CollectionCard
        href={`/espece/${bird.id}`}
        title={bird.commonName}
        categoryLabel={bird.order}
        categorySlot={cat}
        onClick={openCard as unknown as () => void}
        media={
          <div
            className={
              hasIllustration
                ? 'pk-card__media pk-card__media--illustration'
                : 'pk-card__media'
            }
            style={
              hasIllustration
                ? { background: bird.illustrationBg ?? 'var(--illustration-cream)' }
                : { background: orderMediaStyle(bird.order) }
            }
          >
            <BirdImage
              src={bird.illustration}
              variant="illustration"
              alt=""
              order={bird.order}
              loading={loading}
              reveal={reveal}
              onReady={onReady}
            />
            <ProgressPill status={status} className="pk-card__progress" />
          </div>
        }
      />
    </div>
  )
}
