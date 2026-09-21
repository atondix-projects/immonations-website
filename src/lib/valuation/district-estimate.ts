import type { PriceAtlasEntry } from '@/lib/content/price-atlas'
import { CONDITION_FACTORS } from './estimate'

/**
 * Kurzbewertung im Preisatlas — Stadtteil statt Postleitzahl.
 *
 * Der Wizard auf `/bewertung` rechnet über alle Stadtteile einer PLZ
 * (`estimate.ts`). Im Atlas hat der Besucher den Stadtteil aber bereits
 * gewählt; eine PLZ wie 90475 würde vier Lagen zusammenwerfen. Deshalb setzt
 * diese Rechnung direkt auf dem Median des gewählten Stadtteils auf.
 *
 * Ergebnis ist eine Spanne mit Mittelwert, nie ein einzelner Punktwert.
 */

/**
 * Energieeffizienz als leichte Spreizung auf den €/m²-Wert. „Nicht bekannt“
 * und fehlende Angaben bleiben neutral.
 */
export const ENERGY_CLASS_FACTORS: Record<string, number> = {
  'a-plus': 1.06,
  a: 1.04,
  b: 1.02,
  c: 1.0,
  d: 0.985,
  e: 0.965,
  f: 0.945,
  g: 0.925,
  h: 0.905,
}

/** Abstand der Spannengrenzen vom angepassten Stadtteil-Median. */
const RANGE_BELOW = 0.15
const RANGE_ABOVE = 0.08

/** Auf 1.000 € gerundet — genauer ist eine Onlinespanne nicht. */
const ROUNDING_STEP = 1000

export type DistrictEstimateInput = {
  readonly area: number
  readonly condition?: string
  readonly energyClass?: string
}

export type DistrictEstimate = {
  readonly low: number
  readonly mid: number
  readonly high: number
  readonly perSqmLow: number
  readonly perSqmMid: number
  readonly perSqmHigh: number
  readonly reliable: boolean
}

function roundToStep(value: number): number {
  return Math.max(ROUNDING_STEP, Math.round(value / ROUNDING_STEP) * ROUNDING_STEP)
}

export function estimateDistrictValue(
  entry: PriceAtlasEntry,
  { area, condition = '', energyClass = '' }: DistrictEstimateInput,
): DistrictEstimate | null {
  if (!Number.isFinite(area) || area <= 0) return null

  const perSqmMid =
    entry.median * (CONDITION_FACTORS[condition] ?? 1) * (ENERGY_CLASS_FACTORS[energyClass] ?? 1)
  const perSqmLow = perSqmMid * (1 - RANGE_BELOW)
  const perSqmHigh = perSqmMid * (1 + RANGE_ABOVE)

  return {
    low: roundToStep(perSqmLow * area),
    mid: roundToStep(perSqmMid * area),
    high: roundToStep(perSqmHigh * area),
    perSqmLow: Math.round(perSqmLow),
    perSqmMid: Math.round(perSqmMid),
    perSqmHigh: Math.round(perSqmHigh),
    reliable: entry.reliable,
  }
}
