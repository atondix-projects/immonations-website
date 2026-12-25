import { defineRouting } from 'next-intl/routing'
import { PATHNAMES } from './pathnames'

export const routing = defineRouting({
  locales: ['de', 'en'] as const,
  defaultLocale: 'de',
  localePrefix: 'always',
  localeCookie: false,
  // The page metadata and sitemap already publish the canonical language variants.
  alternateLinks: false,
  pathnames: PATHNAMES,
})

export type Locale = (typeof routing.locales)[number]
