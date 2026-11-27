import type { Metadata } from 'next'
import { hasLocale } from 'next-intl'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { AlertCircle, ArrowUpRight, Info, Search } from 'lucide-react'
import { routing } from '@/i18n/routing'
import { Link } from '@/i18n/navigation'
import { buildMetadata } from '@/lib/seo/metadata'
import { JsonLd } from '@/components/site/json-ld'
import { breadcrumbList, service } from '@/lib/seo/jsonld'
import { localizePath } from '@/lib/seo/routes'
import { SITE } from '@/lib/seo/site'
import { PageHero } from '@/components/site/templates/page-hero'
import { ReferenceProofRail } from '@/components/site/references/reference-proof-rail'
import { PropertyCard } from '@/components/site/properties/property-card'
import { PropertyMapCard } from '@/components/site/properties/property-map-card'
import { PropertySearch } from '@/components/site/property-search/property-search'
import { resolveOptionLabels } from '@/components/site/property-search/resolve-option-labels'
import { listReferencesForListing } from '@/lib/content/references'
import { loadEstateListings } from '@/lib/onoffice/listings'
import { parseEstateFilter } from '@/lib/property-search/filter'
import { buildPlaces, toSearchableEstate } from '@/lib/property-search/model'

export const dynamic = 'force-dynamic'

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

const CONTAINER = 'mx-auto w-full max-w-[1240px] px-6 lg:px-10'
const EYEBROW = 'text-primary text-[13px] font-semibold uppercase tracking-[0.22em]'
const SECTION_TITLE =
  'max-sm:hyphens-headline font-serif text-4xl font-semibold tracking-[-0.025em] leading-[1.05] text-balance md:text-[58px]'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  const t = await getTranslations({ locale, namespace: 'Home.buy' })
  return buildMetadata({
    locale,
    path: '/buy',
    title: t('metaTitle'),
    description: t('metaDescription'),
  })
}

export default async function BuyPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  setRequestLocale(locale)

  const t = await getTranslations('Home.buy')
  const tHero = await getTranslations('Home.hero')
  const tNav = await getTranslations('Nav')
  const tListing = await getTranslations('PropertyListing')
  const { status: listingStatus, listings } = await loadEstateListings()
  const providerFailed = listingStatus === 'error'
  const providerConfigured = listingStatus !== 'not-configured'
  const initialFilter = parseEstateFilter(await searchParams)
  const searchItems = listings.map(toSearchableEstate)
  const searchPlaces = buildPlaces(listings)
  const optionLabels = await resolveOptionLabels(locale, searchItems, initialFilter)
  const buyPath = localizePath('/buy', locale)
  const pageUrl = `${SITE.url}/${locale}${buyPath}`
  const listingReferences = [
    ...new Map(
      listings
        .flatMap((listing) =>
          listReferencesForListing({ location: listing.location, type: listing.propertyType }),
        )
        .map((reference) => [reference.id, reference]),
    ).values(),
  ]

  return (
    <>
      <JsonLd
        data={[
          breadcrumbList([
            { name: tNav('home'), url: `${SITE.url}/${locale}` },
            {
              name: tNav('buy'),
              url: pageUrl,
            },
          ]),
          service({
            locale,
            url: pageUrl,
            name: t('title'),
            description: t('metaDescription'),
            serviceType: locale === 'de' ? 'Immobilie kaufen' : 'Buy property',
            areaServed: 'Zirndorf, Nurnberg, Furth, Erlangen',
          }),
        ]}
      />

      <PageHero
        eyebrow={tHero('buyer.eyebrow')}
        title={tHero('buyer.title')}
        lede={tHero('buyer.subtitle')}
      />

      <section className="bg-surface-dark border-y border-white/10 py-10 text-white">
        <div className={`${CONTAINER} flex flex-wrap items-center justify-between gap-5`}>
          <div className="flex items-center gap-3 text-sm text-neutral-200">
            <Info className="text-brand-300 size-4" aria-hidden="true" />
            {providerConfigured ? t('providerNotice') : t('providerNotConfigured')}
          </div>
          <span className="font-mono text-xs text-neutral-400">
            {t('liveCount', { count: listings.length })}
          </span>
        </div>
      </section>

      <section id="angebote" className="bg-background scroll-mt-24 py-16 md:py-24">
        <div className={CONTAINER}>
          <div className="mb-12 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_auto] lg:items-start">
            <div className="flex max-w-[760px] flex-col gap-4">
              <span className={EYEBROW}>{t('eyebrow')}</span>
              <h2 className={SECTION_TITLE}>{tListing('overviewTitle')}</h2>
              <p className="text-muted-foreground max-w-[66ch] text-[17px] leading-[1.7] md:text-lg">
                {t('subtitle')}
              </p>
            </div>
            <Link
              href="/search-request"
              className="border-primary text-primary hover:bg-primary inline-flex items-center justify-center gap-3 border px-7 py-4 text-[15px] font-semibold transition-colors hover:text-white"
            >
              {t('ctaSearch')}
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          </div>

          {providerFailed || !providerConfigured ? (
            <div
              data-estate-state={providerFailed ? 'error' : 'not-configured'}
              className="border-border bg-muted/45 border p-7 md:p-10"
            >
              <AlertCircle className="text-brand-700 size-6" aria-hidden="true" />
              <h3 className="mt-5 font-serif text-3xl font-medium tracking-[-0.02em]">
                {t('unavailableTitle')}
              </h3>
              <p className="text-muted-foreground mt-3 max-w-[64ch] leading-relaxed">
                {providerFailed ? t('providerErrorText') : t('providerNotConfiguredText')}
              </p>
            </div>
          ) : listings.length === 0 ? (
            <div data-estate-state="empty" className="border-border bg-muted/45 border p-7 md:p-10">
              <Search className="text-brand-700 size-6" aria-hidden="true" />
              <h3 className="mt-5 font-serif text-3xl font-medium tracking-[-0.02em]">
                {t('emptyTitle')}
              </h3>
              <p className="text-muted-foreground mt-3 max-w-[64ch] leading-relaxed">
                {t('emptyText')}
              </p>
            </div>
          ) : (
            <div data-estate-state="live">
              <PropertySearch
                items={searchItems}
                places={searchPlaces}
                initialFilter={initialFilter}
                labels={optionLabels}
                locale={locale}
                cards={Object.fromEntries(
                  listings.map((listing, index) => [
                    listing.id,
                    <PropertyCard
                      key={listing.id}
                      listing={listing}
                      locale={locale}
                      priority={index === 0}
                    />,
                  ]),
                )}
                mapCards={Object.fromEntries(
                  listings.map((listing) => [
                    listing.id,
                    <PropertyMapCard key={listing.id} listing={listing} locale={locale} />,
                  ]),
                )}
              />
            </div>
          )}
        </div>
      </section>

      <ReferenceProofRail
        references={listingReferences}
        locale={locale}
        eyebrow={t('references.eyebrow')}
        title={t('references.title')}
        text={t('references.text')}
        referenceLabel={t('references.referenceLabel')}
      />

      <section className="border-border bg-muted/55 border-y py-16 md:py-20">
        <div className={`${CONTAINER} grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-center`}>
          <div>
            <p className={EYEBROW}>{tListing('financing.eyebrow')}</p>
            <h2 className="mt-4 max-w-[18ch] font-serif text-3xl leading-[1.12] font-medium tracking-[-0.02em] md:text-[2.8rem]">
              {tListing('financing.title')}
            </h2>
          </div>
          <div>
            <p className="text-muted-foreground max-w-[62ch] text-[17px] leading-[1.75]">
              {tListing('financing.text')}
            </p>
            <Link
              href="/financing"
              className="text-primary mt-5 inline-flex min-h-11 items-center gap-2 font-semibold underline-offset-4 hover:underline"
            >
              {tListing('financing.link')}
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
