'use client'

import {
  lazy,
  Suspense,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type RefObject,
} from 'react'
import { motion, useMotionValue } from 'motion/react'
import { useTranslations } from 'next-intl'
import { ImmonationMark } from '@/components/site/brand/immonation-mark'
import { ValuationEntryBar } from '@/components/site/valuation/valuation-entry-bar'
import { useMediaQuery } from '@/lib/use-media-query'
import { DESKTOP_QUERY, HERO_PIN_QUERY } from '@/lib/viewport'
import { backdropStyle, useHeroBackdrop, type HeroBackdrop } from './hero-backdrop'
import { HeroFilm } from './hero-film'
import { HeroHouse } from './hero-house'
import { DockedHouse } from './hero-house-dock'
import { HeroScrollHint } from './hero-scroll-hint'
import { HeroSealStrip } from './hero-seal-strip'
import type { HeroPhase } from './hero-phase'
import { EASE, RevealTitle, STAGE_DELAYS, getRise } from './hero-motion'

/** Scroll-driven house build: a desktop-only behaviour layer, fetched on demand. */
const HeroScrollHouse = lazy(() =>
  import('./hero-scroll-house').then((module) => ({ default: module.HeroScrollHouse })),
)

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'
// Capped by the height left under the header, so short screens keep air above and below.
const HOUSE_CLASS = 'mx-auto w-full max-w-[min(72svh,calc((100svh-12rem)*1.09))]'
// From lg: a 4:5 panel as wide as the column, capped so its height fits under the header
// with room for the scroll cue (0.8 = width per height). Below lg: the whole hero.
const STAGE_CLASS =
  'max-lg:absolute max-lg:inset-0 lg:relative lg:order-last lg:mx-auto lg:flex lg:aspect-[4/5] lg:w-full lg:max-w-[max(18rem,calc((100svh-var(--header-height)-8.5rem)*0.8))] lg:items-center lg:justify-center'
// Below lg the poster spans the viewport but lies under a 72–95 % scrim: two thirds of the
// viewport width is all the detail that survives, and it keeps the phone download small.
const FILM_SIZES = '(min-width: 64rem) 34rem, 66vw'
/**
 * Pause control, kept clear of whatever covers the hero's lower right (consent notice,
 * corner dock, mobile tab bar): below lg at the right end of the eyebrow row, which leaves
 * room for it (`max-lg:pr-14`); from lg in the panel's lower left, beside the house.
 */
const FILM_CONTROL_CLASS =
  'top-[calc(var(--header-height)+2.5rem)] right-3 lg:top-auto lg:right-auto lg:bottom-3 lg:left-3'
/**
 * Darkening above the film below lg, where white text sits on it: 72 % of surface-dark is
 * the floor everywhere (white keeps at least 6:1 even on a pure white frame) and it closes
 * towards the foot, where the seals stand. From lg the house story's veil takes over.
 */
const FILM_SCRIM_CLASS =
  'max-lg:from-surface-dark/72 max-lg:to-surface-dark/95 max-lg:bg-gradient-to-b max-lg:from-45%'

/**
 * A house at a fixed point of the story: the finished one, or the logo before the build —
 * docked in the corner when the story pins, so the scroll layer takes over without a jump.
 */
function StaticHouse({
  built,
  docked,
  stageRef,
  heroRef,
  backdrop,
}: {
  built: boolean
  docked: boolean
  stageRef: RefObject<HTMLElement | null>
  heroRef: RefObject<HTMLElement | null>
  backdrop: HeroBackdrop
}) {
  const house = useMotionValue(built ? 1 : 0)
  const dock = useMotionValue(docked ? 0 : 1)
  useEffect(() => house.set(built ? 1 : 0), [built, house])
  useEffect(() => dock.set(docked ? 0 : 1), [docked, dock])
  return (
    <DockedHouse
      dock={dock}
      house={house}
      stageRef={stageRef}
      heroRef={heroRef}
      backdrop={backdrop}
      className={HOUSE_CLASS}
    >
      <HeroHouse progress={house} idPrefix="home-hero" className="w-full" />
    </DockedHouse>
  )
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
 * house on the right. Pinned, the mark waits small in the film panel's corner, the scroll
 * brings it to the centre and builds the house from it; the intro video lives in the
 * site-tour button in the corner instead of competing with the form here.
 *
 * The silent property film is the ground the story plays on: from `lg` a 4:5 panel behind
 * the house, below `lg` the whole hero behind the text (no house there).
 */
export function HomeHeroStory() {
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
  // The film's picture layer: the house story moves, blurs and darkens it from lg.
  const backdrop = useHeroBackdrop()
  const filmLayerStyle = backdropStyle(backdrop)

  const isDesktop = useMediaQuery(DESKTOP_QUERY)
  const pinned = useMediaQuery(HERO_PIN_QUERY) === true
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
      className="bg-surface-dark hero-pin:h-[220svh] relative -mt-[var(--header-height)]"
      data-home-hero-story
      data-hero-phase={builtHouse ? 'house' : phase}
    >
      <div
        ref={pinRef}
        className="hero-pin:sticky hero-pin:top-0 hero-pin:h-svh relative overflow-hidden"
      >
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="from-brand-800/40 absolute inset-0 bg-gradient-to-tr via-transparent to-transparent opacity-70" />
          {/* Kopf-Scrim: sichert Kontrast für den transparenten Header. */}
          <div className="absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-black/50 to-transparent" />
        </div>

        <div className="relative mx-auto grid h-full w-full max-w-[1320px] content-center items-center gap-x-16 gap-y-12 px-6 pt-[calc(var(--header-height)+2.75rem)] pb-14 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:px-10 lg:pb-12">
          {/* Stage. Below lg it is the whole hero, film only; from lg the 4:5 film panel the
              house builds in front of. The film sits outside the rise-in so the poster
              paints with the first frame instead of waiting for hydration. First in the
              DOM, so the pause control is reached before the form; `lg:order-last` puts
              the panel in the right-hand column. */}
          <div ref={stageRef} className={STAGE_CLASS}>
            <HeroFilm
              reduceMotion={reduceMotion}
              labels={{ pause: t('film.pause'), play: t('film.play') }}
              sizes={FILM_SIZES}
              className="absolute inset-0"
              scrimClassName={FILM_SCRIM_CLASS}
              controlClassName={FILM_CONTROL_CLASS}
              layerStyle={filmLayerStyle}
              veil={backdrop.veil}
            />
            {/* Kopf-Scrim wie oben, hier über dem Film: Kontrast für den transparenten Header. */}
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-black/50 to-transparent lg:hidden"
              aria-hidden="true"
            />
            {isDesktop === false ? null : (
              <motion.div
                className="relative hidden w-full lg:block"
                {...getRise(reduceMotion, STAGE_DELAYS.eyebrow)}
              >
                {scrollDriven ? (
                  <Suspense
                    fallback={
                      <StaticHouse
                        built={false}
                        docked={pinned}
                        stageRef={stageRef}
                        heroRef={pinRef}
                        backdrop={backdrop}
                      />
                    }
                  >
                    <HeroScrollHouse
                      sectionRef={sectionRef}
                      pinRef={pinRef}
                      stageRef={stageRef}
                      backdrop={backdrop}
                      onPhase={onPhase}
                      className={HOUSE_CLASS}
                    />
                  </Suspense>
                ) : (
                  <StaticHouse
                    built={builtHouse}
                    docked={false}
                    stageRef={stageRef}
                    heroRef={pinRef}
                    backdrop={backdrop}
                  />
                )}
              </motion.div>
            )}
          </div>

          {/* Above the film, which fills the hero behind this column below lg. */}
          <div className="relative z-10 flex min-w-0 flex-col gap-10">
            <div className="flex flex-col gap-5">
              <div className="flex items-center gap-2.5 max-lg:pr-14">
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
                  className="lg:text-brand-200 text-[13px] font-semibold tracking-[0.14em] text-white uppercase"
                  {...getRise(reduceMotion, STAGE_DELAYS.eyebrow)}
                >
                  {t('seller.eyebrow')}
                </motion.span>
              </div>
              <RevealTitle
                id={titleId}
                title={t('seller.title')}
                reduceMotion={reduceMotion}
                className="text-[length:clamp(min(2.1rem,9.4vw),min(3.8vw,6.2svh),3.75rem)] leading-[1.08]"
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
              {/* Below lg the film runs behind the bar: near-opaque there, so its small
                  print keeps AA contrast whatever frame is showing. */}
              <ValuationEntryBar className="max-lg:bg-surface-dark/90" />
            </motion.div>
            <motion.div className="max-w-[600px]" {...getRise(reduceMotion, STAGE_DELAYS.rating)}>
              <HeroSealStrip />
            </motion.div>
          </div>
        </div>
        <HeroScrollHint label={t('scrollHint')} />
      </div>
    </section>
  )
}
