import { getManagedTree } from '@/lib/content/cockpit/server'
import type { Metadata } from 'next'
import { GuideLink } from '@/components/site/guides/guide-link'
import { hasLocale } from 'next-intl'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { JsonLd } from '@/components/site/json-ld'
import { ReviewPortalMarqueeRow, type ReviewPortal } from '@/components/site/home/review-portals'
import type { PortalMarqueeLabels } from '@/components/site/reviews/review-portal-marquee'
import { ReviewScoreboard } from '@/components/site/reviews/review-scoreboard'
import { ReviewSeals } from '@/components/site/reviews/review-seals'
import { ReferenceProofRail } from '@/components/site/references/reference-proof-rail'
import { ReviewWall, type WallReview } from '@/components/site/reviews/review-wall'
import { TestimonialSpotlight } from '@/components/site/testimonial-spotlight'
import { CtaBand } from '@/components/site/templates/cta-band'
import { FaqSection, type FaqItem } from '@/components/site/templates/faq-section'
import { PageHero } from '@/components/site/templates/page-hero'
import { Link } from '@/i18n/navigation'
import { routing } from '@/i18n/routing'
import { REAL_REVIEWS_POST_SLUG } from '@/lib/content/blog'
import {
  formatGoogleCheckedAt,
  formatGoogleRating,
  formatReviewDate,
  getGoogleRatingSummary,
  listTestimonialReviews,
} from '@/lib/content/google-reviews'
import { listReviewPortalUrls } from '@/lib/content/review-portals'
import { listReferencesByPropertyType } from '@/lib/content/cockpit/references'
import { breadcrumbList, faqPage, realEstateAgent } from '@/lib/seo/jsonld'
import { buildMetadata } from '@/lib/seo/metadata'
import { localizePath } from '@/lib/seo/routes'
import { SITE as SITE_FALLBACK } from '@/lib/seo/site'

type Headline = { platform: string; rating: string; count: string; link: string }
type Stat = { value: string; label: string }
type SealCopy = { title: string; text: string; alt: string; open: string }

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  const t = await getTranslations({ locale, namespace: 'ReviewsPage' })
  const googleRating = await getGoogleRatingSummary()

  return buildMetadata({
    locale,
    path: '/reviews',
    title: t('metadata.title'),
    description: t('metadata.description', {
      rating: formatGoogleRating(googleRating.rating, locale === 'en' ? 'en' : 'de'),
    }),
    localizedPaths: {
      de: localizePath('/reviews', 'de'),
      en: localizePath('/reviews', 'en'),
    },
  })
}

export default async function ReviewsPage({ params }: { params: Promise<{ locale: string }> }) {
  const SITE = await getManagedTree('site', 'de', SITE_FALLBACK)

  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  setRequestLocale(locale)

  const language = locale === 'en' ? 'en' : 'de'
  const t = await getTranslations('ReviewsPage')
  const tHome = await getTranslations('Home.reviews')
  const referencesT = await getTranslations('ReferencesPage')
  const { reviews, live, rating, reviewCount, ratingLive } = await listTestimonialReviews()
  const portalDates = [
    ratingLive
      ? tHome('googleLive')
      : tHome('googleAsOf', { date: formatGoogleCheckedAt(language) }),
    tHome('otherPortalsAsOf'),
  ].join(' · ')
  const faq = t.raw('faq.items') as FaqItem[]
  const ratingLabel = formatGoogleRating(rating, language)
  const headline: Headline = {
    ...(tHome.raw('headline') as Headline),
    rating: ratingLabel,
    count: tHome('headline.count', { count: reviewCount }),
  }
  // The Google card shows the same live figures as the headline.
  const portals = (tHome.raw('portals') as ReviewPortal[]).map((portal) =>
    portal.id === 'google' ? { ...portal, rating: headline.rating, basis: headline.count } : portal,
  )
  const stats = tHome.raw('stats') as Stat[]
  const publicPath = localizePath('/reviews', language)
  const pageUrl = `${SITE.url}/${language}${publicPath}`
  const maklersieger = t.raw('seals.maklersieger') as SealCopy
  const wall = reviews.map((item): WallReview => ({
    id: item.id,
    author: item.author,
    quote: item.quote,
    rating: item.rating,
    sourceId: item.source,
    sourceLabel: item.source === 'google' ? t('source.google') : t('source.golocal'),
    sourceUrl: item.sourceUrl,
    authorUrl: item.authorUrl,
    authorPhotoUrl: item.authorPhotoUrl,
    date: item.relativePublished ?? formatReviewDate(item, language),
  }))

  return (
    <div className="bg-background">
      <JsonLd
        data={[
          breadcrumbList([
            { name: language === 'de' ? 'Start' : 'Home', url: `${SITE.url}/${language}` },
            { name: t('eyebrow'), url: pageUrl },
          ]),
          realEstateAgent({
            locale: language,
            url: pageUrl,
            name: SITE.legalName,
            description: t('metadata.description', {
              rating: ratingLabel,
            }),
            sameAs: listReviewPortalUrls(),
          }),
          faqPage(faq),
        ]}
      />

      <PageHero
        eyebrow={t('eyebrow')}
        title={t('title')}
        lede={t('lede')}
        actions={{ primary: { label: t('cta.label'), href: '/property-valuation' } }}
      />

      <section className="border-border bg-muted/45 border-y py-10 md:py-12">
        <div className="mx-auto w-full max-w-[1320px] px-5 sm:px-7 lg:px-12">
          <p className="max-w-[82ch] text-[17px] leading-[1.75] text-pretty">
            {t('answer', { rating: ratingLabel, count: String(reviewCount) })}
          </p>
        </div>
      </section>

      {/* Runde 4: Die Seite beginnt mit einem Kundenvideo. */}
      <TestimonialSpotlight id="markus-burkhardt" anchorId="kundenvideo" />

      <section id="portale" className="border-border bg-muted/45 border-y py-16 md:py-24">
        <div className="mx-auto w-full max-w-[1320px] px-5 sm:px-7 lg:px-12">
          <h2 className="hyphens-headline max-w-[18ch] font-serif text-[2.35rem] leading-[1.04] font-medium tracking-[-0.025em] text-balance break-words md:text-[3.2rem]">
            {t('portals.title')}
          </h2>
          <p className="text-muted-foreground mt-5 max-w-[62ch] text-[17px] leading-[1.75] text-pretty">
            {t('portals.intro')}
          </p>
          <div className="mt-10">
            <ReviewPortalMarqueeRow
              portals={portals}
              labels={{
                direct: tHome('sourceDirect'),
                aggregate: tHome('sourceAggregate'),
                openProfile: tHome('openProfile'),
              }}
              marqueeLabels={t.raw('portals.marquee') as PortalMarqueeLabels}
            />
          </div>
          <div className="text-muted-foreground mt-4 flex flex-wrap items-start justify-between gap-x-10 gap-y-2 text-xs leading-relaxed">
            <p className="max-w-3xl text-pretty">{tHome('portalNote')}</p>
            <p>{portalDates}</p>
          </div>
          <GuideLink id="immonation-experiences" className="mt-6" />
        </div>
      </section>

      <section id="uebersicht" className="py-16 md:py-24">
        <div className="mx-auto w-full max-w-[1320px] px-5 sm:px-7 lg:px-12">
          <ReviewScoreboard
            headline={headline}
            ratingValue={rating}
            stats={stats}
            ratingSuffix={tHome('ratingSuffix')}
            claimTitle={t('claimTitle')}
            claimText={t('claimText')}
            seal={{ label: maklersieger.title, alt: maklersieger.alt, open: maklersieger.open }}
          />
        </div>
      </section>

      <section id="stimmen" className="py-16 md:py-24">
        <div className="mx-auto w-full max-w-[1320px] px-5 sm:px-7 lg:px-12">
          <h2 className="hyphens-headline max-w-[18ch] font-serif text-[2.35rem] leading-[1.04] font-medium tracking-[-0.025em] text-balance break-words md:text-[3.2rem]">
            {t('quotes.title')}
          </h2>
          <p className="text-muted-foreground mt-5 max-w-[62ch] text-[17px] leading-[1.75] text-pretty">
            {t('quotes.intro')}
          </p>
          <div className="mt-10">
            <ReviewWall
              reviews={wall}
              locale={language}
              filters={[
                { id: 'all', label: t('quotes.filters.all') },
                { id: 'google', label: t('source.google') },
                { id: 'golocal', label: t('source.golocal') },
              ]}
              labels={{
                list: t('quotes.listLabel'),
                expand: t('quotes.expand'),
                collapse: t('quotes.collapse'),
                openSource: t('quotes.openSource'),
                empty: t('quotes.empty'),
              }}
            />
          </div>
          <p className="text-muted-foreground mt-8 max-w-[62ch] text-xs leading-relaxed text-pretty">
            {t(live ? 'attribution.live' : 'attribution.curated')}{' '}
            <Link
              href={{
                pathname: '/blog/[slug]',
                params: { slug: REAL_REVIEWS_POST_SLUG[language] },
              }}
              className="text-brand-700 hover:text-brand-800 tap-area inline-block font-semibold transition-colors"
            >
              {tHome('guideLink')}
            </Link>
          </p>
        </div>
      </section>

      <ReviewSeals
        title={t('seals.title')}
        intro={t('seals.intro')}
        note={t('seals.note')}
        maklersieger={maklersieger}
        maklersiegel={t.raw('seals.maklersiegel') as SealCopy}
        provenexpert={t.raw('seals.provenexpert') as SealCopy}
      />

      <ReferenceProofRail
        references={await listReferencesByPropertyType('apartment')}
        locale={language}
        eyebrow={referencesT('gallery.eyebrow')}
        title={referencesT('proof.title')}
        text={referencesT('proof.text')}
        referenceLabel={referencesT('gallery.referenceLabel')}
      />

      <FaqSection title={t('faq.title')} items={faq} />
      <CtaBand
        title={t('cta.title')}
        text={t('cta.text')}
        primary={{ label: t('cta.label'), href: '/property-valuation' }}
      />
    </div>
  )
}
