'use client'

import { useEffect, useState } from 'react'

/** Share of the viewport height to scroll before the booking pill may appear (hero CTA gone). */
const PAST_HERO_RATIO = 0.6
/** Movement that counts as a deliberate direction change, so jitter does not flicker the pill. */
const DIRECTION_SLOP = 12
/** "Back to top" is only offered once there is a way back up. */
const BACK_TO_TOP_MIN = 480

export type DockScroll = {
  /** The first screen (and with it the hero's own CTA) has scrolled away. */
  pastHero: boolean
  /** The last deliberate movement went down the page. */
  scrollingDown: boolean
  /** Far enough down that "back to top" is useful. */
  canScrollUp: boolean
  /** The site footer has entered the viewport. */
  atFooter: boolean
}

const INITIAL: DockScroll = {
  pastHero: false,
  scrollingDown: false,
  canScrollUp: false,
  atFooter: false,
}

/**
 * Scroll facts the mobile dock reacts to. One passive listener (browsers already dispatch
 * scroll at most once per frame); state only changes when a fact flips, so scrolling does
 * not re-render the dock.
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
      setState((current) =>
        current.pastHero === pastHero &&
        current.scrollingDown === down &&
        current.canScrollUp === canScrollUp
          ? current
          : { ...current, pastHero, scrollingDown: down, canScrollUp },
      )
    }
    read()
    window.addEventListener('scroll', read, { passive: true })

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
      observer?.disconnect()
    }
  }, [])

  return state
}
