'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useRef, useSyncExternalStore } from 'react'
import { track } from '@/lib/analytics/client'
import {
  getServerStatisticsConsent,
  getStatisticsConsent,
  subscribeToConsent,
} from '@/lib/consent/store'

export function Analytics() {
  const pathname = usePathname()
  const allowed = useSyncExternalStore(
    subscribeToConsent,
    getStatisticsConsent,
    getServerStatisticsConsent,
  )
  const lastPath = useRef<string | null>(null)

  useEffect(() => {
    if (!allowed) {
      lastPath.current = null
      return
    }
    function pageview() {
      if (document.visibilityState !== 'visible' || lastPath.current === pathname) return
      lastPath.current = pathname
      track({ kind: 'pageview' })
    }
    pageview()
    document.addEventListener('visibilitychange', pageview)
    return () => document.removeEventListener('visibilitychange', pageview)
  }, [allowed, pathname])

  useEffect(() => {
    if (!allowed) return
    function contactClick(event: MouseEvent) {
      const target = event.target instanceof Element ? event.target.closest('a[href]') : null
      const href = target?.getAttribute('href')?.toLowerCase()
      if (!href || !(href.startsWith('tel:') || href.startsWith('mailto:'))) return
      const position = target?.closest('[data-site-footer]')
        ? 'footer'
        : target?.closest('[data-mobile-dock], [data-corner-dock]')
          ? 'dock'
          : target?.closest('header, [data-mobile-menu]')
            ? 'header'
            : target?.closest('main')
              ? 'content'
              : undefined
      if (position)
        track({ kind: href.startsWith('tel:') ? 'phone_click' : 'email_click', position })
    }
    document.addEventListener('click', contactClick, true)
    return () => document.removeEventListener('click', contactClick, true)
  }, [allowed])

  return null
}
