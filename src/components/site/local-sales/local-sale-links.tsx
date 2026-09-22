import { ArrowRight } from 'lucide-react'
import { getTranslations } from 'next-intl/server'
import {
  LOCAL_SALE_CITY_NAMES,
  LOCAL_SALE_PAGES,
  type LocalSaleCity,
  type LocalSaleLocale,
  type LocalSalePage,
} from '@/content/local-sales'
import { Link } from '@/i18n/navigation'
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

  return (
    <nav aria-label={t('cityLinks.title', { city: cityName })} className={className}>
      <p className="text-brand-700 text-[11px] font-semibold tracking-[0.2em] uppercase">
        {excludeId
          ? t('cityLinks.also', { city: cityName })
          : t('cityLinks.title', { city: cityName })}
      </p>
      <ul className={cn('mt-4 grid gap-3', pages.length > 2 ? 'sm:grid-cols-3' : 'sm:grid-cols-2')}>
        {pages.map((page) => (
          <li key={page.id}>
            <Link
              href={{ pathname: '/[localSale]', params: { localSale: page.slugs[locale] } }}
              className="border-border hover:border-brand-700 group flex h-full items-center justify-between gap-4 border bg-white px-4 py-3.5 text-sm font-semibold transition-colors"
            >
              {t(`types.${page.type}.title`, { city: cityName })}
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
