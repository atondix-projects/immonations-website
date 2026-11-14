'use client'

import { useMotionValueEvent, useScroll, useSpring, useTransform } from 'motion/react'
import { useEffect, useRef, type RefObject } from 'react'
import type { HeroBackdrop } from './hero-backdrop'
import { HeroHouse } from './hero-house'
import { DockedHouse } from './hero-house-dock'
import { toDockProgress, toHouseProgress } from './hero-scroll-choreography'
import { getHeroPhase, type HeroPhase } from './hero-phase'

const PROGRESS_SPRING = { stiffness: 140, damping: 30, mass: 0.5, restDelta: 0.0005 } as const
/** Unpinned, the story completes once the stage centre reaches the viewport centre. */
const MIN_FLOW_TRAVEL = 0.45

const clampProgress = (value: number) => Math.min(Math.max(value, 0), 1)

type StoryProgress = { readonly progress: number; readonly pinned: boolean }

/**
 * The `hero-pin` variant in globals.css decides whether the story pins (wide and tall
 * enough, motion welcome). Reading the resulting `position: sticky` keeps that CSS the
 * single source of truth: pinned, the story plays over the section's extra scroll
 * height; unpinned, it plays as the stage scrolls towards the middle of the viewport.
 */
function readStoryProgress(
  scrollPosition: number,
  section: HTMLElement | null,
  pin: HTMLElement | null,
  stage: HTMLElement | null,
): StoryProgress {
  if (!section || !pin || !stage) return { progress: 0, pinned: false }
  const viewport = window.innerHeight

  if (getComputedStyle(pin).position === 'sticky') {
    const sectionTop = section.getBoundingClientRect().top + scrollPosition
    const travel = Math.max(section.offsetHeight - viewport, 1)
    return { progress: (scrollPosition - sectionTop) / travel, pinned: true }
  }

  const stageBox = stage.getBoundingClientRect()
  const stageMiddle = stageBox.top + scrollPosition + stageBox.height / 2
  const travel = Math.max(stageMiddle - viewport / 2, viewport * MIN_FLOW_TRAVEL)
  return { progress: clampProgress(scrollPosition / travel), pinned: false }
}

/**
 * Behaviour layer of the home hero (desktop only): scroll position docks the mark, builds
 * the house and reports the story phase back to the section. Loaded lazily; below lg the
 * section renders no house and subscribes to no scroll.
 */
export function HeroScrollHouse({
  sectionRef,
  pinRef,
  stageRef,
  backdrop,
  onPhase,
  className,
}: {
  sectionRef: RefObject<HTMLElement | null>
  pinRef: RefObject<HTMLElement | null>
  stageRef: RefObject<HTMLElement | null>
  backdrop: HeroBackdrop
  onPhase: (phase: HeroPhase) => void
  className?: string
}) {
  const pinned = useRef(false)
  const { scrollY } = useScroll()
  const storyProgress = useTransform(scrollY, (position) => {
    const story = readStoryProgress(position, sectionRef.current, pinRef.current, stageRef.current)
    pinned.current = story.pinned
    return story.progress
  })
  const smoothProgress = useSpring(storyProgress, PROGRESS_SPRING)
  const dock = useTransform(smoothProgress, (value) => toDockProgress(value, pinned.current))
  const house = useTransform(smoothProgress, (value) => toHouseProgress(value, pinned.current))

  const reportPhase = (value: number) =>
    onPhase(getHeroPhase(toHouseProgress(value, pinned.current)))
  useMotionValueEvent(storyProgress, 'change', reportPhase)
  // This layer loads lazily, so the page may already be scrolled when it mounts: 'change'
  // would then stay silent until the next scroll. Report the starting phase once.
  useEffect(() => {
    onPhase(getHeroPhase(toHouseProgress(storyProgress.get(), pinned.current)))
  }, [storyProgress, onPhase])

  return (
    <DockedHouse
      dock={dock}
      house={house}
      stageRef={stageRef}
      heroRef={pinRef}
      backdrop={backdrop}
      className={className}
    >
      <HeroHouse progress={house} idPrefix="home-hero" className="w-full" />
    </DockedHouse>
  )
}
