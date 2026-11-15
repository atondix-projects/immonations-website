'use client'

import { useMotionValue, type MotionStyle, type MotionValue } from 'motion/react'
import { useMemo } from 'react'
import { VEIL_OPACITY } from './hero-scroll-choreography'

/**
 * Motion values of the hero film's picture layer. The hero owns them and hands the style
 * to the film; the house story (`DockedHouse`) drives them while it plays and puts them
 * back to rest — film in its panel, centred veil — when it unmounts.
 */
export type HeroBackdrop = {
  readonly x: MotionValue<number>
  readonly y: MotionValue<number>
  readonly scale: MotionValue<number>
  /** CSS filter of the layer; set directly, so a value set during mount is never missed. */
  readonly filter: MotionValue<string>
  readonly veil: MotionValue<number>
}

export const BACKDROP_REST = {
  x: 0,
  y: 0,
  scale: 1,
  filter: 'none',
  veil: VEIL_OPACITY.centred,
} as const

/** Stable across renders, so effects that depend on it run once, not on every phase change. */
export function useHeroBackdrop(): HeroBackdrop {
  const x = useMotionValue<number>(BACKDROP_REST.x)
  const y = useMotionValue<number>(BACKDROP_REST.y)
  const scale = useMotionValue<number>(BACKDROP_REST.scale)
  const filter = useMotionValue<string>(BACKDROP_REST.filter)
  const veil = useMotionValue<number>(BACKDROP_REST.veil)
  return useMemo(() => ({ x, y, scale, filter, veil }), [x, y, scale, filter, veil])
}

/** Transform and filter for the film layer. */
export function backdropStyle({ x, y, scale, filter }: HeroBackdrop): MotionStyle {
  return { x, y, scale, filter }
}

/** No filter at all while there is no blur, so the idle film costs nothing extra. */
export function blurFilter(blur: number) {
  return blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : 'none'
}

export function resetBackdrop(backdrop: HeroBackdrop) {
  backdrop.x.set(BACKDROP_REST.x)
  backdrop.y.set(BACKDROP_REST.y)
  backdrop.scale.set(BACKDROP_REST.scale)
  backdrop.filter.set(BACKDROP_REST.filter)
  backdrop.veil.set(BACKDROP_REST.veil)
}
