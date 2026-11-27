import { createTransport } from 'nodemailer'
import { SMTP_MAILBOX, type LeadMail } from './lead-mail'

export interface LeadMailer {
  send(mail: LeadMail): Promise<void>
}

type Env = NodeJS.ProcessEnv

function smtpMailer(env: Env, from: string | undefined): LeadMailer | null {
  const host = env.LEAD_SMTP_HOST?.trim()
  const port = Number(env.LEAD_SMTP_PORT)
  const user = env.LEAD_SMTP_USER?.trim()
  const pass = env.LEAD_SMTP_PASSWORD
  if (!host || !user || !pass || !from) return null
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

/** Interne Benachrichtigungen an das Team und an Atondix. */
export function createLeadMailer(env: Env = process.env): LeadMailer | null {
  const from = env.LEAD_SMTP_FROM?.trim() || env.LEAD_SMTP_USER?.trim()
  if (!from || !SMTP_MAILBOX.test(from)) return null
  return smtpMailer(env, from)
}

/** `Immonation <anfrage@immonations.de>` oder nur die Adresse. */
const DISPLAY_MAILBOX = /^([^<>"\r\n]{1,60}) <([^<>\s]+)>$/

/**
 * Eingangsbestätigungen an Besucher. Bewusst ein eigener Absender (`LEAD_CONFIRMATION_FROM`)
 * auf der Kundendomain, die beim Versanddienst per SPF/DKIM verifiziert ist. Ohne diesen
 * Absender bleibt der Versand aus — so geht vor der DNS-Freigabe keine Mail mit fremder
 * Absenderdomain an Kunden.
 */
export function createConfirmationMailer(env: Env = process.env): LeadMailer | null {
  const raw = env.LEAD_CONFIRMATION_FROM?.trim()
  if (!raw) return null
  const display = DISPLAY_MAILBOX.exec(raw)
  const address = display ? display[2] : raw
  if (!address || !SMTP_MAILBOX.test(address)) return null
  return smtpMailer(env, display ? `"${display[1]!.trim()}" <${address}>` : address)
}
