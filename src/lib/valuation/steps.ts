import { CONTACT_FIELDS, OCCASION_FIELDS, OTHER_LOCATION_FIELDS, PROPERTY_FIELDS } from './fields'
import { OTHER_CITY } from './location'
import type { Answers, FieldDescriptor, PropertyTypeId, WizardStepId } from './types'
import { textAnswer } from './types'

/**
 * Auflösung der Schritte auf konkrete Feldlisten.
 *
 * Sichtbarkeit wird immer gegen die *aktuellen* Antworten berechnet. Alles,
 * was validiert oder übergeben wird, leitet sich aus diesen Funktionen ab —
 * ein ausgeblendetes Pflichtfeld darf den Abschluss nie blockieren.
 */

/** Behält nur Felder, deren Bedingung zu den aktuellen Antworten passt. */
export function visibleFields(
  fields: readonly FieldDescriptor[],
  answers: Answers,
): readonly FieldDescriptor[] {
  return fields.filter((field) => field.visibleWhen?.(answers) ?? true)
}

/**
 * Sichtbare Felder eines Schrittes. Stadt/Stadtteil und Objektart sind
 * eigene Weichen (Atlas-Auswahl bzw. Kacheln) und stehen nicht in dieser Liste.
 */
export function fieldsForStep(
  step: WizardStepId,
  propertyType: PropertyTypeId | null,
  answers: Answers,
): readonly FieldDescriptor[] {
  if (step === 'location') {
    return textAnswer(answers, 'atlasCity') === OTHER_CITY
      ? visibleFields(OTHER_LOCATION_FIELDS, answers)
      : []
  }
  if (step === 'occasion') return visibleFields(OCCASION_FIELDS, answers)
  if (step === 'result') return visibleFields(CONTACT_FIELDS, answers)
  return propertyType ? visibleFields(PROPERTY_FIELDS[propertyType], answers) : []
}
