import { getManagedTree } from '@/lib/content/cockpit/server'
import { ManagedAnchor } from '@/components/site/managed-anchor'
import type { Metadata } from 'next'
import { ArrowUpRight, Check } from 'lucide-react'
import { hasLocale } from 'next-intl'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { JsonLd } from '@/components/site/json-ld'
import { CtaBand } from '@/components/site/templates/cta-band'
import { ReferenceProofRail } from '@/components/site/references/reference-proof-rail'
import { FaqSection, type FaqItem } from '@/components/site/templates/faq-section'
import {
  ReviewSlideshow,
  type SlideshowReview,
} from '@/components/site/testimonials/review-slideshow'
import { TestimonialVideoGrid } from '@/components/site/testimonials/testimonial-video-grid'
import {
  TestimonialVoiceList,
  type VoiceCard,
} from '@/components/site/testimonials/testimonial-voice-list'
import { Link } from '@/i18n/navigation'
import { routing } from '@/i18n/routing'
import {
  formatReviewDate,
  GOOGLE_PROFILE,
  formatGoogleRating,
  getGoogleRatingSummary,
  listTestimonialReviews,
} from '@/lib/content/google-reviews'
import {
  listTestimonialVoices,
  VOICE_PROPERTY_TYPES,
  VOICE_SITUATIONS,
  type ResolvedVoice,
} from '@/lib/content/testimonial-voices'
import type { TestimonialStory } from '@/lib/content/testimonials'
import { PUBLIC_TESTIMONIALS } from '@/lib/content/public-testimonials'
import { breadcrumbList, faqPage } from '@/lib/seo/jsonld'
import { listReferencesByPropertyType } from '@/lib/content/cockpit/references'
import { buildMetadata } from '@/lib/seo/metadata'
import { localizePath } from '@/lib/seo/routes'
import { SITE as SITE_FALLBACK } from '@/lib/seo/site'
import { cn } from '@/lib/utils'

/** Anker der Videosektion — Video-Interviews in den Karten verweisen darauf. */
const VIDEO_ANCHOR = 'im-video'
const SECTION_HEADING =
  'hyphens-headline max-w-[22ch] font-serif text-[2.35rem] leading-[1.04] font-medium tracking-[-0.025em] text-balance break-words md:text-[3.2rem]'
const INLINE_LINK =
  'text-brand-700 hover:text-brand-800 border-brand-700/30 hover:border-brand-700 tap-area inline-block border-b pb-0.5 font-semibold transition-colors'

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
  const t = await getTranslations({ locale, namespace: 'TestimonialsPage' })
  const googleRating = await getGoogleRatingSummary()

  // Der Meta-Titel der Kundenvorlage nennt die Marke selbst; `buildMetadata`
  // rendert ihn deshalb ohne angehängtes Marken-Suffix.
  return buildMetadata({
    locale,
    path: '/testimonials',
    title: t('metadata.title'),
    description: t('metadata.description', {
      rating: formatGoogleRating(googleRating.rating, locale === 'en' ? 'en' : 'de'),
    }),
    localizedPaths: {
      de: localizePath('/testimonials', 'de'),
      en: localizePath('/testimonials', 'en'),
    },
  })
}

export default async function TestimonialsPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const SITE = await getManagedTree('site', 'de', SITE_FALLBACK)

  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  setRequestLocale(locale)

  const language = locale === 'en' ? 'en' : 'de'
  const t = await getTranslations('TestimonialsPage')
  const referencesT = await getTranslations('ReferencesPage')
  const testimonialsT = await getTranslations('Testimonials')
  const { reviews, live } = await listTestimonialReviews()
  const faq = t.raw('faq.items') as FaqItem[]
  const highlights = t.raw('highlights.items') as string[]
  const publicPath = localizePath('/testimonials', language)
  const pageUrl = `${SITE.url}/${language}${publicPath}`
  const voices = listTestimonialVoices()
  const stories = testimonialsT.raw('items') as TestimonialStory[]

  const toCard = (voice: ResolvedVoice): VoiceCard => {
    const object = t(`voice.objects.${voice.id}`)
    const source = voice.quoteSource
    const medium = source.kind === 'story' ? source.medium : 'google'
    const storyQuote =
      source.kind === 'story' ? stories.find((item) => item.id === source.storyId)?.quote : null
    return {
      id: voice.id,
      name: voice.name,
      situations: voice.situations,
      propertyTypes: voice.propertyTypes,
      place: voice.place,
      meta: voice.place ? `${object} · ${voice.place}` : object,
      quote: voice.review?.quote ?? storyQuote ?? '',
      sourceLabel: t(`voice.source.${medium}`),
      date: voice.review ? formatReviewDate(voice.review, language) : null,
      // Video-Interviews verweisen auf die Videosektion dieser Seite.
      sourceHref: voice.review?.sourceUrl ?? (medium === 'video' ? `#${VIDEO_ANCHOR}` : null),
      referenceHref: voice.referenceHref,
      // Originalbewertungen erscheinen im deutschen Wortlaut, auch auf /en.
      quoteLang: voice.review ? 'de' : undefined,
    }
  }
  const voiceCards = voices.map(toCard)

  const slides = reviews.map((item): SlideshowReview => ({
    id: item.id,
    author: item.author,
    quote: item.quote,
    rating: item.rating,
    source: item.source === 'google' ? t('source.google') : t('source.golocal'),
    sourceUrl: item.sourceUrl,
    authorUrl: item.authorUrl,
    authorPhotoUrl: item.authorPhotoUrl,
    isLiveGoogle: item.isLiveGoogle,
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
          faqPage(faq),
        ]}
      />

      <section className="px-5 pt-16 pb-16 sm:px-7 md:pt-24 md:pb-20 lg:px-12">
        <div className="mx-auto w-full max-w-[1080px] text-center">
          <p className="text-brand-700 text-[11px] font-semibold tracking-[0.22em] uppercase md:text-xs">
            {t('eyebrow')}
          </p>
          <h1 className="hyphens-headline mx-auto mt-5 max-w-[20ch] font-serif text-[2.5rem] leading-[0.98] font-medium tracking-[-0.035em] text-balance sm:text-[2.8rem] md:text-[4.25rem] lg:text-[4.6rem]">
            {t('title')}
          </h1>
          <p className="text-muted-foreground mx-auto mt-6 max-w-[58ch] text-[17px] leading-[1.75] text-pretty">
            {t('lede')}
          </p>
        </div>
      </section>

      <TestimonialVideoGrid
        voices={voices}
        locale={language}
        anchorId={VIDEO_ANCHOR}
        title={t('video.title')}
      />

      <section id="nach-situation" className="scroll-mt-24 py-16 md:py-24">
        <div className="mx-auto w-full max-w-[1320px] px-5 sm:px-7 lg:px-12">
          <h2 className={SECTION_HEADING}>{t('situations.title')}</h2>
          <div className="mt-10">
            <TestimonialVoiceList
              voices={voiceCards}
              situations={VOICE_SITUATIONS.map((id) => ({
                id,
                label: t(`situations.items.${id}`),
              }))}
              types={VOICE_PROPERTY_TYPES.map((id) => ({
                id,
                label: t(`situations.types.${id}`),
              }))}
              labels={{
                list: t('situations.listLabel'),
                situation: t('situations.filters.situation'),
                type: t('situations.filters.type'),
                place: t('situations.filters.place'),
                all: t('situations.filters.all'),
                reset: t('situations.filters.reset'),
                empty: t('situations.empty'),
                openSource: t('voice.openSource'),
                reference: t('voice.reference'),
                expand: t('voice.expand'),
                collapse: t('voice.collapse'),
              }}
            />
          </div>
          <nav
            aria-label={t('links.label')}
            className="border-border mt-12 flex flex-wrap items-center gap-x-6 gap-y-3 border-t pt-6 text-sm"
          >
            <span className="text-muted-foreground text-xs font-semibold tracking-[0.16em] uppercase">
              {t('links.label')}
            </span>
            <Link href="/reviews" className={INLINE_LINK}>
              {t('links.reviews')}
            </Link>
            {PUBLIC_TESTIMONIALS.map((testimonial) => (
              <Link
                key={testimonial.slug}
                href={{ pathname: '/testimonials/[slug]', params: { slug: testimonial.slug } }}
                className={INLINE_LINK}
              >
                {testimonial.name}
              </Link>
            ))}
            <Link href="/references" className={INLINE_LINK}>
              {t('links.references')}
            </Link>
            <Link href="/property-valuation" className={INLINE_LINK}>
              {t('links.valuation')}
            </Link>
          </nav>
        </div>
      </section>

      <section className="border-border bg-muted/45 border-y px-5 py-16 sm:px-7 md:py-24 lg:px-12">
        <div className="mx-auto w-full max-w-[1080px] text-center">
          <h2 className={cn(SECTION_HEADING, 'mx-auto')}>{t('highlights.title')}</h2>
          <ul className="mx-auto mt-8 grid max-w-[880px] gap-3 text-left sm:grid-cols-2">
            {highlights.map((item) => (
              <li
                key={item}
                className="bg-background border-border flex items-start gap-3 border px-5 py-4 text-[16px] leading-[1.55]"
              >
                <Check className="text-brand-700 mt-1 size-4 shrink-0" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>

          <div className="mt-14 md:mt-18">
            <ReviewSlideshow
              reviews={slides}
              locale={language}
              showGoogleAttribution={live}
              labels={{
                carousel: t('carousel.label'),
                previous: t('carousel.previous'),
                next: t('carousel.next'),
                slide: t('carousel.slide'),
                expand: t('carousel.expand'),
                collapse: t('carousel.collapse'),
                openSource: t('carousel.openSource'),
              }}
            />
          </div>

          <ManagedAnchor
            href={GOOGLE_PROFILE}
            target="_blank"
            rel="noopener noreferrer"
            className="border-foreground hover:bg-foreground hover:text-background mt-14 inline-flex min-h-12 items-center justify-center gap-2 border px-8 py-3 text-sm font-semibold transition-colors"
          >
            {t('allLink')}
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </ManagedAnchor>
          <p className="text-muted-foreground mx-auto mt-5 max-w-[48ch] text-xs leading-relaxed text-pretty">
            {t(live ? 'attribution.live' : 'attribution.curated')}
          </p>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="mx-auto flex w-full max-w-[1320px] flex-col items-start gap-6 px-5 sm:px-7 lg:flex-row lg:items-end lg:justify-between lg:px-12">
          <div>
            <h2 className={SECTION_HEADING}>{t('feedback.title')}</h2>
            <p className="text-muted-foreground mt-5 max-w-[56ch] text-[17px] leading-[1.75] text-pretty">
              {t('feedback.text')}
            </p>
          </div>
          {/* Im Bestand gibt es keine Place-ID für den direkten Link zum
              Bewertungsformular; bis sie vorliegt, öffnet der Button das Google-Profil. */}
          <ManagedAnchor
            href={GOOGLE_PROFILE}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-brand-600 hover:bg-brand-700 inline-flex min-h-12 shrink-0 items-center justify-center gap-2 px-7 py-3 text-sm font-semibold text-white transition-colors active:translate-y-px"
          >
            {t('feedback.button')}
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </ManagedAnchor>
        </div>
      </section>

      <ReferenceProofRail
        references={await listReferencesByPropertyType('house')}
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
        secondary={{ label: t('cta.secondary'), href: '/appointment' }}
      />
    </div>
  )
}
