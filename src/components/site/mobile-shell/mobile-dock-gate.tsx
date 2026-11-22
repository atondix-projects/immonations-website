'use client'

import dynamic from 'next/dynamic'
import { ViewportGate } from '@/components/site/viewport-gate'

const MobileDock = dynamic(() => import('./mobile-dock').then((module) => module.MobileDock))

/** Mobile only: the dock never downloads on desktop, where the corner dock takes the corner. */
export function MobileDockGate() {
  return (
    <ViewportGate when="mobile">
      <MobileDock />
    </ViewportGate>
  )
}
