import de from '../../../messages/de.json'
import type { LeadMailRow, LeadMailSection } from '@/lib/leads/lead-mail'
import type { ValuationEstimate } from './estimate'
import { findDistrictEntry, type ResolvedLocation } from './location'
import { isNoteKey, type PropertyHighlights } from './highlights'
import { CONTACT_FIELDS, OCCASION_FIELDS, PROPERTY_FIELDS } from './fields'
import { visibleFields } from './steps'
import type { Answers, FieldDescriptor, PropertyTypeId } from './types'
import { textAnswer } from './types'

/**
 * Inhalt der Bewertungsanfrage fürs Team — Grundlage für Lead-Mail und PDF.
 *
 * Immer deutsch (das Team liest es), immer serverseitig: Die Atlas-Spanne steht nur
 * hier, nie im Browser (Entscheidung 1.11.2026). Die Beschriftungen kommen aus
 * `messages/de.json`, damit Formular und Unterlage dieselben Wörter benutzen.
 */

export type ReportEstimate =
  | {
      readonly kind: 'range'
      readonly low: number
      readonly mid: number
      readonly high: number
      readonly perSqmLow: number
      readonly perSqmMid: number
      readonly perSqmHigh: number
      readonly area: number
      readonly reliable: boolean
      readonly basis: string
    }
  | { readonly kind: 'unavailable'; readonly reason: string }

/** Eine Aussage, wie sie der Kunde im Formular gesehen hat. */
export type ReportHighlight = { readonly note: boolean; readonly text: string }

export type ValuationReport = {
  readonly receivedAt: Date
  readonly name: string
  /** Objektart und Lage in einer Zeile, etwa „Wohnung · Nürnberg, Gostenhof“. */
  readonly headline: string
  readonly contact: LeadMailSection
  readonly property: LeadMailSection
  readonly occasion: LeadMailSection
  readonly estimate: ReportEstimate
  readonly highlights: readonly ReportHighlight[]
  readonly consent: LeadMailSection
}

export type ValuationReportInput = {
  readonly propertyType: PropertyTypeId
  readonly answers: Answers
  readonly location: ResolvedLocation
  readonly estimate: ValuationEstimate
  readonly highlights: PropertyHighlights | null
  readonly locale: 'de' | 'en'
  readonly receivedAt?: Date
}

const WIZARD = de.ValuationWizard

const UNAVAILABLE_REASONS: Record<
  Extract<ValuationEstimate, { kind: 'unavailable' }>['reason'],
  string
> = {
  'unsupported-type':
    'Für diese Objektart führt der Preisatlas keine Werte. Wert bitte vor Ort einschätzen.',
  'other-location': 'Der Ort liegt außerhalb des Preisatlas. Wert bitte vor Ort einschätzen.',
  'no-district-data': 'Für diesen Stadtteil liegen zur Objektart keine Atlaswerte vor.',
  'missing-area': 'Ohne Wohnfläche keine Spanne. Fläche bitte im Gespräch erfragen.',
}

/** Überschrift für Mail und PDF: Das Team soll wissen, was der Kunde schon gelesen hat. */
export const HIGHLIGHTS_TITLE = 'Im Formular gezeigte Aussagen'

const EUR = new Intl.NumberFormat('de-DE', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
})
const NUMBER = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 1 })

export function formatEuro(value: number): string {
  return EUR.format(value)
}

function lookup(path: string): string | null {
  const value = path
    .split('.')
    .reduce<unknown>(
      (node, key) =>
        node && typeof node === 'object' ? (node as Record<string, unknown>)[key] : undefined,
      WIZARD,
    )
  return typeof value === 'string' ? value : null
}

function fieldLabel(field: FieldDescriptor): string {
  return lookup(`fields.${field.id}.label`) ?? field.id
}

function fieldValue(field: FieldDescriptor, answers: Answers): string {
  const raw = textAnswer(answers, field.id).trim()
  if (raw === '') return ''
  if (field.optionSet) return lookup(`options.${field.optionSet}.${raw}`) ?? raw
  if (field.unit === 'sqm') return `${raw} m²`
  return raw
}

function rowsFor(fields: readonly FieldDescriptor[], answers: Answers): LeadMailRow[] {
  return fields
    .map((field) => [fieldLabel(field), fieldValue(field, answers)] as const)
    .filter(([, value]) => value !== '')
}

function locationLine(location: ResolvedLocation): string {
  return location.kind === 'atlas'
    ? `${location.postcode} ${location.cityName}, ${location.district}`
    : `${location.postcode} ${location.cityName}`
}

function propertySection(input: ValuationReportInput): LeadMailSection {
  const { propertyType, answers, location } = input
  const address = textAnswer(answers, 'propertyAddress').trim()
  return {
    title: 'Immobilie',
    rows: [
      ['Objektart', lookup(`propertyTypes.${propertyType}`) ?? propertyType],
      ...(address ? ([['Adresse', address]] as const) : []),
      ['Lage', locationLine(location)],
      ...rowsFor(visibleFields(PROPERTY_FIELDS[propertyType], answers), answers),
    ],
  }
}

function reportEstimate(input: ValuationReportInput): ReportEstimate {
  const { estimate, location, propertyType } = input
  if (estimate.kind === 'unavailable') {
    return { kind: 'unavailable', reason: UNAVAILABLE_REASONS[estimate.reason] }
  }
  const category = propertyType === 'house' ? 'house' : 'apartment'
  const entry =
    location.kind === 'atlas' ? findDistrictEntry(location.city, location.district, category) : null
  const basis = entry
    ? `Median ${formatEuro(entry.median)}/m² in ${entry.district} aus ${entry.sampleSize} Objekten, angepasst an den Zustand.`
    : 'Stadtteil-Median des Preisatlas, angepasst an den Zustand.'
  return {
    kind: 'range',
    low: estimate.low,
    mid: estimate.mid,
    high: estimate.high,
    perSqmLow: estimate.perSqmLow,
    perSqmMid: estimate.perSqmMid,
    perSqmHigh: estimate.perSqmHigh,
    area: estimate.area,
    reliable: estimate.reliable,
    basis,
  }
}

/** Die Aussagen auf Deutsch — für Lead-Mail, PDF und onOffice-Notiz. */
export function reportHighlights(highlights: PropertyHighlights | null): ReportHighlight[] {
  if (!highlights) return []
  return highlights.keys.map((key) => ({
    note: isNoteKey(key),
    text: (lookup(`highlights.points.${key}`) ?? key)
      .replaceAll('{district}', highlights.district)
      .replaceAll('{city}', highlights.city),
  }))
}

export function buildValuationReport(input: ValuationReportInput): ValuationReport {
  const { answers, location, propertyType } = input
  const name = [textAnswer(answers, 'firstName'), textAnswer(answers, 'lastName')]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(' ')
  const contactFields = CONTACT_FIELDS.filter(
    (field) => field.kind !== 'checkbox' && field.id !== 'propertyAddress',
  )

  return {
    receivedAt: input.receivedAt ?? new Date(),
    name,
    headline: `${lookup(`propertyTypes.${propertyType}`) ?? propertyType} · ${
      location.kind === 'atlas' ? `${location.cityName}, ${location.district}` : location.cityName
    }`,
    contact: {
      title: 'Kontakt',
      rows: [
        ...rowsFor(contactFields, answers),
        ['Sprache der Website', input.locale === 'en' ? 'Englisch' : 'Deutsch'],
      ],
    },
    property: propertySection(input),
    occasion: { title: 'Anlass und Zeitpunkt', rows: rowsFor(OCCASION_FIELDS, answers) },
    estimate: reportEstimate(input),
    highlights: reportHighlights(input.highlights),
    consent: {
      title: 'Einwilligungen',
      rows: [
        ['Bewertung und Kontakt', textAnswer(answers, 'consent') === 'yes' ? 'Ja' : 'Nein'],
        [
          'Newsletter / Marketing',
          textAnswer(answers, 'marketingConsent') === 'yes' ? 'Ja' : 'Nein',
        ],
      ],
    },
  }
}

/** Abschnitte für die Lead-Mail: Kontakt liefert `buildLeadMail` selbst. */
export function reportMailSections(report: ValuationReport): readonly LeadMailSection[] {
  const estimate: LeadMailSection =
    report.estimate.kind === 'range'
      ? {
          title: 'Atlas-Spanne (intern)',
          rows: [
            ['Spanne', `${formatEuro(report.estimate.low)} – ${formatEuro(report.estimate.high)}`],
            ['Mittelwert', formatEuro(report.estimate.mid)],
            [
              'Je m²',
              `${formatEuro(report.estimate.perSqmLow)} – ${formatEuro(report.estimate.perSqmHigh)} bei ${NUMBER.format(report.estimate.area)} m²`,
            ],
            ['Grundlage', report.estimate.basis],
            ...(report.estimate.reliable
              ? []
              : ([
                  ['Hinweis', 'Dünne Datenlage im Stadtteil, Spanne nur als Orientierung.'],
                ] as const)),
          ],
        }
      : { title: 'Atlas-Spanne (intern)', rows: [['Hinweis', report.estimate.reason]] }
  const shown: LeadMailSection = {
    title: HIGHLIGHTS_TITLE,
    rows:
      report.highlights.length > 0
        ? report.highlights.map((item, index) => [`Aussage ${index + 1}`, item.text] as const)
        : [['Hinweis', 'Keine Aussage angezeigt.']],
  }

  return [report.property, report.occasion, estimate, shown, report.consent]
}
