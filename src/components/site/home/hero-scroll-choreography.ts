'use client'

import { useEffect, type RefObject } from 'react'
import { useMotionValue, type MotionValue } from 'motion/react'

/**
 * Scroll choreography of the pinned homepage hero, in two acts:
 *
 * 1. **House** — the mark folds into the house (`HeroHouse`).
 * 2. **Video** — the intro video grows from its tile into a large frame in the middle
 *    of the stage while headline, form and house step back.
 *
 * Only the pinned story plays act 2. Unpinned (narrow or short screens, reduced motion)
 * the whole scroll progress belongs to the house and the video stays a tile in flow —
 * there is no fixed stage it could grow into without covering the form.
 */

/** Share of the pinned scroll travel in which the house builds. */
export const HOUSE_ACT_END = 0.46
/** Share of the pinned scroll travel in which the video grows; the rest is a hold. */
export const VIDEO_ACT = [0.52, 0.9] as const

/** The grown video frame: share of the stage width, absolute cap, air around it. */
const FRAME_VIEWPORT_SHARE = 0.64
const FRAME_MAX_WIDTH = 1080
const FRAME_MARGIN = 32
const VIDEO_ASPECT = 16 / 9

type Box = { left: number; top: number; width: number }

export type StageGeometry = {
  pinned: boolean
  /** The video slot in flow, relative to the pinned stage. */
  slot: Box
  /** Where the grown video frame sits, relative to the pinned stage. */
  frame: Box
}

const EMPTY_BOX: Box = { left: 0, top: 0, width: 0 }
const UNPINNED: StageGeometry = { pinned: false, slot: EMPTY_BOX, frame: EMPTY_BOX }

const clamp01 = (value: number) => Math.min(Math.max(value, 0), 1)
const lerp = (from: number, to: number, amount: number) => from + (to - from) * amount

/** Ease-in-out cubic: the frame accelerates away from the tile and settles into place. */
function easeInOutCubic(value: number) {
  return value < 0.5 ? 4 * value ** 3 : 1 - (-2 * value + 2) ** 3 / 2
}

export function toHouseProgress(progress: number, pinned: boolean) {
  return pinned ? clamp01(progress / HOUSE_ACT_END) : progress
}

export function toVideoProgress(progress: number, pinned: boolean) {
  if (!pinned) return 0
  const [start, end] = VIDEO_ACT
  return easeInOutCubic(clamp01((progress - start) / (end - start)))
}

/** Largest 16:9 frame that fits the stage below the fixed header, centred in that space. */
export function computeFrame(stageWidth: number, stageHeight: number, headerHeight: number): Box {
  const availableHeight = Math.max(stageHeight - headerHeight - FRAME_MARGIN * 2, 0)
  const width = Math.min(
    stageWidth * FRAME_VIEWPORT_SHARE,
    FRAME_MAX_WIDTH,
    availableHeight * VIDEO_ASPECT,
  )
  const height = width / VIDEO_ASPECT

  return {
    left: (stageWidth - width) / 2,
    top: headerHeight + FRAME_MARGIN + (availableHeight - height) / 2,
    width,
  }
}

/** Position of the video tile between its slot and the grown frame. */
export function interpolateVideoBox(geometry: StageGeometry, amount: number) {
  const { slot, frame } = geometry
  return {
    x: lerp(0, frame.left - slot.left, amount),
    y: lerp(0, frame.top - slot.top, amount),
    width: lerp(slot.width, frame.width, amount),
  }
}

/**
 * Layout offset of `element` inside `ancestor`. Walks `offsetParent` instead of reading
 * bounding boxes, so entrance transforms still running on the columns do not skew it.
 */
function measureOffset(element: HTMLElement, ancestor: HTMLElement) {
  let left = 0
  let top = 0
  let current: HTMLElement | null = element

  while (current && current !== ancestor) {
    left += current.offsetLeft
    top += current.offsetTop
    current = current.offsetParent as HTMLElement | null
  }

  if (current === ancestor) return { left, top }

  const elementBox = element.getBoundingClientRect()
  const ancestorBox = ancestor.getBoundingClientRect()
  return { left: elementBox.left - ancestorBox.left, top: elementBox.top - ancestorBox.top }
}

function readHeaderHeight() {
  const value = getComputedStyle(document.documentElement).getPropertyValue('--header-height')
  return Number.parseFloat(value) || 0
}

/**
 * Measures the stage whenever it or its content resizes. Pinning is read from the
 * computed `position` of the pin, so the `hero-pin` variant in globals.css stays the
 * single source of truth — the same rule `readProgress` follows.
 */
export function useStageGeometry(
  pinRef: RefObject<HTMLElement | null>,
  slotRef: RefObject<HTMLElement | null>,
  contentRef: RefObject<HTMLElement | null>,
): MotionValue<StageGeometry> {
  const geometry = useMotionValue<StageGeometry>(UNPINNED)

  useEffect(() => {
    const pin = pinRef.current
    const slot = slotRef.current
    if (!pin || !slot) return

    const measure = () => {
      if (getComputedStyle(pin).position !== 'sticky') {
        geometry.set(UNPINNED)
        return
      }

      geometry.set({
        pinned: true,
        slot: { ...measureOffset(slot, pin), width: slot.offsetWidth },
        frame: computeFrame(pin.clientWidth, pin.clientHeight, readHeaderHeight()),
      })
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(pin)
    observer.observe(slot)
    if (contentRef.current) observer.observe(contentRef.current)
    void document.fonts?.ready.then(measure)

    return () => observer.disconnect()
  }, [geometry, pinRef, slotRef, contentRef])

  return geometry
}
