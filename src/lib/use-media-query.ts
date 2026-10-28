'use client'

import { useSyncExternalStore } from 'react'

/** Returns null on the server and during hydration, then the live match state. */
export function useMediaQuery(query: string): boolean | null {
  return useSyncExternalStore(
    (notify) => {
      const mql = window.matchMedia(query)
      mql.addEventListener('change', notify)
      return () => mql.removeEventListener('change', notify)
    },
    () => window.matchMedia(query).matches,
    () => null,
  )
}
