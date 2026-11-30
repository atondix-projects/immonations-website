'use client'

import { createContext, useContext, type ReactNode } from 'react'
import {
  localized,
  managedTree,
  safeManagedUrl,
  type ManagedSnapshot,
} from '@/lib/content/cockpit/model'

const ContentContext = createContext<{ snapshot: ManagedSnapshot | null; locale: string }>({
  snapshot: null,
  locale: 'de',
})
export function ManagedContentProvider({
  snapshot,
  locale,
  children,
}: {
  snapshot: ManagedSnapshot | null
  locale: string
  children: ReactNode
}) {
  return <ContentContext.Provider value={{ snapshot, locale }}>{children}</ContentContext.Provider>
}
export function useManagedTree<T>(collection: string, locale: string, fallback: T): T {
  return managedTree(useContext(ContentContext).snapshot, collection, locale, fallback)
}
export function useManagedMedia(src: string | undefined, alt?: string) {
  const { snapshot } = useContext(ContentContext)
  const entry = src
    ? snapshot?.collections.media?.entries.find(
        (entry) =>
          entry.values.source === src ||
          (Array.isArray(entry.values.aliases) && entry.values.aliases.includes(src)),
      )
    : undefined
  const image = entry?.values.image
  const value = image && typeof image === 'object' ? (image as Record<string, unknown>) : null
  const replacement =
    typeof value?.url === 'string' &&
    /^https:\/\/cockpit\.atondix\.de\/api\/content-assets\/[A-Za-z0-9_-]+$/.test(value.url)
      ? value.url
      : undefined
  return {
    src: replacement ?? src,
    alt: replacement && typeof value?.alt === 'string' ? value.alt : alt,
    focalPoint: replacement
      ? (value?.focalPoint as { x: number; y: number } | undefined)
      : undefined,
  }
}
export function useManagedVideo(src: string | undefined) {
  const { snapshot, locale } = useContext(ContentContext)
  const entry = snapshot?.collections.video_media?.entries.find(
    (entry) => entry.values.source === src,
  )
  const value = localized(entry?.values.link, locale)
  const target =
    value && typeof value === 'object' && 'href' in value ? safeManagedUrl(value.href) : null
  return target && /^(?:https:\/\/|\/videos\/)/.test(target) ? target : src
}
export function useManagedLink(href: string | undefined) {
  const { snapshot, locale } = useContext(ContentContext)
  const entry = snapshot?.collections.links?.entries.find((entry) => entry.values.source === href)
  const replacement = localized(entry?.values.link, locale)
  return replacement && typeof replacement === 'object' && 'href' in replacement
    ? (safeManagedUrl(replacement.href) ?? href)
    : href
}
