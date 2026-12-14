import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { LOCAL_SALE_PAGES, PUBLISHED_LOCAL_SALES } from '@/content/local-sales'
import { getRouteByPath, listIndexableRoutes } from '@/lib/routing/route-catalog'
import nextConfig from '../../next.config'

type MappingRow = { source: string; destination: string; status: string }

/** `docs/seo/weiterleitungen-altseite.csv` — die mit dem Kunden abgestimmte Liste. */
function readMapping(): MappingRow[] {
  const csv = readFileSync(join(process.cwd(), 'docs/seo/weiterleitungen-altseite.csv'), 'utf8')
  const [, ...rows] = csv.replace(/^﻿/, '').trim().split(/\r?\n/)
  return rows.map((row) => {
    const [, source = '', , destination = '', , status = ''] = row.split(';')
    return { source: source.replace(/(.)\/$/, '$1'), destination, status }
  })
}

const OLD_SITE_ROWS = readMapping().filter(
  (row) => row.source !== '/' && !/^\/(de|en)\//.test(row.source),
)

describe('old-site redirects contract', async () => {
  const redirects = (await nextConfig.redirects?.()) ?? []
  const localSaleSources = new Set(LOCAL_SALE_PAGES.map(({ slugs }) => `/${slugs.de}`))
  const oldSiteRedirects = redirects.filter(
    (entry) =>
      !entry.has?.some((condition) => condition.type === 'host') &&
      !localSaleSources.has(entry.source) &&
      !/^\/(de|en)\//.test(entry.source),
  )
  const indexableIds = new Set(listIndexableRoutes().map((route) => route.id))

  it('redirects every agreed old address with a single 301 to its listed target', () => {
    const agreed = OLD_SITE_ROWS.filter((row) => row.status === 'eindeutig')
    expect(agreed.length).toBeGreaterThan(0)

    for (const row of agreed) {
      expect(redirects, row.source).toContainEqual({
        source: row.source,
        destination: row.destination,
        statusCode: 301,
      })
    }
  })

  it('leaves open and proposed rows alone until they are agreed', () => {
    for (const row of OLD_SITE_ROWS.filter((candidate) => candidate.status !== 'eindeutig')) {
      expect(
        oldSiteRedirects.map((entry) => entry.source),
        `${row.source} is ${row.status}`,
      ).not.toContain(row.source)
    }
  })

  it('permanently redirects exactly the published German seller aliases', () => {
    const sellerAliases = redirects.filter(
      (entry) => !entry.has && localSaleSources.has(entry.source),
    )
    expect(sellerAliases).toEqual(
      LOCAL_SALE_PAGES.filter(({ id }) => PUBLISHED_LOCAL_SALES.includes(id)).map(({ slugs }) => ({
        source: `/${slugs.de}`,
        destination: `/de/${slugs.de}`,
        statusCode: 301,
      })),
    )
  })

  it('only redirects old addresses that the list documents', () => {
    const listed = new Set(OLD_SITE_ROWS.map((row) => row.source))
    for (const entry of oldSiteRedirects) {
      expect(listed.has(entry.source), `${entry.source} is missing from the CSV`).toBe(true)
    }
  })

  it('lands old addresses on indexable German pages, with the imprint as the only exception', () => {
    for (const entry of oldSiteRedirects) {
      expect(entry.source, 'sources are written without trailing slash').not.toMatch(/.\/$/)
      // A section anchor (`/de#neubau`) lands on its page; the fragment is not part of the route.
      const path = entry.destination.replace(/#.*$/, '').replace(/^\/de/, '') || '/'
      const route = getRouteByPath('de', path)
      expect(route, `${entry.destination} is not in the route catalog`).toBeDefined()
      const shouldBeIndexable = route!.id !== 'imprint'
      expect(indexableIds.has(route!.id), entry.destination).toBe(shouldBeIndexable)
    }
  })
})

describe('client brief 2026-11-17 redirects', async () => {
  const redirects = (await nextConfig.redirects?.()) ?? []

  it('TASK-03 sends /de/nische/erbe permanently to the inheritance guide', () => {
    expect(redirects).toContainEqual({
      source: '/de/nische/erbe',
      destination: '/de/erbimmobilie-verkaufen',
      statusCode: 301,
    })
    const route = getRouteByPath('de', '/erbimmobilie-verkaufen')
    expect(route).toBeDefined()
  })
})
