/**
 * Valide les fiches MD via PedagoKit cli + validateSourcedRecord.
 * - Erreurs bloquantes : identité, points de cours
 * - Avertissements : sections textuelles sans sourceIds (dette éditoriale)
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { validateSourcedRecord } from '@pedagokit/sdk/core'
import {
  cells,
  extractSection,
  parseCoursePoints,
  parseIdentity,
  parseSourcedSection,
  splitTableRows,
} from './lib/fiche-parse.mjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const fichesDir = path.resolve(__dirname, '../documentation/ornithologie/fiches-naturaliste')

const SECTION_TITLES = [
  'Description',
  'Dimorphisme sexuel',
  'Habitat d’origine',
  "Habitat d'origine",
  'Régime alimentaire',
  'Comportement',
  'Chant et vocalisations',
]

function parseSources(block) {
  const sources = []
  for (const line of splitTableRows(block)) {
    const [id, title] = cells(line)
    if (id && title) sources.push({ id, title })
  }
  return sources
}

function checkFiche(filePath) {
  const md = fs.readFileSync(filePath, 'utf8').replace(/\r\n/g, '\n')
  const slug = md.match(/\*\*Slug\*\*\s*:\s*`([^`]+)`/)?.[1]
  if (!slug) throw new Error('Slug manquant')

  const identity = parseIdentity(extractSection(md, 'Identité'))
  if (!identity.scientificName || !identity.commonName) {
    throw new Error('Identité incomplète')
  }

  const sources = parseSources(extractSection(md, 'Sources'))
  const biologyIds = sources
    .map((s) => s.id)
    .filter((id) => id !== 'bac-pro-tcva-liste' && !id.startsWith('media-'))

  const coursePoints = parseCoursePoints(
    extractSection(md, 'Points de cours à retenir'),
  ).map((p) => ({
    ...p,
    sourceIds:
      p.level === 'programme'
        ? ['bac-pro-tcva-liste']
        : biologyIds.length
          ? biologyIds
          : ['bac-pro-tcva-liste'],
  }))

  if (!coursePoints.length) throw new Error('Points de cours absents')
  validateSourcedRecord({ coursePoints })

  const warnings = []
  for (const title of SECTION_TITLES) {
    const sourced = parseSourcedSection(extractSection(md, title))
    if (!sourced) continue
    if (sourced.text.trim() && sourced.sourceIds.length === 0) {
      warnings.push(`section sans sourceIds: « ${title} »`)
    }
  }

  return { slug, points: coursePoints.length, warnings }
}

function main() {
  const files = fs
    .readdirSync(fichesDir)
    .filter((f) => f.endsWith('.md') && f !== '_index.md')
    .sort()

  let ok = 0
  let warnCount = 0
  const errors = []
  for (const file of files) {
    try {
      const result = checkFiche(path.join(fichesDir, file))
      ok += 1
      for (const w of result.warnings) {
        warnCount += 1
        console.warn(`WARN ${file}: ${w}`)
      }
    } catch (err) {
      errors.push(`${file}: ${err.message}`)
    }
  }

  console.log(
    `OK — ${ok}/${files.length} fiches (PedagoKit cli) ; ${warnCount} avertissement(s) sections`,
  )
  if (errors.length) {
    for (const line of errors) console.error(`ERR ${line}`)
    process.exitCode = 1
  }
}

main()
