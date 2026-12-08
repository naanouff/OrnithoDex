/**
 * Génère src/data/birds.ts depuis documentation/ornithologie/fiches-naturaliste/*.md
 * Source de vérité = fiches ; ne jamais inventer de faits ici.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { validateSourcedRecord } from '@pedagokit/sdk/core'
import {
  cells,
  extractSection,
  extractWildRange,
  parseCoursePoints,
  parseIdentity,
  parseSourcedSection,
  splitTableRows,
  stripMarkdownLite,
} from './lib/fiche-parse.mjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const fichesDir = path.join(root, 'documentation/ornithologie/fiches-naturaliste')
const outFile = path.join(root, 'src/data/birds.ts')

const SECTION_KEYS = [
  ['Description', 'description'],
  ['Dimorphisme sexuel', 'dimorphisme'],
  ['Habitat d’origine', 'habitat'],
  ["Habitat d'origine", 'habitat'],
  ['Régime alimentaire', 'regime'],
  ['Comportement', 'comportement'],
  ['Chant et vocalisations', 'chant'],
]

function parseMedia(block) {
  let image
  let imageCredit
  let imageSourceId
  const audio = []
  for (const line of splitTableRows(block)) {
    const [type, url, credit, sourceId] = cells(line)
    if (!type || !url || url === '—' || url === '-') continue
    if (/^image$/i.test(type)) {
      image = url
      imageCredit = credit || undefined
      imageSourceId = sourceId || undefined
    } else if (/^audio$/i.test(type)) {
      audio.push(url)
    }
  }
  return { image, imageCredit, imageSourceId, audio }
}

function parseSources(block) {
  const sources = []
  for (const line of splitTableRows(block)) {
    const [id, title, publisher, year, url, note] = cells(line)
    if (!id || !title) continue
    const ref = { id, title }
    if (publisher) ref.publisher = publisher
    if (year) ref.year = year
    if (url) ref.url = url
    if (note) ref.note = note
    sources.push(ref)
  }
  return sources
}

function parseKeyValueTable(block) {
  if (!block) return {}
  const map = {}
  for (const line of splitTableRows(block)) {
    const [champ, valeur, source] = cells(line)
    if (!champ || valeur === undefined) continue
    map[champ.toLowerCase()] = { valeur: valeur.trim(), source: (source || '').trim() }
  }
  return map
}

function parseRepartitionTable(block) {
  if (!block) return null
  const map = parseKeyValueTable(block)
  const regionsRaw =
    map['régions / pays']?.valeur ||
    map['regions / pays']?.valeur ||
    map['régions']?.valeur
  if (!regionsRaw || regionsRaw === 'na' || regionsRaw === '—') return null
  const regions = regionsRaw
    .split(/[,;]/)
    .map((r) => r.trim())
    .filter(Boolean)
  if (!regions.length) return null
  const hemRaw = (map['hémisphère / realm']?.valeur || map['hemisphere / realm']?.valeur || '')
    .trim()
    .toUpperCase()
  const allowed = new Set(['AF', 'AU', 'AS', 'AM', 'EU', 'MULTI'])
  const hemisphere = allowed.has(hemRaw)
    ? hemRaw === 'MULTI'
      ? 'multi'
      : hemRaw
    : undefined
  const sourceIds = []
  for (const row of Object.values(map)) {
    if (row.source && row.source !== 'na') sourceIds.push(row.source)
  }
  return {
    regions,
    ...(hemisphere ? { hemisphere } : {}),
    ...(map['note']?.valeur && map['note'].valeur !== 'na'
      ? { summary: map['note'].valeur }
      : {}),
    sourceIds: [...new Set(sourceIds)],
  }
}

function parseIucnTable(block) {
  const map = parseKeyValueTable(block)
  const category = map['catégorie']?.valeur || map['categorie']?.valeur
  if (!category || category === 'na' || category === '—') return null
  const yearRaw = map['année évaluation']?.valeur || map['annee evaluation']?.valeur
  const sourceIds = []
  for (const row of Object.values(map)) {
    if (row.source && row.source !== 'na') sourceIds.push(row.source)
  }
  const iucn = { category, sourceIds: [...new Set(sourceIds)] }
  if (yearRaw && yearRaw !== 'na' && yearRaw !== '—') iucn.year = yearRaw
  return iucn
}

function sourceIdsFromCell(source) {
  if (!source || source === 'na') return []
  return source
    .split(/[;,]/)
    .map((id) => id.trim())
    .filter((id) => id && id !== 'na')
}

function parseCitedCell(cell) {
  if (!cell?.valeur || cell.valeur === 'na' || cell.valeur === '—') return null
  const undocumented = /^non documenté/i.test(cell.valeur)
  return {
    value: cell.valeur,
    sourceIds: sourceIdsFromCell(cell.source),
    ...(undocumented ? { undocumented: true } : {}),
  }
}

function parseSchoolSection(block) {
  const sourced = parseSourcedSection(block)
  if (!sourced) return null
  const undocumented = /^non documenté/i.test(sourced.text)
  return {
    value: sourced.text,
    sourceIds: sourced.sourceIds,
    ...(undocumented ? { undocumented: true } : {}),
  }
}

function parseMensurationsTable(block) {
  const map = parseKeyValueTable(block)
  const measurements = {}
  const size = parseCitedCell(map['taille adulte'])
  if (size) measurements.adultSize = size
  const mass = parseCitedCell(map['poids'])
  if (mass) measurements.mass = mass
  const longev = parseCitedCell(map['longévité'] || map['longevite'])
  if (longev) measurements.longevity = longev
  return Object.keys(measurements).length ? measurements : null
}

function parseReproductionTable(block) {
  const map = parseKeyValueTable(block)
  const reproduction = {}
  const season = parseCitedCell(map['période'] || map['periode'])
  const clutch = parseCitedCell(map["nombre d'œufs"] || map['nombre d’œufs'] || map['nombre d’oeufs'])
  const incubation = parseCitedCell(map['temps de couvaison'])
  if (season) reproduction.season = season
  if (clutch) reproduction.clutch = clutch
  if (incubation) reproduction.incubation = incubation
  return Object.keys(reproduction).length ? reproduction : null
}

function findLocalMedia(slug, kind, exts) {
  const dir = path.join(root, 'public', kind, 'birds')
  for (const ext of exts) {
    const file = path.join(dir, `${slug}${ext}`)
    if (fs.existsSync(file) && fs.statSync(file).size > 500) {
      return `/${kind}/birds/${slug}${ext}`
    }
  }
  return undefined
}

function findIllustration(slug) {
  const file = path.join(root, 'public/images/illustrations', `${slug}.webp`)
  if (fs.existsSync(file) && fs.statSync(file).size > 500) {
    return `/images/illustrations/${slug}.webp`
  }
  return undefined
}

function loadIllustrationBg() {
  const file = path.join(root, 'src/data/illustration-bg.json')
  if (!fs.existsSync(file)) return {}
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'))
  } catch {
    return {}
  }
}

function parseFiche(filePath) {
  const md = fs.readFileSync(filePath, 'utf8').replace(/\r\n/g, '\n')
  const slugMatch = md.match(/\*\*Slug\*\*\s*:\s*`([^`]+)`/)
  const statusMatch = md.match(/\*\*Statut documentation\*\*\s*:\s*`([^`]+)`/)
  if (!slugMatch) throw new Error(`Slug manquant: ${filePath}`)

  const identity = parseIdentity(extractSection(md, 'Identité'))
  const courseRaw = parseCoursePoints(extractSection(md, 'Points de cours à retenir'))
  const media = parseMedia(extractSection(md, 'Médias'))
  const sources = parseSources(extractSection(md, 'Sources'))

  const biologyIds = sources
    .map((s) => s.id)
    .filter(
      (id) =>
        id !== 'bac-pro-tcva-liste' &&
        !id.startsWith('media-') &&
        !id.startsWith('anage-') &&
        id !== 'cites-appendices' &&
        id !== 'eaza-bpg' &&
        id !== 'aza-acm' &&
        id !== 'arrete-11-aout-2006' &&
        id !== 'arrete-08-octobre-2018',
    )

  const coursePoints = courseRaw.map((p) => ({
    level: p.level,
    text: p.text,
    sourceIds:
      p.level === 'programme'
        ? ['bac-pro-tcva-liste']
        : biologyIds.length
          ? biologyIds
          : ['bac-pro-tcva-liste'],
  }))

  const sections = []
  const rangeTexts = []
  const rangeSourceIds = []
  for (const [title] of SECTION_KEYS) {
    const body = extractSection(md, title)
    const sourced = parseSourcedSection(body)
    if (sourced) {
      const label =
        title === "Habitat d'origine" || title === 'Habitat d’origine'
          ? 'Habitat'
          : title === 'Dimorphisme sexuel'
            ? 'Dimorphisme'
            : title === 'Régime alimentaire'
              ? 'Régime'
              : title === 'Chant et vocalisations'
                ? 'Chant'
                : title
      sections.push({ ...sourced, label })
      if (title.startsWith('Description') || title.startsWith('Habitat')) {
        rangeTexts.push(sourced.text)
        rangeSourceIds.push(...sourced.sourceIds)
      }
    }
  }

  const fromTable = parseRepartitionTable(extractSection(md, 'Répartition sauvage'))
  const fromText = extractWildRange(rangeTexts.map(stripMarkdownLite), rangeSourceIds)
  const wildRange = fromTable || fromText
  const iucn = parseIucnTable(extractSection(md, 'Statut UICN'))
  const measurements = parseMensurationsTable(extractSection(md, 'Mensurations'))
  const reproduction = parseReproductionTable(extractSection(md, 'Reproduction'))
  const school = {}
  const morphology = parseSchoolSection(extractSection(md, 'Morphologie'))
  const cites = parseSchoolSection(extractSection(md, 'Statut CITES'))
  const domesticVarieties = parseSchoolSection(extractSection(md, 'Variétés domestiques'))
  const cageSize = parseSchoolSection(extractSection(md, 'Taille de cage'))
  const shopPrice = parseSchoolSection(extractSection(md, 'Prix en animalerie'))
  const webPrice = parseSchoolSection(extractSection(md, 'Prix sur internet'))
  const captiveDiet = parseSchoolSection(extractSection(md, 'Alimentation en captivité'))
  const captiveAdvice = parseSchoolSection(extractSection(md, 'Conseils captivité'))
  const compatibility = parseSchoolSection(extractSection(md, 'Compatibilité'))
  if (morphology) school.morphology = morphology
  if (cites) school.cites = cites
  if (domesticVarieties) school.domesticVarieties = domesticVarieties
  if (cageSize) school.cageSize = cageSize
  if (shopPrice) school.shopPrice = shopPrice
  if (webPrice) school.webPrice = webPrice
  if (captiveDiet) school.captiveDiet = captiveDiet
  if (captiveAdvice) school.captiveAdvice = captiveAdvice
  if (compatibility) school.compatibility = compatibility

  const bird = {
    id: slugMatch[1],
    scientificName: identity.scientificName,
    commonName: identity.commonName,
    order: identity.order,
    family: identity.family,
    programSourceId: 'bac-pro-tcva-liste',
    sheet: {
      status: statusMatch?.[1] || 'liste_seule',
      sections,
    },
    coursePoints,
    sources,
  }

  if (wildRange) bird.wildRange = wildRange
  if (iucn) bird.iucn = iucn
  if (measurements) bird.measurements = measurements
  if (reproduction) bird.reproduction = reproduction
  if (Object.keys(school).length) bird.school = school

  if (media.imageCredit) bird.imageCredit = media.imageCredit
  if (media.imageSourceId) bird.imageSourceId = media.imageSourceId

  const localImg = findLocalMedia(bird.id, 'images', ['.webp', '.jpg', '.jpeg', '.png'])
  const localAud = findLocalMedia(bird.id, 'audio', ['.mp3', '.ogg', '.wav'])
  const illustration = findIllustration(bird.id)

  if (localImg) {
    bird.image = localImg
    if (media.image) bird.imageRemote = media.image
  } else if (media.image) {
    bird.image = media.image
  }

  if (illustration) bird.illustration = illustration

  if (localAud) {
    bird.audio = [localAud]
    if (media.audio.length) bird.audioRemote = media.audio
  } else if (media.audio.length) {
    bird.audio = media.audio
  }

  if (!bird.scientificName || !bird.commonName || !bird.order || !bird.family) {
    throw new Error(`Identité incomplète: ${bird.id}`)
  }
  if (!bird.coursePoints.length) {
    throw new Error(`Points de cours absents: ${bird.id}`)
  }

  try {
    // Sections historiques sans sourceIds : audit via `npm run data:validate`.
    validateSourcedRecord({ coursePoints: bird.coursePoints })
  } catch (err) {
    throw new Error(`${bird.id}: ${err.message}`)
  }

  return bird
}

function main() {
  const files = fs
    .readdirSync(fichesDir)
    .filter((f) => f.endsWith('.md') && f !== '_index.md')
    .sort()

  const illustrationBg = loadIllustrationBg()
  const birds = files.map((f) => {
    const bird = parseFiche(path.join(fichesDir, f))
    const bg = illustrationBg[bird.id]
    if (bird.illustration && typeof bg === 'string' && /^#[0-9a-fA-F]{6}$/.test(bg)) {
      bird.illustrationBg = bg.toLowerCase()
    }
    return bird
  })
  const withRange = birds.filter((b) => b.wildRange?.regions?.length).length
  const withBg = birds.filter((b) => b.illustrationBg).length

  const header = `/* eslint-disable */
/**
 * Dataset généré — ne pas éditer à la main.
 * Source : documentation/ornithologie/fiches-naturaliste/*.md
 * Régénérer : npm run data:birds
 */
import type { Bird } from '../types/bird'

`

  const body = `export const birds: Bird[] = ${JSON.stringify(birds, null, 2)}\n`

  fs.writeFileSync(outFile, header + body, 'utf8')
  console.log(
    `OK — ${birds.length} espèces (${withRange} avec wildRange, ${withBg} illustrationBg) → ${path.relative(root, outFile)}`,
  )
}

main()
