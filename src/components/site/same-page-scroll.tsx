'use client'

import { useEffect } from 'react'

/**
 * A link to the page you are already on does nothing in the App Router: no segment
 * changes, so Next.js never scrolls. Users expect the logo, nav item, footer link or
 * action-bar tab for the current page to take them back to the top.
 *
 * One window-level capture listener covers every such link site-wide. It runs before
 * React's root listener, so `preventDefault()` here makes `next/link` skip its own
 * (no-op) navigation. Links with a hash, modifier clicks, new tabs and downloads keep
 * their native behaviour.
 */
function isPlainPrimaryClick(event: MouseEvent) {
  return (
    event.button === 0 &&
    !event.defaultPrevented &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey
  )
}

function samePageAnchor(target: EventTarget | null): HTMLAnchorElement | null {
  if (!(target instanceof Element)) return null
  const anchor = target.closest('a[href]')
  if (!(anchor instanceof HTMLAnchorElement)) return null
  if (anchor.hasAttribute('download')) return null
  if (anchor.target && anchor.target !== '_self') return null

  const url = new URL(anchor.href, window.location.href)
  const here = window.location
  const isSamePage =
    url.origin === here.origin &&
    url.pathname === here.pathname &&
    url.search === here.search &&
    url.hash === ''
  return isSamePage ? anchor : null
}

export function SamePageScroll() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (!isPlainPrimaryClick(event)) return
      if (!samePageAnchor(event.target)) return

      event.preventDefault()
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      window.scrollTo({ top: 0, behavior: reduced ? 'instant' : 'smooth' })
    }

    window.addEventListener('click', onClick, { capture: true })
    return () => window.removeEventListener('click', onClick, { capture: true })
  }, [])

  return null
}
