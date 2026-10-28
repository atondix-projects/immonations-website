'use client'

import { lazy, Suspense, type ReactNode } from 'react'
import { DESKTOP_QUERY } from '@/lib/viewport'
import { useMediaQuery } from '@/lib/use-media-query'

const MainNav = lazy(() => import('./main-nav').then((module) => ({ default: module.MainNav })))

/**
 * Mega-menu interaction, desktop only. The server-rendered `fallback` links are what SSR,
 * crawlers, phones and the moment before the menu chunk arrives show; the Base UI menu
 * (and its icons) only downloads once the viewport is lg or wider.
 */
export function MainNavIsland({
  light,
  compact,
  fallback,
}: {
  light: boolean
  compact: boolean
  fallback: ReactNode
}) {
  const isDesktop = useMediaQuery(DESKTOP_QUERY)

  if (!isDesktop) return <>{fallback}</>

  return (
    <Suspense fallback={fallback}>
      <MainNav light={light} compact={compact} />
    </Suspense>
  )
}
