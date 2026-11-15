import type { LeadKind } from '@/lib/onoffice/types'
import { SITE } from '@/lib/seo/site'
import { leadSourceLines, type LeadSource } from './lead-source'

/**
 * Lead-Mail an das Team (Entscheidung 1.11.2026: alle Anfragen an info@immonations.de,
 * zusätzlich onOffice). Diese Datei baut nur die Nachricht — Betreff, Text, HTML und
 * Anhänge. Den Versand übernimmt ein `LeadMailer` (`mailer.ts`), der noch nicht
 * angebunden ist.
 *
 * Die Mail ist immer deutsch: Sie geht ans Team, nicht an die anfragende Person.
 */

export type LeadMailRow = readonly [label: string, value: string]

export type LeadMailSection = {
  readonly title: string
  readonly rows: readonly LeadMailRow[]
}

export type LeadMailAttachment = {
  readonly filename: string
  readonly contentType: string
  readonly content: Uint8Array
}

export type LeadMail = {
  readonly to: string
  readonly replyTo?: string
  readonly subject: string
  readonly text: string
  readonly html: string
  readonly attachments: readonly LeadMailAttachment[]
}

export type LeadMailInput = {
  readonly kind: LeadKind
  /** Überschreibt die Formularbezeichnung, etwa „Neubau-Anfrage“ beim Kontaktformular. */
  readonly label?: string
  readonly locale: 'de' | 'en'
  readonly contact: { readonly name?: string; readonly email?: string; readonly phone?: string }
  readonly sections: readonly LeadMailSection[]
  readonly source?: LeadSource
  readonly attachments?: readonly LeadMailAttachment[]
  readonly receivedAt?: Date
  readonly to?: string
}

/** Abschnitt aus einem Notiz-Datensatz, wie ihn die Routen schon für onOffice bauen. */
export function sectionFromNotes(
  title: string,
  notes: Readonly<Record<string, string>>,
): LeadMailSection {
  return { title, rows: Object.entries(notes).filter(([, value]) => value.trim() !== '') }
}

export const LEAD_KIND_LABELS: Record<LeadKind, string> = {
  contact: 'Kontaktanfrage',
  valuation: 'Bewertungsanfrage',
  'search-request': 'Suchauftrag',
  referral: 'Tippgeber-Empfehlung',
  handbook: 'Handbuch-Anfrage',
  download: 'Download-Vorlagen',
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Empfänger: `LEAD_MAIL_TO` aus der Umgebung, sonst die Impressums-Adresse. */
export function leadMailRecipient(env: NodeJS.ProcessEnv = process.env): string {
  const configured = env.LEAD_MAIL_TO?.trim()
  return configured && EMAIL.test(configured) ? configured : SITE.contact.email
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

/** Kopfzeilen dürfen keine Zeilenumbrüche enthalten (Header-Injection). */
function headerSafe(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim()
}

function formatReceived(date: Date): string {
  return new Intl.DateTimeFormat('de-DE', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Europe/Berlin',
  }).format(date)
}

function contactSection(contact: LeadMailInput['contact']): LeadMailSection {
  const rows: LeadMailRow[] = []
  if (contact.name) rows.push(['Name', contact.name])
  if (contact.email) rows.push(['E-Mail', contact.email])
  if (contact.phone) rows.push(['Telefon', contact.phone])
  return { title: 'Kontakt', rows }
}

function allSections(input: LeadMailInput, received: Date): readonly LeadMailSection[] {
  const meta: LeadMailSection = {
    title: 'Herkunft',
    rows: [
      ['Formular', input.label ?? LEAD_KIND_LABELS[input.kind]],
      ['Sprache der Website', input.locale === 'en' ? 'Englisch' : 'Deutsch'],
      ['Eingegangen', formatReceived(received)],
      ...leadSourceLines(input.source),
    ],
  }
  return [contactSection(input.contact), ...input.sections, meta].filter(
    (section) => section.rows.length > 0,
  )
}

function renderText(heading: string, sections: readonly LeadMailSection[]): string {
  const blocks = sections.map((section) =>
    [
      section.title.toUpperCase(),
      ...section.rows.map(([label, value]) => `${label}: ${value}`),
    ].join('\n'),
  )
  return [heading, '', ...blocks.flatMap((block) => [block, ''])].join('\n').trimEnd() + '\n'
}

function renderHtml(heading: string, sections: readonly LeadMailSection[]): string {
  const body = sections
    .map((section) => {
      const rows = section.rows
        .map(
          ([label, value]) =>
            `<tr><th align="left" style="padding:4px 16px 4px 0;color:#5a6a72;font-weight:600;vertical-align:top;white-space:nowrap">${escapeHtml(label)}</th><td style="padding:4px 0;white-space:pre-wrap">${escapeHtml(value)}</td></tr>`,
        )
        .join('')
      return `<h2 style="margin:24px 0 8px;font-size:15px;color:#0d678a">${escapeHtml(section.title)}</h2><table cellspacing="0" cellpadding="0" style="border-collapse:collapse;font-size:14px">${rows}</table>`
    })
    .join('')
  return `<!doctype html><html lang="de"><body style="margin:0;padding:24px;font-family:Arial,Helvetica,sans-serif;color:#16232a"><h1 style="margin:0;font-size:18px">${escapeHtml(heading)}</h1>${body}</body></html>`
}

export function buildLeadMail(input: LeadMailInput): LeadMail {
  const received = input.receivedAt ?? new Date()
  const label = input.label ?? LEAD_KIND_LABELS[input.kind]
  const who = input.contact.name || input.contact.email || 'ohne Namen'
  const subject = headerSafe(`Website: ${label} – ${who}`)
  const heading = `${label} über die Website`
  const sections = allSections(input, received)
  const replyTo =
    input.contact.email && EMAIL.test(input.contact.email)
      ? headerSafe(input.contact.email)
      : undefined

  return {
    to: input.to ?? leadMailRecipient(),
    ...(replyTo ? { replyTo } : {}),
    subject,
    text: renderText(heading, sections),
    html: renderHtml(heading, sections),
    attachments: input.attachments ?? [],
  }
}
