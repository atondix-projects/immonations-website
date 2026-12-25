import type { Metadata } from 'next'
import { companyImageUrl, SITE } from './site'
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
  /** Only the translations which exist (for partially translated dynamic content). */
  availableLocales?: readonly (typeof routing.locales)[number][]
  article?: { publishedTime: string; modifiedTime?: string; authors?: string[] }
  noindex?: boolean
  /** With `noindex`: still let crawlers follow the page's links (`noindex, follow`). */
  followLinks?: boolean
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
    availableLocales = routing.locales,
    article,
    noindex,
    followLinks = false,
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
  const ogImage = image == null ? companyImageUrl(locale) : new URL(image, SITE.url).href

  const languages: Record<string, string> = {}
  for (const loc of availableLocales) {
    languages[loc] = `${SITE.url}${localePath(loc)}`
  }
  languages['x-default'] = languages[SITE.defaultLocale] ?? languages[locale] ?? canonical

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
      ...(article ? { type: 'article' as const, ...article } : { type: 'website' as const }),
      url: canonical,
      title: brandedTitle,
      description,
      siteName: SITE.name,
      locale: ogLocale,
      alternateLocale: availableLocales
        .filter((loc) => loc !== locale)
        .map((loc) => OG_LOCALES[loc]),
      // Custom covers have their own aspect ratio; only the generated card is 1200 × 630.
      images: [
        { url: ogImage, ...(!image ? { width: 1200, height: 630 } : {}), alt: brandedTitle },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: brandedTitle,
      description,
      images: [{ url: ogImage, alt: brandedTitle }],
    },
    robots: noindex
      ? { index: false, follow: followLinks }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            'max-image-preview': 'large',
            'max-snippet': -1,
            'max-video-preview': -1,
          },
        },
  }
}
