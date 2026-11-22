import { CONTACT_FIELDS, OCCASION_FIELDS, PROPERTY_FIELDS } from './fields'
import { OTHER_CITY, isAtlasCity, listDistricts } from './location'
import { optionsOf } from './options'
import { fieldsForStep } from './steps'
import type { Answers, FieldDescriptor, PropertyTypeId } from './types'
import { textAnswer } from './types'

/**
 * Validierung der Bewertungsstrecke.
 *
 * Geprüft wird immer nur gegen die *sichtbaren* Felder eines Schrittes
 * (siehe `steps.ts`). Ein ausgeblendetes Pflichtfeld kann den Abschluss
 * deshalb nicht blockieren.
 */

export type FieldErrorCode = 'required' | 'min' | 'max' | 'postcode' | 'email' | 'futureYear'

export type FieldErrors = Readonly<Record<string, FieldErrorCode>>

/** Deutsche PLZ: genau fünf Ziffern. */
const POSTCODE_PATTERN = /^\d{5}$/

/** Bewusst tolerant — Zustellbarkeit prüft erst das Double-Opt-in. */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/** Baujahre dürfen leicht in der Zukunft liegen (Neubau im Bau). */
const FUTURE_YEAR_TOLERANCE = 2

function isEmpty(field: FieldDescriptor, answers: Answers): boolean {
  return textAnswer(answers, field.id).trim() === ''
}

/**
 * Prüft ein einzelnes Feld. `currentYear` ist injizierbar, damit Tests nicht
 * von der Systemzeit abhängen.
 */
function validateField(
  field: FieldDescriptor,
  answers: Answers,
  currentYear: number = new Date().getFullYear(),
): FieldErrorCode | null {
  const empty = isEmpty(field, answers)

  if (empty) {
    // Die Pflicht-Checkbox gilt nur als erfüllt, wenn sie aktiv gesetzt wurde.
    return field.status === 'required' ? 'required' : null
  }

  const raw = textAnswer(answers, field.id).trim()

  if (field.id === 'salutation') {
    return optionsOf('salutation').includes(raw) ? null : 'required'
  }

  if (field.kind === 'postcode') {
    return POSTCODE_PATTERN.test(raw) ? null : 'postcode'
  }

  if (field.kind === 'email') {
    return EMAIL_PATTERN.test(raw) ? null : 'email'
  }

  if (field.kind === 'number') {
    const parsed = Number(raw.replace(/\s/g, '').replace(',', '.'))
    if (!Number.isFinite(parsed)) return 'min'
    if (field.min !== undefined && parsed < field.min) return 'min'
    if (field.max !== undefined && parsed > field.max) return 'max'
    if (field.unit === 'year' && parsed > currentYear + FUTURE_YEAR_TOLERANCE) return 'futureYear'
    return null
  }

  return null
}

/** Fehler aller sichtbaren Felder eines Schrittes, nach Feld-ID. */
export function validateFields(
  fields: readonly FieldDescriptor[],
  answers: Answers,
  currentYear?: number,
): FieldErrors {
  return fields.reduce<Record<string, FieldErrorCode>>((errors, field) => {
    const error = validateField(field, answers, currentYear)
    return error ? { ...errors, [field.id]: error } : errors
  }, {})
}

export function hasErrors(errors: FieldErrors): boolean {
  return Object.keys(errors).length > 0
}

/**
 * Stadt und Stadtteil gegen die Atlasdaten. Ein Stadtteil, der nicht zur
 * gewählten Stadt gehört, gilt als nicht ausgefüllt.
 */
function validateAtlasLocation(answers: Answers): FieldErrors {
  const city = textAnswer(answers, 'atlasCity')
  if (city === OTHER_CITY) return {}
  if (!isAtlasCity(city)) return { atlasCity: 'required' }
  return listDistricts(city).includes(textAnswer(answers, 'district'))
    ? {}
    : { district: 'required' }
}

/** Fehler eines Wizard-Schrittes — Atlas-Auswahl und sichtbare Felder. */
export function validateStep(
  step: Parameters<typeof fieldsForStep>[0],
  propertyType: PropertyTypeId | null,
  answers: Answers,
  currentYear?: number,
): FieldErrors {
  const fieldErrors = validateFields(
    fieldsForStep(step, propertyType, answers),
    answers,
    currentYear,
  )
  if (step === 'location') return { ...validateAtlasLocation(answers), ...fieldErrors }
  if (step === 'property' && !propertyType) return { ...fieldErrors, propertyType: 'required' }
  return fieldErrors
}

/** Gesamtprüfung einer Anfrage — dieselben Regeln wie im Browser, für den Server. */
export function validateValuation(
  propertyType: PropertyTypeId,
  answers: Answers,
  currentYear?: number,
): FieldErrors {
  return {
    ...validateStep('location', propertyType, answers, currentYear),
    ...validateFields(PROPERTY_FIELDS[propertyType], answers, currentYear),
    ...validateFields(OCCASION_FIELDS, answers, currentYear),
    ...validateFields(CONTACT_FIELDS, answers, currentYear),
  }
}
