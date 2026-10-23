'use client'

import { Star } from 'lucide-react'
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  type Variants,
} from 'motion/react'
import type { PointerEvent, ReactNode } from 'react'
import { cn } from '@/lib/utils'

const EASE_OUT = [0.22, 1, 0.36, 1] as const
const STAR_COUNT = 5

const containerVariants: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12, delayChildren: 0.05 } },
}

const tileVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE_OUT } },
}

/**
 * Scoreboard grid: tiles rise in on scroll, and a brand-coloured glow follows the
 * pointer underneath the tiles — so only the 1px grid lines near the cursor light up.
 */
export function ScoreboardGrid({
  className,
  children,
}: {
  className: string
  children: ReactNode
}) {
  const reduceMotion = useReducedMotion()
  const x = useMotionValue(-400)
  const y = useMotionValue(-400)
  const glow = useMotionTemplate`radial-gradient(320px circle at ${x}px ${y}px, var(--color-brand-500), transparent 72%)`

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect()
    x.set(event.clientX - rect.left)
    y.set(event.clientY - rect.top)
  }

  function handlePointerLeave() {
    x.set(-400)
    y.set(-400)
  }

  return (
    <motion.div
      className={cn('relative', className)}
      variants={containerVariants}
      initial={reduceMotion ? false : 'hidden'}
      whileInView="visible"
      viewport={{ once: true, amount: 0.3 }}
      onPointerMove={reduceMotion ? undefined : handlePointerMove}
      onPointerLeave={reduceMotion ? undefined : handlePointerLeave}
    >
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: glow }}
      />
      {children}
    </motion.div>
  )
}

/** One cell of the scoreboard; joins the grid's staggered reveal. */
export function ScoreboardTile({
  className,
  children,
}: {
  className?: string
  children: ReactNode
}) {
  return (
    <motion.div variants={tileVariants} className={cn('relative', className)}>
      {children}
    </motion.div>
  )
}

/**
 * Five stars that fill one after another once in view. The last star is filled only
 * to the rating's fraction (4,9 → 90 %), so the row shows the real score.
 */
export function RatingStars({ rating, label }: { rating: number; label: string }) {
  const reduceMotion = useReducedMotion()

  return (
    // The row owns the in-view trigger: the fills start at zero width, and a
    // zero-width element never registers as intersecting.
    <motion.div
      className="mt-4 flex gap-1"
      role="img"
      aria-label={label}
      initial={reduceMotion ? false : 'empty'}
      whileInView="filled"
      viewport={{ once: true }}
    >
      {Array.from({ length: STAR_COUNT }, (_, index) => {
        const fill = `${Math.min(Math.max(rating - index, 0), 1) * 100}%`
        return (
          <span key={index} className="relative size-4">
            <Star
              className="text-brand-700/20 absolute inset-0 size-4 fill-current"
              aria-hidden="true"
            />
            <motion.span
              className="absolute inset-y-0 left-0 overflow-hidden"
              variants={{ empty: { width: '0%' }, filled: { width: fill } }}
              transition={{ duration: 0.45, delay: 0.6 + index * 0.12, ease: EASE_OUT }}
            >
              <Star className="text-brand-700 size-4 max-w-none fill-current" aria-hidden="true" />
            </motion.span>
          </span>
        )
      })}
    </motion.div>
  )
}
