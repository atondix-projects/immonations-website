import { refreshImportedGoogleCount } from '../google-rating'

export type ManagedEntry = { id: string; values: Record<string, unknown> }
export type ManagedSnapshot = {
  collections: Record<string, { entries: ManagedEntry[] }>
  revision?: number
}
export const CONTENT_CACHE_TAG = 'cockpit-content'
export const CONTENT_PREVIEW_COOKIE = 'atondix_content_preview'

export function parseManagedSnapshot(value: unknown): ManagedSnapshot | null {
  if (!value || typeof value !== 'object' || !('collections' in value)) return null
  const collections = value.collections
  if (!collections || typeof collections !== 'object' || Array.isArray(collections)) return null
  for (const collection of Object.values(collections)) {
    if (
      !collection ||
      typeof collection !== 'object' ||
      !Array.isArray(collection.entries) ||
      collection.entries.length > 10000
    )
      return null
    if (
      !collection.entries.every(
        (entry: unknown) =>
          entry &&
          typeof entry === 'object' &&
          'id' in entry &&
          typeof entry.id === 'string' &&
          'values' in entry &&
          entry.values &&
          typeof entry.values === 'object' &&
          !Array.isArray(entry.values),
      )
    )
      return null
  }
  return value as ManagedSnapshot
}

export function localized(value: unknown, locale: string): unknown {
  if (value && typeof value === 'object' && !Array.isArray(value) && locale in value)
    return (value as Record<string, unknown>)[locale]
  return value
}

export function safeManagedUrl(value: unknown): string | null {
  if (typeof value !== 'string' || /[\u0000-\u0020\u007f\\]/.test(value)) return null
  if (/^\/(?!\/)/.test(value) || /^#[A-Za-z0-9_-]+$/.test(value)) return value
  try {
    const url = new URL(value)
    return ['https:', 'mailto:', 'tel:'].includes(url.protocol) && !url.username && !url.password
      ? value
      : null
  } catch {
    return null
  }
}

/** Only existing leaves are addressable; customer data cannot introduce object keys or code. */
export function managedTree<T>(
  snapshot: ManagedSnapshot | null,
  collectionId: string,
  locale: string,
  fallback: T,
): T {
  const entries = new Map(
    ['', '_links', '_media', '_numbers', '_booleans'].flatMap(
      (suffix) =>
        snapshot?.collections[collectionId + suffix]?.entries.map(
          (entry) => [entry.values.key, entry.values] as const,
        ) ?? [],
    ),
  )
  function walk(value: unknown, path: string[], language = locale): unknown {
    if (
      value &&
      typeof value === 'object' &&
      !Array.isArray(value) &&
      !collectionId.startsWith('messages_') &&
      Object.keys(value).length === 2 &&
      'de' in value &&
      'en' in value
    )
      return { de: walk(value.de, path, 'de'), en: walk(value.en, path, 'en') }
    const field = entries.get(path.join('.'))
    if (typeof value === 'string') {
      const replacement = localized(field?.text, language)
      const href = localized(field?.link, language)
      const media = localized(field?.image, language)
      if (
        media &&
        typeof media === 'object' &&
        'url' in media &&
        typeof media.url === 'string' &&
        /^https:\/\/cockpit\.atondix\.de\/api\/content-assets\/[A-Za-z0-9_-]+$/.test(media.url)
      )
        return media.url
      if (href && typeof href === 'object' && 'href' in href)
        return safeManagedUrl(href.href) ?? value
      if (/^(?:\/(?!\/)|https?:|mailto:|tel:|#)/.test(value)) return value
      // Only supersede the imported default if the review count is the sole difference.
      if (
        typeof replacement === 'string' &&
        replacement !== value &&
        value.includes('Google') &&
        refreshImportedGoogleCount(replacement.trim()) === value.trim()
      )
        return value
      return typeof replacement === 'string'
        ? `${value.match(/^\s*/)?.[0] ?? ''}${replacement.trim()}${value.match(/\s*$/)?.[0] ?? ''}`
        : value
    }
    if (typeof value === 'number')
      return typeof field?.number === 'number' && Number.isFinite(field.number)
        ? field.number
        : value
    if (typeof value === 'boolean')
      return typeof field?.boolean === 'boolean' ? field.boolean : value
    if (Array.isArray(value))
      return value.map((item, index) => walk(item, [...path, String(index)], language))
    if (value && typeof value === 'object')
      return Object.fromEntries(
        Object.entries(value).map(([key, item]) => [key, walk(item, [...path, key], language)]),
      )
    return value
  }
  return walk(fallback, []) as T
}
