'use client'

import type { ReactNode } from 'react'
import { DESKTOP_QUERY, MOBILE_QUERY } from '@/lib/viewport'
import { useMediaQuery } from '@/lib/use-media-query'

/** Behaviour layers only. Never wrap content: it must stay server-rendered. */
export function ViewportGate({
  when,
  children,
}: {
  when: 'desktop' | 'mobile'
  children: ReactNode
}) {
  const matches = useMediaQuery(when === 'desktop' ? DESKTOP_QUERY : MOBILE_QUERY)
  return matches ? <>{children}</> : null
}
