/**
 * Content governance surface.
 *
 * Every user-facing numeric or factual claim on the site should be answerable with:
 * who owns it, where it came from, when it was last checked, and when it goes stale.
 * This module is that answer.
 *
 * Deliberate design notes:
 *
 * - The registry is keyed by claim id rather than embedded as a field on each content
 *   record. Some claim-bearing data (the land-value rows) lives in `messages/{de,en}.json`
 *   rather than in a TypeScript registry, so a per-record field would force a data
 *   migration out of the message files. A central registry covers every surface uniformly.
 *
 * - `state: 'unverified'` and `owner: 'unassigned'` are legal values that pass the contract
 *   test. The point of this module is to make an unverified claim *visible*, not to block
 *   the build. Claims still open in TODO.md P0 are recorded here honestly rather than being
 *   given an invented source.
 */

/** Who is accountable for keeping a claim correct. Real names are filled in later. */
export type ContentOwner = 'unassigned' | 'content' | 'legal' | 'engineering' | 'management'

/**
 * How well evidenced a claim currently is.
 *
 * - `verified`   — traced to a named source and checked on `checkedAt`.
 * - `provisional`— published deliberately, but the underlying content is templated,
 *                  first-party-only, or otherwise not independently sourced.
 * - `unverified` — no source established yet. Surfaced by the governance report.
 */
export type VerificationState = 'verified' | 'provisional' | 'unverified'

export type Provenance = {
  owner: ContentOwner
  state: VerificationState
  /** Human-readable attribution, as rendered to the user where applicable. */
  source?: string
  sourceUrl?: string
  /** ISO date (YYYY-MM-DD) the claim was last checked against its source. */
  checkedAt?: string
  /** ISO date (YYYY-MM-DD) after which the claim must be re-checked before it is trusted. */
  expiresAt?: string
  /** Why this entry is in the state it is. Read by the governance report. */
  note?: string
}

/**
 * The as-of date rendered alongside published market figures.
 *
 * Single source of truth for `<DataProvenance>`; month precision is deliberate, because
 * daily precision would overstate how often the underlying figures are refreshed.
 */
export const DATA_AS_OF = {
  iso: '2026-09',
  de: 'Stand: September 2026',
  en: 'As of: September 2026',
} as const

const DAY_MS = 24 * 60 * 60 * 1000

/** True when `expiresAt` is set and has passed. Entries with no expiry never go stale. */
export function isStale(provenance: Provenance, now: Date = new Date()): boolean {
  if (!provenance.expiresAt) return false
  const expiry = Date.parse(`${provenance.expiresAt}T00:00:00Z`)
  if (Number.isNaN(expiry)) return false
  return now.getTime() >= expiry + DAY_MS
}

/** True when the entry needs a human decision before launch. */
export function needsAttention(provenance: Provenance, now: Date = new Date()): boolean {
  return (
    provenance.owner === 'unassigned' ||
    provenance.state === 'unverified' ||
    isStale(provenance, now)
  )
}

export type ClaimId =
  // Market and valuation data surfaces
  | 'market:city-prices'
  | 'market-data:notarised-sales'
  | 'price-atlas:rows'
  | 'land-value:rows'
  | 'locations:city-hubs'
  | 'buyer-search:profiles'
  // Trust and volume claims (several remain open under TODO.md P0)
  | 'trust:google-rating'
  | 'trust:buyer-network'
  | 'trust:annual-sales'
  | 'trust:transaction-volume'
  | 'trust:floor-area-statistic'
  // Founder profile (/ueber/erman-karabacak)
  | 'founder:own-units'
  | 'founder:linkedin-network'

export const CLAIM_REGISTRY: Record<ClaimId, Provenance> = {
  'market:city-prices': {
    owner: 'content',
    state: 'verified',
    source: 'immowelt / PriceHubble',
    checkedAt: '2026-09-03',
    expiresAt: '2027-03-31',
  },
  'market-data:notarised-sales': {
    owner: 'management',
    state: 'verified',
    source: 'basierend auf Vermittlungsdaten der Immonation',
    checkedAt: '2026-09-03',
    expiresAt: '2027-03-31',
    note: 'First-party transaction records; not independently auditable from outside the firm.',
  },
  'price-atlas:rows': {
    owner: 'content',
    state: 'verified',
    source: 'basierend auf Vermittlungsdaten der Immonation',
    checkedAt: '2026-09-03',
    expiresAt: '2027-03-31',
  },
  'land-value:rows': {
    owner: 'content',
    state: 'verified',
    source: 'Gutachterausschüsse der jeweiligen Städte / BORIS Bayern',
    sourceUrl: 'https://www.boris-bayern.de/',
    checkedAt: '2026-09-03',
    expiresAt: '2027-03-31',
  },
  'locations:city-hubs': {
    owner: 'content',
    state: 'provisional',
    checkedAt: '2026-09-23',
    note:
      'Sections and FAQs are hand-written per city (src/content/locations/copy.ts) from the price ' +
      'atlas, buyer profiles and references; title, description and answer line stay templated. ' +
      'Provisional until the client has read the new copy.',
  },
  'buyer-search:profiles': {
    owner: 'content',
    // `provisional`: bewusst veröffentlicht, aber nicht auf einzelne OnOffice-Datensätze
    // zurückgeführt. Das Ablaufdatum erzwingt eine Aktualisierung — Suchaufträge veralten schnell.
    state: 'provisional',
    checkedAt: '2026-09-11',
    expiresAt: '2026-12-31',
    note:
      'The 36 anonymised search profiles on /suchkunden (and on every district page) were confirmed ' +
      'for publication as real profiles by the project owner on 2026-09-11. They are not traced to ' +
      'individual OnOffice records; budgets are checked against price-atlas medians. Refresh from ' +
      'OnOffice search requests before the expiry date.',
  },
  'trust:google-rating': {
    owner: 'content',
    state: 'verified',
    source: 'Google Business Profile',
    checkedAt: '2026-09-23',
    expiresAt: '2026-12-31',
    note:
      '4,9 von 5 aus 230 Bewertungen — vom Projektinhaber am 2026-10-23 als die zu ' +
      'veröffentlichende Zahl bestätigt; zuvor standen 223 und 230 nebeneinander (230 gilt) im Repo. ' +
      'Sobald die Google-Business-Profile-API Werte liefert, ersetzt der Live-Wert die Angabe.',
  },
  'trust:buyer-network': {
    owner: 'management',
    state: 'provisional',
    source: 'Immonation GmbH (Eigenangabe)',
    checkedAt: '2026-10-27',
    expiresAt: '2027-04-30',
    note:
      'Client statement, owner-confirmed 2026-09-23 as the source; no external evidence. ' +
      'Research had recorded 5,000+; the site publishes 8,000+.',
  },
  'trust:annual-sales': {
    owner: 'management',
    state: 'provisional',
    source: 'Immonation GmbH (Eigenangabe)',
    checkedAt: '2026-10-27',
    expiresAt: '2027-04-30',
    note:
      'Client statement, owner-confirmed 2026-09-23 as the source; no external evidence. ' +
      'The older 40 figure no longer appears anywhere; the site publishes 60+.',
  },
  'trust:transaction-volume': {
    owner: 'management',
    state: 'provisional',
    source: 'Immonation GmbH (Eigenangabe)',
    checkedAt: '2026-10-27',
    expiresAt: '2027-04-30',
    note:
      'Client statement, owner-confirmed 2026-09-23 as the source; no dated external source. ' +
      'Covers the 30 million euro transaction volume.',
  },
  'trust:floor-area-statistic': {
    owner: 'management',
    state: 'provisional',
    source: 'Immonation GmbH (Eigenangabe)',
    checkedAt: '2026-10-27',
    expiresAt: '2027-04-30',
    note:
      'Client statement, owner-confirmed 2026-09-23 as the source; no external evidence. ' +
      'The "fast jede zweite Immobilie" floor-area claim comes from the client brief.',
  },
  'founder:own-units': {
    owner: 'management',
    state: 'provisional',
    source: 'Immonation GmbH (Eigenangabe)',
    checkedAt: '2026-10-27',
    expiresAt: '2027-04-30',
    note:
      'Client statement from the founder-page brief (2026-10-22): around 120 residential units ' +
      'held privately by Erman Karabacak. No register or external evidence on file.',
  },
  'founder:linkedin-network': {
    owner: 'management',
    state: 'provisional',
    source: 'Immonation GmbH (Eigenangabe)',
    checkedAt: '2026-10-27',
    expiresAt: '2027-04-30',
    note:
      'Client statement from the founder-page brief (2026-10-22): more than 1,000 LinkedIn ' +
      'contacts. Checkable once the profile URL is supplied (src/lib/content/founder.ts).',
  },
}

/** Every claim needing a human decision, for the governance report. */
export function listClaimsNeedingAttention(now: Date = new Date()) {
  return (Object.entries(CLAIM_REGISTRY) as Array<[ClaimId, Provenance]>).filter(([, provenance]) =>
    needsAttention(provenance, now),
  )
}
