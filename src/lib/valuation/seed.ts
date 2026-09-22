import { optionsOf } from './options'
import type { Answers } from './types'

/**
 * Vorbelegung des Wizards über Query-Parameter.
 *
 * Die Kurzbewertung im Preisatlas übergibt ihre Angaben an `/bewertung`, damit
 * niemand dieselben Daten zweimal eintippt. Query-Parameter sind ungeprüfte
 * Eingabe: jeder Wert wird gegen Format bzw. bekannte Options-IDs geprüft,
 * alles andere fällt stillschweigend weg.
 */

type SeedRule = (value: string) => boolean

const isIntegerIn =
  (min: number, max: number): SeedRule =>
  (value) => {
    if (!/^\d{1,5}$/.test(value)) return false
    const parsed = Number(value)
    return parsed >= min && parsed <= max
  }

const isOption =
  (setId: 'condition' | 'energyClass'): SeedRule =>
  (value) =>
    optionsOf(setId).includes(value)

export const SEED_RULES: Readonly<Record<string, SeedRule>> = {
  postcode: (value) => /^\d{5}$/.test(value),
  city: (value) => value.length > 0 && value.length <= 80,
  livingArea: isIntegerIn(10, 2000),
  plotArea: isIntegerIn(1, 100000),
  constructionYear: isIntegerIn(1500, 2100),
  condition: isOption('condition'),
  energyClass: isOption('energyClass'),
}

type ParamReader = { get(name: string): string | null }

export function readSeedAnswers(params: ParamReader | null | undefined): Answers {
  if (!params) return {}

  const entries = Object.entries(SEED_RULES).flatMap(([id, isValid]) => {
    const value = params.get(id)?.trim() ?? ''
    return value !== '' && isValid(value) ? [[id, value] as const] : []
  })

  return Object.fromEntries(entries)
}

/** Nur gesetzte, gültige Werte wandern in die URL. */
export function toSeedQuery(values: Readonly<Record<string, string | undefined>>) {
  return Object.fromEntries(
    Object.entries(SEED_RULES).flatMap(([id, isValid]) => {
      const value = values[id]?.trim() ?? ''
      return value !== '' && isValid(value) ? [[id, value]] : []
    }),
  ) as Record<string, string>
}
