import { listPriceAtlasGroups, type PriceAtlasCategory } from '@/lib/content/price-atlas'
import type { ResolvedLocation } from './location'
import type { Answers, PropertyTypeId } from './types'
import { numberAnswer, textAnswer } from './types'

/**
 * Aussagen zur Immobilie statt Preisanzeige (Entscheidung 1.11.2026). Das Wort
 * „Marktsignal“ ist am 13.11.2026 entfallen, die fünf Balken sind geblieben: Sie
 * füllen sich mit den Angaben, daneben steht ein Preisatlas-Vergleich zum Median
 * der übrigen Stadtteile derselben Stadt und Objektart.
 *
 * Während der Eingabe sieht der Eigentümer kurze, allgemeine Aussagen — nie einen
 * Preis. Jede Aussage beruht auf einem festen Fakt: der
 * Lage des Stadtteils im Preisgefüge seiner Stadt laut Preisatlas, dem angegebenen
 * Zustand oder dem Baujahr. Die Vergleichszahl misst nur die relative Lage zum
 * Median der anderen Stadtteile — keinen Mehrerlös durch die Vermarktung.
 *
 * Die Funktion liefert Schlüssel, keine Texte; die Sätze stehen in
 * `messages/{de,en}.json` unter `ValuationWizard.highlights`.
 */

export const HIGHLIGHT_KEYS = [
  'location-upper',
  'location-mid',
  'location-entry',
  'location-personal',
  'condition-new',
  'condition-maintained',
  'condition-renovation',
  'year-young',
  'timing-soon',
] as const

export type HighlightKey = (typeof HIGHLIGHT_KEYS)[number]

/** Gefüllte Balken von fünf — nie weniger als drei, die Anzeige soll nicht abwerten. */
export type HighlightLevel = 3 | 4 | 5

export type PropertyHighlights = {
  /** Stadtteil und Stadt für die Lage-Aussagen; leer bei „anderer Ort“. */
  readonly district: string
  readonly city: string
  readonly level: HighlightLevel
  readonly keys: readonly HighlightKey[]
  /** Differenz des Atlas-Medians zum Median der anderen Stadtteile gleicher Objektart. */
  readonly comparison: {
    readonly differencePercent: number
    readonly districtCount: number
  } | null
}

/** Ab diesem Baujahr gilt ein Gebäude als jung (Vorlage: 2010). */
export const YOUNG_BUILDING_YEAR = 2010

/** Anteil der Stadtteile mit niedrigerem Preisniveau, ab dem eine Lage oben bzw. Mitte ist. */
const UPPER_SHARE = 0.67
const MID_SHARE = 0.34

/** Unter drei Stadtteilen gibt es kein aussagekräftiges Preisgefüge. */
const MIN_DISTRICTS = 3

const GROUPS = listPriceAtlasGroups()

const ATLAS_CATEGORY: Partial<Record<PropertyTypeId, PriceAtlasCategory>> = {
  apartment: 'apartment',
  house: 'house',
}

/** Wie stark eine Aussage die Balken füllt; Hinweise und Renovierungsbedarf zählen nicht. */
const SCORE: Record<HighlightKey, number> = {
  'location-upper': 2,
  'location-mid': 1,
  'location-entry': 1,
  'location-personal': 0,
  'condition-new': 2,
  'condition-maintained': 1,
  'condition-renovation': 0,
  'year-young': 1,
  'timing-soon': 0,
}

function levelFor(keys: readonly HighlightKey[]): HighlightLevel {
  const score = keys.reduce((sum, key) => sum + SCORE[key], 0)
  if (score >= 4) return 5
  if (score >= 3) return 4
  return 3
}

const CONDITION_KEY: Record<string, HighlightKey> = {
  'first-occupancy': 'condition-new',
  renovated: 'condition-new',
  maintained: 'condition-maintained',
  'needs-renovation': 'condition-renovation',
}

/**
 * Preisniveau je Stadtteil: Median der Objektart, sonst Mittel über Wohnungen und
 * Häuser (Grundstück, Mehrfamilienhaus und Gewerbe stehen nicht im Atlas).
 */
function districtLevels(city: string, category: PriceAtlasCategory | undefined) {
  const medians = new Map<string, number[]>()
  for (const group of GROUPS) {
    if (group.city !== city || (category && group.category !== category)) continue
    for (const entry of group.entries) {
      medians.set(entry.district, [...(medians.get(entry.district) ?? []), entry.median])
    }
  }
  return [...medians].map(
    ([district, values]) =>
      [district, values.reduce((sum, value) => sum + value, 0) / values.length] as const,
  )
}

function median(values: readonly number[]): number | null {
  if (values.length === 0) return null
  const sorted = [...values].sort((a, b) => a - b)
  const middle = Math.floor(sorted.length / 2)
  if (sorted.length % 2 === 1) return sorted[middle] ?? null

  const lower = sorted[middle - 1]
  const upper = sorted[middle]
  if (lower === undefined || upper === undefined) return null
  return (lower + upper) / 2
}

/**
 * Vergleicht den Stadtteil-Median mit den übrigen belastbaren Stadtteil-Medianen
 * derselben Stadt und Objektart. Eine fehlende oder dünne Datenbasis bleibt leer.
 */
function districtComparison(
  city: string,
  district: string,
  category: PriceAtlasCategory | undefined,
) {
  if (!category) return null
  const group = GROUPS.find((item) => item.city === city && item.category === category)
  const entry = group?.entries.find((item) => item.district === district)
  if (!group || !entry?.reliable) return null

  const comparables = group.entries.filter((item) => item.district !== district && item.reliable)
  if (comparables.length < MIN_DISTRICTS - 1) return null

  const comparisonMedian = median(comparables.map((item) => item.median))
  if (comparisonMedian === null || comparisonMedian <= 0) return null
  const difference = entry.median - comparisonMedian
  const roundedMagnitude = Math.round((Math.abs(difference) * 1000) / comparisonMedian) / 10

  return {
    differencePercent: roundedMagnitude === 0 ? 0 : Math.sign(difference) * roundedMagnitude,
    districtCount: comparables.length,
  }
}

function locationKey(
  city: string,
  district: string,
  category: PriceAtlasCategory | undefined,
): HighlightKey {
  const levels = districtLevels(city, category)
  const own = levels.find(([name]) => name === district)
  if (!own || levels.length < MIN_DISTRICTS) return 'location-personal'
  const share = levels.filter(([, level]) => level < own[1]).length / (levels.length - 1)
  if (share >= UPPER_SHARE) return 'location-upper'
  if (share >= MID_SHARE) return 'location-mid'
  return 'location-entry'
}

/** Ein Baujahr zählt erst vierstellig — sonst springt die Liste beim Tippen. */
function constructionYear(answers: Answers): number | null {
  const year = numberAnswer(answers, 'constructionYear')
  return year !== null && year >= 1000 && Number.isInteger(year) ? year : null
}

/**
 * Aussagen für die aktuelle Eingabe — `null`, solange noch keine zutrifft. Die Lage
 * kommt nur bei einem Atlas-Stadtteil dazu; Zustand, Baujahr und Zeitpunkt gelten
 * überall.
 */
export function propertyHighlights(
  propertyType: PropertyTypeId | null,
  location: ResolvedLocation | null,
  answers: Answers,
): PropertyHighlights | null {
  const atlas = location?.kind === 'atlas' ? location : null
  const category = propertyType ? ATLAS_CATEGORY[propertyType] : undefined
  const year = constructionYear(answers)
  const condition = CONDITION_KEY[textAnswer(answers, 'condition')]

  const keys: HighlightKey[] = [
    ...(atlas ? [locationKey(atlas.city, atlas.district, category)] : []),
    ...(condition ? [condition] : []),
    ...(year !== null && year >= YOUNG_BUILDING_YEAR ? (['year-young'] as const) : []),
    ...(textAnswer(answers, 'timing') === 'within-3-months' ? (['timing-soon'] as const) : []),
  ]
  if (keys.length === 0) return null

  return {
    district: atlas?.district ?? '',
    city: atlas?.cityName ?? '',
    level: levelFor(keys),
    keys,
    comparison: atlas ? districtComparison(atlas.city, atlas.district, category) : null,
  }
}

/** Hinweis auf das nächste Vorgehen statt einer Aussage über die Immobilie. */
export function isNoteKey(key: HighlightKey): boolean {
  return key === 'timing-soon' || key === 'location-personal'
}
