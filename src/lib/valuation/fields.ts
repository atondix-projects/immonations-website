import type { FieldDescriptor, PropertyTypeId } from './types'

/**
 * Felddefinitionen der Bewertungsstrecke.
 *
 * Bewusst schlank: Lage, Art, Fläche, Zimmer, Baujahr und Zustand genügen für
 * die Ergebnis-Spanne. Alles Weitere — Etage, Vermietung, Ausstattung — klären
 * wir im kostenlosen Vor-Ort-Termin, nicht im Formular.
 *
 * Stadt und Stadtteil stammen aus dem Preisatlas und werden in `location.ts`
 * geprüft; die Felder hier decken nur den Weg „anderer Ort“ ab.
 */

// ---------------------------------------------------------------------------
// Schritt „Lage“ — nur für Orte außerhalb des Preisatlas
// ---------------------------------------------------------------------------

export const OTHER_LOCATION_FIELDS: readonly FieldDescriptor[] = [
  { id: 'postcode', kind: 'postcode', status: 'required', span: 'half' },
  { id: 'city', kind: 'text', status: 'required', maxLength: 80, span: 'half' },
]

// ---------------------------------------------------------------------------
// Schritt „Objekt“ — je Objektart
// ---------------------------------------------------------------------------

const constructionYear: FieldDescriptor = {
  id: 'constructionYear',
  kind: 'number',
  status: 'required',
  unit: 'year',
  min: 1500,
  span: 'half',
}

const condition: FieldDescriptor = {
  id: 'condition',
  kind: 'choice',
  status: 'required',
  optionSet: 'condition',
  span: 'full',
}

const livingArea: FieldDescriptor = {
  id: 'livingArea',
  kind: 'number',
  status: 'required',
  unit: 'sqm',
  min: 10,
  max: 2000,
  span: 'half',
}

const rooms: FieldDescriptor = {
  id: 'rooms',
  kind: 'number',
  status: 'required',
  min: 1,
  max: 50,
  span: 'half',
}

export const PROPERTY_FIELDS: Record<PropertyTypeId, readonly FieldDescriptor[]> = {
  house: [
    livingArea,
    { id: 'plotArea', kind: 'number', status: 'optional', unit: 'sqm', min: 1, span: 'half' },
    rooms,
    constructionYear,
    condition,
  ],
  apartment: [livingArea, rooms, constructionYear, condition],
  land: [{ id: 'plotArea', kind: 'number', status: 'required', unit: 'sqm', min: 1, span: 'half' }],
  'apartment-building': [
    { id: 'totalArea', kind: 'number', status: 'required', unit: 'sqm', min: 10, span: 'half' },
    { id: 'units', kind: 'number', status: 'required', unit: 'count', min: 2, span: 'half' },
    constructionYear,
    condition,
  ],
  // „Nutzfläche“ statt „Wohnfläche“ — nur beim Gewerbe.
  commerce: [
    { id: 'usableArea', kind: 'number', status: 'required', unit: 'sqm', min: 10, span: 'half' },
    constructionYear,
    condition,
  ],
}

// ---------------------------------------------------------------------------
// Schritt „Anlass & Zeitpunkt“
// ---------------------------------------------------------------------------

export const OCCASION_FIELDS: readonly FieldDescriptor[] = [
  { id: 'occasion', kind: 'choice', status: 'required', optionSet: 'occasion', span: 'full' },
  { id: 'timing', kind: 'choice', status: 'required', optionSet: 'timing', span: 'full' },
]

// ---------------------------------------------------------------------------
// Schritt „Ergebnis“ — Kontaktformular unter der Spanne
// ---------------------------------------------------------------------------

export const CONTACT_FIELDS: readonly FieldDescriptor[] = [
  { id: 'firstName', kind: 'text', status: 'required', maxLength: 80, span: 'half' },
  { id: 'lastName', kind: 'text', status: 'required', maxLength: 80, span: 'half' },
  { id: 'email', kind: 'email', status: 'required', maxLength: 160, span: 'half' },
  { id: 'phone', kind: 'tel', status: 'optional', maxLength: 40, span: 'half' },
  // Pflicht-Einwilligung für Bewertung/Kontakt — nie vorangekreuzt.
  { id: 'consent', kind: 'checkbox', status: 'required', span: 'full' },
  // Marketing strikt getrennt, optional, ohne Kopplung an die Pflicht-Einwilligung.
  { id: 'marketingConsent', kind: 'checkbox', status: 'optional', span: 'full' },
]
