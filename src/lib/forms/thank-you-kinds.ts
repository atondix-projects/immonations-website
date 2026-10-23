import type { ContactTopic } from '@/lib/forms/contact-topics'

/**
 * Every form ends on its own thank-you page (`/de/danke/<slug>`, `/en/thank-you/<slug>`).
 * The pages are noindex; their stable URLs are the later GA4 conversion points, so a slug
 * never changes once live. next-intl does not translate param values — callers pass
 * `THANK_YOU_KINDS[kind][locale]` themselves (see `thankYouHref`).
 */
export const THANK_YOU_KINDS = {
  valuation: { de: 'bewertung', en: 'valuation' },
  'search-request': { de: 'suchauftrag', en: 'search-request' },
  handbook: { de: 'handbuch', en: 'handbook' },
  contact: { de: 'kontakt', en: 'contact' },
  'new-build': { de: 'neubau', en: 'new-build' },
  career: { de: 'karriere', en: 'career' },
} as const satisfies Record<string, Record<'de' | 'en', string>>

export type ThankYouKind = keyof typeof THANK_YOU_KINDS
type ThankYouLocale = 'de' | 'en'

export const THANK_YOU_KIND_KEYS = Object.keys(THANK_YOU_KINDS) as ThankYouKind[]

export function thankYouKindFromSlug(locale: ThankYouLocale, slug: string): ThankYouKind | null {
  return THANK_YOU_KIND_KEYS.find((kind) => THANK_YOU_KINDS[kind][locale] === slug) ?? null
}

export function thankYouHref(kind: ThankYouKind, locale: string) {
  const slugLocale: ThankYouLocale = locale === 'en' ? 'en' : 'de'
  return {
    pathname: '/thank-you/[kind]' as const,
    params: { kind: THANK_YOU_KINDS[kind][slugLocale] },
  }
}

/**
 * Contact-form topics with a page of their own. `buy` stays on `contact` on purpose: it also
 * carries `?property=` listing enquiries, which are not search requests.
 */
const CONTACT_TOPIC_THANK_YOU: Partial<Record<ContactTopic, ThankYouKind>> = {
  'new-build': 'new-build',
  career: 'career',
}

export function thankYouKindForContactTopic(topic: unknown): ThankYouKind {
  return (typeof topic === 'string' && CONTACT_TOPIC_THANK_YOU[topic as ContactTopic]) || 'contact'
}
