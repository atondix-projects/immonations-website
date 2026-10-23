import { DOCUMENTS_CHECKLIST } from './documents-checklist'
import { ENERGY_CERTIFICATE } from './energy-certificate'
import { IMMONATION_EXPERIENCES } from './immonation-experiences'
import { PROPERTY_PRICES_NUREMBERG_2026 } from './property-prices-nuremberg-2026'
import { SELL_RENOVATION_PROPERTY } from './sell-renovation-property'
import { SELL_WITHOUT_AGENT } from './sell-without-agent'
import { SPECULATION_TAX } from './speculation-tax'
import { SALES_PROCESS } from './sales-process'
import { VALUATION_METHODS } from './valuation-methods'
import { AGENT_COMMISSION } from './agent-commission'
import { SELL_INHERITED_PROPERTY } from './sell-inherited-property'
import { SELL_IN_DIVORCE } from './sell-in-divorce'
import { EARLY_REPAYMENT_PENALTY } from './early-repayment-penalty'
import { NOTARY_APPOINTMENT } from './notary-appointment'
import { SELL_RENTED_APARTMENT } from './sell-rented-apartment'
import { PURCHASE_COSTS } from './purchase-costs'
import { SELL_IN_INSOLVENCY } from './sell-in-insolvency'
import { SELL_FOR_CARE_HOME } from './sell-for-care-home'
import { PROPERTY_ANNUITY } from './property-annuity'
import { SELL_WHEN_RELOCATING } from './sell-when-relocating'
import { SELL_IN_FINANCIAL_DISTRESS } from './sell-in-financial-distress'
import { SELL_WITH_POWER_OF_ATTORNEY } from './sell-with-power-of-attorney'
import { SELL_COMMERCIAL_PROPERTY } from './sell-commercial-property'
import { SELL_VACANT_PROPERTY } from './sell-vacant-property'
import type { GuideDefinition, GuideId } from './types'

export type * from './types'

/**
 * Die sieben Ratgeber-Seiten (Kundenvorlage „7 SEO-Seiten", September 2026).
 * Reihenfolge = Reihenfolge der Karten auf der Startseite, wie im Master-Prototyp.
 * Keine dieser Seiten steht im Menü — erreichbar über Startseite, Querverweise,
 * Sitemap und `llms.txt`.
 */
export const HOME_GUIDES: readonly GuideDefinition[] = [
  PROPERTY_PRICES_NUREMBERG_2026,
  SPECULATION_TAX,
  ENERGY_CERTIFICATE,
  DOCUMENTS_CHECKLIST,
  SELL_WITHOUT_AGENT,
  SELL_RENOVATION_PROPERTY,
  IMMONATION_EXPERIENCES,
]

/**
 * Grundlagen-Ratgeber (Runde 3 Teil B, Phase C — `assets/new-plan/PLAN_money-pages-and-guides.md`).
 * Nicht auf der Startseite; erreichbar über Querverweise der Ratgeber und Verkaufsanlass-Seiten,
 * Sitemap und `llms.txt`. Erbe, Scheidung und vermietete Wohnung sind die Hauptseiten zu den
 * gleichnamigen Verkaufsanlässen (`CANONICAL_TARGETS`).
 */
export const CORNERSTONE_GUIDES: readonly GuideDefinition[] = [
  SALES_PROCESS,
  VALUATION_METHODS,
  AGENT_COMMISSION,
  SELL_INHERITED_PROPERTY,
  SELL_IN_DIVORCE,
  EARLY_REPAYMENT_PENALTY,
  NOTARY_APPOINTMENT,
  SELL_RENTED_APARTMENT,
  PURCHASE_COSTS,
]

/**
 * „Meine Situation"-Seiten 01–08 (Umsetzungsvorlagen Oktober 2026). Jede ersetzt eine frühere
 * Situationsseite unter `/situations/[slug]`, die per 301 hierher weiterleitet
 * (`MOVED_SITUATIONS` im Routenkatalog, `redirects()` in `next.config.ts`). Erreichbar über den
 * Hub `/selling-situations`, Querverweise, Sitemap und `llms.txt`.
 */
export const SITUATION_GUIDES: readonly GuideDefinition[] = [
  SELL_IN_INSOLVENCY,
  PROPERTY_ANNUITY,
  SELL_FOR_CARE_HOME,
  SELL_WHEN_RELOCATING,
  SELL_IN_FINANCIAL_DISTRESS,
  SELL_WITH_POWER_OF_ATTORNEY,
  SELL_COMMERCIAL_PROPERTY,
  SELL_VACANT_PROPERTY,
]

export const GUIDES: readonly GuideDefinition[] = [
  ...HOME_GUIDES,
  ...CORNERSTONE_GUIDES,
  ...SITUATION_GUIDES,
]

export function getGuide(id: GuideId): GuideDefinition {
  const guide = GUIDES.find((entry) => entry.id === id)
  if (!guide) throw new Error(`Unknown guide: ${id}`)
  return guide
}
