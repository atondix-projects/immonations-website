import { getManagedTree } from '@/lib/content/cockpit/server'
import { ManagedAnchor } from '@/components/site/managed-anchor'
import type { Metadata } from 'next'
import { cache } from 'react'
import { hasLocale } from 'next-intl'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { JsonLd } from '@/components/site/json-ld'
import { PropertyGallery } from '@/components/site/properties/property-gallery'
import { ImmonationMark } from '@/components/site/brand/immonation-mark'
import { Link } from '@/i18n/navigation'
import {
  ArrowLeft,
  ArrowUpRight,
  BadgeCheck,
  Bath,
  BedDouble,
  BedSingle,
  CalendarDays,
  Check,
  Layers,
  MapPin,
  Phone,
  Ruler,
  Wrench,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { RelatedReferenceBlock } from '@/components/site/references/related-reference-block'
import { routing } from '@/i18n/routing'
import { listReferencesForListing } from '@/lib/content/cockpit/references'
import { loadEstateListings } from '@/lib/onoffice/listings'
import { askingPrice, priceLabelKey } from '@/lib/property-search/model'
import { estateDisplayTitle, estateTypeKey } from '@/lib/onoffice/presentation'
import { breadcrumbList } from '@/lib/seo/jsonld'
import { buildMetadata } from '@/lib/seo/metadata'
import { localizePath } from '@/lib/seo/routes'
import { SITE as SITE_FALLBACK } from '@/lib/seo/site'

export const dynamic = 'force-dynamic'

const getListing = cache(async (slug: string) => {
  const { status, listings } = await loadEstateListings()
  // An onOffice outage must not turn a live listing into a 404 (search engines would drop it).
  if (status === 'error') throw new Error('onOffice listings unavailable')
  return listings.find((listing) => listing.slug === slug) ?? null
})

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}): Promise<Metadata> {
  const { locale, slug } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  const listing = await getListing(slug)
  if (!listing) notFound()
  const t = await getTranslations({ locale, namespace: 'PropertyListing' })
  const title = estateDisplayTitle(listing, locale, t)
  return buildMetadata({
    locale,
    path: `/properties/${slug}`,
    title,
    image: listing.images[0],
    description:
      locale === 'de' && listing.description ? listing.description : t('summary', { title }),
  })
}

export default async function PropertyPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}) {
  const SITE = await getManagedTree('site', 'de', SITE_FALLBACK)

  const { locale, slug } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  setRequestLocale(locale)
  const t = await getTranslations('PropertyDetailPage')
  const copy = await getTranslations('PropertyListing')
  const listing = await getListing(slug)
  if (!listing) notFound()
  const title = estateDisplayTitle(listing, locale, copy)
  const type = copy(`types.${estateTypeKey(listing.propertyType)}`)
  const status = copy(`status.${listing.status}`)
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 })
  const euro = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  })
  const rental = listing.marketingType !== undefined && listing.marketingType !== 'kauf'
  const askedPrice = askingPrice(listing)
  const price = askedPrice
    ? rental
      ? copy('perMonth', { price: euro.format(askedPrice) })
      : euro.format(askedPrice)
    : copy('priceOnRequest')
  const url = `${SITE.url}/${locale}${localizePath(`/properties/${slug}`, locale)}`
  const enquiry = {
    pathname: '/contact' as const,
    query: { property: listing.externalId },
    hash: '#enquiry',
  }
  const facts: { label: string; value: string; icon: LucideIcon }[] = []
  if (listing.livingArea)
    facts.push({
      label: t('livingArea'),
      value: `${number.format(listing.livingArea)} m²`,
      icon: Ruler,
    })
  if (listing.plotArea)
    facts.push({
      label: t('plotArea'),
      value: `${number.format(listing.plotArea)} m²`,
      icon: Ruler,
    })
  if (listing.rooms)
    facts.push({ label: t('rooms'), value: number.format(listing.rooms), icon: BedDouble })
  if (listing.bathrooms)
    facts.push({ label: t('bathrooms'), value: number.format(listing.bathrooms), icon: Bath })
  if (listing.constructionYear)
    facts.push({ label: t('year'), value: String(listing.constructionYear), icon: CalendarDays })
  if (listing.floor !== undefined)
    facts.push({
      label: t('floor'),
      value: listing.floor === 0 ? t('groundFloor') : number.format(listing.floor),
      icon: Layers,
    })
  if (listing.bedrooms)
    facts.push({ label: t('bedrooms'), value: number.format(listing.bedrooms), icon: BedSingle })
  if (listing.usableArea)
    facts.push({
      label: t('usableArea'),
      value: `${number.format(listing.usableArea)} m²`,
      icon: Ruler,
    })
  if (listing.condition && t.has(`condition.${listing.condition}`))
    facts.push({
      label: t('conditionLabel'),
      value: t(`condition.${listing.condition}`),
      icon: BadgeCheck,
    })
  if (listing.lastModernisationYear)
    facts.push({
      label: t('modernised'),
      value: String(listing.lastModernisationYear),
      icon: Wrench,
    })
  const features = (listing.amenities ?? []).map(({ key, count }) =>
    t(`amenity.${key}`, { count: count ?? 1 }),
  )
  const descriptions = [
    { id: 'about', title: t('about'), text: listing.description },
    { id: 'equipment', title: t('equipment'), text: listing.equipmentDescription },
    { id: 'location', title: t('location'), text: listing.locationDescription },
  ].filter((section) => Boolean(section.text))
  const relatedReferences = await listReferencesForListing({
    location: listing.location,
    type: listing.propertyType,
  })
  const commission =
    locale === 'en'
      ? listing.buyerCommission
          ?.replace(/(\d),(\d)/g, '$1.$2')
          .replace(/inkl\.?\s*(?:gesetzl(?:icher|\.)?\s*)?MwSt\.?/gi, 'incl. VAT')
      : listing.buyerCommission

  return (
    <div className="bg-background">
      <JsonLd
        data={[
          breadcrumbList([
            { name: copy('home'), url: `${SITE.url}/${locale}` },
            {
              name: copy('properties'),
              url: `${SITE.url}/${locale}${localizePath('/buy', locale)}`,
            },
            { name: title, url },
          ]),
          {
            '@context': 'https://schema.org',
            '@type': 'RealEstateListing',
            name: title,
            url,
            image: listing.images.map((image) => new URL(image, url).href),
            description: locale === 'de' ? listing.description : copy('summary', { title }),
            ...(askedPrice
              ? {
                  offers: rental
                    ? {
                        // A monthly rent, not a one-off price for the property.
                        '@type': 'Offer',
                        businessFunction: 'http://purl.org/goodrelations/v1#LeaseOut',
                        priceSpecification: {
                          '@type': 'UnitPriceSpecification',
                          price: askedPrice,
                          priceCurrency: 'EUR',
                          unitCode: 'MON',
                        },
                        url,
                      }
                    : { '@type': 'Offer', price: askedPrice, priceCurrency: 'EUR', url },
                }
              : {}),
          },
        ]}
      />
      <div className="mx-auto w-full max-w-[1240px] px-6 pt-8 lg:px-10">
        <Link
          href="/buy"
          className="text-muted-foreground hover:text-primary inline-flex min-h-11 items-center gap-2 text-sm"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          {t('back')}
        </Link>
        <header className="flex flex-col justify-between gap-6 pt-5 pb-8 lg:flex-row lg:items-end">
          <div className="max-w-[850px] min-w-0">
            <p className="text-brand-700 flex items-center gap-2.5 text-xs font-semibold tracking-[0.16em] uppercase">
              <ImmonationMark className="h-5 shrink-0" />
              {status} · {type}
            </p>
            <h1 className="mt-4 max-w-[26ch] font-serif text-4xl leading-[1.12] font-semibold tracking-[-0.025em] text-balance wrap-break-word sm:text-5xl lg:text-[54px]">
              {title}
            </h1>
            <p className="text-muted-foreground mt-4 flex items-center gap-2 text-base">
              <MapPin className="text-primary size-4 shrink-0" aria-hidden="true" />
              {[listing.postalCode, listing.location].filter(Boolean).join(' ')}
            </p>
          </div>
          <p className="text-muted-foreground shrink-0 text-sm">
            {t('reference')}{' '}
            <span className="text-foreground ml-2 font-semibold">{listing.externalId}</span>
          </p>
        </header>
        {listing.images.length ? (
          <PropertyGallery images={listing.images} title={title} />
        ) : (
          <div className="border-border bg-muted border p-12 text-center">
            {t('photosUnavailable')}
          </div>
        )}
      </div>

      <div className="mx-auto grid w-full max-w-[1240px] gap-12 px-6 pt-10 pb-16 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-14 lg:px-10 lg:pt-14 lg:pb-24">
        <div className="min-w-0">
          <section aria-labelledby="property-facts">
            <h2
              id="property-facts"
              className="font-serif text-3xl font-semibold tracking-[-0.02em]"
            >
              {t('overview')}
            </h2>
            <dl className="border-border mt-6 grid grid-cols-2 gap-x-6 border-y sm:grid-cols-3">
              {facts.map((fact) => (
                <div key={fact.label} className="py-6">
                  <dt className="text-muted-foreground flex items-center gap-2 text-sm">
                    <fact.icon className="text-primary size-4" aria-hidden="true" />
                    {fact.label}
                  </dt>
                  <dd className="mt-2 text-xl font-semibold tabular-nums">{fact.value}</dd>
                </div>
              ))}
            </dl>
          </section>
          {features.length ? (
            <section aria-labelledby="property-features" className="mt-10">
              <h2
                id="property-features"
                className="font-serif text-3xl font-semibold tracking-[-0.02em]"
              >
                {t('features')}
              </h2>
              <ul className="mt-5 flex flex-wrap gap-3">
                {features.map((feature) => (
                  <li
                    key={feature}
                    className="border-border inline-flex items-center gap-2 border bg-white px-4 py-3 text-sm"
                  >
                    <Check className="text-primary size-4" aria-hidden="true" />
                    {feature}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          {locale === 'en' && descriptions.length ? (
            <p className="text-muted-foreground border-border mt-10 border-l pl-5 text-sm leading-relaxed">
              {t('originalNote')}
            </p>
          ) : null}
          {descriptions.map((section) => (
            <section key={section.id} id={section.id} className="mt-10 scroll-mt-28">
              <h2 className="font-serif text-3xl font-semibold tracking-[-0.02em]">
                {section.title}
              </h2>
              <div
                lang="de"
                className="text-muted-foreground mt-5 space-y-4 text-[17px] leading-[1.8]"
              >
                {section.text!.split(/\r?\n\s*\r?\n/).map((paragraph, index) => (
                  <p key={index} className="whitespace-pre-line">
                    {paragraph}
                  </p>
                ))}
              </div>
            </section>
          ))}
          {listing.energyConsumption || listing.energyDemand ? (
            <section className="border-border mt-12 border-t pt-8">
              <h2 className="font-serif text-3xl font-semibold tracking-[-0.02em]">
                {t('energy')}
              </h2>
              <dl className="mt-5 space-y-4">
                {listing.energyConsumption ? (
                  <div className="flex flex-wrap justify-between gap-2">
                    <dt className="text-muted-foreground">{t('energyConsumption')}</dt>
                    <dd className="font-semibold tabular-nums">
                      {number.format(listing.energyConsumption)} {t('energyUnit')}
                    </dd>
                  </div>
                ) : null}
                {listing.energyDemand ? (
                  <div className="flex flex-wrap justify-between gap-2">
                    <dt className="text-muted-foreground">{t('energyDemand')}</dt>
                    <dd className="font-semibold tabular-nums">
                      {number.format(listing.energyDemand)} {t('energyUnit')}
                    </dd>
                  </div>
                ) : null}
              </dl>
              <p className="text-muted-foreground mt-4 text-sm leading-relaxed">
                {t('energyNote')}
              </p>
            </section>
          ) : null}
        </div>
        <aside className="order-first min-w-0 lg:sticky lg:top-28 lg:order-last lg:self-start">
          <div className="border-border border bg-white p-6 sm:p-8 lg:p-6">
            <p className="text-muted-foreground text-xs font-semibold tracking-[0.16em] uppercase">
              {rental ? copy(priceLabelKey(listing)) : t('purchasePrice')}
            </p>
            <p className="mt-2 text-4xl font-semibold tabular-nums">{price}</p>
            {listing.status === 'reserved' ? (
              <p className="text-muted-foreground mt-3 text-sm">{copy('reservedText')}</p>
            ) : null}
            {listing.monthlyCharges || commission ? (
              <dl className="border-border mt-6 space-y-4 border-t pt-5 text-sm">
                {listing.monthlyCharges ? (
                  <div className="flex flex-wrap justify-between gap-2">
                    <dt className="text-muted-foreground">{t('monthlyCharges')}</dt>
                    <dd className="font-semibold tabular-nums">
                      {euro.format(listing.monthlyCharges)}
                    </dd>
                  </div>
                ) : null}
                {commission ? (
                  <div className="flex flex-wrap justify-between gap-2">
                    <dt className="text-muted-foreground">{t('buyerCommission')}</dt>
                    <dd className="font-semibold">{commission}</dd>
                  </div>
                ) : null}
              </dl>
            ) : null}
            <p className="text-muted-foreground mt-5 text-xs leading-relaxed">{t('costsNote')}</p>
            <Link
              href={enquiry}
              className="bg-primary hover:bg-brand-700 mt-6 flex min-h-12 items-center justify-center gap-2 px-4 text-center text-sm font-semibold text-white transition-colors active:translate-y-px"
            >
              {t('requestViewing')}
              <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
            </Link>
            <ManagedAnchor
              href={`tel:${SITE.contact.phone.replaceAll(' ', '')}`}
              className="border-border hover:border-primary mt-3 flex min-h-12 items-center justify-center gap-2 border px-4 text-sm font-semibold"
            >
              <Phone className="size-4" aria-hidden="true" />
              {t('call')}
            </ManagedAnchor>
            <div className="border-border mt-7 border-t pt-6">
              <p className="font-serif text-xl font-semibold">{t('contactName')}</p>
              <p className="text-muted-foreground mt-1 text-sm">{t('contactLocation')}</p>
              <p className="mt-4 text-sm font-semibold">{SITE.contact.phoneDisplay}</p>
              <ManagedAnchor
                href={`mailto:${SITE.contact.email}`}
                className="text-primary mt-1 inline-block text-sm hover:underline"
              >
                {SITE.contact.email}
              </ManagedAnchor>
            </div>
          </div>
        </aside>
      </div>
      <section className="bg-surface-dark text-white">
        <div className="mx-auto flex w-full max-w-[1240px] flex-col justify-between gap-8 px-6 py-12 lg:flex-row lg:items-center lg:px-10 lg:py-16">
          <div className="max-w-[65ch]">
            <h2 className="font-serif text-3xl font-semibold tracking-[-0.02em] sm:text-4xl">
              {t('viewingTitle')}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-white/80">{t('viewingText')}</p>
          </div>
          <Link
            href={enquiry}
            className="bg-primary hover:bg-brand-700 inline-flex min-h-12 shrink-0 items-center justify-center gap-3 px-7 py-4 font-semibold active:translate-y-px"
          >
            {t('requestViewing')}
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
      <RelatedReferenceBlock
        references={relatedReferences}
        locale={locale}
        eyebrow={t('relatedEyebrow')}
        title={t('relatedTitle')}
        text={t('relatedText')}
        referenceLabel={t('referenceLabel')}
      />
    </div>
  )
}
