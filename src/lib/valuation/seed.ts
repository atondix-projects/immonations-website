import { isAtlasCity, listDistricts } from './location'
import type { Answers, PropertyTypeId } from './types'
import { isPropertyTypeId } from './types'

/**
 * Vorbelegung der Bewertungsstrecke über Query-Parameter.
 *
 * Der Preisatlas verlinkt je Stadtteilzeile auf `/bewertung?city=…&district=…&type=…`,
 * damit niemand Stadt, Stadtteil und Objektart erneut sucht. Query-Parameter
 * sind ungeprüfte Eingabe: jeder Wert wird gegen die Atlasdaten bzw. bekannte
 * IDs geprüft, alles andere fällt stillschweigend weg.
 */

export type ValuationSeed = {
  readonly propertyType: PropertyTypeId | null
  readonly answers: Answers
}

type ParamReader = { get(name: string): string | null }

export function readSeed(params: ParamReader | null | undefined): ValuationSeed {
  const type = params?.get('type') ?? null
  const city = params?.get('city')?.trim() ?? ''
  const district = params?.get('district')?.trim() ?? ''
  const propertyType = isPropertyTypeId(type) ? type : null

  if (!isAtlasCity(city)) return { propertyType, answers: {} }
  return {
    propertyType,
    answers: listDistricts(city).includes(district)
      ? { atlasCity: city, district }
      : { atlasCity: city },
  }
}
