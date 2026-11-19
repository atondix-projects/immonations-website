import type { Metadata } from 'next'
import { hasLocale } from 'next-intl'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { LocalSalePage } from '@/components/site/local-sales/local-sale-page'
import { getLocalSalePageByInternalSlug, LOCAL_SALE_PAGES } from '@/content/local-sales'
import { routing } from '@/i18n/routing'
import { buildLocalSaleData, type LandValueRow } from '@/lib/content/local-sales'
import { getRouteById, isRouteNoindex } from '@/lib/routing/route-catalog'
import { buildMetadata } from '@/lib/seo/metadata'

/**
 * Objektart × Stadt (Runde 3, B2) unter flachen URLs wie /de/haus-verkaufen-nuernberg und
 * /en/sell-house-nuremberg. Die Pfade stehen einzeln in `PATHNAMES`; next-intl schreibt die
 * englische URL auf den internen, deutschen Slug um. Nur die registrierten Slugs existieren.
 */
export const dynamicParams = false

export function generateStaticParams() {
  return LOCAL_SALE_PAGES.flatMap((page) =>
    routing.locales.map((locale) => ({ locale, localSale: page.slugs.de })),
  )
}

type Props = { params: Promise<{ locale: string; localSale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, localSale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  const page = getLocalSalePageByInternalSlug(localSale)
  const routeRecord = page ? getRouteById(`local-sale:${page.id}`) : undefined
  if (!page || !routeRecord) notFound()

  const t = await getTranslations({ locale, namespace: 'LocalSalePage' })
  const tLand = await getTranslations({ locale, namespace: 'LandValuePage' })
  const data = buildLocalSaleData(page, locale, tLand.raw('values.rows') as LandValueRow[])
  const n = (value: number | null) =>
    value === null ? '' : new Intl.NumberFormat(locale === 'de' ? 'de-DE' : 'en-GB').format(value)
  const vars = {
    city: data.cityName,
    type: t(`types.${page.type}.name`),
    plural: t(`types.${page.type}.plural`),
  }

  const description =
    page.type === 'land'
      ? data.landValue
        ? t('metaDescriptionLand', {
            ...vars,
            min: n(data.landValue.min),
            max: n(data.landValue.max),
          })
        : t('metaDescriptionPlain', vars)
      : data.atlas.entries.length
        ? t('metaDescriptionPrices', {
            ...vars,
            low: n(data.atlas.low),
            high: n(data.atlas.high),
            median: n(data.atlas.median),
            buyers: data.buyerProfiles.length ? 'yes' : 'no',
          })
        : data.cityEstimate
          ? t('metaDescriptionEstimate', {
              ...vars,
              estimate: n(data.cityEstimate.perSquareMetre),
              source: data.cityEstimate.source,
            })
          : t('metaDescriptionPlain', vars)

  return buildMetadata({
    locale,
    path: routeRecord.internal,
    localizedPaths: routeRecord.paths,
    title: t('metaTitle', vars),
    description,
    // Bis zur Freigabe (Text + Daten) bleibt die Seite unsichtbar für Suchmaschinen.
    noindex: isRouteNoindex(routeRecord),
  })
}

export default async function LocalSaleRoute({ params }: Props) {
  const { locale, localSale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  setRequestLocale(locale)
  const page = getLocalSalePageByInternalSlug(localSale)
  if (!page) notFound()

  return <LocalSalePage page={page} locale={locale} />
}
