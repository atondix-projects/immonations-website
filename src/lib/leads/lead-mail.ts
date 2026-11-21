import { SITE } from '@/lib/seo/site'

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

export function buildLeadNotice(input: {
  reference: string
  channel: 'immonation' | 'atondix'
  to: string
}): LeadMail {
  const heading =
    input.channel === 'immonation' ? 'Neue Anfrage in onOffice' : 'Neue Website-Anfrage'
  const lines = [heading, '', 'Referenz: ' + input.reference]
  if (input.channel === 'atondix') lines.push('Abrechnungsstatus: offen')
  return { to: input.to, subject: heading, text: lines.join('\n') + '\n' }
}
