import { localizePath } from '@/lib/seo/routes'
import { SITE } from '@/lib/seo/site'
import type { LeadMail } from '../lead-mail'
import {
  confirmationCopy,
  positionTitle,
  type ConfirmationKind,
  type ConfirmationLocale,
} from './copy'
import { renderMailHtml, type MailAssets } from './html'

export type ConfirmationMailInput = {
  readonly kind: ConfirmationKind
  readonly locale: ConfirmationLocale
  readonly to: string
  /** Rohwert aus dem Formular; erscheint nur, wenn er wie ein Name aussieht. */
  readonly name?: string
  readonly requestNumber: string
  readonly receivedAt: Date
  /** Nur bei Bewerbungen: Schlüssel aus `CareersPage.jobs` oder die Initiativbewerbung. */
  readonly position?: string
  /** Antwortadresse, in der Regel das Team-Postfach. */
  readonly replyTo?: string
  readonly assets: MailAssets
}

export type ConfirmationMail = LeadMail & { readonly html: string; readonly preheader: string }

const NAME = /^[\p{L}\p{M}][\p{L}\p{M}'’.-]*(?: [\p{L}\p{M}][\p{L}\p{M}'’.-]*)*$/u
const NAME_MAX = 60

/**
 * Die Adresse im Formular ist ungeprüft: Wer eine fremde einträgt, könnte über uns Mails an
 * Dritte schicken. Deshalb übernimmt die Mail aus dem Formular nur einen Namen, der wie einer
 * aussieht — Buchstaben, Leerzeichen, Apostroph, Punkt, Bindestrich, höchstens 60 Zeichen.
 * Links, Ziffern oder Sonderzeichen ergeben `null`, dann steht dort die neutrale Anrede.
 */
export function safeGreetingName(raw: string | undefined): string | null {
  const name = raw?.normalize('NFC').replace(/\s+/g, ' ').trim()
  if (!name || name.length > NAME_MAX || !NAME.test(name)) return null
  return name
}

function receivedLabel(date: Date, locale: ConfirmationLocale, suffix: string): string {
  const formatted = new Intl.DateTimeFormat(locale === 'en' ? 'en-GB' : 'de-DE', {
    dateStyle: 'long',
    timeStyle: 'short',
    timeZone: 'Europe/Berlin',
  }).format(date)
  return `${formatted}${suffix}`
}

function plainText(parts: {
  title: string
  greeting: string
  paragraphs: readonly string[]
  facts: readonly (readonly [string, string])[]
  note?: string
  stepsHeading: string
  steps: readonly { title: string; text: string }[]
  contactPrompt: string
  why: string
  address: string
  links: readonly { label: string; href: string }[]
}): string {
  return [
    parts.title,
    parts.greeting,
    ...parts.paragraphs,
    parts.facts.map(([label, value]) => `${label}: ${value}`).join('\n'),
    ...(parts.note ? [parts.note] : []),
    [
      parts.stepsHeading,
      ...parts.steps.map((step, index) => `${index + 1}. ${step.title} ${step.text}`),
    ].join('\n'),
    [parts.contactPrompt, `Tel. ${SITE.contact.phoneDisplay}`, SITE.contact.email].join('\n'),
    '--',
    parts.why,
    [parts.address, ...parts.links.map((link) => `${link.label}: ${link.href}`)].join('\n'),
  ].join('\n\n')
}

/**
 * Eingangsbestätigung an den Besucher. Enthält ausschließlich festen Text, die Anfragenummer,
 * den Eingangszeitpunkt und bei Bewerbungen die Stelle aus unserer eigenen Liste — nie
 * Freitext, Objektdaten oder Anhänge aus dem Formular.
 */
export function buildConfirmationMail(input: ConfirmationMailInput): ConfirmationMail {
  const copy = confirmationCopy(input.locale)
  const kind = copy.kinds[input.kind]
  const name = safeGreetingName(input.name)
  const greeting = name ? copy.greeting.replace('{name}', name) : copy.greetingFallback
  const host = new URL(SITE.url).hostname.replace(/^www\./, '')
  const facts: (readonly [string, string])[] = [
    [copy.facts.topic, kind.topic],
    ...(input.kind === 'application' && input.position
      ? [[copy.facts.position, positionTitle(input.position, input.locale)] as const]
      : []),
    [copy.facts.reference, input.requestNumber],
    [copy.facts.received, receivedLabel(input.receivedAt, input.locale, copy.receivedSuffix)],
  ]
  const address = `${SITE.legalName} · ${SITE.address.streetAddress} · ${SITE.address.postalCode} ${SITE.address.addressLocality}`
  const links = [
    {
      label: copy.imprint,
      href: `${SITE.url}/${input.locale}${localizePath('/imprint', input.locale)}`,
    },
    {
      label: copy.privacy,
      href: `${SITE.url}/${input.locale}${localizePath('/privacy', input.locale)}`,
    },
  ]
  const paragraphs = [greeting, kind.text]
  const why = copy.why.replace('{host}', host)

  const html = renderMailHtml({
    lang: input.locale,
    subject: kind.subject,
    preheader: kind.preheader,
    eyebrow: kind.eyebrow,
    title: kind.title,
    paragraphs,
    facts,
    note: kind.note,
    stepsHeading: copy.stepsHeading,
    steps: kind.steps,
    contactPrompt: copy.contactPrompt,
    phone: {
      display: SITE.contact.phoneDisplay,
      href: `tel:${SITE.contact.phone.replace(/\s/g, '')}`,
    },
    email: SITE.contact.email,
    why,
    address,
    links,
    assets: input.assets,
  })

  return {
    to: input.to,
    subject: kind.subject,
    preheader: kind.preheader,
    ...(input.replyTo ? { replyTo: input.replyTo } : {}),
    html,
    text:
      plainText({
        title: kind.title,
        greeting,
        paragraphs: [kind.text],
        facts,
        note: kind.note,
        stepsHeading: copy.stepsHeading,
        steps: kind.steps,
        contactPrompt: copy.contactPrompt,
        why,
        address,
        links,
      }) + '\n',
  }
}
