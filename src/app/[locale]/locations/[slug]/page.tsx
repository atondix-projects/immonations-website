import { getManagedTree } from '@/lib/content/cockpit/server'
import type { Metadata } from 'next'
import { Check } from 'lucide-react'
import { hasLocale } from 'next-intl'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { ContactBooking } from '@/components/site/home/contact-booking'
import { PremiumMarketing } from '@/components/site/home/premium-marketing'
import { LocalSalesProcess } from '@/components/site/locations/local-sales-process'
import { JsonLd } from '@/components/site/json-ld'
import { KleeblattSealBox } from '@/components/site/kleeblatt/kleeblatt-seal-box'
import { CtaBand } from '@/components/site/templates/cta-band'
import { FaqSection } from '@/components/site/templates/faq-section'
import { PageHero } from '@/components/site/templates/page-hero'
import { SoldVideoReel } from '@/components/site/sold/sold-video-reel'
import { HandoverPolaroidWall } from '@/components/site/handover/handover-polaroid-wall'
import { TestimonialSpotlight } from '@/components/site/testimonial-spotlight'
import { LocalSaleLinks } from '@/components/site/local-sales/local-sale-links'
import { ReferenceContextSection } from '@/components/site/references/reference-context-section'
import {
  featuredLocationReferences,
  isLocationWithSalesContent,
} from '@/content/locations/featured-references'
import { Link } from '@/i18n/navigation'
import { routing } from '@/i18n/routing'
import { getLocation, listAllLocations } from '@/lib/content/cockpit/locations'
import { listLocalizedReferences, listReferencesByCity } from '@/lib/content/cockpit/references'
import { isDistrictCity, listCityDistricts } from '@/lib/content/districts'
import { listSoldVideosByLocation } from '@/lib/content/sold-videos'
import { listHandoverPolaroidsByLocation } from '@/lib/content/handover-polaroids'
import { storyForLocation } from '@/lib/content/testimonials'
import { listIndexableRoutes } from '@/lib/routing/route-catalog'
import { breadcrumbList, faqPage, itemList, service } from '@/lib/seo/jsonld'
import { buildMetadata } from '@/lib/seo/metadata'
import { localizePath } from '@/lib/seo/routes'
import { SITE as SITE_FALLBACK } from '@/lib/seo/site'

export const dynamic = 'force-dynamic'

export function generateStaticParams() {
  return listAllLocations().map(({ locale, slug }) => ({ locale, slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}): Promise<Metadata> {
  const { locale, slug } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  const location = await getLocation(locale, slug)
  if (!location) return {}

  return buildMetadata({
    locale,
    path: `/locations/${slug}`,
    title: location.metaTitle,
    description: location.description,
    localizedPaths: {
      de: localizePath('/locations/[slug]', 'de').replace('[slug]', slug),
      en: localizePath('/locations/[slug]', 'en').replace('[slug]', slug),
    },
  })
}

export default async function LocationPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}) {
  const { locale, slug } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  setRequestLocale(locale)
  const location = await getLocation(locale, slug)
  if (!location) notFound()
  const SITE = await getManagedTree('site', 'de', SITE_FALLBACK)

  const indexableRouteIds = new Set(listIndexableRoutes(locale).map((route) => route.id))
  const districts = isDistrictCity(slug)
    ? listCityDistricts(slug, locale).filter(({ slug: district }) =>
        indexableRouteIds.has(`district:${slug}:${district}`),
      )
    : []

  const nav = await getTranslations('Nav')
  const t = await getTranslations('LocationDetailPage')
  const isZirndorf = slug === 'zirndorf'
  const city = { city: slug === 'nuernberg' && locale === 'en' ? 'Nuremberg' : location.name }
  const sales = isZirndorf
    ? {
        lede: t('zirndorfPilot.lede'),
        contact: t('zirndorfPilot.contact'),
        references: t('zirndorfPilot.references'),
        processTitle: t('zirndorfPilot.processTitle'),
        processLede: t('zirndorfPilot.processLede'),
        marketingTitle: t('zirndorfPilot.marketingTitle'),
        marketingLede: t('zirndorfPilot.marketingLede'),
        bookingTitle: t('zirndorfPilot.bookingTitle'),
        bookingText: t('zirndorfPilot.bookingText'),
      }
    : isLocationWithSalesContent(slug)
      ? {
          lede: t(`localSales.${slug}.lede`),
          contact: t('localSales.contact', city),
          references: t('localSales.references', city),
          processTitle: t('localSales.processTitle', city),
          processLede: t(`localSales.${slug}.processLede`),
          marketingTitle: t('localSales.marketingTitle', city),
          marketingLede: t(`localSales.${slug}.marketingLede`),
          bookingTitle: t('localSales.bookingTitle', city),
          bookingText: t(`localSales.${slug}.bookingText`),
        }
      : null
  const soldT = await getTranslations('SoldVideos')
  const soldVideos = listSoldVideosByLocation(slug)
  const handoverT = await getTranslations('HandoverPolaroids')
  const handoverPolaroids = listHandoverPolaroidsByLocation(slug)
  const referenceRecords = await listReferencesByCity(slug)
  const referenceItems = (await listLocalizedReferences(locale)).filter((item) =>
    referenceRecords.some((record) => record.id === item.id),
  )
  const featuredReferences = featuredLocationReferences(slug).flatMap((id) => {
    const item = referenceItems.find((reference) => reference.id === id)
    return item && indexableRouteIds.has(`reference:${id}`) ? [item] : []
  })
  // Verkaufsgeschichte aus genau dieser Stadt; zu Fürth liegt bisher keine
  // freigegebene vor, dort bleibt die Sektion aus. Schwabach zeigt Sandra
  // Börschlein, Zirndorf Markus Burkhardt.
  const storyId = storyForLocation(slug)
  const path = localizePath('/locations/[slug]', locale).replace('[slug]', slug)
  const url = `${SITE.url}/${locale}${path}`

  return (
    <article className="bg-background">
      <JsonLd
        data={[
          breadcrumbList([
            { name: nav('home'), url: `${SITE.url}/${locale}` },
            {
              name: t('hub'),
              url: `${SITE.url}/${locale}${localizePath('/locations', locale)}`,
            },
            { name: location.name, url },
          ]),
          service({
            locale,
            url,
            name: location.title,
            description: location.description,
            serviceType: t('serviceType'),
            areaServed: location.name,
          }),
          itemList(
            referenceItems.map((item) => ({
              name: item.title,
              description: `${item.type}, ${item.location}`,
              image: `${SITE.url}${item.image}`,
              url: `${SITE.url}/${locale}${localizePath(`/references/${item.id}`, locale)}`,
            })),
          ),
          faqPage(location.faq),
        ]}
      />

      <PageHero
        eyebrow={t('eyebrow')}
        title={location.title}
        lede={sales?.lede ?? location.lede}
        actions={{
          primary: { label: t('cta.primary'), href: '/property-valuation' },
          secondary: {
            label: sales?.contact ?? t('cta.secondary'),
            href: '/contact',
          },
        }}
      />

      {sales && (isZirndorf || featuredReferences.length > 0) && (
        <section className="border-border border-t py-10">
          <div className="mx-auto w-full max-w-[1240px] px-6 lg:px-10">
            {isZirndorf && (
              <>
                <p className="text-muted-foreground text-sm">
                  {SITE.address.streetAddress}, {SITE.address.postalCode}{' '}
                  {SITE.address.addressLocality}
                </p>
                <Link
                  href="/directions"
                  className="text-brand-700 inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4"
                >
                  {t('zirndorfPilot.office')}
                </Link>
              </>
            )}
            {featuredReferences.length > 0 && (
              <>
                <h2 className="mt-6 font-serif text-2xl font-semibold">{sales.references}</h2>
                <ul className="border-border mt-4 grid gap-px border-y bg-neutral-900/10 md:grid-cols-[repeat(auto-fit,minmax(0,1fr))]">
                  {featuredReferences.map((item) => (
                    <li key={item.id} className="bg-background">
                      <Link
                        href={{ pathname: '/references/[slug]', params: { slug: item.id } }}
                        className="text-brand-700 hover:bg-muted/45 block h-full py-4 md:px-4"
                      >
                        <span className="font-semibold underline underline-offset-4">
                          {item.title}
                        </span>
                        <span className="text-muted-foreground mt-1 block text-sm">
                          {item.area} · {item.feature}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </section>
      )}

      <section className="border-border bg-muted/45 border-y py-10">
        <div className="mx-auto w-full max-w-[1240px] px-6 lg:px-10">
          <p className="max-w-[82ch] text-[17px] leading-[1.7] text-pretty">{location.answer}</p>
        </div>
      </section>

      <section className="py-14 md:py-18">
        <div className="mx-auto w-full max-w-[1240px] px-6 lg:px-10">
          <ul className="grid grid-cols-1 gap-px bg-neutral-900/10 md:grid-cols-3">
            {location.localFocus.map((item) => (
              <li key={item} className="bg-background flex min-h-28 items-start gap-3 p-6">
                <span className="bg-brand-100 text-primary mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full">
                  <Check className="size-4" aria-hidden="true" />
                </span>
                <span className="font-medium text-pretty">{item}</span>
              </li>
            ))}
          </ul>
          <LocalSaleLinks city={location.slug} locale={locale} className="mt-10" />
          {districts.length > 0 && (
            <section
              aria-labelledby="district-prices"
              className="border-border mt-10 border-t pt-8"
            >
              <h2 id="district-prices" className="font-serif text-2xl font-semibold">
                {t('districtPricesTitle', { city: location.name })}
              </h2>
              <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-1">
                {districts.map((district) => (
                  <li key={district.slug}>
                    <Link
                      href={{
                        pathname: '/districts/[city]/[slug]',
                        params: { city: slug, slug: district.slug },
                      }}
                      className="text-brand-700 inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4"
                    >
                      {t('districtPriceLink', { district: district.name })}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {location.slug === 'fuerth' ? (
            <KleeblattSealBox placement="fuerth" className="mt-8" />
          ) : null}
        </div>
      </section>

      <section className="pb-16 md:pb-22">
        <div className="mx-auto grid w-full max-w-[1240px] gap-10 px-6 lg:grid-cols-[0.7fr_1.3fr] lg:px-10">
          <div>
            <p className="text-primary text-[12px] font-semibold tracking-[0.16em] uppercase">
              {t('contentEyebrow')}
            </p>
            <h2 className="mt-3 font-serif text-3xl font-semibold tracking-[-0.02em] text-balance">
              {t('contentTitle', { city: location.name })}
            </h2>
            {location.slug === 'nuernberg' && (
              <Link
                href="/property-prices-nuremberg-2026"
                className="text-brand-700 mt-3 inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
              >
                {t('nurembergPriceGuide')}
              </Link>
            )}
          </div>
          <div className="divide-border divide-y border-y">
            {location.sections.map((section) => (
              <section key={section.heading} className="py-7">
                <h3 className="font-serif text-2xl font-semibold text-balance">
                  {section.heading}
                </h3>
                <p className="text-muted-foreground mt-3 leading-[1.7] text-pretty">
                  {section.body}
                </p>
              </section>
            ))}
          </div>
        </div>
      </section>

      <ReferenceContextSection
        references={referenceRecords}
        locale={locale}
        eyebrow={t('references.eyebrow')}
        title={t('references.title', { city: location.name })}
        text={t('references.text', { city: location.name })}
        referenceLabel={t('references.referenceLabel')}
        filterLabel={t('references.filterLabel')}
        allLabel={t('references.allLabel')}
        cityFilterLabel={t('references.cityFilterLabel')}
        allCitiesLabel={t('references.allCitiesLabel')}
        typeFilterLabel={t('references.typeFilterLabel')}
      />

      {sales && (
        <>
          <LocalSalesProcess
            title={sales.processTitle}
            lede={sales.processLede}
            linkLabel={t('zirndorfPilot.processLink')}
          />
          <PremiumMarketing
            introduction={{
              title: sales.marketingTitle,
              lede: sales.marketingLede,
            }}
          />
        </>
      )}

      {/* Verkauft-Clips aus genau dieser Ortschaft */}
      <SoldVideoReel
        items={soldVideos}
        layout="grid"
        eyebrow={soldT('location.eyebrow')}
        title={soldT('location.title', { town: location.name })}
        text={soldT('location.text', { town: location.name })}
        className="border-border bg-muted border-y"
        currentLocationSlug={slug}
      />

      {/* Übergabe-Polaroid derselben Ortschaft — entfällt still, wo es keins gibt */}
      <HandoverPolaroidWall
        items={handoverPolaroids}
        eyebrow={handoverT('location.eyebrow', { town: location.name })}
        title={handoverT('location.title', { town: location.name })}
        text={handoverT('location.text', { town: location.name })}
      />

      {storyId ? <TestimonialSpotlight id={storyId} /> : null}

      <FaqSection title={t('faqTitle', { city: location.name })} items={location.faq} />
      {sales ? (
        <ContactBooking
          introduction={{
            title: sales.bookingTitle,
            text: sales.bookingText,
          }}
        />
      ) : (
        <CtaBand
          title={t('cta.title', { city: location.name })}
          text={t('cta.text', { city: location.name })}
          primary={{ label: t('cta.primary'), href: '/property-valuation' }}
          secondary={{ label: t('cta.secondary'), href: '/contact' }}
        />
      )}
    </article>
  )
}
