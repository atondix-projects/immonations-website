import type { OptionSetId } from './options'

/**
 * Objektarten der Bewertung. Reihenfolge entspricht der Spezifikation (Haus zuerst).
 */
export const PROPERTY_TYPE_IDS = [
  'house',
  'apartment',
  'land',
  'apartment-building',
  'commerce',
] as const

export type PropertyTypeId = (typeof PROPERTY_TYPE_IDS)[number]

export function isPropertyTypeId(value: unknown): value is PropertyTypeId {
  return typeof value === 'string' && (PROPERTY_TYPE_IDS as readonly string[]).includes(value)
}

/**
 * Die eine Bewertungsstrecke: Lage -> Objekt -> Anlass & Zeitpunkt ->
 * Ergebnis-Spanne mit Kontaktformular. Danach folgt die Dankeseite.
 */
export const WIZARD_STEP_IDS = ['location', 'property', 'occasion', 'result'] as const

export type WizardStepId = (typeof WIZARD_STEP_IDS)[number]

type FieldKind = 'number' | 'text' | 'choice' | 'checkbox' | 'email' | 'tel' | 'postcode'

/** Einheit hinter einem Zahlenfeld — rein fuer die Darstellung. */
type FieldUnit = 'sqm' | 'year' | 'count'

export type AnswerValue = string | readonly string[]

export type Answers = Readonly<Record<string, AnswerValue | undefined>>

export type FieldDescriptor = {
  readonly id: string
  readonly kind: FieldKind
  readonly status: 'required' | 'optional'
  readonly optionSet?: OptionSetId
  readonly unit?: FieldUnit
  readonly min?: number
  readonly max?: number
  readonly maxLength?: number
  readonly span?: 'half' | 'full'
  /**
   * Bedingte Sichtbarkeit. Fehlt das Praedikat, ist das Feld immer sichtbar.
   * Unsichtbare Pflichtfelder werden nicht validiert — siehe `validation.ts`.
   */
  readonly visibleWhen?: (answers: Answers) => boolean
}

/** Textwert eines Feldes — leerer String, wenn nicht gesetzt. */
export function textAnswer(answers: Answers, id: string): string {
  const value = answers[id]
  return typeof value === 'string' ? value : ''
}

/**
 * Zahlwert eines Feldes. Akzeptiert Komma als Dezimaltrenner (DE-Eingabe)
 * und liefert `null`, wenn nichts Verwertbares eingegeben wurde.
 */
export function numberAnswer(answers: Answers, id: string): number | null {
  const raw = textAnswer(answers, id).replace(/\s/g, '').replace(',', '.')
  if (raw === '') return null
  const parsed = Number(raw)
  return Number.isFinite(parsed) ? parsed : null
}
