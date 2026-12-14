import { expect, test } from '@playwright/test'
import { listIndexableRoutes } from '../../src/lib/routing/route-catalog'
import { SITE } from '../../src/lib/seo/site'

const locales = ['de', 'en'] as const

// Der Kundentitel der Gruppenseite nennt neben der Marke die Gesellschaft „Immonation GmbH" —
// dieselbe Ausnahme wie `brandMentions: 2` in `tests/contracts/metadata-titles.test.ts`.
const BRAND_MENTIONS: Readonly<Record<string, number>> = { '/group': 2 }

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

test('reserved, noindex, and unknown dynamic routes obey publication rules', async ({
  request,
}) => {
  const reserved = await request.get('/de/kundenbereich')
  expect(reserved.status()).toBe(404)

  const sitemap = await (await request.get('/sitemap.xml')).text()
  for (const path of ['/de/seo']) {
    const response = await request.get(path)
    expect(response.status()).toBe(200)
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
    const html = (await response.text()).replace(/<script[\s\S]*?<\/script>/g, '')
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
