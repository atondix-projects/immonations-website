import type { LocationHubSlug } from '@/content/locations/copy'
import type { ReferenceId } from '@/lib/content/reference-ids'

const FEATURED_REFERENCES: Record<LocationHubSlug, readonly ReferenceId[]> = {
  zirndorf: ['zirndorf-einfamilienhaus', 'zirndorf-gartenwohnung', 'zirndorf-gutenbergstrasse'],
  fuerth: ['fuerth-altbauwohnung', 'fuerth-mehrfamilienhaus', 'fuerth-renovierte-wohnung'],
  erlangen: ['erlangen-eigentumswohnung'],
  schwabach: ['schwabach-abenberger'],
  nuernberg: ['nuernberg-einfamilienhaus', 'nuernberg-eigentumswohnung', 'nuernberg-reihenendhaus'],
}

export function isLocationWithSalesContent(slug: string): slug is LocationHubSlug {
  return Object.hasOwn(FEATURED_REFERENCES, slug)
}

export function featuredLocationReferences(slug: string): readonly ReferenceId[] {
  return isLocationWithSalesContent(slug) ? FEATURED_REFERENCES[slug] : []
}
