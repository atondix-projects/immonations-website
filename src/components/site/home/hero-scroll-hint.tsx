'use client'

import { ChevronDown } from 'lucide-react'
import { motion, useScroll, useTransform } from 'motion/react'

/** Scroll distance (px) over which the hint fades out once the visitor starts scrolling. */
const FADE_DISTANCE = 160

/**
 * Scroll cue at the foot of the pinned hero. The hero pins for 220svh while the mark
 * docks and the house builds, so without a cue the first screen reads as the whole page. Decorative only:
 * the content below is reachable by ordinary scrolling and keyboard navigation.
 */
export function HeroScrollHint({ label }: { label: string }) {
  const { scrollY } = useScroll()
  const opacity = useTransform(scrollY, [0, FADE_DISTANCE], [1, 0])

  return (
    <motion.div
      style={{ opacity }}
      aria-hidden="true"
      className="hero-pin:grid pointer-events-none absolute inset-x-0 bottom-5 mx-auto hidden w-full max-w-[1320px] grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] gap-x-16 px-10"
    >
      {/* Same columns as the hero grid: the cue sits under the house, clear of the seal strip. */}
      <div className="col-start-2 flex flex-col items-center gap-1.5 text-white/70">
        <span className="text-[11px] font-semibold tracking-[0.22em] uppercase">{label}</span>
        <ChevronDown className="size-5 animate-bounce motion-reduce:animate-none" />
      </div>
    </motion.div>
  )
}
