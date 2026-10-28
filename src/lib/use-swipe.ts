'use client'

import { useRef, useState, type MouseEvent, type PointerEvent } from 'react'

const DISTANCE_THRESHOLD = 40
const VELOCITY_THRESHOLD = 0.45 // px per ms
const MIN_FLICK_DISTANCE = 16

type SwipeOptions = {
  onPrev: () => void
  onNext: () => void
}

/**
 * Horizontal swipe for touch and pen input (mouse is ignored, so desktop
 * behaviour is unchanged). Pair the returned `className` (touch-action: pan-y)
 * with the handlers: vertical page scroll stays native and the browser cancels
 * the pointer when it takes over, which resets the gesture here.
 * `touching` lets callers pause autoplay while a finger is down.
 */
export function useSwipe({ onPrev, onNext }: SwipeOptions) {
  const [touching, setTouching] = useState(false)
  const start = useRef<{ x: number; y: number; t: number; id: number } | null>(null)
  const swipedAt = useRef(0)

  const reset = () => {
    start.current = null
    setTouching(false)
  }

  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType === 'mouse') return
    start.current = { x: event.clientX, y: event.clientY, t: event.timeStamp, id: event.pointerId }
    setTouching(true)
  }

  const onPointerUp = (event: PointerEvent<HTMLElement>) => {
    const origin = start.current
    if (!origin || origin.id !== event.pointerId) return
    const dx = event.clientX - origin.x
    const dy = event.clientY - origin.y
    const elapsed = Math.max(1, event.timeStamp - origin.t)
    reset()

    const horizontal = Math.abs(dx) > Math.abs(dy) * 1.5
    const far = Math.abs(dx) >= DISTANCE_THRESHOLD
    const flick = Math.abs(dx) >= MIN_FLICK_DISTANCE && Math.abs(dx) / elapsed >= VELOCITY_THRESHOLD
    if (!horizontal || !(far || flick)) return

    swipedAt.current = event.timeStamp
    if (dx < 0) onNext()
    else onPrev()
  }

  // A swipe that ends on a link/button must not also count as a tap.
  const onClickCapture = (event: MouseEvent<HTMLElement>) => {
    if (event.timeStamp - swipedAt.current < 350) {
      event.preventDefault()
      event.stopPropagation()
    }
  }

  return {
    touching,
    className: 'touch-pan-y',
    handlers: {
      onPointerDown,
      onPointerUp,
      onPointerCancel: reset,
      onClickCapture,
    },
  }
}
