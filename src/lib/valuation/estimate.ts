import { estimateDistrictValue, type DistrictEstimate } from './district-estimate'
import { findDistrictEntry, type ResolvedLocation } from './location'
import type { PriceAtlasCategory } from '@/lib/content/price-atlas'
import type { Answers, PropertyTypeId } from './types'
import { numberAnswer, textAnswer } from './types'

/**
 * Ergebnis-Spanne der Bewertungsstrecke — „hergeleitet, nicht geraten“.
 *
 * Basis ist der Median des gewählten Stadtteils im Preisatlas
 * (`district-estimate.ts`). Der belastbare Wert entsteht erst im
 * Vor-Ort-Termin; deshalb gibt es nur Spannen, nie einen Punktwert.
 *
 * Der Atlas deckt ausschließlich Wohnungen und Häuser ab. Für Grundstück,
 * Mehrfamilienhaus und Gewerbe, für Orte außerhalb der Abdeckung und für
 * Stadtteile ohne Werte zur Objektart gibt es deshalb keine Spanne. Das
 * Ergebnis ist ein unterschiedener Typ, damit an der Aufrufstelle nichts
 * „0 €“ rendert.
 */

export type ValuationEstimate =
  | ({
      readonly kind: 'range'
      readonly area: number
      readonly cityName: string
      readonly district: string
    } & DistrictEstimate)
  | {
      readonly kind: 'unavailable'
      readonly reason: 'unsupported-type' | 'other-location' | 'no-district-data' | 'missing-area'
    }

/** Nur diese beiden Objektarten sind im Preisatlas hinterlegt. */
const ATLAS_CATEGORY: Partial<Record<PropertyTypeId, PriceAtlasCategory>> = {
  apartment: 'apartment',
  house: 'house',
}

export function estimateValue(
  propertyType: PropertyTypeId | null,
  location: ResolvedLocation | null,
  answers: Answers,
): ValuationEstimate {
  const category = propertyType ? ATLAS_CATEGORY[propertyType] : undefined
  if (!category) return { kind: 'unavailable', reason: 'unsupported-type' }
  if (!location || location.kind !== 'atlas') {
    return { kind: 'unavailable', reason: 'other-location' }
  }

  const entry = findDistrictEntry(location.city, location.district, category)
  if (!entry) return { kind: 'unavailable', reason: 'no-district-data' }

  const area = numberAnswer(answers, 'livingArea')
  const estimate =
    area === null
      ? null
      : estimateDistrictValue(entry, { area, condition: textAnswer(answers, 'condition') })
  if (area === null || !estimate) return { kind: 'unavailable', reason: 'missing-area' }

  return {
    kind: 'range',
    area,
    cityName: location.cityName,
    district: location.district,
    ...estimate,
  }
}
