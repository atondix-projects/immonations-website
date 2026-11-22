import type { OnOfficeLeadInput } from '@/lib/onoffice/types'
import { SITE } from '@/lib/seo/site'
import { leadFieldRows, leadFormLabel, type LeadSection } from './lead-presentation'
import { leadSourceLines } from './lead-source'

export type { LeadRow as LeadMailRow, LeadSection as LeadMailSection } from './lead-presentation'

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

export function buildLeadNotice(input: {
  to: string
  recordId: string
  requestNumber: string
}): LeadMail {
  return {
    to: input.to,
    subject: 'Neue Website-Anfrage',
    text: [
      `onOffice-Datensatznummer: ${input.recordId}`,
      `Website-Anfragenummer: ${input.requestNumber}`,
      'Abrechnungsstatus: offen',
      '',
    ].join('\n'),
  }
}

export function buildTeamLeadMail(
  to: string,
  lead: Pick<
    OnOfficeLeadInput,
    'kind' | 'address' | 'notes' | 'estate' | 'consent' | 'locale' | 'source'
  >,
  details?: readonly LeadSection[],
): LeadMail {
  const form = leadFormLabel(lead)
  const subject = 'Neue Anfrage in onOffice'
  const sections: readonly LeadSection[] = [
    { title: 'Kontakt', rows: leadFieldRows(lead.address) },
    ...(details ?? [
      { title: 'Anfrage', rows: leadFieldRows(lead.notes) },
      { title: 'Immobilie', rows: leadFieldRows(lead.estate ?? {}) },
      { title: 'Einwilligungen', rows: leadFieldRows(lead.consent) },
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
    text: [subject, `Formular: ${form}`, ...body].join('\n\n') + '\n',
  }
}
