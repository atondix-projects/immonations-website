import { ArrowRight } from 'lucide-react'
import type { ComponentProps } from 'react'
import { getTranslations } from 'next-intl/server'
import {
  LOCAL_SALE_CITY_NAMES,
  LOCAL_SALE_PAGES,
  getLocalSalePage,
  type LocalSaleCity,
  type LocalSaleLocale,
  type LocalSalePage,
  type LocalSaleType,
} from '@/content/local-sales'
import { Link } from '@/i18n/navigation'
import type { StaticPathname } from '@/i18n/pathnames'
import { listLocations } from '@/lib/content/cockpit/locations'
import { PUBLISHED_LOCAL_SALES } from '@/lib/routing/route-catalog'
import { cn } from '@/lib/utils'

/** Veröffentlichte lokale Verkaufsseiten einer Stadt, optional ohne die aktuelle Seite. */
export function listPublishedLocalSales(city: string, excludeId?: LocalSalePage['id']) {
  return LOCAL_SALE_PAGES.filter(
    (page) =>
      page.city === city && page.id !== excludeId && PUBLISHED_LOCAL_SALES.includes(page.id),
  )
}

/**
 * Cluster-Verlinkung (Runde 3, B3): Stadtseite ↔ Objektart-Seiten dieser Stadt. Rendert nur
 * veröffentlichte Seiten, damit keine Links auf `noindex`-Entwürfe zeigen.
 */
export async function LocalSaleLinks({
  city,
  locale,
  excludeId,
  className,
}: {
  city: string
  locale: LocalSaleLocale
  excludeId?: LocalSalePage['id']
  className?: string
}) {
  const pages = listPublishedLocalSales(city, excludeId)
  if (pages.length === 0) return null

  const t = await getTranslations('LocalSalePage')
  const cityName = LOCAL_SALE_CITY_NAMES[city as LocalSaleCity][locale]
  const label = excludeId
    ? t('cityLinks.also', { city: cityName })
    : t('cityLinks.title', { city: cityName })

  return (
    <LinkList
      label={label}
      className={className}
      links={pages.map((page) => ({
        ...toLinkItem(page),
        text: t(`types.${page.type}.title`, { city: cityName }),
      }))}
    />
  )
}

/**
 * Dieselbe Objektart in den anderen Städten. Verlinkt auch die Städte ohne eigene Stadtseite
 * (Forchheim), die sonst keinen internen Link auf ihre Objektart-Seiten hätten.
 */
export async function LocalSaleTypeLinks({
  type,
  locale,
  excludeId,
  label,
  className,
}: {
  type: LocalSaleType
  locale: LocalSaleLocale
  /** Die aktuelle Seite; fehlt auf Seiten außerhalb der lokalen Verkaufsseiten. */
  excludeId?: LocalSalePage['id']
  /** Überschrift der Liste; Standard: „… in anderen Städten". */
  label?: string
  className?: string
}) {
  const pages = LOCAL_SALE_PAGES.filter(
    (page) =>
      page.type === type && page.id !== excludeId && PUBLISHED_LOCAL_SALES.includes(page.id),
  )
  if (pages.length === 0) return null

  const t = await getTranslations('LocalSalePage')
  return (
    <LinkList
      label={label ?? t('typeLinks.title', { type: t(`types.${type}.name`) })}
      className={className}
      links={pages.map((page) => ({
        ...toLinkItem(page),
        text: t(`types.${page.type}.title`, { city: LOCAL_SALE_CITY_NAMES[page.city][locale] }),
      }))}
    />
  )
}

/**
 * Stadt-Hubs (`/standorte/<stadt>`) als Linkleiste — für Leitfäden ohne eigene lokale
 * Verkaufsseiten, etwa Mehrfamilienhaus (Kundenbrief 17.11.2026, TASK-16).
 */
export async function LocationHubLinks({
  locale,
  label,
  className,
}: {
  locale: LocalSaleLocale
  label: string
  className?: string
}) {
  return (
    <LinkList
      label={label}
      className={className}
      links={(await listLocations(locale)).map((location) => ({
        key: location.slug,
        href: { pathname: '/locations/[slug]', params: { slug: location.slug } },
        text: LOCAL_SALE_CITY_NAMES[location.slug as LocalSaleCity]?.[locale] ?? location.name,
      }))}
    />
  )
}

type LinkItem = { key: string; href: ComponentProps<typeof Link>['href']; text: string }

function toLinkItem(page: LocalSalePage) {
  return { key: page.id, href: page.internal as StaticPathname }
}

export async function getPublishedLocalSaleLinks(
  ids: readonly LocalSalePage['id'][],
  locale: LocalSaleLocale,
) {
  if (ids.length === 0) return []
  const t = await getTranslations({ locale, namespace: 'LocalSalePage' })

  return ids.flatMap((id) => {
    const page = getLocalSalePage(id)
    if (!page || !PUBLISHED_LOCAL_SALES.includes(id)) return []

    return [
      {
        href: toLinkItem(page).href,
        label: t(`types.${page.type}.title`, { city: LOCAL_SALE_CITY_NAMES[page.city][locale] }),
      },
    ]
  })
}

function LinkList({
  label,
  links,
  className,
}: {
  label: string
  links: readonly LinkItem[]
  className?: string
}) {
  return (
    <nav aria-label={label} className={className}>
      <p className="text-brand-700 text-[11px] font-semibold tracking-[0.2em] uppercase">{label}</p>
      <ul className={cn('mt-4 grid gap-3', links.length > 2 ? 'sm:grid-cols-3' : 'sm:grid-cols-2')}>
        {links.map(({ key, href, text }) => (
          <li key={key}>
            <Link
              href={href}
              className="border-border hover:border-brand-700 group flex h-full items-center justify-between gap-4 border bg-white px-4 py-3.5 text-sm font-semibold transition-colors"
            >
              {text}
              <ArrowRight
                className="text-brand-700 size-4 shrink-0 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
