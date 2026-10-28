'use client'

import dynamic from 'next/dynamic'
import { ViewportGate } from '@/components/site/viewport-gate'

const CornerDock = dynamic(() => import('./corner-dock').then((module) => module.CornerDock))

/** Desktop only: the dock (chat, tour, back-to-top) never downloads on the mobile shell. */
export function DesktopCornerDock() {
  return (
    <ViewportGate when="desktop">
      <CornerDock />
    </ViewportGate>
  )
}
