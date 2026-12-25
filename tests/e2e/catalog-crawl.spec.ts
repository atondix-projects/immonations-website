import { expect, test } from '@playwright/test'
import { listIndexableRoutes } from '../../src/lib/routing/route-catalog'
import { SITE } from '../../src/lib/seo/site'

const locales = ['de', 'en'] as const

// Der Kundentitel der Gruppenseite nennt neben der Marke die Gesellschaft „Immonation GmbH" —
// dieselbe Ausnahme wie `brandMentions: 2` in `tests/contracts/metadata-titles.test.ts`.
const BRAND_MENTIONS: Readonly<Record<string, number>> = { '/group': 2 }

test('links the founder from related content and shares the person ID in both languages', async ({
  request,
}) => {
  for (const [profile, sources] of [
    [
      '/de/ueber/erman-karabacak',
      [
        '/de/engagement',
        '/de/news/sponsoring-tsv-zirndorf-leichtathletik',
        '/de/news/bildungsspende-uganda',
      ],
    ],
    [
      '/en/about/erman-karabacak',
      [
        '/en/engagement',
        '/en/news/tsv-zirndorf-athletics-sponsorship',
        '/en/news/uganda-education-donation',
      ],
    ],
  ] as const) {
    const response = await request.get(profile)
    expect(response.status(), profile).toBe(200)
    const html = await response.text()
    const personId = SITE.url + '/de/ueber/erman-karabacak#person'
    expect(html, profile).toContain('"founder":{"@id":"' + personId + '"}')
    expect(html, profile).toContain('"mainEntity":{"@id":"' + personId + '"}')
    expect(html, profile).toContain('"@type":"Person","@id":"' + personId + '"')

    for (const source of sources) {
      const article = await request.get(source)
      expect(article.status(), source).toBe(200)
      const html = (await article.text()).replace(/<script\b[\s\S]*?<\/script>/gi, '')
      expect(html, source).toContain('href="' + profile + '"')
    }
  }
})

test('links the land-value guide to all six land seller pages', async ({ request }) => {
  for (const [guide, targets] of [
    [
      '/de/bodenrichtwert',
      [
        '/de/grundstueck-verkaufen-nuernberg',
        '/de/grundstueck-verkaufen-fuerth',
        '/de/grundstueck-verkaufen-zirndorf',
        '/de/grundstueck-verkaufen-erlangen',
        '/de/grundstueck-verkaufen-forchheim',
        '/de/grundstueck-verkaufen-schwabach',
      ],
    ],
    [
      '/en/land-value',
      [
        '/en/sell-land-nuremberg',
        '/en/sell-land-fuerth',
        '/en/sell-land-zirndorf',
        '/en/sell-land-erlangen',
        '/en/sell-land-forchheim',
        '/en/sell-land-schwabach',
      ],
    ],
  ] as const) {
    const response = await request.get(guide)
    expect(response.status(), guide).toBe(200)
    const html = (await response.text()).replace(/<script\b[\s\S]*?<\/script>/gi, '')
    for (const target of targets) expect(html, guide).toContain('href="' + target + '"')
  }
})

function publicUrl(locale: (typeof locales)[number], path: string) {
  return `/${locale}${path}`.replace(/\/$/, '') || `/${locale}`
}

test('every published catalog URL is canonical and indexable with matching sitemap alternates', async ({
  request,
}) => {
  test.setTimeout(180_000)
  const sitemapResponse = await request.get('/sitemap.xml')
  expect(sitemapResponse.ok()).toBe(true)
  const sitemap = await sitemapResponse.text()
  const checks = listIndexableRoutes().flatMap((routeRecord) =>
    (routeRecord.indexableLocales ?? locales).map((locale) => ({ routeRecord, locale })),
  )

  for (let offset = 0; offset < checks.length; offset += 12) {
    const batch = checks.slice(offset, offset + 12)
    await Promise.all(
      batch.map(async ({ routeRecord, locale }) => {
        const path = publicUrl(locale, routeRecord.paths[locale])
        const counterpart = locale === 'de' ? 'en' : 'de'
        const counterpartPath = publicUrl(counterpart, routeRecord.paths[counterpart])
        const response = await request.get(path)
        expect(response.status(), `${path} should resolve`).toBe(200)
        const html = await response.text()

        expect(
          html.includes(`rel="canonical" href="${SITE.url}${path}"`),
          `${path} should be canonical`,
        ).toBe(true)
        expect(html, `${path} should not be noindex`).not.toMatch(
          /<meta[^>]+name="robots"[^>]+noindex/i,
        )
        const documentTitle = html.match(/<title>([^<]*)<\/title>/)?.[1] ?? ''
        expect(
          documentTitle.match(new RegExp(SITE.name, 'gi')),
          `${path} <title> should name the brand exactly once: ${documentTitle}`,
        ).toHaveLength(BRAND_MENTIONS[routeRecord.internal] ?? 1)
        const renderedDocument = html.replace(/<script[\s\S]*?<\/script>/g, '')
        const headings = [...renderedDocument.matchAll(/<h([1-6])\b/gi)].map((match) =>
          Number(match[1]),
        )
        for (const [index, level] of headings.entries()) {
          const previous = headings[index - 1]
          if (previous && level > previous + 1) {
            throw new Error(`${path} skips a heading level from h${previous} to h${level}`)
          }
        }
        expect(
          renderedDocument.match(/<footer[^>]*data-site-footer/g),
          `${path} should have one global footer`,
        ).toHaveLength(1)
        const counterpartIndexable =
          !routeRecord.indexableLocales || routeRecord.indexableLocales.includes(counterpart)
        expect(
          html.includes(`hrefLang="${counterpart}" href="${SITE.url}${counterpartPath}"`),
          `${path} should advertise only indexable translations`,
        ).toBe(counterpartIndexable)
        if (!counterpartIndexable) {
          expect(sitemap).not.toContain(`${SITE.url}${counterpartPath}`)
          const excluded = await request.get(counterpartPath)
          expect(excluded.status()).toBe(200)
          expect(await excluded.text()).toMatch(/<meta[^>]+name="robots"[^>]+noindex/i)
        }
        expect(
          sitemap.includes(`${SITE.url}${path}`),
          `${path} should be represented in sitemap alternates`,
        ).toBe(true)
      }),
    )
  }
})

test('PDF-T-04 gives every indexable route a localized, unique meta description', async ({
  request,
}) => {
  test.setTimeout(180_000)
  const descriptions = new Map<string, string>()

  for (const routeRecord of listIndexableRoutes()) {
    const localizedDescriptions: Partial<Record<(typeof locales)[number], string>> = {}

    for (const locale of routeRecord.indexableLocales ?? locales) {
      const path = publicUrl(locale, routeRecord.paths[locale])
      const response = await request.get(path)
      expect(response.status(), `${path} should resolve`).toBe(200)
      const html = await response.text()
      const description = html.match(/<meta name="description" content="([^"]+)"/)?.[1]?.trim()

      expect(description, `${path} needs a meta description`).toBeTruthy()
      expect(description!.length, `${path} description is too thin`).toBeGreaterThanOrEqual(50)

      const duplicatePath = descriptions.get(`${locale}:${description}`)
      expect(
        duplicatePath,
        `${path} duplicates the description from ${duplicatePath}`,
      ).toBeUndefined()
      descriptions.set(`${locale}:${description}`, path)
      localizedDescriptions[locale] = description
    }

    if (localizedDescriptions.de && localizedDescriptions.en) {
      expect(
        localizedDescriptions.de,
        `${routeRecord.id} should not reuse German copy as its English description`,
      ).not.toBe(localizedDescriptions.en)
    }
  }
})

test('both imprint pages are reachable through their local footer and excluded from search', async ({
  request,
}) => {
  const sitemap = await (await request.get('/sitemap.xml')).text()

  for (const [locale, path] of [
    ['de', '/de/impressum'],
    ['en', '/en/imprint'],
  ] as const) {
    const response = await request.get(path)
    expect(response.status()).toBe(200)
    expect(await response.text()).toMatch(/<meta name="robots" content="noindex, follow"/)
    expect(sitemap).not.toContain(`${SITE.url}${path}`)

    const home = await (await request.get(`/${locale}`)).text()
    const footer = home.match(/<footer[^>]*data-site-footer[\s\S]*?<\/footer>/)?.[0]
    expect(footer).toContain(`href="${path}"`)
  }
})

test('reserved, noindex, and unknown dynamic routes obey publication rules', async ({
  request,
}) => {
  const reserved = await request.get('/de/kundenbereich')
  expect(reserved.status()).toBe(404)

  const sitemap = await (await request.get('/sitemap.xml')).text()
  for (const path of ['/seo', '/de/seo', '/en/seo', '/de/mail-vorschau', '/en/mail-preview']) {
    const response = await request.get(path)
    expect(response.status()).toBe(404)
    expect(await response.text()).toMatch(/<meta[^>]+name="robots"[^>]+noindex/i)
    expect(sitemap).not.toContain(`${SITE.url}${path}`)
  }

  const phasedDistrict = await request.get('/de/stadtteil/nuernberg/almoshof')
  expect(phasedDistrict.status()).toBe(200)
  expect(await phasedDistrict.text()).toMatch(/<meta[^>]+name="robots"[^>]+noindex/i)
  expect(sitemap).not.toContain(`${SITE.url}/de/stadtteil/nuernberg/almoshof`)

  for (const path of [
    '/de/objektart/unbekannt',
    '/de/nische/unbekannt',
    '/de/stadt/unbekannt',
    '/de/stadtteil/nuernberg/unbekannt',
    '/de/objekt/unbekannt',
    '/de/stimme/unbekannt',
    '/de/referenzen/unbekannt',
  ]) {
    expect((await request.get(path)).status(), `${path} should 404`).toBe(404)
  }
})

test('links all hero cities and the office in server HTML and names the Zirndorf service', async ({
  request,
}) => {
  for (const [locale, segment, heading, title] of [
    [
      'de',
      'stadt',
      'Immobilienmakler Zirndorf',
      'Immobilienmakler Zirndorf – Bewertung &amp; Verkauf',
    ],
    [
      'en',
      'city',
      'Real estate agent in Zirndorf',
      'Zirndorf real estate agent – Valuation &amp; sales',
    ],
  ] as const) {
    const home = (await (await request.get('/' + locale)).text()).replace(
      /<script[\s\S]*?<\/script>/g,
      '',
    )
    const hero = home.match(/<section[^>]*data-home-hero-story[\s\S]*?<\/section>/)?.[0]
    for (const city of ['zirndorf', 'nuernberg', 'fuerth', 'erlangen']) {
      expect(hero).toContain(`href="/${locale}/${segment}/${city}"`)
    }
    const office = `/${locale}/${segment}/zirndorf`
    expect(home.match(/<footer[^>]*data-site-footer[\s\S]*?<\/footer>/)?.[0]).toContain(
      `href="${office}"`,
    )
    const html = await (await request.get(office)).text()
    expect(html).toContain(`<title>${title} · Immonation</title>`)
    expect(html.match(/<h1[^>]*>(.*?)<\/h1>/)?.[1]).toBe(heading)
    expect(html).toContain(`"name":"${heading}"`)
  }
})

test('contact and directions link to the Zirndorf city page in each language', async ({
  request,
}) => {
  for (const [path, cityPath, label] of [
    ['/de/kontakt', '/de/stadt/zirndorf', 'Immobilienmakler in Zirndorf'],
    ['/de/anfahrt', '/de/stadt/zirndorf', 'Immobilienmakler in Zirndorf'],
    ['/en/contact', '/en/city/zirndorf', 'Real estate agent in Zirndorf'],
    ['/en/directions', '/en/city/zirndorf', 'Real estate agent in Zirndorf'],
  ] as const) {
    const response = await request.get(path)
    expect(response.status(), path).toBe(200)
    const html = (await response.text())
      .replace(/<script[\s\S]*?<\/script>/g, '')
      .split('<footer')[0]
    expect(html, path).toContain(`href="${cityPath}">${label}</a>`)
  }
})

test('the Zirndorf seller redirect is permanent and preserves attribution', async ({ request }) => {
  const response = await request.get('/haus-verkaufen-zirndorf?utm_source=seo-check', {
    headers: { 'Accept-Language': 'en' },
    maxRedirects: 0,
  })
  expect(response.status()).toBe(301)
  expect(response.headers().location).toBe('/de/haus-verkaufen-zirndorf?utm_source=seo-check')
  expect((await request.get('/en/sell-house-zirndorf')).status()).toBe(200)
})

test('links the Nuremberg city page to the localized property price guide', async ({ request }) => {
  for (const [city, guide] of [
    ['/de/stadt/nuernberg', '/de/immobilienpreise-nuernberg-2026'],
    ['/en/city/nuernberg', '/en/property-prices-nuremberg-2026'],
  ] as const) {
    const response = await request.get(city)
    expect(response.status(), city).toBe(200)
    const html = (await response.text()).replace(/<script[\s\S]*?<\/script>/g, '')
    expect(html, city).toContain(`href="${guide}"`)
  }
})

test('links only indexable district pages from their respective city pages', async ({
  request,
}) => {
  for (const [city, locale] of [
    ['nuernberg', 'de'],
    ['fuerth', 'de'],
    ['erlangen', 'de'],
    ['zirndorf', 'de'],
    ['schwabach', 'de'],
    ['nuernberg', 'en'],
  ] as const) {
    const cityPath = locale === 'de' ? `/de/stadt/${city}` : `/en/city/${city}`
    const prefix = locale === 'de' ? '/de/stadtteil/' : '/en/district/'
    const response = await request.get(cityPath)
    expect(response.status(), cityPath).toBe(200)
    const html = (await response.text()).replace(/<script[\s\S]*?<\/script>/g, '')
    const actual = [...html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)]
      .map(([, href]) => href)
      .filter((href) => href?.startsWith(prefix))
    const expected = listIndexableRoutes(locale)
      .filter((route) => route.id.startsWith(`district:${city}:`))
      .map((route) => publicUrl(locale, route.paths[locale]))

    expect(actual.sort(), cityPath).toEqual(expected.sort())
  }
})

test('links the price atlas to the localised market report', async ({ request }) => {
  for (const [atlas, report] of [
    ['/de/preisatlas', '/de/marktdaten'],
    ['/en/price-atlas', '/en/market-data'],
  ] as const) {
    const response = await request.get(atlas)
    expect(response.status(), atlas).toBe(200)
    const html = (await response.text()).replace(/<script[\s\S]*?<\/script>/g, '')
    expect(html, atlas).toContain(`href="${report}"`)
  }
})

test('links relevant references and guides to the local seller pages', async ({ request }) => {
  const apartment = '/de/wohnung-verkaufen-nuernberg'
  const house = '/de/haus-verkaufen-fuerth'
  const cases = [
    ['/de/referenzen/nuernberg-eigentumswohnung', [apartment]],
    ['/de/referenzen/nuernberg-neutrograben', [apartment]],
    ['/de/referenzen/nuernberg-loft', [apartment]],
    ['/de/referenzen/nuernberg-zuericher-40', [apartment]],
    ['/de/referenzen/nuernberg-zuericher-52', [apartment]],
    ['/de/referenzen/fuerth-mehrfamilienhaus', [house]],
    ['/de/referenzen/oberasbach-einfamilienhaus', [house]],
    ['/de/referenzen/fuerth-altbauwohnung', []],
    ['/de/immobilie-verkaufen-checkliste-unterlagen', [apartment, house]],
    ['/de/ablauf-immobilienverkauf', [apartment, house]],
    ['/de/immobilienpreise-nuernberg-2026', [apartment]],
    ['/de/vermietete-wohnung-verkaufen', [apartment]],
    ['/de/sanierungsbeduerftige-immobilie-verkaufen', [house]],
    ['/en/references/nuernberg-eigentumswohnung', ['/en/sell-apartment-nuremberg']],
    ['/en/references/fuerth-mehrfamilienhaus', ['/en/sell-house-fuerth']],
    ['/en/property-sale-process', ['/en/sell-apartment-nuremberg', '/en/sell-house-fuerth']],
    ['/de/referenzen/forchheim-reihenhaus', ['/de/haus-verkaufen-forchheim']],
    ['/en/references/forchheim-reihenhaus', ['/en/sell-house-forchheim']],
    ['/de/referenzen/schwabach-abenberger', ['/de/wohnung-verkaufen-schwabach']],
    ['/en/references/schwabach-abenberger', ['/en/sell-apartment-schwabach']],
    ['/de/immobilie-verkaufen-umzug', ['/de/haus-verkaufen-erlangen']],
    ['/en/sell-property-relocation', ['/en/sell-house-erlangen']],
  ] as const
  const sellerTargets = new Set<string>(cases.flatMap(([, targets]) => [...targets]))

  for (const [source, expected] of cases) {
    const response = await request.get(source)
    expect(response.status(), source).toBe(200)
    const html = (await response.text()).replace(/<script[\s\S]*?<\/script>/g, '')
    const matches = [...html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)]
      .map(([, href]) => href)
      .filter((href) => href && sellerTargets.has(href))

    expect(matches.sort(), source).toEqual([...expected].sort())
  }
})

test('publishes the two sourced German district pages and keeps English drafts out of the index', async ({
  request,
}) => {
  const sitemap = await (await request.get('/sitemap.xml')).text()
  for (const [slug, heading, reference, source] of [
    [
      'nuernberg/st-johannis',
      'Preisspannen in St. Johannis',
      '/de/referenzen#kundengeschichten',
      '07-st-johannis.pdf',
    ],
    [
      'zirndorf/weiherhof',
      'Preisspannen in Weiherhof',
      '/de/referenzen/zirndorf-gartenwohnung',
      'www.zirndorf.de/unsere-stadt/stadtteile',
    ],
  ] as const) {
    const german = `/de/stadtteil/${slug}`
    const english = `/en/district/${slug}`
    const published = await request.get(german)
    expect(published.status(), german).toBe(200)
    const html = (await published.text()).replace(/<script[\s\S]*?<\/script>/g, '')
    expect(html, german).toContain(heading)
    expect(html, german).toContain(`href="${reference}"`)
    expect(html, german).toContain(source)
    expect(html, german).not.toMatch(/<meta[^>]+name="robots"[^>]+noindex/i)
    expect(sitemap).toContain(`${SITE.url}${german}`)
    const draft = await request.get(english)
    expect(draft.status(), english).toBe(200)
    expect(await draft.text(), english).toMatch(/<meta[^>]+name="robots"[^>]+noindex/i)
    expect(sitemap).not.toContain(`${SITE.url}${english}`)
  }
})
