import type { MetadataRoute } from 'next'
import { listAllPublishedPosts as listAllPosts, type PostSummary } from '@/lib/content/blog'
import { routing } from '@/i18n/routing'
import { listIndexableRoutes } from '@/lib/routing/route-catalog'
import { localizePath } from '@/lib/seo/routes'
import { SITE } from '@/lib/seo/site'
import { createOnOfficeProvider } from '@/lib/onoffice/provider'

export const dynamic = 'force-dynamic'

type LocaleKey = (typeof routing.locales)[number]
type SitemapEntry = MetadataRoute.Sitemap[number]
type LocalizedPaths = Partial<Record<LocaleKey, string>>

const LOCALES = routing.locales as readonly LocaleKey[]

function absoluteUrl(locale: LocaleKey, path: string) {
  return `${SITE.url}/${locale}${path}`.replace(/\/+$/, '')
}

/**
 * One `<url>` per locale that actually exists, each carrying the full hreflang set — Google
 * only honours sitemap hreflang when every listed variant is itself a `<loc>` that names the
 * others. Locales missing from `paths` (an untranslated post) get neither a URL nor an
 * alternate. `x-default` mirrors `buildMetadata`: the default locale, or the sole variant.
 */
function localizedEntries(
  paths: LocalizedPaths,
  opts: Pick<SitemapEntry, 'lastModified' | 'changeFrequency' | 'priority'> = {},
): SitemapEntry[] {
  const languages: Record<string, string> = {}
  for (const locale of LOCALES) {
    const path = paths[locale]
    if (path !== undefined) languages[locale] = absoluteUrl(locale, path)
  }

  const variants = LOCALES.filter((locale) => languages[locale] !== undefined)
  const fallback = variants[0]
  if (!fallback) return []
  languages['x-default'] = languages[SITE.defaultLocale] ?? languages[fallback]!

  return variants.map((locale) => ({
    url: languages[locale]!,
    ...opts,
    alternates: { languages },
  }))
}

function allLocales(path: (locale: LocaleKey) => string): LocalizedPaths {
  return Object.fromEntries(LOCALES.map((locale) => [locale, path(locale)]))
}

function catalogEntries() {
  // No `lastModified`: the catalog carries no edit dates, and stamping every page with the
  // request time teaches crawlers to ignore lastmod for the whole sitemap.
  return listIndexableRoutes().flatMap((routeRecord) => {
    const locales = routeRecord.indexableLocales ?? LOCALES
    const paths = Object.fromEntries(locales.map((locale) => [locale, routeRecord.paths[locale]]))
    return localizedEntries(paths, {
      changeFrequency: routeRecord.changefreq,
      priority: routeRecord.priority,
    })
  })
}

async function postEntries() {
  const groups = new Map<string, PostSummary[]>()
  for (const post of await listAllPosts()) {
    const groupKey = post.translationKey ?? `${post.locale}:${post.slug}`
    groups.set(groupKey, [...(groups.get(groupKey) ?? []), post])
  }

  return [...groups.values()].flatMap((group) => {
    const paths: LocalizedPaths = {}
    for (const post of group) {
      paths[post.locale] = localizePath('/blog/[slug]', post.locale).replace('[slug]', post.slug)
    }
    const newest = Math.max(...group.map((post) => +new Date(post.date)))

    return localizedEntries(paths, {
      changeFrequency: 'monthly',
      priority: 0.6,
      lastModified: Number.isNaN(newest) ? undefined : new Date(newest),
    })
  })
}

async function estateEntries() {
  const provider = createOnOfficeProvider()
  if (!provider) return []

  try {
    const estates = await provider.listEstates()
    return estates.flatMap((estate) =>
      localizedEntries(
        allLocales((locale) =>
          localizePath('/properties/[slug]', locale).replace('[slug]', estate.slug),
        ),
        {
          changeFrequency: 'daily',
          priority: 0.8,
          lastModified: estate.updatedAt ? new Date(estate.updatedAt) : undefined,
        },
      ),
    )
  } catch (error) {
    // The rest of the sitemap must still ship when onOffice is down.
    console.error('Sitemap: onOffice estates unavailable; omitting property pages', error)
    return []
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [posts, estates] = await Promise.all([postEntries(), estateEntries()])

  const seen = new Set<string>()
  return [...catalogEntries(), ...posts, ...estates].filter((entry) => {
    if (seen.has(entry.url)) return false
    seen.add(entry.url)
    return true
  })
}
