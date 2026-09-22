import { DOCUMENTS_CHECKLIST } from './documents-checklist'
import { ENERGY_CERTIFICATE } from './energy-certificate'
import { IMMONATION_EXPERIENCES } from './immonation-experiences'
import { PROPERTY_PRICES_NUREMBERG_2026 } from './property-prices-nuremberg-2026'
import { SELL_RENOVATION_PROPERTY } from './sell-renovation-property'
import { SELL_WITHOUT_AGENT } from './sell-without-agent'
import { SPECULATION_TAX } from './speculation-tax'
import type { GuideDefinition, GuideId } from './types'

export type * from './types'

/**
 * Die sieben Ratgeber-Seiten (Kundenvorlage „7 SEO-Seiten", September 2026).
 * Reihenfolge = Reihenfolge der Karten auf der Startseite, wie im Master-Prototyp.
 * Keine dieser Seiten steht im Menü — erreichbar über Startseite, Querverweise,
 * Sitemap und `llms.txt`.
 */
export const GUIDES: readonly GuideDefinition[] = [
  PROPERTY_PRICES_NUREMBERG_2026,
  SPECULATION_TAX,
  ENERGY_CERTIFICATE,
  DOCUMENTS_CHECKLIST,
  SELL_WITHOUT_AGENT,
  SELL_RENOVATION_PROPERTY,
  IMMONATION_EXPERIENCES,
]

export function getGuide(id: GuideId): GuideDefinition {
  const guide = GUIDES.find((entry) => entry.id === id)
  if (!guide) throw new Error(`Unknown guide: ${id}`)
  return guide
}
