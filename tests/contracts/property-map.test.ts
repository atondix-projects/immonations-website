import { existsSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { layers, namedFlavor } from '@protomaps/basemaps'
import {
  EMPTY_FILTER,
  parseEstateFilter,
  serializeEstateFilter,
} from '@/lib/property-search/filter'
import {
  MAP_ASSETS,
  boundsOf,
  clusterScreenPoints,
  isAbortError,
  pointsForMap,
  shortPrice,
  type ScreenPoint,
} from '@/lib/property-search/map'
import type { SearchableEstate } from '@/lib/property-search/model'

const root = join(__dirname, '..', '..')

function estate(id: string, geo?: { lat: number; lng: number }) {
  return { id, geo } as SearchableEstate
}

function screen(key: string, x: number, y: number, ids = [key]): ScreenPoint {
  return { key, x, y, lng: x / 100, lat: y / 100, ids }
}

describe('property map — points', () => {
  it('groups listings that round to the same position and skips those without one', () => {
    const points = pointsForMap([
      estate('a', { lat: 49.451, lng: 11.081 }),
      estate('b', { lat: 49.449, lng: 11.079 }),
      estate('c', { lat: 49.6, lng: 11.0 }),
      estate('d'),
    ])
    expect(points.map((point) => point.ids)).toEqual([['a', 'b'], ['c']])
  })

  it('frames every point, and nothing when there are none', () => {
    expect(
      boundsOf([
        { lng: 11, lat: 49.5 },
        { lng: 10.9, lat: 49.6 },
      ]),
    ).toEqual([
      [10.9, 49.5],
      [11, 49.6],
    ])
    expect(boundsOf([])).toBeUndefined()
  })
})

describe('property map — clustering', () => {
  it('merges pins within the radius around the busiest one', () => {
    const clusters = clusterScreenPoints(
      [screen('a', 0, 0), screen('b', 30, 0, ['b1', 'b2']), screen('c', 200, 0)],
      44,
    )
    expect(clusters.map((cluster) => cluster.ids)).toEqual([['b1', 'b2', 'a'], ['c']])
    // Weighted centroid: two listings at x=30, one at x=0.
    expect(clusters[0]?.lng).toBeCloseTo(0.2)
    expect(clusters[0]?.points.map((point) => point.key)).toEqual(['b', 'a'])
  })

  it('keeps every listing exactly once', () => {
    const points = Array.from({ length: 30 }, (_, i) => screen(`p${i}`, (i * 17) % 120, i * 9))
    const ids = clusterScreenPoints(points, 44).flatMap((cluster) => cluster.ids)
    expect(ids.sort()).toEqual(points.map((point) => point.key).sort())
  })
})

describe('property map — pin prices', () => {
  it('shortens to thousands or millions per locale', () => {
    expect(shortPrice(349_000, 'de')).toEqual({ value: '349', scale: 'thousands' })
    expect(shortPrice(1_250_000, 'de')).toEqual({ value: '1,3', scale: 'millions' })
    expect(shortPrice(1_250_000, 'en')).toEqual({ value: '1.3', scale: 'millions' })
    // Would round up to "1.000 T€" — shown as millions instead.
    expect(shortPrice(999_600, 'de')).toEqual({ value: '1', scale: 'millions' })
    expect(shortPrice(12_400_000, 'en')).toEqual({ value: '12', scale: 'millions' })
  })
})

describe('property map — view in the URL', () => {
  it('round-trips the map view and omits the default list view', () => {
    const map = { ...EMPTY_FILTER, view: 'map' as const }
    expect(serializeEstateFilter(map).toString()).toBe('view=map')
    expect(parseEstateFilter(serializeEstateFilter(map))).toEqual(map)
    expect(parseEstateFilter({ view: 'satellite' }).view).toBe('list')
  })
})

describe('property map — self-hosted assets', () => {
  it('ships the MapLibre worker of the installed version, unchanged', () => {
    const require = createRequire(join(root, 'package.json'))
    const packageJson = require.resolve('maplibre-gl/package.json')
    const { version } = JSON.parse(readFileSync(packageJson, 'utf8')) as { version: string }
    const shipped = join(root, 'public', 'maps', `maplibre-gl-worker-${version}.mjs`)
    expect(existsSync(shipped), 'run `pnpm maps:worker`').toBe(true)
    expect(
      readFileSync(shipped).equals(
        readFileSync(join(dirname(packageJson), 'dist', 'maplibre-gl-worker.mjs')),
      ),
    ).toBe(true)
  })

  it('ships real PMTiles, not a Git LFS pointer', () => {
    const head = readFileSync(
      join(root, 'public', ...MAP_ASSETS.tiles.split('/').filter(Boolean)),
    ).subarray(0, 8)
    // CI checks out without LFS and gets the pointer; every other checkout — local, the
    // deploy build — must have the real file, or the map silently stays grey.
    if (head.toString('latin1').startsWith('version ') && process.env.CI) return
    expect(head.subarray(0, 7).toString('latin1'), 'run `git lfs pull`').toBe('PMTiles')
    expect(head[7]).toBe(3)
  })

  it('ships the tiles, sprite and every font stack the style uses', () => {
    const file = (path: string) => join(root, 'public', ...path.split('/').filter(Boolean))
    expect(existsSync(file(MAP_ASSETS.tiles))).toBe(true)
    for (const suffix of ['.json', '.png', '@2x.json', '@2x.png'])
      expect(existsSync(file(`${MAP_ASSETS.sprite}${suffix}`))).toBe(true)
    const style = JSON.stringify(
      ['de', 'en'].flatMap((lang) => layers('protomaps', namedFlavor(MAP_ASSETS.flavor), { lang })),
    )
    // Devanagari only labels places named in that script — none in Franconia.
    const stacks = new Set(
      style.match(/Noto Sans \w+/g)?.filter((stack) => stack !== 'Noto Sans Devanagari'),
    )
    expect(stacks.size).toBeGreaterThan(0)
    for (const stack of stacks)
      expect(existsSync(file(`/maps/fonts/${stack}/0-255.pbf`))).toBe(true)
  })
})

describe('isAbortError', () => {
  it('recognises cancelled requests', () => {
    expect(isAbortError(new DOMException('signal is aborted without reason', 'AbortError'))).toBe(
      true,
    )
    expect(isAbortError(Object.assign(new Error('aborted'), { name: 'AbortError' }))).toBe(true)
  })

  it('leaves real failures alone', () => {
    expect(isAbortError(new Error('Bad response code: 500'))).toBe(false)
    expect(isAbortError(new TypeError('Failed to fetch'))).toBe(false)
    expect(isAbortError('AbortError')).toBe(false)
    expect(isAbortError(null)).toBe(false)
    expect(isAbortError(undefined)).toBe(false)
  })
})
