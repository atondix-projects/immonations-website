'use client'

import { useCallback, useRef, type PointerEvent } from 'react'

const CLOSE_DISTANCE = 96
const CLOSE_VELOCITY = 0.5 // px per ms
const MIN_FLICK_DISTANCE = 24

type DragDismissOptions = {
  /** Selector of the sheet element, resolved from the grab zone with `closest`. */
  sheetSelector: string
  onDismiss: () => void
}

type Drag = { y: number; t: number; id: number; sheet: HTMLElement }

/**
 * Pull-down-to-close for the grab zone of a bottom sheet, so the handle is a real affordance.
 * The sheet follows the pointer 1:1 through an inline `transform` (written straight to the
 * node: a state update per pointer move would lag behind the finger). The sheet's own
 * open/close transition animates `translate`, so the two compose and closing continues from
 * wherever the finger let go. Pair the handlers with `className` (touch-action: none).
 */
export function useDragDismiss({ sheetSelector, onDismiss }: DragDismissOptions) {
  const drag = useRef<Drag | null>(null)
  // The sheet a drag dismissed: it keeps its offset while it animates out.
  const dismissed = useRef<HTMLElement | null>(null)

  const offset = (event: PointerEvent<HTMLElement>, origin: Drag) =>
    Math.max(0, event.clientY - origin.y)

  const release = (origin: Drag, keepPosition: boolean) => {
    origin.sheet.style.transition = ''
    if (keepPosition) dismissed.current = origin.sheet
    else origin.sheet.style.transform = ''
    drag.current = null
  }

  /**
   * Drops the offset a dismissing drag left behind. Call it when the sheet opens: reopened
   * before its closing animation has finished, the same node comes back and would otherwise
   * stay pushed down by the drag distance.
   */
  const reset = useCallback(() => {
    if (dismissed.current) dismissed.current.style.transform = ''
    dismissed.current = null
  }, [])

  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    if (event.button !== 0) return
    // Buttons inside the grab zone (back, close) keep their plain tap.
    if ((event.target as Element).closest('button, a')) return
    const sheet = event.currentTarget.closest<HTMLElement>(sheetSelector)
    if (!sheet) return
    drag.current = { y: event.clientY, t: event.timeStamp, id: event.pointerId, sheet }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    const origin = drag.current
    if (!origin || origin.id !== event.pointerId) return
    origin.sheet.style.transition = 'none'
    origin.sheet.style.transform = `translateY(${offset(event, origin)}px)`
  }

  const onPointerUp = (event: PointerEvent<HTMLElement>) => {
    const origin = drag.current
    if (!origin || origin.id !== event.pointerId) return
    const distance = offset(event, origin)
    const velocity = distance / Math.max(1, event.timeStamp - origin.t)
    const dismiss =
      distance >= CLOSE_DISTANCE || (distance >= MIN_FLICK_DISTANCE && velocity >= CLOSE_VELOCITY)
    release(origin, dismiss)
    if (dismiss) onDismiss()
  }

  const onPointerCancel = () => {
    if (drag.current) release(drag.current, false)
  }

  return {
    className: 'touch-none select-none',
    reset,
    handlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel },
  }
}
