'use client'

import { lazy, Suspense, useEffect, useId, useRef, useState, useSyncExternalStore } from 'react'
import { motion, useMotionValue } from 'motion/react'
import { useTranslations } from 'next-intl'
import { ImmonationMark } from '@/components/site/brand/immonation-mark'
import { ValuationEntryBar } from '@/components/site/valuation/valuation-entry-bar'
import { useMediaQuery } from '@/lib/use-media-query'
import { DESKTOP_QUERY } from '@/lib/viewport'
import { HeroHouse } from './hero-house'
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
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="from-brand-800/40 absolute inset-0 bg-gradient-to-tr via-transparent to-transparent opacity-70" />
          {/* Kopf-Scrim: sichert Kontrast für den transparenten Header. */}
          <div className="absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-black/50 to-transparent" />
        </div>

        <div className="relative mx-auto grid h-full w-full max-w-[1320px] content-center items-center gap-x-16 gap-y-12 px-6 pt-[calc(var(--header-height)+2.75rem)] pb-14 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:px-10 lg:pb-12">
          <div className="flex min-w-0 flex-col gap-10">
            <div className="flex flex-col gap-5">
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
                  className="text-brand-200 text-[13px] font-semibold tracking-[0.14em] uppercase"
                  {...getRise(reduceMotion, STAGE_DELAYS.eyebrow)}
                >
                  {t('seller.eyebrow')}
                </motion.span>
              </div>
              <RevealTitle
                id={titleId}
                title={t('seller.title')}
                reduceMotion={reduceMotion}
                className="text-[length:clamp(2.1rem,min(3.8vw,6.2svh),3.75rem)] leading-[1.08]"
              />
              <motion.p
                className="max-w-[48ch] text-[17px] leading-[1.55] text-neutral-300 xl:text-lg"
                {...getRise(reduceMotion, STAGE_DELAYS.subtitle, true)}
              >
                {t('seller.subtitle')}
              </motion.p>
            </div>
            <motion.div
              className="max-w-[600px]"
              {...getRise(reduceMotion, STAGE_DELAYS.ctas, true)}
            >
              <ValuationEntryBar />
            </motion.div>
            <motion.div className="max-w-[600px]" {...getRise(reduceMotion, STAGE_DELAYS.rating)}>
              <HeroSealStrip />
            </motion.div>
          </div>

          <motion.div
            ref={stageRef}
            className="min-w-0"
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
        </div>
        <HeroScrollHint label={t('scrollHint')} />
      </div>
    </section>
  )
}
