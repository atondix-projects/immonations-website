import { ManagedAnchor } from '@/components/site/managed-anchor'
import Image from '@/components/site/managed-image'
import { GuideLink } from '@/components/site/guides/guide-link'
import { ArrowUpRight, BadgeCheck } from 'lucide-react'
import { getLocale, getTranslations } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import { REAL_REVIEWS_POST_SLUG } from '@/lib/content/blog'
import { MAKLER_SIEGER_PROFILE } from '@/lib/content/review-portals'
import {
  testimonialCoverClass,
  testimonialImage,
  testimonialVideo,
  type TestimonialId,
  type TestimonialStory,
} from '@/lib/content/testimonials'
import {
  formatGoogleCheckedAt,
  formatGoogleRating,
  getGoogleRatingSummary,
} from '@/lib/content/google-reviews'
import { AnimatedNumber } from '@/components/site/animated-number'
import { ReviewRotator, type TestimonialVideoSlide } from './review-rotator'
import { RatingStars, ScoreboardGrid, ScoreboardTile } from './review-scoreboard-motion'
import { GOOGLE_PROFILE, ReviewPortalGrid, type ReviewPortal } from './review-portals'
import { CONTAINER, SECTION_LINK, SectionHeader } from './section-shell'

type Headline = { platform: string; rating: string; count: string; link: string }
type Stat = { value: string; label: string }
type FeedbackVoice = {
  id: TestimonialId
  name: string
  title: string
  available: boolean
}

function getVideoTestimonials(stories: TestimonialStory[], voices: FeedbackVoice[]) {
  return voices.flatMap((voice) => {
    const video = testimonialVideo(voice.id)
    if (!voice.available || !video) return []
    const story = stories.find((item) => item.id === voice.id)

    return [
      {
        video,
        poster: testimonialImage(voice.id),
        posterClassName: testimonialCoverClass(voice.id),
        story: {
          name: story?.name ?? voice.name,
          context: story?.context ?? voice.title,
          quote: story?.quote,
          result: story?.result,
        },
      },
    ]
  }) satisfies TestimonialVideoSlide[]
}

export async function Reviews({ compact = false }: { compact?: boolean }) {
  const t = await getTranslations('Home.reviews')
  const tTestimonials = await getTranslations('Testimonials')
  const tFeedback = await getTranslations('Home.feedback')
  const tVideo = await getTranslations('VideoDialog')
  const locale = await getLocale()
  const language = locale === 'en' ? 'en' : 'de'
  const googleRating = await getGoogleRatingSummary()
  const portalDates = [
    googleRating.live
      ? t('googleLive')
      : t('googleAsOf', { date: formatGoogleCheckedAt(language) }),
    t('otherPortalsAsOf'),
  ].join(' · ')
  const headline: Headline = {
    ...(t.raw('headline') as Headline),
    rating: formatGoogleRating(googleRating.rating, language),
    count: t('headline.count', { count: googleRating.reviewCount }),
  }
  const stats = t.raw('stats') as Stat[]
  // The Google card shows the same live figures as the headline.
  const portals = (t.raw('portals') as ReviewPortal[]).map((portal) =>
    portal.id === 'google' ? { ...portal, rating: headline.rating, basis: headline.count } : portal,
  )
  const visiblePortals = compact
    ? portals.filter((portal) => portal.kind === 'direct').slice(0, 5)
    : portals
  const testimonialItems = tTestimonials.raw('items') as TestimonialStory[]
  const feedbackItems = tFeedback.raw('items') as FeedbackVoice[]
  const videoTestimonials = getVideoTestimonials(testimonialItems, feedbackItems)

  return (
    <section
      id="bewertungen"
      className={
        compact
          ? 'border-border bg-muted/65 scroll-mt-24 border-y py-16 md:py-22'
          : 'border-border bg-muted/65 scroll-mt-24 border-y py-18 md:py-28'
      }
    >
      <div className={CONTAINER}>
        <SectionHeader eyebrow={t('eyebrow')} title={t('title')} />
        <p className="text-muted-foreground -mt-7 mb-12 max-w-[62ch] text-[17px] leading-[1.75] text-pretty md:-mt-10 md:mb-16">
          {t('lead')}
        </p>

        {/* Headline rating, aggregate figures, and the independent seal — with a staggered
            reveal, a pointer glow on the grid lines, and per-tile hover states. Hover
            backgrounds stay opaque so the glow underneath never bleeds into a tile. */}
        <ScoreboardGrid className="border-border grid gap-px overflow-hidden border bg-neutral-300 lg:grid-cols-[0.9fr_1.1fr_auto]">
          <ScoreboardTile className="group/google bg-background hover:bg-brand-50 flex flex-col justify-between gap-8 p-6 transition-colors duration-300 sm:p-8">
            <div>
              {/* The Google asset is the square “G” mark, so it is paired with the name. */}
              <div className="flex items-center gap-2.5">
                <Image
                  src="/images/reviews/portals/google.svg"
                  alt=""
                  width={32}
                  height={32}
                  unoptimized
                  className="size-7 object-contain transition-transform duration-300 group-hover/google:scale-110 motion-reduce:transition-none"
                />
                <span className="text-base font-semibold">{headline.platform}</span>
              </div>
              <div className="mt-7 flex items-end gap-3">
                <AnimatedNumber
                  value={headline.rating}
                  className="group-hover/google:text-brand-800 font-serif text-[4.25rem] leading-none font-medium tracking-[-0.04em] transition-colors duration-300"
                />
                <span className="text-muted-foreground pb-2 text-sm">{t('ratingSuffix')}</span>
              </div>
              <RatingStars
                rating={googleRating.rating}
                label={`${headline.rating} ${t('ratingSuffix')}`}
              />
              <p className="text-muted-foreground mt-4 text-sm">{headline.count}</p>
            </div>
            <ManagedAnchor
              href={GOOGLE_PROFILE}
              target="_blank"
              rel="noopener noreferrer"
              className="group/link text-brand-700 relative inline-flex w-fit items-center gap-2 pb-1 text-sm font-semibold"
            >
              {headline.link}
              <ArrowUpRight
                className="size-4 transition-transform duration-300 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 motion-reduce:transition-none"
                aria-hidden="true"
              />
              <span
                aria-hidden="true"
                className="bg-brand-700/30 absolute inset-x-0 bottom-0 h-px"
              />
              <span
                aria-hidden="true"
                className="bg-brand-700 absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 transition-transform duration-500 ease-out group-hover/link:scale-x-100 motion-reduce:transition-none"
              />
            </ManagedAnchor>
          </ScoreboardTile>

          <ScoreboardTile className="grid">
            {/* No own background: the gaps show the grid's lines and pointer glow. */}
            <dl className="grid h-full gap-px sm:grid-cols-3 lg:grid-cols-1 lg:grid-rows-3">
              {stats.map((stat, index) => (
                <div
                  key={stat.label}
                  className="group/stat bg-background hover:bg-brand-50 relative flex h-full flex-col justify-center gap-1.5 overflow-hidden p-6 transition-colors duration-300 sm:p-8 lg:flex-row lg:items-center lg:justify-start lg:gap-5 lg:px-8 lg:py-0"
                >
                  {/* Accent bar grows in from the bottom on hover. */}
                  <span
                    aria-hidden="true"
                    className="bg-brand-600 absolute inset-y-0 left-0 w-[3px] origin-bottom scale-y-0 transition-transform duration-300 ease-out group-hover/stat:scale-y-100 motion-reduce:transition-none"
                  />
                  <dt className="text-muted-foreground group-hover/stat:text-foreground order-2 text-sm transition-colors duration-300">
                    {stat.label}
                  </dt>
                  <dd className="order-1 transition-transform duration-300 ease-out group-hover/stat:translate-x-1.5 motion-reduce:transition-none lg:w-24 lg:shrink-0">
                    <AnimatedNumber
                      value={stat.value}
                      delay={0.3 + index * 0.15}
                      className="group-hover/stat:text-brand-700 font-serif text-[2.5rem] leading-none font-medium tracking-[-0.03em] transition-colors duration-300"
                    />
                  </dd>
                </div>
              ))}
            </dl>
          </ScoreboardTile>

          <ScoreboardTile className="bg-background hover:bg-brand-50 flex flex-col justify-between gap-6 p-6 transition-colors duration-300 sm:p-8 lg:max-w-[19.5rem]">
            <ManagedAnchor
              href={MAKLER_SIEGER_PROFILE}
              target="_blank"
              rel="noopener noreferrer"
              className="group/seal focus-visible:ring-brand-700 w-fit focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              {/* A light sweep crosses the badge on hover. */}
              <span className="relative block w-fit overflow-hidden rounded-md shadow-none transition-[translate,box-shadow] duration-300 group-hover/seal:-translate-y-1 group-hover/seal:shadow-[0_14px_30px_-12px_rgb(11_79_106/0.55)] motion-reduce:transition-none">
                <Image
                  src="/images/reviews/maklersieger-badge.svg"
                  alt={t('sealAlt')}
                  width={300}
                  height={100}
                  unoptimized
                  className="h-[74px] w-auto"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 bg-linear-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 ease-out group-hover/seal:translate-x-[300%] motion-reduce:hidden"
                />
              </span>
              {/* Pfeil inline im Textfluss, damit er beim Umbruch am letzten Wort bleibt. */}
              <span className="text-brand-700 mt-4 flex items-start gap-2 text-sm font-semibold">
                <BadgeCheck
                  className="mt-0.5 size-4 shrink-0 transition-transform duration-300 group-hover/seal:scale-125 group-hover/seal:rotate-12 motion-reduce:transition-none"
                  aria-hidden="true"
                />
                <span>
                  {t('verifiedProfile')}
                  <ArrowUpRight
                    className="ml-1 inline size-4 align-[-0.2em] transition-transform duration-300 group-hover/seal:translate-x-0.5 group-hover/seal:-translate-y-0.5 motion-reduce:transition-none"
                    aria-hidden="true"
                  />
                </span>
              </span>
            </ManagedAnchor>
            <p className="text-muted-foreground text-xs leading-relaxed text-pretty">
              {t('sealNote')}
            </p>
          </ScoreboardTile>
        </ScoreboardGrid>

        {/* Playable interviews rotate with their matching documented sale stories. */}
        <div className="mt-14 md:mt-16">
          <ReviewRotator
            slides={videoTestimonials}
            labels={{
              carousel: t('carouselLabel'),
              previous: t('previousReview'),
              next: t('nextReview'),
              slide: t('reviewSlide'),
              video: t('videoLabel'),
              play: tVideo('play'),
              close: tVideo('close'),
              transcript: tVideo('transcript'),
            }}
            fallback={tTestimonials('videoFallback')}
          />
        </div>
        <p className="text-muted-foreground mt-4 max-w-[62ch] text-xs leading-relaxed text-pretty">
          {t('selectionNote')}{' '}
          <Link
            href={{
              pathname: '/blog/[slug]',
              params: { slug: REAL_REVIEWS_POST_SLUG[language] },
            }}
            className="text-brand-700 hover:text-brand-800 tap-area inline-block font-semibold transition-colors"
          >
            {t('guideLink')}
          </Link>
        </p>

        {/* Every public review profile, with its rating and source basis. */}
        <div className="border-border mt-14 border-t pt-8 md:mt-20 md:pt-10">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
            <div>
              <p className="text-brand-700 text-[11px] font-semibold tracking-[0.2em] uppercase">
                {t('portalTitle')}
              </p>
              <p className="mt-3 font-serif text-[1.75rem] leading-[1.15] font-medium tracking-[-0.02em] text-balance md:text-[2.1rem]">
                {t('portalClaim')}
              </p>
            </div>
            <p className="text-muted-foreground max-w-[46ch] text-sm leading-relaxed text-pretty">
              {t('portalIntro')}
            </p>
          </div>

          <ReviewPortalGrid
            portals={visiblePortals}
            labels={{
              direct: t('sourceDirect'),
              aggregate: t('sourceAggregate'),
              openProfile: t('openProfile'),
            }}
            compact={compact}
          />

          {compact ? (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-x-10 gap-y-3">
              <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
                <Link href="/reviews" className={SECTION_LINK}>
                  {t('allProfilesLink')}
                </Link>
                <GuideLink id="immonation-experiences" />
              </div>
              <p className="text-muted-foreground text-xs">{portalDates}</p>
            </div>
          ) : (
            <div className="text-muted-foreground mt-4 flex flex-wrap items-start justify-between gap-x-10 gap-y-2 text-xs leading-relaxed">
              <p className="max-w-3xl text-pretty">{t('portalNote')}</p>
              <p>{portalDates}</p>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
