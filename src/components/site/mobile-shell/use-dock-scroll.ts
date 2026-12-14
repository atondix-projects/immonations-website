'use client'

import { useEffect, useState } from 'react'
import { pageFormInView } from '@/lib/form-in-view'

/** Share of the viewport height to scroll before the booking pill may appear (hero CTA gone). */
const PAST_HERO_RATIO = 0.6
/** Movement that counts as a deliberate direction change, so jitter does not flicker the pill. */
const DIRECTION_SLOP = 12
/** "Back to top" is only offered once there is a way back up. */
const BACK_TO_TOP_MIN = 480
/**
 * The dock's corner: its 48 px button sits 16 px from the right and bottom edge (plus the
 * safe area). A primary action reaching into this square would sit under the button.
 */
const CORNER_WIDTH = 96
/** Taller than wide: the button also lifts by the safe-area inset on Face ID iPhones. */
const CORNER_HEIGHT = 128
/**
 * Primary actions the dock must never cover: every form's submit button, plus anything a
 * page marks with `data-dock-clear` (the homepage hero CTA). The chat brings its own dock.
 */
const CLEAR_SELECTOR = '[data-dock-clear], form [type="submit"]'

export type DockScroll = {
  /** The first screen (and with it the hero's own CTA) has scrolled away. */
  pastHero: boolean
  /** The last deliberate movement went down the page. */
  scrollingDown: boolean
  /** Far enough down that "back to top" is useful. */
  canScrollUp: boolean
  /** The site footer has entered the viewport. */
  atFooter: boolean
  /** A primary action (submit button, hero CTA) reaches into the dock's corner. */
  overAction: boolean
  /** A page form is on screen: the booking pill would lie over its fields. */
  formInView: boolean
}

const INITIAL: DockScroll = {
  pastHero: false,
  scrollingDown: false,
  canScrollUp: false,
  atFooter: false,
  overAction: false,
  formInView: false,
}

/** True when a visible primary action overlaps the bottom-right corner the dock occupies. */
function actionInCorner(): boolean {
  const top = window.innerHeight - CORNER_HEIGHT
  const left = window.innerWidth - CORNER_WIDTH
  for (const element of document.querySelectorAll<HTMLElement>(CLEAR_SELECTOR)) {
    if (element.closest('#immonation-chat')) continue
    const rect = element.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) continue
    if (rect.bottom > top && rect.top < window.innerHeight && rect.right > left) return true
  }
  return false
}

/**
 * Scroll facts the mobile dock reacts to. One passive listener (browsers already dispatch
 * scroll at most once per frame); state only changes when a fact flips, so scrolling does
 * not re-render the dock. Resizes re-check too, because a wizard step or an error message
 * moves a submit button without any scrolling.
 * The footer is watched with an IntersectionObserver instead of measuring on every frame.
 */
export function useDockScroll(): DockScroll {
  const [state, setState] = useState(INITIAL)

  useEffect(() => {
    let anchorY = window.scrollY
    let down = false

    const read = () => {
      const y = Math.max(0, window.scrollY)
      if (y - anchorY > DIRECTION_SLOP) {
        down = true
        anchorY = y
      } else if (anchorY - y > DIRECTION_SLOP) {
        down = false
        anchorY = y
      }
      const pastHero = y > window.innerHeight * PAST_HERO_RATIO
      const canScrollUp = y > BACK_TO_TOP_MIN
      const overAction = actionInCorner()
      const formInView = pageFormInView()
      setState((current) =>
        current.pastHero === pastHero &&
        current.scrollingDown === down &&
        current.canScrollUp === canScrollUp &&
        current.overAction === overAction &&
        current.formInView === formInView
          ? current
          : { ...current, pastHero, scrollingDown: down, canScrollUp, overAction, formInView },
      )
    }
    read()
    window.addEventListener('scroll', read, { passive: true })
    // Actions also move without a scroll: a wizard step, an error message, the toolbar.
    window.addEventListener('resize', read, { passive: true })
    const resizes = new ResizeObserver(read)
    resizes.observe(document.body)

    const footer = document.querySelector('[data-site-footer]')
    const observer = footer
      ? new IntersectionObserver(([entry]) => {
          const atFooter = entry?.isIntersecting ?? false
          setState((current) =>
            current.atFooter === atFooter ? current : { ...current, atFooter },
          )
        })
      : null
    if (footer) observer?.observe(footer)

    return () => {
      window.removeEventListener('scroll', read)
      window.removeEventListener('resize', read)
      resizes.disconnect()
      observer?.disconnect()
    }
  }, [])

  return state
}
