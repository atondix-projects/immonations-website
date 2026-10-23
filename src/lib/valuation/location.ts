import {
  CITY_NAMES,
  PRICE_ATLAS_CITIES,
  listPriceAtlasGroups,
  type PriceAtlasCategory,
  type PriceAtlasCityId,
  type PriceAtlasEntry,
} from '@/lib/content/price-atlas'
import type { Answers } from './types'
import { textAnswer } from './types'

/**
 * Lage der Bewertungsstrecke — Datenbasis ist der Preisatlas.
 *
 * Stadt und Stadtteil werden aus den Atlaswerten gewählt, damit die
 * Ergebnis-Spanne genau auf dem Stadtteil aufsetzt. Wer außerhalb der
 * Abdeckung wohnt, wählt „anderer Ort“ und gibt PLZ und Ort frei ein — die
 * Anfrage geht nie verloren, sie bekommt nur keine Online-Spanne.
 *
 * Beide Antworten (`atlasCity`, `district`) sind ungeprüfte Eingabe und
 * werden hier gegen die Atlasdaten aufgelöst — im Browser wie auf dem Server.
 */

export const OTHER_CITY = 'other'

const GROUPS = listPriceAtlasGroups()

export function isAtlasCity(value: string): value is PriceAtlasCityId {
  return (PRICE_ATLAS_CITIES as readonly string[]).includes(value)
}

/** Städte mit mindestens einem Stadtteilwert, in Atlas-Reihenfolge. */
export function listAtlasCities(): readonly { id: PriceAtlasCityId; name: string }[] {
  return PRICE_ATLAS_CITIES.filter((city) =>
    GROUPS.some((group) => group.city === city && group.entries.length > 0),
  ).map((city) => ({ id: city, name: CITY_NAMES[city] }))
}

/** Stadtteile einer Stadt über beide Objektarten, alphabetisch. */
export function listDistricts(city: string): readonly string[] {
  if (!isAtlasCity(city)) return []
  const names = GROUPS.filter((group) => group.city === city).flatMap((group) =>
    group.entries.map((entry) => entry.district),
  )
  return [...new Set(names)].sort((a, b) => a.localeCompare(b, 'de'))
}

/** Atlaswert eines Stadtteils für eine Objektart — `null`, wenn keiner erhoben ist. */
export function findDistrictEntry(
  city: PriceAtlasCityId,
  district: string,
  category: PriceAtlasCategory,
): PriceAtlasEntry | null {
  const group = GROUPS.find((item) => item.city === city && item.category === category)
  return group?.entries.find((entry) => entry.district === district) ?? null
}

/** Irgendein Atlaswert des Stadtteils — liefert die PLZ unabhängig von der Objektart. */
function anyDistrictEntry(city: PriceAtlasCityId, district: string): PriceAtlasEntry | null {
  return (
    findDistrictEntry(city, district, 'apartment') ?? findDistrictEntry(city, district, 'house')
  )
}

export type ResolvedLocation =
  | {
      readonly kind: 'atlas'
      readonly city: PriceAtlasCityId
      readonly cityName: string
      readonly district: string
      readonly postcode: string
    }
  | { readonly kind: 'other'; readonly postcode: string; readonly cityName: string }

/**
 * Löst die Lage-Antworten auf. `null` heißt: unvollständig oder nicht im
 * Atlas — die Strecke darf dann nicht weiter.
 */
export function resolveLocation(answers: Answers): ResolvedLocation | null {
  const city = textAnswer(answers, 'atlasCity')

  if (city === OTHER_CITY) {
    const postcode = textAnswer(answers, 'postcode').trim()
    const cityName = textAnswer(answers, 'city').trim()
    return postcode && cityName ? { kind: 'other', postcode, cityName } : null
  }

  if (!isAtlasCity(city)) return null
  const district = textAnswer(answers, 'district')
  const entry = anyDistrictEntry(city, district)
  if (!entry) return null

  return {
    kind: 'atlas',
    city,
    cityName: CITY_NAMES[city],
    district: entry.district,
    postcode: entry.postalCode,
  }
}
