import type { Metadata } from 'next'
import { SITE } from './site'
import { routing } from '@/i18n/routing'
import { localizePath } from '@/lib/seo/routes'

const OG_LOCALES: Record<(typeof routing.locales)[number], string> = {
  de: 'de_DE',
  en: 'en_US',
}

type BuildMetadataInput = {
  locale: string
  /** Locale-agnostic canonical path, leading slash. e.g. "/sell/house" */
  path: string
  title: string
  description: string
  /** Override `<title>` template at the route level. Use sparingly. */
  titleTemplate?: string
  /**
   * Render `title` verbatim, bypassing the layout's `%s · Immonation` template. For
   * client-supplied SEO titles that already carry the brand.
   */
  absoluteTitle?: boolean
  /** Override OG image absolute URL. Defaults to the locale-level opengraph-image route handler. */
  image?: string
  noindex?: boolean
  /** Optional per-locale path overrides (used when the URL slug differs by locale). */
  localizedPaths?: Partial<Record<(typeof routing.locales)[number], string>>
  /**
   * Public per-locale paths of a stronger page this one defers to. Canonical and hreflang
   * then point there instead of at this URL (see `CANONICAL_TARGETS` in the route catalog).
   */
  canonicalPaths?: Partial<Record<(typeof routing.locales)[number], string>>
}

/**
 * Title convention: page titles never carry a brand suffix — the layout's template
 * (`BRAND_TITLE_TEMPLATE`) appends it once. A title that names the brand on its own
 * ("Über Immonation", "Das Immonation-Verkaufsarchiv") renders verbatim instead, so the
 * brand appears exactly once either way. `tests/contracts/metadata-titles.test.ts`
 * guards this.
 */
export const BRAND_TITLE_TEMPLATE = `%s · ${SITE.name}`

export function titleNamesBrand(title: string): boolean {
  return title.toLowerCase().includes(SITE.name.toLowerCase())
}

export function withBrand(title: string): string {
  return BRAND_TITLE_TEMPLATE.replace('%s', title)
}

export function buildMetadata(input: BuildMetadataInput): Metadata {
  const {
    locale,
    path,
    title,
    description,
    titleTemplate,
    absoluteTitle,
    image,
    noindex,
    localizedPaths,
    canonicalPaths,
  } = input
  const namesBrand = absoluteTitle || titleNamesBrand(title)
  // A route that defines its own template (the layout) keeps it; only leaf titles go absolute.
  const isAbsolute = absoluteTitle || (namesBrand && !titleTemplate)
  const brandedTitle = namesBrand ? title : withBrand(title)

  const localePath = (loc: string) => {
    const localeKey = loc as (typeof routing.locales)[number]
    const override = canonicalPaths?.[localeKey] ?? localizedPaths?.[localeKey]
    return `/${loc}${override ?? localizePath(path, localeKey)}`.replace(/\/$/, '') || `/${loc}`
  }

  const canonical = `${SITE.url}${localePath(locale)}`
  const ogLocale = OG_LOCALES[locale as keyof typeof OG_LOCALES] ?? 'de_DE'
  const ogImage = image ?? `${SITE.url}/${locale}/opengraph-image`

  const languages: Record<string, string> = {}
  for (const loc of routing.locales) {
    languages[loc] = `${SITE.url}${localePath(loc)}`
  }
  languages['x-default'] = `${SITE.url}${localePath(SITE.defaultLocale)}`

  return {
    metadataBase: new URL(SITE.url),
    title: isAbsolute
      ? { absolute: title }
      : titleTemplate
        ? { default: title, template: titleTemplate }
        : title,
    description,
    alternates: {
      canonical,
      languages,
    },
    openGraph: {
      type: 'website',
      url: canonical,
      title: brandedTitle,
      description,
      siteName: SITE.name,
      locale: ogLocale,
      alternateLocale: Object.values(OG_LOCALES).filter((l) => l !== ogLocale),
      images: [{ url: ogImage, width: 1200, height: 630, alt: brandedTitle }],
    },
    twitter: {
      card: 'summary_large_image',
      site: SITE.twitter,
      title: brandedTitle,
      description,
      images: [ogImage],
    },
    robots: noindex
      ? { index: false, follow: false }
      : { index: true, follow: true, googleBot: { index: true, follow: true } },
  }
}
