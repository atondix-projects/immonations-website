'use client'

import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
  type MotionValue,
} from 'motion/react'
import { useCallback, useLayoutEffect, useRef, type ReactNode, type RefObject } from 'react'
import { blurFilter, resetBackdrop, type HeroBackdrop } from './hero-backdrop'
import {
  DOCK_ORIGIN,
  backdropBlur,
  backdropPose,
  dockPose,
  toBackdropProgress,
  veilOpacity,
  type BackdropLayout,
  type DockLayout,
} from './hero-scroll-choreography'

const TRANSFORM_ORIGIN = `${DOCK_ORIGIN.x * 100}% ${DOCK_ORIGIN.y * 100}%`

/** Offset of `element` inside `ancestor`, from offsets — which ignore every transform. */
function offsetWithin(element: HTMLElement, ancestor: HTMLElement) {
  let left = 0
  let top = 0
  let node: HTMLElement | null = element
  while (node && node !== ancestor) {
    left += node.offsetLeft
    top += node.offsetTop
    node = node.offsetParent instanceof HTMLElement ? node.offsetParent : null
  }
  return { left, top }
}

const size = (element: HTMLElement) => ({
  width: element.offsetWidth,
  height: element.offsetHeight,
})

/**
 * The house story's stage directions, desktop only:
 *
 * - carries the house canvas from the film panel's top-right corner (dock 0) to its place
 *   (dock 1) — the whole canvas, because at the start of the build its polygons lie under
 *   the mark;
 * - turns the film into the hero's backdrop as the house starts building: out of its
 *   panel to a cover of the whole hero, blurred and darkened (`backdrop`).
 *
 * Measurements come from offsets, so neither these transforms nor the hero's rise-in can
 * skew them.
 */
export function DockedHouse({
  dock,
  house,
  stageRef,
  heroRef,
  backdrop,
  className,
  children,
}: {
  dock: MotionValue<number>
  /** House build progress 0–1. */
  house: MotionValue<number>
  stageRef: RefObject<HTMLElement | null>
  heroRef: RefObject<HTMLElement | null>
  backdrop: HeroBackdrop
  className?: string
  children: ReactNode
}) {
  const houseRef = useRef<HTMLDivElement>(null)
  const dockLayout = useMotionValue<DockLayout | null>(null)
  const backdropLayout = useRef<BackdropLayout | null>(null)

  const stageBackdrop = useCallback(() => {
    const dockValue = dock.get()
    const backdropValue = toBackdropProgress(house.get())
    backdrop.veil.set(veilOpacity(dockValue, backdropValue))
    backdrop.filter.set(blurFilter(backdropBlur(backdropValue)))
    const layout = backdropLayout.current
    if (!layout) return
    const pose = backdropPose(backdropValue, layout)
    backdrop.x.set(pose.x)
    backdrop.y.set(pose.y)
    backdrop.scale.set(pose.scale)
  }, [dock, house, backdrop])

  useLayoutEffect(() => {
    const canvas = houseRef.current
    const panel = stageRef.current
    const hero = heroRef.current
    if (!canvas || !panel || !hero) return
    const measure = () => {
      dockLayout.set({
        stage: size(panel),
        house: { ...offsetWithin(canvas, panel), ...size(canvas) },
      })
      backdropLayout.current = {
        hero: size(hero),
        stage: { ...offsetWithin(panel, hero), ...size(panel) },
      }
      stageBackdrop()
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(hero)
    observer.observe(panel)
    observer.observe(canvas)
    return () => {
      observer.disconnect()
      resetBackdrop(backdrop)
    }
  }, [stageRef, heroRef, dockLayout, stageBackdrop, backdrop])

  useMotionValueEvent(dock, 'change', stageBackdrop)
  useMotionValueEvent(house, 'change', stageBackdrop)

  const pose = useTransform(() => {
    const measured = dockLayout.get()
    return measured ? dockPose(dock.get(), measured) : null
  })
  const x = useTransform(pose, (value) => value?.x ?? 0)
  const y = useTransform(pose, (value) => value?.y ?? 0)
  const scale = useTransform(pose, (value) => value?.scale ?? 1)
  // Until the first measurement a docked house has no place yet: keep it out of sight.
  const opacity = useTransform(() => (dockLayout.get() === null && dock.get() < 1 ? 0 : 1))

  return (
    <motion.div
      ref={houseRef}
      className={className}
      style={{ x, y, scale, opacity, transformOrigin: TRANSFORM_ORIGIN }}
    >
      {children}
    </motion.div>
  )
}
