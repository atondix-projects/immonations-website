import { onOfficeSalutation } from '@/lib/forms/contact-identity'
import { CONTACT_FIELDS, OCCASION_FIELDS, PROPERTY_FIELDS } from './fields'
import type { ResolvedLocation } from './location'
import { visibleFields } from './steps'
import type { Answers, PropertyTypeId } from './types'
import { textAnswer } from './types'

/**
 * Abbildung der Bewertungsanfrage auf onOffice-Stammdatenfelder.
 *
 * Die Funktion bildet validierte Formulardaten auf den Datensatz ab, der danach
 * ausschließlich serverseitig an den konfigurierten onOffice-Provider geht.
 * PLZ, Ort und Stadtteil kommen aus der aufgelösten Lage (`location.ts`), nicht
 * aus Freitext — bei einer Atlaslage stammen sie aus den Atlasdaten.
 *
 * Anlass, Zeithorizont und die serverseitig berechnete Atlas-Spanne gehören
 * nicht in die Stammdaten, sondern dienen der Lead-Priorisierung — sie landen
 * in `notes`, ebenso die Objektadresse (Freitext). Die
 * Spanne sieht nur das Team, nicht die anfragende Person.
 */

export type OnOfficeLead = {
  /** onOffice-Adressdatensatz. */
  readonly address: Readonly<Record<string, string>>
  /** onOffice-Objektdatensatz. */
  readonly estate: Readonly<Record<string, string>>
  /** Merkmale und Notizen zur Lead-Priorisierung. */
  readonly notes: Readonly<Record<string, string>>
  /** Einwilligungen, getrennt dokumentiert. */
  readonly consent: {
    readonly valuationContact: boolean
    readonly marketing: boolean
  }
}

const OBJEKTART: Record<PropertyTypeId, string> = {
  house: 'haus',
  apartment: 'wohnung',
  land: 'grundstueck',
  'apartment-building': 'zinshaus_renditeobjekt',
  commerce: 'gewerbe',
}

const ZUSTAND: Record<string, string> = {
  'first-occupancy': 'erstbezug',
  renovated: 'saniert',
  maintained: 'gepflegt',
  'needs-renovation': 'renovierungsbeduerftig',
}

/** Nur gesetzte Werte übernehmen — leere Felder erzeugen keinen Stammdateneintrag. */
function put(
  target: Record<string, string>,
  key: string,
  value: string | undefined,
): Record<string, string> {
  if (!value || value.trim() === '') return target
  return { ...target, [key]: value.trim() }
}

/**
 * Kontaktdatensatz. PLZ und Ort beschreiben die Immobilie, nicht den Wohnort
 * der Person — sie stehen deshalb nur im Objektdatensatz.
 */
function buildAddress(answers: Answers): Readonly<Record<string, string>> {
  let address: Record<string, string> = {}
  address = put(address, 'Anrede', onOfficeSalutation(textAnswer(answers, 'salutation').trim()))
  address = put(address, 'Vorname', textAnswer(answers, 'firstName'))
  address = put(address, 'Name', textAnswer(answers, 'lastName'))
  address = put(address, 'Email', textAnswer(answers, 'email'))
  address = put(address, 'Telefon1', textAnswer(answers, 'phone'))
  return address
}

function buildEstate(
  propertyType: PropertyTypeId,
  answers: Answers,
  location: ResolvedLocation,
): Readonly<Record<string, string>> {
  let estate: Record<string, string> = { objektart: OBJEKTART[propertyType] }

  estate = put(estate, 'plz', location.postcode)
  estate = put(estate, 'ort', location.cityName)
  if (location.kind === 'atlas') estate = put(estate, 'regionaler_zusatz', location.district)

  estate = put(estate, 'wohnflaeche', textAnswer(answers, 'livingArea'))
  estate = put(estate, 'nutzflaeche', textAnswer(answers, 'usableArea'))
  estate = put(estate, 'gesamtflaeche', textAnswer(answers, 'totalArea'))
  estate = put(estate, 'grundstuecksflaeche', textAnswer(answers, 'plotArea'))
  estate = put(estate, 'anzahl_zimmer', textAnswer(answers, 'rooms'))
  estate = put(estate, 'anzahl_wohneinheiten', textAnswer(answers, 'units'))
  estate = put(estate, 'baujahr', textAnswer(answers, 'constructionYear'))
  estate = put(estate, 'zustand', ZUSTAND[textAnswer(answers, 'condition')])

  return estate
}

function buildNotes(answers: Answers, onlineRange?: string): Readonly<Record<string, string>> {
  let notes: Record<string, string> = {}
  notes = put(notes, 'anlass', textAnswer(answers, 'occasion'))
  notes = put(notes, 'zeithorizont', textAnswer(answers, 'timing'))
  // Freitext, deshalb nicht in die Objekt-Stammdaten (strasse/hausnummer): Das Team prüft ihn.
  notes = put(notes, 'objektadresse', textAnswer(answers, 'propertyAddress'))
  notes = put(notes, 'online_spanne', onlineRange)
  return notes
}

/**
 * Baut den Datensatz aus den Antworten. Es werden nur Felder berücksichtigt,
 * die für die gewählte Objektart tatsächlich sichtbar waren — Reste einer
 * zuvor gewählten Objektart gelangen nicht in die Übergabe.
 */
export function toOnOfficeLead(
  propertyType: PropertyTypeId,
  answers: Answers,
  location: ResolvedLocation,
  onlineRange?: string,
): OnOfficeLead {
  const allowed = new Set([
    ...OCCASION_FIELDS.map((field) => field.id),
    ...CONTACT_FIELDS.map((field) => field.id),
    ...visibleFields(PROPERTY_FIELDS[propertyType], answers).map((field) => field.id),
  ])

  const scoped = Object.fromEntries(
    Object.entries(answers).filter(([key]) => allowed.has(key)),
  ) as Answers

  return {
    address: buildAddress(scoped),
    estate: buildEstate(propertyType, scoped, location),
    notes: buildNotes(scoped, onlineRange),
    consent: {
      valuationContact: textAnswer(scoped, 'consent') === 'yes',
      marketing: textAnswer(scoped, 'marketingConsent') === 'yes',
    },
  }
}
