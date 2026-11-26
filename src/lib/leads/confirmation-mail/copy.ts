import de from '../../../../messages/de.json'
import en from '../../../../messages/en.json'

/**
 * Formulare, die Besuchern eine Eingangsbestätigung schicken. Downloads fehlen bewusst:
 * Die Datei kommt sofort im Browser, eine Mail brächte nichts Neues.
 */
export const CONFIRMATION_KINDS = [
  'contact',
  'new-build',
  'valuation',
  'search-request',
  'referral',
  'callback',
  'handbook',
  'application',
] as const

export type ConfirmationKind = (typeof CONFIRMATION_KINDS)[number]
export type ConfirmationLocale = 'de' | 'en'

export function isConfirmationKind(value: unknown): value is ConfirmationKind {
  return typeof value === 'string' && (CONFIRMATION_KINDS as readonly string[]).includes(value)
}

type Step = { readonly title: string; readonly text: string }

export type ConfirmationKindCopy = {
  readonly subject: string
  readonly preheader: string
  readonly eyebrow: string
  readonly title: string
  readonly text: string
  readonly topic: string
  readonly steps: readonly Step[]
  readonly note?: string
}

export type ConfirmationCopy = Omit<typeof de.ConfirmationMail, 'kinds'> & {
  readonly kinds: Readonly<Record<ConfirmationKind, ConfirmationKindCopy>>
}

/**
 * Texte kommen aus `messages/{de,en}.json` (Namespace `ConfirmationMail`). Der Versand läuft
 * außerhalb eines Seiten-Requests, deshalb liest das Modul die JSON-Dateien direkt — wie
 * `application-mail.ts`.
 */
const COPY: Readonly<Record<ConfirmationLocale, ConfirmationCopy>> = {
  de: de.ConfirmationMail,
  en: en.ConfirmationMail,
}

export function confirmationCopy(locale: ConfirmationLocale): ConfirmationCopy {
  return COPY[locale]
}

/** Stellentitel in der Sprache der Mail; Initiativbewerbungen haben keinen eigenen Eintrag. */
export function positionTitle(position: string, locale: ConfirmationLocale): string {
  const jobs = (locale === 'en' ? en : de).CareersPage.jobs as Record<string, { title: string }>
  return jobs[position]?.title ?? COPY[locale].initiativePosition
}
