import type { SearchableEstate } from './model'

/**
 * Self-hosted region map: OpenStreetMap data cut by Protomaps for Nürnberg ± 45 km
 * (see docs/operations/property-map.md). Nothing is fetched from a third party, so the
 * map needs no consent. The dated file name lets it be cached forever.
 */
export const MAP_ASSETS = {
  tiles: '/maps/franken-2026-11-26.pmtiles',
  glyphs: '/maps/fonts/{fontstack}/{range}.pbf',
  sprite: '/maps/sprites/v4/light',
  flavor: 'light',
} as const

/** The area the tiles cover, [west, south, east, north]. Panning stops at its edge. */
export const MAP_REGION: readonly [number, number, number, number] = [10.5, 49.05, 11.65, 49.85]

/** Listings share a pin when their rounded coordinates are identical. */
export type MapPoint = {
  readonly key: string
  readonly lng: number
  readonly lat: number
  readonly ids: readonly string[]
}

export type Bounds = readonly [readonly [number, number], readonly [number, number]]

/** Groups results by position, keeping result order inside each pin. */
export function pointsForMap(items: readonly SearchableEstate[]): MapPoint[] {
  const groups = new Map<string, { lng: number; lat: number; ids: string[] }>()
  for (const item of items) {
    if (!item.geo) continue
    const key = `${item.geo.lat.toFixed(2)},${item.geo.lng.toFixed(2)}`
    const group = groups.get(key) ?? { lng: item.geo.lng, lat: item.geo.lat, ids: [] }
    groups.set(key, { ...group, ids: [...group.ids, item.id] })
  }
  return [...groups.entries()].map(([key, group]) => ({ key, ...group }))
}

export function boundsOf(points: readonly { lng: number; lat: number }[]): Bounds | undefined {
  if (points.length === 0) return undefined
  const lngs = points.map((point) => point.lng)
  const lats = points.map((point) => point.lat)
  return [
    [Math.min(...lngs), Math.min(...lats)],
    [Math.max(...lngs), Math.max(...lats)],
  ]
}

export type ScreenPoint = MapPoint & { readonly x: number; readonly y: number }

/** Pins drawn as one bubble because they would overlap at the current zoom. */
export type MapCluster = {
  readonly key: string
  readonly lng: number
  readonly lat: number
  readonly ids: readonly string[]
  readonly points: readonly MapPoint[]
}

/**
 * Greedy screen-space clustering: the busiest pin claims every pin within `radius` pixels.
 * Cheap for a few hundred pins and stable, because the input order decides ties.
 */
export function clusterScreenPoints(points: readonly ScreenPoint[], radius: number): MapCluster[] {
  const ordered = [...points].sort((a, b) => b.ids.length - a.ids.length)
  const taken = new Set<string>()
  const clusters: MapCluster[] = []
  for (const seed of ordered) {
    if (taken.has(seed.key)) continue
    const members = ordered.filter(
      (point) => !taken.has(point.key) && Math.hypot(point.x - seed.x, point.y - seed.y) <= radius,
    )
    for (const member of members) taken.add(member.key)
    const ids = members.flatMap((member) => member.ids)
    clusters.push({
      key: members.map((member) => member.key).join('|'),
      lng: members.reduce((sum, member) => sum + member.lng * member.ids.length, 0) / ids.length,
      lat: members.reduce((sum, member) => sum + member.lat * member.ids.length, 0) / ids.length,
      ids,
      points: members.map(({ key, lng, lat, ids }) => ({ key, lng, lat, ids })),
    })
  }
  return clusters
}

/**
 * A purchase price short enough for a pin: the number plus its scale, which the UI turns
 * into "349 T€" / "1,2 Mio. €" (de) or "€349k" / "€1.2m" (en). Rents are short already
 * and are shown in full by the caller.
 */
export function shortPrice(
  price: number,
  locale: string,
): { readonly value: string; readonly scale: 'thousands' | 'millions' } {
  const millions = price >= 999_500
  const value = millions ? price / 1_000_000 : price / 1_000
  return {
    value: new Intl.NumberFormat(locale, {
      maximumFractionDigits: millions && value < 10 ? 1 : 0,
    }).format(value),
    scale: millions ? 'millions' : 'thousands',
  }
}

/** True for the rejection a cancelled request produces (fetch, AbortSignal, MapLibre). */
export function isAbortError(reason: unknown): boolean {
  return (
    typeof reason === 'object' &&
    reason !== null &&
    (reason as { name?: unknown }).name === 'AbortError'
  )
}
