'use client'

import { lazy, Suspense, useEffect, useId, useRef, useState, useSyncExternalStore } from 'react'
import { motion, useMotionValue } from 'motion/react'
import { useLocale, useTranslations } from 'next-intl'
import { LOCAL_SALE_CITY_NAMES } from '@/content/local-sales'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/routing'
import { ImmonationMark } from '@/components/site/brand/immonation-mark'
import { ValuationEntryBar } from '@/components/site/valuation/valuation-entry-bar'
import { useMediaQuery } from '@/lib/use-media-query'
import { DESKTOP_QUERY } from '@/lib/viewport'
import { HeroFilm } from './hero-film'
import { HeroHouse } from './hero-house'
import { HeroScrollHint } from './hero-scroll-hint'
import { HeroSealStrip, type GoogleSeal } from './hero-seal-strip'
import type { HeroPhase } from './hero-phase'
import { EASE, RevealTitle, STAGE_DELAYS, getRise } from './hero-motion'

/** Scroll-driven house build: a desktop-only behaviour layer, fetched on demand. */
const HeroScrollHouse = lazy(() =>
  import('./hero-scroll-house').then((module) => ({ default: module.HeroScrollHouse })),
)

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'
const HERO_CITIES = ['zirndorf', 'nuernberg', 'fuerth', 'erlangen'] as const

function HeroCities({ text }: { text: string }) {
  const locale = useLocale() as Locale
  // Match by name so an edited or reordered Cockpit label never points to another city.
  return text.split('·').map((part, index) => {
    const name = part.trim()
    const slug = HERO_CITIES.find((city) => LOCAL_SALE_CITY_NAMES[city][locale] === name)
    if (!slug) return <span key={index}>{name}</span>
    return (
      <Link
        key={index}
        href={{ pathname: '/locations/[slug]', params: { slug } }}
        className="inline-flex min-h-11 min-w-11 items-center underline decoration-current/40 underline-offset-4 hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        {name}
      </Link>
    )
  })
}
// Capped by the height left under the header, so short screens keep air above and below.
const HOUSE_CLASS = 'mx-auto w-full max-w-[min(72svh,calc((100svh-12rem)*1.09))]'
// From lg: a 4:5 box for the house, as wide as the column, capped so its height fits under
// the header with room for the scroll cue (0.8 = width per height). Below lg: no house.
const STAGE_CLASS =
  'hidden lg:relative lg:order-last lg:mx-auto lg:flex lg:aspect-[4/5] lg:w-full lg:max-w-[max(18rem,calc((100svh-var(--header-height)-8.5rem)*0.8))] lg:items-center lg:justify-center'
/**
 * The film fills the hero, but never wider than 100rem: the portrait source has to cover
 * a landscape box, and every px of width crops more off its top and bottom. 100rem stays
 * clearly wider than the 1320 px content column; beyond it the sides fade into the
 * section ground.
 */
const FILM_CLASS =
  'absolute inset-y-0 left-1/2 w-full max-w-[100rem] -translate-x-1/2 min-[102rem]:[mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]'
// Blurred and under a 60–95 % scrim: the 720 px source is all the detail that survives.
const FILM_SIZES = '(min-width: 100rem) 100rem, 100vw'
/**
 * Darkening above the film, where white text sits on it. Below lg 72 % of surface-dark is
 * the floor everywhere (white keeps at least 6:1 even on a pure white frame) and it closes
 * towards the foot, where the seals stand. From lg it is darkest behind the text column
 * and opens towards the house.
 */
const FILM_SCRIM_CLASS =
  'from-surface-dark/72 to-surface-dark/95 bg-gradient-to-b from-45% lg:from-surface-dark/82 lg:to-surface-dark/62 lg:bg-gradient-to-r lg:from-35%'

/** A house at a fixed point of the build: the finished one, or the logo frame. */
function StaticHouse({ built }: { built: boolean }) {
  const progress = useMotionValue(built ? 1 : 0)
  useEffect(() => progress.set(built ? 1 : 0), [built, progress])
  return <HeroHouse progress={progress} idPrefix="home-hero" className={HOUSE_CLASS} />
}

function subscribeToReducedMotion(onChange: () => void) {
  const mediaQuery = window.matchMedia(REDUCED_MOTION_QUERY)
  mediaQuery.addEventListener('change', onChange)
  return () => mediaQuery.removeEventListener('change', onChange)
}

function getReducedMotionPreference() {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches
}

/**
 * Homepage hero: headline, one line of context and the valuation entry on the left, the
 * house on the right. Pinned, the scroll builds the house; the intro video lives in the
 * site-tour button in the corner instead of competing with the form here.
 *
 * The silent property film, softly blurred and darkened, is the ground the whole hero
 * plays on (no house below `lg`).
 */
export function HomeHeroStory({ googleSeal }: { googleSeal: GoogleSeal }) {
  const t = useTranslations('Home.hero')
  const titleId = useId()
  const sectionRef = useRef<HTMLElement>(null)
  const pinRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const reduceMotion = useSyncExternalStore(
    subscribeToReducedMotion,
    getReducedMotionPreference,
    () => false,
  )
  const [phase, setPhase] = useState<HeroPhase>('logo')

  const isDesktop = useMediaQuery(DESKTOP_QUERY)
  // Below lg (or with reduced motion) the house is simply finished: no scroll subscription.
  const scrollDriven = isDesktop === true && !reduceMotion
  // Server and phones render the finished house; only the lazy desktop layer starts unbuilt.
  const builtHouse = reduceMotion || !scrollDriven

  const onPhase = (nextPhase: HeroPhase) =>
    setPhase((currentPhase) => (currentPhase === nextPhase ? currentPhase : nextPhase))

  return (
    <section
      ref={sectionRef}
      aria-labelledby={titleId}
      className="bg-surface-dark hero-pin:h-[180svh] relative -mt-[var(--header-height)]"
      data-home-hero-story
      data-hero-phase={builtHouse ? 'house' : phase}
    >
      <div
        ref={pinRef}
        className="hero-pin:sticky hero-pin:top-0 hero-pin:h-svh relative overflow-hidden"
      >
        {/* The film sits outside the rise-in so the poster paints with the first frame
            instead of waiting for hydration. */}
        <HeroFilm
          reduceMotion={reduceMotion}
          sizes={FILM_SIZES}
          className={FILM_CLASS}
          scrimClassName={FILM_SCRIM_CLASS}
        />
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="from-brand-800/40 absolute inset-0 bg-gradient-to-tr via-transparent to-transparent opacity-70" />
          {/* Kopf-Scrim: sichert Kontrast für den transparenten Header. */}
          <div className="absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-black/50 to-transparent" />
        </div>

        <div className="relative mx-auto grid h-full w-full max-w-[1320px] content-center items-center gap-x-16 gap-y-12 px-6 pt-[calc(var(--header-height)+2.75rem)] pb-14 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:px-10 lg:pb-12">
          {/* The house, from lg; `lg:order-last` puts it in the right-hand column. */}
          <div ref={stageRef} className={STAGE_CLASS}>
            {isDesktop === false ? null : (
              <motion.div
                className="relative hidden w-full lg:block"
                {...getRise(reduceMotion, STAGE_DELAYS.eyebrow)}
              >
                {scrollDriven ? (
                  <Suspense fallback={<StaticHouse built={false} />}>
                    <HeroScrollHouse
                      sectionRef={sectionRef}
                      pinRef={pinRef}
                      stageRef={stageRef}
                      onPhase={onPhase}
                      className={HOUSE_CLASS}
                    />
                  </Suspense>
                ) : (
                  <StaticHouse built={builtHouse} />
                )}
              </motion.div>
            )}
          </div>

          {/* Above the film, which fills the hero behind this column. */}
          <div className="relative z-10 flex min-w-0 flex-col gap-10">
            <div className="@container flex flex-col gap-5">
              <div className="flex items-center gap-2.5">
                {/* Gleiches CI-Element wie vor den Sektions-Eyebrows — ein Marker sitewide. */}
                <motion.span
                  className="block"
                  initial={reduceMotion ? false : { opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: reduceMotion ? 0 : 0.7, ease: EASE }}
                >
                  <ImmonationMark className="h-6" />
                </motion.span>
                <motion.span
                  className="lg:text-brand-200 grid min-w-0 grid-cols-2 items-center justify-items-start gap-x-4 text-[12px] font-semibold tracking-[0.08em] text-white uppercase @min-[20rem]:flex @min-[20rem]:flex-wrap @min-[20rem]:gap-x-3 @min-[20rem]:text-[11px] @min-[20rem]:tracking-[0.04em] @min-[26rem]:gap-x-5 @min-[26rem]:text-[13px] @min-[26rem]:tracking-[0.12em]"
                  {...getRise(reduceMotion, STAGE_DELAYS.eyebrow)}
                >
                  <HeroCities text={t('seller.eyebrow')} />
                </motion.span>
              </div>
              <RevealTitle
                id={titleId}
                title={t('seller.title')}
                reduceMotion={reduceMotion}
                className="text-[length:clamp(1.375rem,min(8cqi,6.2svh),3.75rem)] leading-[1.08]"
              />
              <motion.p
                className="max-w-[48ch] text-[17px] leading-[1.55] text-white lg:text-neutral-300 xl:text-lg"
                {...getRise(reduceMotion, STAGE_DELAYS.subtitle, true)}
              >
                {t('seller.subtitle')}
              </motion.p>
            </div>
            <motion.div
              className="max-w-[600px]"
              {...getRise(reduceMotion, STAGE_DELAYS.ctas, true)}
            >
              {/* Below lg the scrim is lighter behind the bar: near-opaque there, so its
                  small print keeps AA contrast whatever frame is showing. */}
              <ValuationEntryBar className="max-lg:bg-surface-dark/90" />
            </motion.div>
            <motion.div className="max-w-[600px]" {...getRise(reduceMotion, STAGE_DELAYS.rating)}>
              <HeroSealStrip googleSeal={googleSeal} />
            </motion.div>
          </div>
        </div>
        <HeroScrollHint label={t('scrollHint')} />
      </div>
    </section>
  )
}
