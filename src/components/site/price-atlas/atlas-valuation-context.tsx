'use client'

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import type { PriceAtlasCategory, PriceAtlasCityId } from '@/lib/content/price-atlas'
import { ATLAS_VALUATION_ID } from './atlas-valuation-id'

/**
 * Brücke zwischen Atlaszeile und Kurzbewertung.
 *
 * Atlas und Bewertung liegen in getrennten Seitenabschnitten. Wer in einer
 * Zeile „Diesen Stadtteil bewerten“ wählt, soll im Tool nicht erneut Stadt,
 * Stadtteil und Objektart suchen müssen. `nonce` sorgt dafür, dass auch ein
 * wiederholter Klick auf dieselbe Zeile das Tool erneut öffnet.
 */

export type AtlasValuationRequest = {
  readonly city: PriceAtlasCityId
  readonly district: string
  readonly category: PriceAtlasCategory
  readonly nonce: number
}

type AtlasValuationContextValue = {
  readonly request: AtlasValuationRequest | null
  readonly requestValuation: (selection: Omit<AtlasValuationRequest, 'nonce'>) => void
}

const AtlasValuationContext = createContext<AtlasValuationContextValue | null>(null)

export function AtlasValuationProvider({ children }: { children: ReactNode }) {
  const [request, setRequest] = useState<AtlasValuationRequest | null>(null)

  const requestValuation = useCallback((selection: Omit<AtlasValuationRequest, 'nonce'>) => {
    setRequest((current) => ({ ...selection, nonce: (current?.nonce ?? 0) + 1 }))
    // Nach dem Aufklappen des Panels scrollen, sonst landet der Blick zu hoch.
    requestAnimationFrame(() => {
      document
        .getElementById(ATLAS_VALUATION_ID)
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }, [])

  const value = useMemo(() => ({ request, requestValuation }), [request, requestValuation])

  return <AtlasValuationContext.Provider value={value}>{children}</AtlasValuationContext.Provider>
}

/** `null` außerhalb des Providers — etwa im Startseiten-Teaser. */
export function useAtlasValuation(): AtlasValuationContextValue | null {
  return useContext(AtlasValuationContext)
}
