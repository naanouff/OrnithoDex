import { createBrowseStore } from '@pedagokit/sdk/core'
import { birds } from '../data/birds'

const browse = createBrowseStore({ storageKey: 'ornithodex.browse.ids' })

export type BrowsePosition = {
  ids: string[]
  index: number
  prevId: string | null
  nextId: string | null
}

function catalogIds(): string[] {
  return birds.map((bird) => bird.id)
}

/** Persiste la liste filtrée Collection pour le parcours swipe. */
export function setBrowseIds(ids: string[]): void {
  browse.setIds(ids, sessionStorage)
}

/**
 * Position dans le parcours : liste filtrée si elle contient le slug,
 * sinon catalogue complet (deep link / refresh).
 */
export function resolveBrowse(slug: string): BrowsePosition {
  return browse.resolve(slug, catalogIds(), sessionStorage)
}
