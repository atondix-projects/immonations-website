import { createHmac, randomBytes } from 'node:crypto'
import { leadMailRecipient, SMTP_MAILBOX } from '../lead-mail'
import type { LeadMailer } from '../mailer'
import { SITE } from '@/lib/seo/site'
import { buildConfirmationMail } from './build'
import type { ConfirmationKind, ConfirmationLocale } from './copy'
import { handbookAttachment } from './handbook'
import type { MailAssets } from './html'

/** Raster-Logos: Gmail und Outlook zeigen kein SVG. Erzeugt von `pnpm brand:assets`. */
export const MAIL_ASSET_PATHS = {
  logo: '/brand/mail/immonation-logo.png',
  mark: '/brand/mail/immonation-mark.png',
} as const

/**
 * Bilder laden von der Domain, auf der die Website gerade läuft (`NEXT_PUBLIC_SITE_URL`), damit
 * sie auf Staging vor dem Domainumzug nicht ins Leere zeigen. Ohne gültige HTTPS-Adresse gilt
 * die kanonische Domain.
 */
export function mailAssetOrigin(env: NodeJS.ProcessEnv = process.env): string {
  try {
    const url = new URL(env.NEXT_PUBLIC_SITE_URL ?? '')
    if (url.protocol === 'https:') return url.origin
  } catch {
    // fällt auf die kanonische Domain zurück
  }
  return new URL(SITE.url).origin
}

export function mailAssets(origin: string = mailAssetOrigin()): MailAssets {
  return { logo: `${origin}${MAIL_ASSET_PATHS.logo}`, mark: `${origin}${MAIL_ASSET_PATHS.mark}` }
}

/**
 * Die Empfängeradresse ist ungeprüft. Damit niemand über unsere Formulare eine fremde Adresse
 * mit Bestätigungen zuschüttet, geht an dieselbe Adresse höchstens `PER_RECIPIENT` Mails pro
 * `WINDOW_MS`. Der Zähler kennt nur einen Hash der Adresse und lebt im Prozess — wie das
 * Formular-Ratenlimit (ein Container, Entscheidung 2026-11-20).
 */
export const CONFIRMATION_PER_RECIPIENT = 3
export const CONFIRMATION_WINDOW_MS = 24 * 60 * 60 * 1000
const MAX_TRACKED = 10_000

const throttleKey = randomBytes(32)
const sent = new Map<string, number[]>()

function recipientKey(address: string): string {
  return createHmac('sha256', throttleKey).update(address.trim().toLowerCase()).digest('base64url')
}

/** Reserviert einen Versand; `false`, wenn die Adresse ihr Kontingent schon verbraucht hat. */
export function reserveConfirmation(address: string, now: number = Date.now()): boolean {
  const key = recipientKey(address)
  const recent = (sent.get(key) ?? []).filter((at) => now - at < CONFIRMATION_WINDOW_MS)
  if (recent.length >= CONFIRMATION_PER_RECIPIENT) {
    sent.set(key, recent)
    return false
  }
  if (!sent.has(key) && sent.size >= MAX_TRACKED) {
    const oldest = sent.keys().next().value
    if (oldest !== undefined) sent.delete(oldest)
  }
  sent.set(key, [...recent, now])
  return true
}

export function resetConfirmationThrottle(): void {
  sent.clear()
}

export type ConfirmationRequest = {
  readonly kind: ConfirmationKind
  readonly locale: ConfirmationLocale
  readonly to: string | undefined
  readonly name?: string
  readonly requestNumber: string
  readonly position?: string
}

export type ConfirmationResult = 'accepted' | 'failed' | 'disabled' | 'throttled' | 'no-address'

/**
 * Schickt die Eingangsbestätigung, nachdem die Anfrage angenommen wurde. Ein Fehler hier ändert
 * nie die Antwort an den Browser: Die Anfrage ist zu diesem Zeitpunkt schon gespeichert.
 */
export async function sendConfirmation(
  mailer: LeadMailer | null | undefined,
  request: ConfirmationRequest,
  now: Date = new Date(),
): Promise<ConfirmationResult> {
  if (!mailer) return 'disabled'
  const to = request.to?.trim()
  if (!to || !SMTP_MAILBOX.test(to)) return 'no-address'
  if (!reserveConfirmation(to, now.getTime())) return 'throttled'
  try {
    const mail = buildConfirmationMail({
      kind: request.kind,
      locale: request.locale,
      to,
      name: request.name,
      requestNumber: request.requestNumber,
      receivedAt: now,
      position: request.position,
      replyTo: leadMailRecipient(),
      assets: mailAssets(),
    })
    // Der Text der Handbuch-Bestätigung sagt „im Anhang“: ohne lesbare Datei kein Versand.
    const attachments = request.kind === 'handbook' ? [await handbookAttachment()] : []
    // Der Vorschautext steckt schon im HTML; nodemailer bekommt nur die Mailfelder.
    await mailer.send({
      to: mail.to,
      subject: mail.subject,
      text: mail.text,
      html: mail.html,
      ...(mail.replyTo ? { replyTo: mail.replyTo } : {}),
      ...(attachments.length ? { attachments } : {}),
    })
    return 'accepted'
  } catch {
    return 'failed'
  }
}
