'use client'

import { useMotionValueEvent, useScroll, useSpring, useTransform } from 'motion/react'
import { useEffect, type RefObject } from 'react'
import { HeroHouse } from './hero-house'
import { toHouseProgress } from './hero-scroll-choreography'
import { getHeroPhase, type HeroPhase } from './hero-phase'

const PROGRESS_SPRING = { stiffness: 140, damping: 30, mass: 0.5, restDelta: 0.0005 } as const
/** Unpinned, the story completes once the stage centre reaches the viewport centre. */
const MIN_FLOW_TRAVEL = 0.45

const clampProgress = (value: number) => Math.min(Math.max(value, 0), 1)

/**
 * The `hero-pin` variant in globals.css decides whether the story pins (wide and tall
 * enough, motion welcome). Reading the resulting `position: sticky` keeps that CSS the
 * single source of truth: pinned, the house builds over the section's extra scroll
 * height; unpinned, it builds as the stage scrolls towards the middle of the viewport.
 */
function readHouseProgress(
  scrollPosition: number,
  section: HTMLElement | null,
  pin: HTMLElement | null,
  stage: HTMLElement | null,
): number {
  if (!section || !pin || !stage) return 0
  const viewport = window.innerHeight

  if (getComputedStyle(pin).position === 'sticky') {
    const sectionTop = section.getBoundingClientRect().top + scrollPosition
    const travel = Math.max(section.offsetHeight - viewport, 1)
    return toHouseProgress((scrollPosition - sectionTop) / travel, true)
  }

  const stageBox = stage.getBoundingClientRect()
  const stageMiddle = stageBox.top + scrollPosition + stageBox.height / 2
  const travel = Math.max(stageMiddle - viewport / 2, viewport * MIN_FLOW_TRAVEL)
  return toHouseProgress(clampProgress(scrollPosition / travel), false)
}

/**
 * Behaviour layer of the home hero (desktop only): scroll position drives the house build
 * and reports the story phase back to the section. Loaded lazily; below lg the section
 * renders the finished house without any scroll subscription.
 */
export function HeroScrollHouse({
  sectionRef,
  pinRef,
  stageRef,
  onPhase,
  className,
}: {
  sectionRef: RefObject<HTMLElement | null>
  pinRef: RefObject<HTMLElement | null>
  stageRef: RefObject<HTMLElement | null>
  onPhase: (phase: HeroPhase) => void
  className?: string
}) {
  const { scrollY } = useScroll()
  const scrollProgress = useTransform(scrollY, (position) =>
    readHouseProgress(position, sectionRef.current, pinRef.current, stageRef.current),
  )
  const progress = useSpring(scrollProgress, PROGRESS_SPRING)

  useMotionValueEvent(scrollProgress, 'change', (value) => onPhase(getHeroPhase(value)))
  // This layer loads lazily, so the page may already be scrolled when it mounts: 'change'
  // would then stay silent until the next scroll. Report the starting phase once.
  useEffect(() => {
    onPhase(getHeroPhase(scrollProgress.get()))
  }, [scrollProgress, onPhase])

  return <HeroHouse progress={progress} idPrefix="home-hero" className={className} />
}
