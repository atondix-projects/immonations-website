import type { LeadKind, OnOfficeLeadInput } from '@/lib/onoffice/types'
import { SITE } from '@/lib/seo/site'
import { leadSourceLines } from './lead-source'

export type LeadMailRow = readonly [label: string, value: string]

export type LeadMailSection = {
  readonly title: string
  readonly rows: readonly LeadMailRow[]
}

export type LeadMail = {
  readonly to: string
  readonly subject: string
  readonly text: string
}

export const SMTP_MAILBOX = /^[^\s<>@,;:"\\()[\]]+@[^\s<>@,;:"\\()[\]]+\.[^\s<>@,;:"\\()[\]]+$/

function configuredMailbox(value: string | undefined): string | undefined {
  const address = value?.trim()
  return address && SMTP_MAILBOX.test(address) ? address : undefined
}

export function leadMailRecipient(env: NodeJS.ProcessEnv = process.env): string {
  return configuredMailbox(env.LEAD_MAIL_TO) ?? SITE.contact.email
}

export function leadAuditMailRecipient(env: NodeJS.ProcessEnv = process.env): string | undefined {
  return configuredMailbox(env.LEAD_AUDIT_MAIL_TO)
}

export function buildLeadNotice(input: { reference: string; to: string }): LeadMail {
  const heading = 'Neue Website-Anfrage'
  return {
    to: input.to,
    subject: heading,
    text: [heading, '', `Referenz: ${input.reference}`, 'Abrechnungsstatus: offen', ''].join('\n'),
  }
}

const LEAD_KIND_LABELS: Record<LeadKind, string> = {
  contact: 'Kontaktanfrage',
  valuation: 'Bewertungsanfrage',
  'search-request': 'Suchauftrag',
  referral: 'Tippgeber-Empfehlung',
  handbook: 'Handbuch-Anfrage',
  download: 'Download-Vorlagen',
}

const FIELD_LABELS: Readonly<Record<string, string>> = {
  Email: 'E-Mail',
  Telefon1: 'Telefon',
  contact: 'Kontaktaufnahme',
  privacy: 'Datenschutzhinweise',
  ownerInformed: 'Eigentümer informiert',
  valuationContact: 'Bewertung und Kontakt',
  marketing: 'Newsletter / Marketing',
}

function fieldRows(fields: Readonly<Record<string, string | boolean>>): LeadMailRow[] {
  return Object.entries(fields).flatMap(([key, value]) => {
    const text = typeof value === 'boolean' ? (value ? 'Ja' : 'Nein') : value.trim()
    return text ? [[FIELD_LABELS[key] ?? key, text] as const] : []
  })
}

export function buildTeamLeadMail(
  to: string,
  reference: string,
  lead: Pick<
    OnOfficeLeadInput,
    'kind' | 'address' | 'notes' | 'estate' | 'consent' | 'locale' | 'source'
  >,
  details?: readonly LeadMailSection[],
): LeadMail {
  const form =
    lead.notes.Kennzeichnung === 'KI-ASSISTENT' ? 'KI-Rückruf' : LEAD_KIND_LABELS[lead.kind]
  const subject = 'Neue Anfrage in onOffice'
  const sections: readonly LeadMailSection[] = [
    { title: 'Kontakt', rows: fieldRows(lead.address) },
    ...(details ?? [
      { title: 'Anfrage', rows: fieldRows(lead.notes) },
      { title: 'Immobilie', rows: fieldRows(lead.estate ?? {}) },
      { title: 'Einwilligungen', rows: fieldRows(lead.consent) },
    ]),
    {
      title: 'Herkunft',
      rows: [
        ['Sprache der Website', lead.locale === 'en' ? 'Englisch' : 'Deutsch'],
        ...leadSourceLines(lead.source),
      ],
    },
  ]
  const body = sections
    .filter((section) => section.rows.length > 0)
    .map((section) =>
      [section.title, ...section.rows.map(([label, value]) => `${label}: ${value}`)].join('\n'),
    )
  return {
    to,
    subject,
    text: [subject, `Formular: ${form}\nReferenz: ${reference}`, ...body].join('\n\n') + '\n',
  }
}
