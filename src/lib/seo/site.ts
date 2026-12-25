import { routing } from '@/i18n/routing'

export const SITE = {
  /** Kanonische Produktionsdomain (mit www, bestätigt am 2026-09-23) — Basis aller absoluten URLs. */
  url: 'https://www.immonationgmbh.de',
  name: 'Immonation',
  legalName: 'Immonation GmbH',
  /** USt-IdNr. (vom Projektinhaber geliefert 2026-11-26, Prüfziffer gültig). */
  vatId: 'DE341271393',
  googleMapsUrl: 'https://www.google.com/maps?cid=3199252424447906498',
  defaultLocale: routing.defaultLocale,
  locales: routing.locales,
  socials: {
    linkedin: 'https://www.linkedin.com/company/immonation-gmbh',
    instagram: 'https://www.instagram.com/immonationgmbh',
    tiktok: 'https://www.tiktok.com/@immonationgmbh',
    /** Der Kanal trägt ein automatisch vergebenes Handle — es ist das echte. */
    youtube: 'https://www.youtube.com/@immonationgmbh4352',
    facebook: 'https://www.facebook.com/immonationgmbh',
  },
  contact: {
    email: 'info@immonations.de',
    /** E.164 — used for `tel:` hrefs and structured data. */
    phone: '+49 911 21283890',
    /** Local notation — the only form shown to visitors. */
    phoneDisplay: '0911 / 212 838 90',
  },
  address: {
    streetAddress: 'Nürnberger Straße 18',
    postalCode: '90513',
    addressLocality: 'Zirndorf',
    addressCountry: 'DE',
  },
} as const

export function companyImageUrl(locale: string) {
  return `${SITE.url}/${locale}/opengraph-image`
}
