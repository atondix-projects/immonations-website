import { Buffer } from 'node:buffer'
import { createTransport } from 'nodemailer'
import type { LeadMail } from './lead-mail'

export interface LeadMailer {
  send(mail: LeadMail): Promise<void>
}

const SMTP_MAILBOX = /^[^\s<>@,;]+@[^\s<>@,;]+\.[^\s<>@,;]+$/

/** Ausschließlich vom Server aufgerufen. Ohne SMTP-Konfiguration bleibt onOffice allein aktiv. */
export function createLeadMailer(env: NodeJS.ProcessEnv = process.env): LeadMailer | null {
  const host = env.LEAD_SMTP_HOST?.trim()
  const port = Number(env.LEAD_SMTP_PORT)
  const user = env.LEAD_SMTP_USER?.trim()
  const pass = env.LEAD_SMTP_PASSWORD
  const from = env.LEAD_SMTP_FROM?.trim() || user
  if (!host || !user || !pass || !from || !SMTP_MAILBOX.test(from)) return null
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    return null
  }

  const secure = port === 465
  const transport = createTransport({
    host,
    port,
    secure,
    requireTLS: !secure,
    auth: { user, pass },
    disableFileAccess: true,
    disableUrlAccess: true,
    maxRecipients: 1,
  })

  return {
    async send(mail) {
      await transport.sendMail({
        from,
        to: mail.to,
        replyTo: mail.replyTo,
        subject: mail.subject,
        text: mail.text,
        html: mail.html,
        attachments: mail.attachments.map((attachment) => ({
          ...attachment,
          content: Buffer.from(attachment.content),
        })),
        signal: AbortSignal.timeout(15_000),
      })
    },
  }
}
