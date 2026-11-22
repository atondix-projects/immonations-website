import { createTransport } from 'nodemailer'
import { SMTP_MAILBOX, type LeadMail } from './lead-mail'

export interface LeadMailer {
  send(mail: LeadMail): Promise<void>
}

export function createLeadMailer(env: NodeJS.ProcessEnv = process.env): LeadMailer | null {
  const host = env.LEAD_SMTP_HOST?.trim()
  const port = Number(env.LEAD_SMTP_PORT)
  const user = env.LEAD_SMTP_USER?.trim()
  const pass = env.LEAD_SMTP_PASSWORD
  const from = env.LEAD_SMTP_FROM?.trim() || user
  if (!host || !user || !pass || !from || !SMTP_MAILBOX.test(from)) return null
  if (!Number.isInteger(port) || port < 1 || port > 65535) return null

  const secure = port === 465
  const transport = createTransport({
    host,
    port,
    secure,
    requireTLS: !secure,
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
    auth: { user, pass },
    disableFileAccess: true,
    disableUrlAccess: true,
    maxRecipients: 1,
  })

  return {
    async send({ attachments, replyTo, ...mail }) {
      await transport.sendMail({
        ...mail,
        from,
        ...(replyTo && SMTP_MAILBOX.test(replyTo) ? { replyTo } : {}),
        ...(attachments?.length
          ? {
              attachments: attachments.map((attachment) => ({
                filename: attachment.filename,
                content: Buffer.from(attachment.content),
                contentType: attachment.contentType,
              })),
            }
          : {}),
      })
    },
  }
}
