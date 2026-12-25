import { CONTACT_FIELDS } from './fields'
import { isPropertyTypeId, type AnswerValue, type Answers, type PropertyTypeId } from './types'

/**
 * Zwischenstand der Bewertungsstrecke in `sessionStorage`.
 *
 * Auf dem iPhone ist „Zurück“ eine Wischgeste: sie verlässt die Strecke (z. B. zur Startseite),
 * und wer wiederkommt, fand bisher alles leer. Der Zwischenstand lebt nur in diesem Tab und
 * nur bis zum erfolgreichen Absenden. Gespeichert werden nur die Angaben zur Immobilie: der
 * Kontaktschritt (Name, E-Mail, Telefon, Adresse, Einwilligungen) bleibt außen vor — er ist
 * schnell neu ausgefüllt, und Personendaten gehören nicht in den Browserspeicher.
 */

const DRAFT_KEY = 'immonation.valuation.draft.v1'
const NEVER_STORED: ReadonlySet<string> = new Set(CONTACT_FIELDS.map((field) => field.id))
const MAX_ANSWER_LENGTH = 500

export type ValuationDraft = {
  step: number
  propertyType: PropertyTypeId | null
  answers: Answers
}

function isAnswerValue(value: unknown): value is AnswerValue {
  if (typeof value === 'string') return value.length <= MAX_ANSWER_LENGTH
  return (
    Array.isArray(value) &&
    value.every((item) => typeof item === 'string' && item.length <= MAX_ANSWER_LENGTH)
  )
}

/** Liest den Zwischenstand; alles Ungültige (fremde Schlüssel, falsche Typen) fällt weg. */
export function readDraft(maxStep: number): ValuationDraft | null {
  try {
    const raw = window.sessionStorage.getItem(DRAFT_KEY)
    if (!raw) return null
    const data = JSON.parse(raw) as unknown
    if (!data || typeof data !== 'object') return null
    const { step, propertyType, answers } = data as Record<string, unknown>
    if (typeof step !== 'number' || !Number.isInteger(step) || step < 0 || step > maxStep) {
      return null
    }
    if (!answers || typeof answers !== 'object' || Array.isArray(answers)) return null
    const clean = Object.fromEntries(
      Object.entries(answers).filter(
        ([key, value]) => !NEVER_STORED.has(key) && isAnswerValue(value),
      ),
    )
    return {
      step,
      propertyType: isPropertyTypeId(propertyType) ? propertyType : null,
      answers: clean,
    }
  } catch {
    return null
  }
}

export function writeDraft(draft: ValuationDraft): void {
  const answers = Object.fromEntries(
    Object.entries(draft.answers).filter(([key]) => !NEVER_STORED.has(key)),
  )
  if (
    !draft.propertyType &&
    !Object.values(answers).some((value) =>
      typeof value === 'string' ? value.trim() : value?.length,
    )
  ) {
    clearDraft()
    return
  }
  try {
    window.sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ ...draft, answers }))
  } catch {
    // Ohne Speicher (privater Modus, voll) geht nur das Wiederherstellen verloren.
  }
}

export function clearDraft(): void {
  try {
    window.sessionStorage.removeItem(DRAFT_KEY)
  } catch {
    // Siehe oben.
  }
}
