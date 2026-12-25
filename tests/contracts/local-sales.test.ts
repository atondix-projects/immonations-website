import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import deMessages from '../../messages/de.json'
import enMessages from '../../messages/en.json'
import { getLocalSalePage, LOCAL_SALE_PAGES, type LocalSaleLocale } from '@/content/local-sales'
import { getLocalSaleCopy } from '@/content/local-sales/copy'
import { getNavigation } from '@/content/navigation'
import {
  getPriceAtlasGroup,
  PRICE_ATLAS_CITIES,
  type PriceAtlasCityId,
} from '@/lib/content/price-atlas'
import { PATHNAMES } from '@/i18n/pathnames'
import {
  buildLocalSaleData,
  localSaleReadiness,
  type LandValueRow,
} from '@/lib/content/local-sales'
import {
  getRouteById,
  isRouteNoindex,
  listIndexableRoutes,
  PUBLISHED_LOCAL_SALES,
} from '@/lib/routing/route-catalog'

const LOCALES: readonly LocalSaleLocale[] = ['de', 'en']
const LAND_ROWS = deMessages.LandValuePage.values.rows as LandValueRow[]

function readiness(id: (typeof LOCAL_SALE_PAGES)[number]['id']) {
  const page = LOCAL_SALE_PAGES.find((entry) => entry.id === id)
  if (!page) throw new Error(id)
  return localSaleReadiness(buildLocalSaleData(page, 'de', LAND_ROWS))
}

describe('local sale pages (Runde 3, B2)', () => {
  it('covers 6 cities × Haus, Wohnung, Grundstück with keyword URLs', () => {
    expect(LOCAL_SALE_PAGES).toHaveLength(18)
    expect(LOCAL_SALE_PAGES.map((page) => page.slugs.de)).toContain('haus-verkaufen-nuernberg')
    expect(LOCAL_SALE_PAGES.map((page) => page.slugs.en)).toContain('sell-house-nuremberg')
    for (const locale of LOCALES) {
      const slugs = LOCAL_SALE_PAGES.map((page) => page.slugs[locale])
      expect(new Set(slugs).size).toBe(slugs.length)
      for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9-]+$/)
    }
  })

  it('never collides with an existing single-segment URL', () => {
    const existing = new Set<string>()
    const own = new Set(LOCAL_SALE_PAGES.map((page) => page.internal as string))
    for (const [internal, value] of Object.entries(PATHNAMES)) {
      if (internal.includes('[') || own.has(internal)) continue
      existing.add(internal.replace(/^\//, ''))
      const paths = typeof value === 'string' ? [value] : Object.values(value)
      for (const path of paths) existing.add(path.replace(/^\//, ''))
    }
    for (const page of LOCAL_SALE_PAGES) {
      expect(existing.has(page.slugs.de), page.slugs.de).toBe(false)
      expect(existing.has(page.slugs.en), page.slugs.en).toBe(false)
    }
  })

  it('registers every page in the route catalog and keeps it out of the menu', () => {
    const hrefs = LOCALES.flatMap((locale) =>
      getNavigation(locale).flatMap((group) =>
        group.links.map((link) => JSON.stringify(link.href)),
      ),
    )
    for (const page of LOCAL_SALE_PAGES) {
      const record = getRouteById(`local-sale:${page.id}`)
      expect(record?.paths).toEqual({ de: `/${page.slugs.de}`, en: `/${page.slugs.en}` })
      expect(hrefs.some((href) => href.includes(page.slugs.de))).toBe(false)
    }
  })

  it('publishes only pages that pass the thin-content gate', () => {
    for (const id of PUBLISHED_LOCAL_SALES) {
      expect(readiness(id), id).toEqual({ ready: true, missing: [] })
    }
    const indexable = new Set(listIndexableRoutes().map((record) => record.id))
    for (const page of LOCAL_SALE_PAGES) {
      const record = getRouteById(`local-sale:${page.id}`)
      const published = PUBLISHED_LOCAL_SALES.includes(page.id)
      expect(record && isRouteNoindex(record), page.id).toBe(!published)
      expect(indexable.has(`local-sale:${page.id}`)).toBe(published)
    }
  })

  it('keeps the comparative claims in the local texts true to the data', () => {
    const median = (city: PriceAtlasCityId, type: 'house' | 'apartment') =>
      getPriceAtlasGroup(city, type).cityMedian ?? 0
    const others = (city: PriceAtlasCityId) => PRICE_ATLAS_CITIES.filter((entry) => entry !== city)

    // „Häuser erzielen hier im Median mehr als in jeder anderen Stadt unseres Preisatlas" (Erlangen)
    for (const city of others('erlangen')) {
      expect(median('erlangen', 'house')).toBeGreaterThan(median(city, 'house'))
      expect(median('erlangen', 'apartment')).toBeGreaterThan(median(city, 'apartment'))
    }
    // „Forchheim ist … der günstigste Hausmarkt / der günstigste unserer fünf Märkte"
    for (const city of others('forchheim')) {
      expect(median('forchheim', 'house')).toBeLessThan(median(city, 'house'))
      expect(median('forchheim', 'apartment')).toBeLessThan(median(city, 'apartment'))
    }
    // „fast doppelt so hoch" (Nürnberg, Häuser: teuerste vs. günstigste Lagen)
    const nbg = getPriceAtlasGroup('nuernberg', 'house').entries
    const ratio = (nbg[0]?.median ?? 0) / (nbg[nbg.length - 1]?.median ?? 1)
    expect(ratio).toBeGreaterThan(1.7)
    expect(ratio).toBeLessThan(2)
    // Bodenrichtwerte: Erlangen am höchsten, Zirndorf unter Nürnberg, Fürth und Erlangen
    const land = Object.fromEntries(LAND_ROWS.map((row) => [row.city, row]))
    expect(land.Erlangen?.max).toBe(Math.max(...LAND_ROWS.map((row) => row.max)))
    for (const city of ['Nürnberg', 'Fürth', 'Erlangen']) {
      expect(land.Zirndorf?.max ?? 0).toBeLessThan(land[city]?.max ?? 0)
    }
  })

  it('keeps Schwabach portal estimates separate from the price atlas and land values', () => {
    for (const [id, price] of [
      ['house-schwabach', 3776],
      ['apartment-schwabach', 3300],
    ] as const) {
      const page = getLocalSalePage(id)
      if (!page) throw new Error(id)
      const data = buildLocalSaleData(page, 'de', LAND_ROWS)
      expect(data.cityEstimate).toEqual({
        perSquareMetre: price,
        asOf: '2026-11-01',
        source: 'immowelt',
        sourceUrl: expect.stringMatching(/^https:\/\/www\.immowelt\.de\/.*schwabach/),
      })
      expect(data.atlas.entries).toHaveLength(0)
      expect(localSaleReadiness({ ...data, cityEstimate: null })).toEqual({
        ready: false,
        missing: ['price-atlas'],
      })
    }
    const page = getLocalSalePage('land-schwabach')!
    expect(PUBLISHED_LOCAL_SALES).toContain(page.id)
    for (const locale of LOCALES) {
      const data = buildLocalSaleData(page, locale, [
        ...LAND_ROWS,
        { city: 'Schwabach', min: 300, max: 650, source: 'placeholder' },
      ])
      expect(data.landValue).toBeNull()
      expect(data.cityEstimate).toBeNull()
      expect(data.landLookup).toEqual({
        asOf: '2026-01-01',
        sourceUrl: expect.stringContaining('www.schwabach.de/'),
      })
      expect(localSaleReadiness({ ...data, landLookup: null }).missing).toContain('land-value')
      expect(
        localSaleReadiness({ ...data, page: getLocalSalePage('land-fuerth')! }).missing,
      ).toContain('land-value')
    }
    expect(enMessages.LandValuePage.values.rows.map((row) => row.city)).not.toContain('Schwabach')
  })

  it('has local text in both languages for every page that has copy', () => {
    for (const page of LOCAL_SALE_PAGES) {
      const copy = getLocalSaleCopy(page.id)
      if (!copy) continue
      for (const locale of LOCALES) {
        expect(copy[locale].localText.length, `${page.id} ${locale}`).toBeGreaterThan(300)
      }
    }
  })

  it('keeps the local texts out of the registry the client bundle imports', () => {
    const registry = readFileSync(join(process.cwd(), 'src/content/local-sales/index.ts'), 'utf-8')
    expect(registry).not.toMatch(/from '\.\/copy'/)
    for (const page of LOCAL_SALE_PAGES) expect(Object.keys(page)).not.toContain('copy')
  })

  it('gives every page its own static entry in PATHNAMES', () => {
    // Ein dynamisches `/[localSale]` fängt in next-intl jede Weiterleitung von internen
    // Pfaden wie /de/property-valuation ab — deshalb stehen die Pfade einzeln da.
    expect(Object.keys(PATHNAMES)).not.toContain('/[localSale]')
    for (const page of LOCAL_SALE_PAGES) {
      expect(page.internal).toBe(`/${page.slugs.de}`)
      expect(PATHNAMES[page.internal as keyof typeof PATHNAMES], page.id).toEqual({
        de: `/${page.slugs.de}`,
        en: `/${page.slugs.en}`,
      })
    }
  })

  it('lists every published page in llms.txt', () => {
    const llms = readFileSync(join(process.cwd(), 'public/llms.txt'), 'utf-8')
    for (const page of LOCAL_SALE_PAGES.filter((entry) =>
      PUBLISHED_LOCAL_SALES.includes(entry.id),
    )) {
      expect(llms).toContain(`/de/${page.slugs.de}`)
      expect(llms).toContain(`/en/${page.slugs.en}`)
    }
  })

  it('records what each page still needs before it can go live', () => {
    const coverage = Object.fromEntries(
      LOCAL_SALE_PAGES.map((page) => [page.id, readiness(page.id).missing.join(', ') || 'ready']),
    )
    expect(coverage).toMatchSnapshot()
  })
})
