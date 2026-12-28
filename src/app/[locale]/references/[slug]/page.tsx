import { COPY } from '@/content/managed-inline/reference_labels'
import { getManagedTree } from '@/lib/content/cockpit/server'
import type { Metadata } from 'next'
import Image from '@/components/site/managed-image'
import { ArrowLeft, ArrowRight, MapPin, Star } from 'lucide-react'
import { hasLocale } from 'next-intl'
import { notFound } from 'next/navigation'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { JsonLd } from '@/components/site/json-ld'
import { getPublishedLocalSaleLinks } from '@/components/site/local-sales/local-sale-links'
import { ReferenceDetailGallery } from '@/components/site/references/reference-detail-gallery'
import { RelatedReferenceBlock } from '@/components/site/references/related-reference-block'
import { CtaBand } from '@/components/site/templates/cta-band'
import { TestimonialSpotlight } from '@/components/site/testimonial-spotlight'
import { featuredLocationReferences } from '@/content/locations/featured-references'
import type { LocalSalePage } from '@/content/local-sales'
import { Link } from '@/i18n/navigation'
import { routing } from '@/i18n/routing'
import {
  getReference,
  listAllReferences,
  PUBLISH_REFERENCE_METRICS,
} from '@/lib/content/cockpit/references'
import type { ReferenceId } from '@/lib/content/reference-ids'
import { storyForReference } from '@/lib/content/testimonials'
import { getRouteById, isRouteNoindex } from '@/lib/routing/route-catalog'
import { breadcrumbList, creativeWork } from '@/lib/seo/jsonld'
import { buildMetadata } from '@/lib/seo/metadata'
import { SITE as SITE_FALLBACK } from '@/lib/seo/site'

export const dynamic = 'force-dynamic'

const LOCAL_SALE_BY_REFERENCE: Partial<Record<ReferenceId, LocalSalePage['id']>> = {
  'nuernberg-eigentumswohnung': 'apartment-nuernberg',
  'nuernberg-neutrograben': 'apartment-nuernberg',
  'nuernberg-loft': 'apartment-nuernberg',
  'nuernberg-zuericher-40': 'apartment-nuernberg',
  'nuernberg-zuericher-52': 'apartment-nuernberg',
  'fuerth-mehrfamilienhaus': 'house-fuerth',
  'oberasbach-einfamilienhaus': 'house-fuerth',
  'forchheim-reihenhaus': 'house-forchheim',
  'schwabach-abenberger': 'apartment-schwabach',
}

/** Exactly one — „1" takes the singular, „1.5" and „4.5" stay plural. */
function isOne(value: string | undefined) {
  return value !== undefined && Number(value) === 1
}

/** Marketing period in weeks, with a German decimal comma and „1 Woche" in the singular. */
async function formatWeeks(duration: string | undefined, locale: keyof typeof COPY) {
  if (!duration) return undefined
  const copy = await getManagedTree('inline_reference_labels', locale, COPY[locale])
  const value = locale === 'de' ? duration.replace('.', ',') : duration
  return `${value} ${isOne(duration) ? copy.week : copy.weeks}`
}

async function pageRecord(slug: string) {
  const reference = await getReference(slug)
  const route = reference ? getRouteById(`reference:${reference.id}`) : undefined
  if (!reference || !route) notFound()
  return { reference, route }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}): Promise<Metadata> {
  const SITE = await getManagedTree('site', 'de', SITE_FALLBACK)

  const { locale, slug } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  const { reference, route } = await pageRecord(slug)
  const sharesTitle = (await listAllReferences()).some(
    (other) => other.id !== reference.id && other.title[locale] === reference.title[locale],
  )
  return buildMetadata({
    locale,
    path: route.internal,
    localizedPaths: route.paths,
    title: sharesTitle
      ? `${reference.title[locale]}: ${reference.feature[locale]}`
      : reference.title[locale],
    description: reference.description[locale],
    image: `${SITE.url}${reference.media[0].src}`,
    noindex: isRouteNoindex(route),
    followLinks: true,
  })
}

export default async function ReferenceDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}) {
  const SITE = await getManagedTree('site', 'de', SITE_FALLBACK)

  const { locale, slug } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  setRequestLocale(locale)
  const copy = await getManagedTree('inline_reference_labels', locale, COPY[locale])
  const { reference, route } = await pageRecord(slug)
  const story = storyForReference(reference.id)
  const cityRoute = getRouteById(`city:${reference.citySlug}`)
  const featuredInCity =
    cityRoute &&
    !isRouteNoindex(cityRoute, locale) &&
    !isRouteNoindex(route, locale) &&
    featuredLocationReferences(reference.citySlug).includes(reference.id)
  const cityTranslations = featuredInCity ? await getTranslations('LocationDetailPage') : null
  const cityLinkLabel =
    reference.citySlug === 'zirndorf'
      ? cityTranslations?.('zirndorfPilot.backlink')
      : cityTranslations?.('localSales.backlink', { city: reference.city[locale] })
  const showZirndorfBreadcrumbLink =
    reference.citySlug === 'zirndorf' && !isRouteNoindex(route, locale) && !featuredInCity
  const localSaleId = LOCAL_SALE_BY_REFERENCE[reference.id]
  const [localSale] =
    localSaleId && !isRouteNoindex(route, locale)
      ? await getPublishedLocalSaleLinks([localSaleId], locale)
      : []
  const startingPoint = reference.narrative.startingPoint[locale]
  const summary = reference.summary?.[locale].trim()
  const approach = reference.narrative.approach[locale].trim()
  const references = await listAllReferences()
  const index = references.findIndex((candidate) => candidate.id === reference.id)
  const previous = index > 0 ? references[index - 1] : undefined
  const next = index < references.length - 1 ? references[index + 1] : undefined
  const pageUrl = `${SITE.url}/${locale}${route.paths[locale]}`
  const related = references
    .filter(
      (candidate) =>
        candidate.id !== reference.id &&
        (candidate.citySlug === reference.citySlug || candidate.type === reference.type),
    )
    .slice(0, 3)

  return (
    <div className="bg-background">
      <JsonLd
        data={[
          breadcrumbList([
            { name: copy.home, url: `${SITE.url}/${locale}` },
            {
              name: copy.overview,
              url: `${SITE.url}/${locale}${getRouteById('references')?.paths[locale]}`,
            },
            { name: reference.title[locale], url: pageUrl },
          ]),
          creativeWork({
            locale,
            url: pageUrl,
            name: reference.title[locale],
            description: reference.description[locale],
            image: `${SITE.url}${reference.media[0].src}`,
          }),
        ]}
      />
      <section className="border-border border-b pt-16 md:pt-24">
        <div className="mx-auto grid w-full max-w-[1240px] gap-10 px-6 pb-12 lg:grid-cols-[0.86fr_1.14fr] lg:items-end lg:px-10 lg:pb-16">
          <div>
            <p className="text-brand-700 text-sm font-semibold">{copy.eyebrow}</p>
            <h1 className="hyphens-headline mt-4 max-w-[14ch] font-serif text-[clamp(2.35rem,6vw,5rem)] leading-[1.04] font-semibold tracking-[-0.025em] text-balance max-sm:max-w-none">
              {reference.title[locale]}
            </h1>
            <p className="text-muted-foreground mt-6 inline-flex items-center gap-2 text-base">
              <MapPin className="size-4" aria-hidden="true" />
              <span>
                {reference.categoryLabel[locale]} ·{' '}
                {showZirndorfBreadcrumbLink ? (
                  <Link
                    href={{ pathname: '/locations/[slug]', params: { slug: 'zirndorf' } }}
                    className="text-brand-700 hover:text-brand-800 underline underline-offset-4"
                  >
                    {reference.city[locale]}
                  </Link>
                ) : (
                  reference.city[locale]
                )}{' '}
                · {reference.area[locale]}
              </span>
            </p>
          </div>
          <p className="max-w-[62ch] text-lg leading-[1.7] text-pretty lg:justify-self-end">
            {summary || startingPoint}
          </p>
        </div>
        <ReferenceDetailGallery reference={reference} locale={locale} />
      </section>

      {PUBLISH_REFERENCE_METRICS &&
      reference.publication.metricsApproved &&
      reference.metrics?.approved ? (
        <section className="border-border bg-surface-dark border-b py-8 text-white">
          <div className="mx-auto w-full max-w-[1240px] px-6 lg:px-10">
            <div className="grid gap-px bg-white/20 sm:grid-cols-2 lg:grid-cols-4">
              {[
                [reference.metrics.requests, copy.requests],
                [
                  reference.metrics.viewings,
                  isOne(reference.metrics.viewings) ? copy.viewing : copy.viewings,
                ],
                [await formatWeeks(reference.metrics.duration, locale), copy.duration],
                [reference.metrics.resultValue?.[locale], copy.saleResult],
              ].map(([value, label]) => (
                <div key={label} className="bg-surface-dark px-4 py-5">
                  <p className="font-serif text-3xl font-semibold tabular-nums">{value}</p>
                  <p className="mt-1 text-sm text-neutral-300">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className="py-16 md:py-24">
        <div className="mx-auto grid w-full max-w-[1080px] gap-12 px-6 md:grid-cols-2 lg:px-10">
          {summary && startingPoint.trim() && summary !== startingPoint.trim() ? (
            <div>
              <h2 className="font-serif text-3xl font-semibold tracking-[-0.02em]">
                {copy.startingPoint}
              </h2>
              <p className="text-muted-foreground mt-5 text-[17px] leading-[1.75] text-pretty">
                {startingPoint}
              </p>
            </div>
          ) : null}
          <div>
            <h2 className="font-serif text-3xl font-semibold tracking-[-0.02em]">
              {copy.challenge}
            </h2>
            <p className="text-muted-foreground mt-5 text-[17px] leading-[1.75] text-pretty">
              {reference.narrative.challenge[locale]}
            </p>
          </div>
          {approach ? (
            <div>
              <h2 className="font-serif text-3xl font-semibold tracking-[-0.02em]">
                {copy.approach}
              </h2>
              <p className="text-muted-foreground mt-5 text-[17px] leading-[1.75] text-pretty">
                {approach}
              </p>
            </div>
          ) : null}
          <div className="border-border border-y py-7">
            <h2 className="font-serif text-2xl font-semibold">{copy.result}</h2>
            <p className="mt-3 text-lg font-semibold">{reference.narrative.outcome[locale]}</p>
            {cityLinkLabel && (
              <Link
                href={{ pathname: '/locations/[slug]', params: { slug: reference.citySlug } }}
                className="text-brand-700 hover:text-brand-800 mt-4 flex min-h-11 w-fit items-center gap-2 text-sm font-semibold underline underline-offset-4"
              >
                {cityLinkLabel}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            )}
            {localSale && (
              <Link
                href={localSale.href}
                className="text-brand-700 hover:text-brand-800 mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold underline underline-offset-4"
              >
                {localSale.label}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>
      </section>

      {reference.review ? (
        <section className="border-border bg-muted border-y py-16 md:py-24">
          <div className="mx-auto grid w-full max-w-[1080px] gap-10 px-6 md:grid-cols-[1fr_0.8fr] md:items-center lg:px-10">
            <div>
              <p className="text-brand-700 text-sm font-semibold">{copy.review}</p>
              <div
                className="mt-5 flex gap-1"
                role="img"
                aria-label={`${reference.review.rating} / 5`}
              >
                {Array.from({ length: reference.review.rating }, (_, star) => (
                  <Star
                    key={star}
                    className="fill-brand-600 text-brand-600 size-5"
                    aria-hidden="true"
                  />
                ))}
              </div>
              <blockquote className="mt-6 font-serif text-2xl leading-[1.5] text-pretty italic">
                “{reference.review.quote[locale]}”
              </blockquote>
              <p className="mt-5 text-sm font-semibold">
                {reference.review.reviewer} · {reference.review.date[locale]}
              </p>
              <h3 className="mt-8 text-sm font-semibold">{copy.source}</h3>
              <p className="text-muted-foreground mt-2 max-w-[58ch] text-sm leading-relaxed">
                {copy.sourceText}
              </p>
            </div>
            <Image
              src={reference.review.screenshot.src}
              width={reference.review.screenshot.width}
              height={reference.review.screenshot.height}
              alt={reference.review.screenshot.alt[locale]}
              className="h-auto w-full border border-neutral-300"
            />
          </div>
        </section>
      ) : null}

      {story ? <TestimonialSpotlight id={story} anchorId="kundenvideo" /> : null}

      <RelatedReferenceBlock
        references={related}
        locale={locale}
        eyebrow={copy.relatedEyebrow}
        title={copy.relatedTitle}
        text={copy.relatedText}
        referenceLabel={copy.referenceLabel}
      />
      <nav
        className="mx-auto flex w-full max-w-[1080px] items-center justify-between gap-4 px-6 py-10 lg:px-10"
        aria-label={copy.overview}
      >
        {previous ? (
          <Link
            href={{ pathname: '/references/[slug]', params: { slug: previous.slug } }}
            className="text-brand-700 inline-flex min-h-11 items-center gap-2 font-semibold"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            {copy.previous}
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link
            href={{ pathname: '/references/[slug]', params: { slug: next.slug } }}
            className="text-brand-700 inline-flex min-h-11 items-center gap-2 text-right font-semibold"
          >
            {copy.next}
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        ) : (
          <Link
            href="/references"
            className="text-brand-700 inline-flex min-h-11 items-center gap-2 font-semibold"
          >
            {copy.back}
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        )}
      </nav>
      <CtaBand
        title={copy.ctaTitle}
        text={copy.ctaText}
        primary={{ label: copy.cta, href: '/property-valuation' }}
      />
    </div>
  )
}
