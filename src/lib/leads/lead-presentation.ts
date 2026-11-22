import type { LeadKind, OnOfficeLeadInput } from '@/lib/onoffice/types'

export type LeadRow = readonly [label: string, value: string]

export type LeadSection = {
  readonly title: string
  readonly rows: readonly LeadRow[]
}

const FORM_LABELS: Record<LeadKind, string> = {
  contact: 'Kontaktanfrage',
  valuation: 'Bewertungsanfrage',
  'search-request': 'Suchauftrag',
  referral: 'Tippgeber-Empfehlung',
  handbook: 'Handbuch-Anfrage',
  download: 'Download-Vorlagen',
}

const FIELD_LABELS: Readonly<Record<string, string>> = {
  Name: 'Nachname',
  Email: 'E-Mail',
  Telefon1: 'Telefon',
  contact: 'Kontaktaufnahme',
  privacy: 'Datenschutzhinweise',
  ownerInformed: 'Eigentümer informiert',
  valuationContact: 'Bewertung und Kontakt',
  marketing: 'Newsletter / Marketing',
}

export function leadFormLabel(lead: Pick<OnOfficeLeadInput, 'kind' | 'notes'>): string {
  return lead.notes.Kennzeichnung === 'KI-ASSISTENT' ? 'KI-Rückruf' : FORM_LABELS[lead.kind]
}

export function leadFieldRows(fields: Readonly<Record<string, string | boolean>>): LeadRow[] {
  return Object.entries(fields).flatMap(([key, value]) => {
    const text = typeof value === 'boolean' ? (value ? 'Ja' : 'Nein') : value.trim()
    return text ? [[FIELD_LABELS[key] ?? key, text] as const] : []
  })
}
