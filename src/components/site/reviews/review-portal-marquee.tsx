'use client'

import { Pause, Play } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { StaticNumbers } from '@/components/site/animated-number'
import { cn } from '@/lib/utils'

/** Copies needed so the row never runs out on wide screens (10 cards × ~18 rem each). */
const TRACK_COPIES = 2

export type PortalMarqueeLabels = {
  label: string
  pause: string
  play: string
}

/**
 * Endless review-portal ticker. The first track is the real, crawlable list; the
 * copy that closes the loop is `aria-hidden` and `inert`, so screen readers and
 * keyboard users meet every profile exactly once. Pauses on hover and focus, can be
 * stopped with the button (moving content needs a pause control), and turns into a
 * plain swipeable row for reduced motion.
 */
export function ReviewPortalMarquee({
  children,
  labels,
}: {
  children: ReactNode
  labels: PortalMarqueeLabels
}) {
  const [stopped, setStopped] = useState(false)

  return (
    <div role="region" aria-label={labels.label} className="relative">
      <div
        className={cn(
          // Vertical padding leaves room for the cards' hover lift and shadow,
          // which `overflow-hidden` would otherwise clip.
          'group/marquee -mx-5 flex gap-(--gap) overflow-hidden px-5 pt-3 pb-10 [--duration:55s] [--gap:1rem] sm:-mx-7 sm:px-7 lg:mx-0 lg:px-0',
          '[mask-image:linear-gradient(90deg,transparent_0%,black_6%,black_94%,transparent_100%)]',
          'motion-reduce:snap-x motion-reduce:overflow-x-auto motion-reduce:[mask-image:none]',
        )}
      >
        {Array.from({ length: TRACK_COPIES }, (_, copy) => (
          <ul
            key={copy}
            aria-hidden={copy > 0 ? true : undefined}
            inert={copy > 0}
            className={cn(
              'animate-marquee flex shrink-0 gap-(--gap) group-focus-within/marquee:[animation-play-state:paused] group-hover/marquee:[animation-play-state:paused] motion-reduce:animate-none',
              stopped && '[animation-play-state:paused]',
              copy > 0 && 'motion-reduce:hidden',
            )}
          >
            {/* Only the real track counts up; the loop copy shows constant values,
                so a rating that scrolls into view a second time does not count again. */}
            {copy > 0 ? <StaticNumbers>{children}</StaticNumbers> : children}
          </ul>
        ))}
      </div>

      <button
        type="button"
        aria-label={stopped ? labels.play : labels.pause}
        aria-pressed={stopped}
        onClick={() => setStopped((value) => !value)}
        className="border-border bg-background hover:border-brand-700 hover:text-brand-700 focus-visible:ring-brand-700 absolute right-0 -bottom-1 flex size-9 items-center justify-center rounded-full border transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none motion-reduce:hidden"
      >
        {stopped ? (
          <Play className="size-3.5 fill-current" aria-hidden="true" />
        ) : (
          <Pause className="size-3.5 fill-current" aria-hidden="true" />
        )}
      </button>
    </div>
  )
}
