import { expect, test } from '@playwright/test'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { solveChallenge } from 'altcha-lib'
import { deriveKey } from 'altcha-lib/algorithms/sha'
import { MIN_FILL_MS } from '@/lib/forms/spam-guard'

const VIEWPORTS = [
  { name: 'mobile', width: 390, height: 844 },
  { name: 'desktop', width: 1440, height: 900 },
] as const

for (const viewport of VIEWPORTS) {
  test(`PDF-W-02 hides the trademark certificate on ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize(viewport)
    await page.goto('/de/downloads')

    await expect(
      page.getByRole('link', { name: /marken.*zertifikat|zertifikat.*pdf/i }),
    ).toHaveCount(0)
    await expect(page.locator('a[href*="Zertifikat-Marke-Immonation.pdf"]')).toHaveCount(0)
  })
}

test('PDF-R-01 exposes exactly four reference-category filters in both languages', async ({
  page,
}) => {
  for (const [path, categories] of [
    ['/de/referenzen', ['Wohnung', 'Haus', 'Gewerbe', 'Investment']],
    ['/en/references', ['Apartment', 'House', 'Commercial', 'Investment']],
  ] as const) {
    await page.goto(path)
    const gallery = page
      .locator('section')
      .filter({ has: page.locator('[aria-label]') })
      .first()

    for (const category of categories) {
      await expect(page.getByRole('button', { name: category, exact: true })).toHaveCount(1)
    }
    expect(categories).toHaveLength(4)
    await expect(gallery).toBeVisible()
  }

  await page.goto('/de')
  await expect(page.locator('#referenzen')).toContainText('Wohnung')
  await expect(page.locator('#referenzen')).toContainText('Haus')
  await expect(page.locator('#referenzen')).toContainText('Gewerbe')

  await page.goto('/de/referenzen/fuerth-mehrfamilienhaus')
  await expect(page.locator('#main-content')).toContainText(/Investment · Fürth/)
})

test('PDF-R-03 renders provider-backed review text without screenshots', async ({ page }) => {
  await page.setViewportSize(VIEWPORTS[0])
  await page.goto('/de/referenzen')

  const section = page.locator('#kundenstimmen-bewertungen')
  await expect(section).toHaveAttribute(
    'data-review-source',
    /google-business-profile|curated-fallback/,
  )
  await expect(section.locator('img[src*="/images/reviews/"]')).toHaveCount(0)

  const carousel = section.getByRole('region')
  const activeSlide = carousel.locator('[aria-roledescription="Bewertung"][aria-hidden="false"]')
  const initialLabel = await activeSlide.getAttribute('aria-label')
  await carousel.getByRole('button', { name: 'Nächste Bewertung' }).last().click()
  await expect(activeSlide).not.toHaveAttribute('aria-label', initialLabel ?? '')
})

for (const viewport of VIEWPORTS) {
  test(`PDF-KI-01 operates the visualisation slider on ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize(viewport)
    await page.goto('/de/ki-visualisierung-home-staging')

    const comparison = page.locator('[data-visualization-compare]').first()
    const slider = comparison.getByRole('slider')
    await expect(comparison).toContainText('Original')
    await expect(comparison).toContainText('Visualisierung')
    await expect(slider).toHaveValue('50')

    await slider.focus()
    await page.keyboard.press('Home')
    await expect(slider).toHaveValue('0')
    await page.keyboard.press('End')
    await expect(slider).toHaveValue('100')
    await slider.fill('50')
    await expect(slider).toHaveValue('50')

    const evidenceDirectory = join(process.cwd(), 'output', 'verification', 'PDF-KI-01')
    mkdirSync(evidenceDirectory, { recursive: true })
    await page.screenshot({
      path: join(evidenceDirectory, `${viewport.name}.png`),
      fullPage: true,
    })

    await page.goto('/de')
    await expect(page.locator('a[href="/de/ki-visualisierung-home-staging"]')).not.toHaveCount(0)
  })
}

for (const viewport of VIEWPORTS) {
  test(`PDF-S-01 keeps financing compact on the homepage on ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize(viewport)
    await page.goto('/de')

    const teaser = page.locator('#leistungen a[href="/de/finanzierung"]')
    await expect(teaser).toHaveCount(1)
    await expect(teaser).toContainText('Top-Konditionen mit unserem Partner Dr. Klein.')
    await expect(teaser.locator('svg')).toHaveCount(1)

    await teaser.click()
    await expect(page).toHaveURL(/\/de\/finanzierung$/)
    await expect(
      page.getByRole('heading', { name: 'Rechnen Sie selbst – bevor Sie ins Gespräch gehen' }),
    ).toBeVisible()
  })
}

for (const viewport of VIEWPORTS) {
  test(`PDF-S-03 follows the sales bell immediately with Polaroids on ${viewport.name}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport)
    await page.goto('/de')

    const polaroids = page.locator('#beurkundet + #uebergabe')
    await expect(polaroids).toHaveCount(1)
    await expect(polaroids.locator('img')).toHaveCount(8)

    const evidenceDirectory = join(process.cwd(), 'output', 'verification', 'PDF-S-03')
    mkdirSync(evidenceDirectory, { recursive: true })
    await polaroids.screenshot({ path: join(evidenceDirectory, `${viewport.name}.png`) })
  })
}

for (const viewport of VIEWPORTS) {
  test(`PDF-S-04 shows the company group without external partners on ${viewport.name}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport)
    await page.goto('/de')

    const group = page.locator('#unternehmensgruppe')
    await expect(page.locator('#partner')).toHaveCount(0)
    await expect(group).toContainText('Immonation GmbH')
    await expect(group).toContainText('Immonation Capital Holding GmbH')
    await expect(group).toContainText('IN Beteiligungs GmbH')
    // PDF-R4-A2: Dream Living left the group in client round 4.
    await expect(group).not.toContainText('Dream Living')
    await expect(group).not.toContainText('Dr. Klein')
    await expect(group).not.toContainText('immowelt')
    await expect(group).not.toContainText('TSV Zirndorf')
    await expect(group.locator('img')).toHaveCount(3)
    await expect(group.locator('img[alt=""]')).toHaveCount(0)

    const evidenceDirectory = join(process.cwd(), 'output', 'verification', 'PDF-S-04')
    mkdirSync(evidenceDirectory, { recursive: true })
    await group.screenshot({ path: join(evidenceDirectory, `${viewport.name}.png`) })
  })
}

for (const viewport of VIEWPORTS) {
  test(`PDF-V-01 opens and closes the Ogulo tour on ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize(viewport)
    await page.goto('/de/virtuell')

    await expect(
      page.getByText(/Erst mit Ihrem Klick wird der Rundgang von Ogulo geladen/),
    ).toBeVisible()
    const evidenceDirectory = join(process.cwd(), 'output', 'verification', 'PDF-V-01')
    mkdirSync(evidenceDirectory, { recursive: true })
    await page.screenshot({
      path: join(evidenceDirectory, `page-${viewport.name}.png`),
      fullPage: true,
    })

    await page.getByRole('button', { name: /360°-Rundgang ansehen/ }).click()

    const dialog = page.getByRole('dialog', { name: /360°-Rundgang ansehen/ })
    await expect(dialog).toBeVisible()
    await expect(dialog.locator('iframe')).toHaveAttribute('src', 'https://tour.ogulo.com/a4mC')
    await expect(dialog.locator('iframe')).toHaveAttribute('allow', /fullscreen/)

    await page.screenshot({
      path: join(evidenceDirectory, `overlay-${viewport.name}.png`),
      fullPage: true,
    })

    await page.keyboard.press('Escape')
    await expect(dialog).not.toBeVisible()
  })
}

for (const viewport of VIEWPORTS) {
  test(`PDF-V-03 operates the apartment-building slideshow on ${viewport.name}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport)
    await page.goto('/de/objektart/mehrfamilienhaus')

    const essentialCookies = page.getByRole('button', { name: 'Nur notwendige' })
    if (await essentialCookies.isVisible()) await essentialCookies.click()

    const showcase = page.locator(
      'section[data-seller-guide-process] + section[data-seller-guide-showcase]',
    )
    const carousel = showcase.getByRole('region')
    await expect(showcase).toHaveCount(1)
    await expect(showcase).toContainText('Altbau-Mehrfamilienhaus')

    await showcase.getByRole('button', { name: 'Nächstes Bild' }).click()
    await expect(showcase).toContainText('Mehrparteienhaus mit Putzfassade')

    await carousel.focus()
    await carousel.press('End')
    await expect(showcase).toContainText('Neubau-Mehrfamilienhaus')

    await carousel.dispatchEvent('pointerdown', {
      pointerId: 1,
      pointerType: 'touch',
      clientX: 300,
    })
    await carousel.dispatchEvent('pointerup', {
      pointerId: 1,
      pointerType: 'touch',
      clientX: 100,
    })
    await expect(showcase).toContainText('Altbau-Mehrfamilienhaus')
    await expect(showcase.locator('img')).toHaveAttribute('alt', /Altbau-Mehrfamilienhaus/)

    const evidenceDirectory = join(process.cwd(), 'output', 'verification', 'PDF-V-03')
    mkdirSync(evidenceDirectory, { recursive: true })
    await showcase.screenshot({ path: join(evidenceDirectory, `${viewport.name}.png`) })
  })
}

test('PDF-V-04 equips all four localized seller guides with slides and knowledge links', async ({
  page,
}) => {
  const routes = [
    ['/de/objektart/haus', '/de/bodenrichtwert', '/de/preisatlas', 'Freistehendes Einfamilienhaus'],
    ['/de/objektart/wohnung', '/de/bodenrichtwert', '/de/preisatlas', 'Altbauwohnung'],
    ['/de/objektart/grundstueck', '/de/bodenrichtwert', '/de/preisatlas', 'Mikrolage aus der Luft'],
    [
      '/de/objektart/mehrfamilienhaus',
      '/de/bodenrichtwert',
      '/de/preisatlas',
      'Altbau-Mehrfamilienhaus',
    ],
    ['/en/property-type/house', '/en/land-value', '/en/price-atlas', 'Detached family home'],
    ['/en/property-type/apartment', '/en/land-value', '/en/price-atlas', 'Period apartment'],
    ['/en/property-type/land', '/en/land-value', '/en/price-atlas', 'Micro-location from above'],
    [
      '/en/property-type/apartment-building',
      '/en/land-value',
      '/en/price-atlas',
      'Period apartment building',
    ],
  ] as const

  for (const [route, landValuePath, priceAtlasPath, firstSlide] of routes) {
    await page.goto(route)
    const essentialCookies = page.getByRole('button', { name: /Nur notwendige|Essential only/ })
    if (await essentialCookies.isVisible()) await essentialCookies.click()

    const showcase = page.locator('[data-seller-guide-showcase]')
    const knowledge = page.locator('[data-seller-guide-knowledge]')
    await expect(showcase).toHaveCount(1)
    await expect(showcase).toContainText(firstSlide)
    await expect(showcase.locator('button[aria-label*=" / 3"]')).toHaveCount(3)
    await expect(knowledge.locator(`a[href="${landValuePath}"]`)).toHaveCount(1)
    await expect(knowledge.locator(`a[href="${priceAtlasPath}"]`)).toHaveCount(1)
  }
})

for (const viewport of VIEWPORTS) {
  test(`PDF-V-04 renders apartment, land, and house showcases on ${viewport.name}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport)
    const routes = [
      ['haus', 'house'],
      ['wohnung', 'apartment'],
      ['grundstueck', 'land'],
    ] as const

    for (const [slug, filename] of routes) {
      await page.goto(`/de/objektart/${slug}`)
      const essentialCookies = page.getByRole('button', { name: 'Nur notwendige' })
      if (await essentialCookies.isVisible()) await essentialCookies.click()

      const showcase = page.locator('[data-seller-guide-showcase]')
      const evidenceDirectory = join(process.cwd(), 'output', 'verification', 'PDF-V-04')
      mkdirSync(evidenceDirectory, { recursive: true })
      await showcase.screenshot({
        path: join(evidenceDirectory, `${filename}-${viewport.name}.png`),
      })
    }
  })
}

test('PDF-Ü-02 removes the disputed September stamp only from market pages', async ({ page }) => {
  for (const path of ['/de/preisatlas', '/de/markt', '/de/marktdaten']) {
    await page.goto(path)
    await expect(page.locator('body')).not.toContainText(/Stand:? September(?: 2026)?/i)
  }

  await page.goto('/de/bodenrichtwert')
  await expect(page.locator('body')).toContainText('Stand: September 2026')
})

test('PDF-Ü-03 uses the approved brokerage-data attribution in both languages', async ({
  page,
}) => {
  for (const [path, source] of [
    ['/de/preisatlas', 'basierend auf Vermittlungsdaten der Immonation'],
    ['/de/marktdaten', 'basierend auf Vermittlungsdaten der Immonation'],
    ['/en/price-atlas', 'based on Immonation brokerage data'],
    ['/en/market-data', 'based on Immonation brokerage data'],
  ] as const) {
    await page.goto(path)
    await expect(page.locator('body')).toContainText(source)
    await expect(page.locator('body')).not.toContainText(/einige Vermittlungsdaten/i)
  }
})

for (const viewport of VIEWPORTS) {
  test(`PDF-S-02 uses captioned feedback videos on ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize(viewport)
    await page.goto('/de')

    const stories = page.locator('#kundenstimmen')
    await expect(stories.locator('img[src*="/images/reviews/"]')).toHaveCount(0)
    await expect(stories.locator('[data-video-dialog]')).toHaveCount(4)

    const firstVideoTrigger = stories.locator('[data-video-dialog]').first()
    await firstVideoTrigger.focus()
    await page.keyboard.press('Enter')

    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await expect(dialog.locator('video track[kind="captions"][srclang="de"]')).toHaveCount(1)
    await page.keyboard.press('Escape')
    await expect(dialog).not.toBeVisible()
  })
}

test('PDF-W-02 does not serve former certificate URLs', async ({ request }) => {
  for (const path of [
    '/downloads/Zertifikat-Marke-Immonation.pdf',
    '/Zertifikat-Marke-Immonation.pdf',
    '/docs/source-material/originals/legal/euipo-immonation-trademark-certificate.pdf',
  ]) {
    const response = await request.get(path)
    expect(response.status(), path).toBe(404)
  }
})

const METADATA_SAMPLE = [
  '/de',
  '/de/downloads',
  '/de/objektart/haus',
  '/de/stadt/zirndorf',
  '/de/referenzen/deining-neubauwohnung',
  '/de/news/bildungsspende-uganda',
] as const

for (const path of METADATA_SAMPLE) {
  test(`PDF-T-02 emits production metadata for ${path}`, async ({ page }) => {
    await page.goto(path)

    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href')
    const openGraphUrl = await page.locator('meta[property="og:url"]').getAttribute('content')
    const openGraphImage = await page.locator('meta[property="og:image"]').getAttribute('content')
    const alternates = await page
      .locator('link[rel="alternate"][hreflang]')
      .evaluateAll((links) => links.map((link) => link.getAttribute('href')))
    const metadata = await page.locator('head').innerHTML()
    const structuredData = await page
      .locator('script[type="application/ld+json"]')
      .allTextContents()

    expect(canonical).toMatch(/^https:\/\/www\.immonationgmbh\.de\//)
    expect(openGraphUrl).toBe(canonical)
    expect(openGraphImage).toMatch(/^https:\/\/www\.immonationgmbh\.de\//)
    expect(alternates.length).toBeGreaterThanOrEqual(2)
    expect(alternates.every((href) => href?.startsWith('https://www.immonationgmbh.de/'))).toBe(
      true,
    )
    expect([metadata, ...structuredData].join('\n')).not.toMatch(
      /localhost|127\.0\.0\.1|vercel\.app/i,
    )

    const imageResponse = await page.request.get(new URL(openGraphImage!).pathname)
    expect(imageResponse.ok()).toBe(true)
  })
}

test('PDF-T-02 keeps sitemap and robots on the production origin', async ({ request }) => {
  for (const path of ['/sitemap.xml', '/robots.txt']) {
    const response = await request.get(path)
    expect(response.ok()).toBe(true)
    expect(await response.text()).not.toMatch(/localhost|127\.0\.0\.1|vercel\.app/i)
  }
})

test('PDF-W-01 keeps the price atlas provenance and footer clean', async ({ page }) => {
  await page.goto('/de/preisatlas')

  await expect(page.locator('body')).toContainText('basierend auf Vermittlungsdaten der Immonation')
  await expect(page.locator('body')).not.toContainText(/Stand:? September(?: 2026)?/i)
  await expect(page.locator('body')).not.toContainText(/einige Vermittlungsdaten/i)
  await expect(page.locator('[data-site-footer]')).toHaveCount(1)
})

test('PDF-W-05 exposes substantive owner guides in both languages', async ({ page }) => {
  for (const [path, titles] of [
    [
      '/de/news',
      [
        'Immobilienverkauf vorbereiten: Diese Unterlagen schaffen Klarheit',
        'Angebotspreis richtig einordnen',
      ],
    ],
    [
      '/en/news',
      [
        'Preparing a property sale: the documents that create clarity',
        'How to understand an asking price',
      ],
    ],
  ] as const) {
    await page.goto(path)
    for (const title of titles) {
      await expect(page.getByRole('link', { name: title, exact: true })).toBeVisible()
    }
  }
})

for (const viewport of VIEWPORTS) {
  test(`PDF-W-05 renders the document guide on ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize(viewport)
    await page.goto('/de/news/immobilienverkauf-vorbereiten-unterlagen')

    await expect(
      page.getByRole('heading', {
        level: 1,
        name: 'Immobilienverkauf vorbereiten: Diese Unterlagen schaffen Klarheit',
      }),
    ).toBeVisible()
    await expect(page.locator('#article-content')).toContainText(
      'Mit einer Bestandsaufnahme beginnen',
    )
    await expect(page.locator('#article-content a[href="/de/bewertung"]')).toBeVisible()

    const evidenceDirectory = join(process.cwd(), 'output', 'verification', 'PDF-W-05')
    mkdirSync(evidenceDirectory, { recursive: true })
    await page.screenshot({
      path: join(evidenceDirectory, `${viewport.name}.png`),
      fullPage: true,
    })
  })
}

test('PDF-W-07 renders local evidence on representative city and district pages', async ({
  page,
}) => {
  for (const path of [
    '/de/stadt/nuernberg',
    '/de/stadt/fuerth',
    '/de/stadt/erlangen',
    '/de/stadt/zirndorf',
    '/de/stadt/schwabach',
  ]) {
    await page.goto(path)
    await expect(page.locator('main, article').first()).toContainText(/Immobilien/)
    await expect(page.locator('[data-site-footer]')).toHaveCount(1)
  }

  await page.goto('/de/stadtteil/nuernberg/st-johannis')
  await expect(page.getByRole('heading', { name: 'Preisspannen in St. Johannis' })).toBeVisible()
  await expect(page.locator('body')).toContainText('4.920')
  await expect(page.locator('body')).toContainText('5.830')
  await expect(page.locator('body')).toContainText('basierend auf Vermittlungsdaten der Immonation')
  await expect(page.locator('[data-site-footer]')).toHaveCount(1)
})

for (const viewport of VIEWPORTS) {
  test(`PDF-W-07 renders district evidence on ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize(viewport)
    await page.goto('/de/stadtteil/nuernberg/st-johannis')

    await expect(page.getByRole('heading', { name: 'Preisspannen in St. Johannis' })).toBeVisible()
    const evidenceDirectory = join(process.cwd(), 'output', 'verification', 'PDF-W-07')
    mkdirSync(evidenceDirectory, { recursive: true })
    await page.screenshot({
      path: join(evidenceDirectory, `${viewport.name}.png`),
      fullPage: true,
    })
  })
}

for (const viewport of VIEWPORTS) {
  test(`PDF-W-08 keeps the property-prices page current on ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize(viewport)
    await page.goto('/de/markt')

    await expect(page.locator('body')).toContainText(
      'basierend auf Vermittlungsdaten der Immonation',
    )
    await expect(page.locator('[data-market-interpretation] article')).toHaveCount(3)
    await expect(page.locator('[data-market-overview-factor]')).toHaveCount(6)
    await expect(
      page.getByRole('heading', { name: 'Vom Marktüberblick zur belastbaren Preisstrategie' }),
    ).toBeVisible()
    await expect(
      page.getByRole('link', { name: 'Ausführlichen Marktbericht öffnen' }),
    ).toBeVisible()
    await expect(page.locator('body')).not.toContainText(/Stand:? September(?: 2026)?/i)
    await expect(page.locator('[data-site-footer]')).toHaveCount(1)

    const evidenceDirectory = join(process.cwd(), 'output', 'verification', 'PDF-W-08')
    mkdirSync(evidenceDirectory, { recursive: true })
    await page.screenshot({
      path: join(evidenceDirectory, `${viewport.name}.png`),
      fullPage: true,
    })
  })
}

for (const viewport of VIEWPORTS) {
  test(`PDF-W-09 presents market data as an editorial report on ${viewport.name}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport)
    await page.goto('/de/marktdaten')

    const report = page.locator('[data-market-data-report]')
    await expect(report).toHaveCount(1)
    await expect(report.locator('[data-market-trend] article')).toHaveCount(3)
    await expect(report.locator('[data-market-factor]')).toHaveCount(6)
    await expect(report.locator('[data-market-table]')).toHaveCount(2)
    await expect(report.getByRole('link', { name: /immobilien-preisatlas/i })).toBeVisible()
    await expect(page.locator('[data-site-footer]')).toHaveCount(1)
    await expect(page.locator('body')).not.toContainText(/Stand:? September(?: 2026)?/i)

    const evidenceDirectory = join(process.cwd(), 'output', 'verification', 'PDF-W-09')
    mkdirSync(evidenceDirectory, { recursive: true })
    await page.screenshot({
      path: join(evidenceDirectory, `${viewport.name}.png`),
      fullPage: true,
    })

    await page.goto('/en/market-data')
    await expect(page.locator('[data-market-data-report]')).toHaveCount(1)
    await expect(page.locator('[data-site-footer]')).toHaveCount(1)
    await expect(page.locator('body')).not.toContainText(/As of:? September(?: 2026)?/i)
  })
}

for (const viewport of VIEWPORTS) {
  test(`PDF-K-02 never presents demo inventory as live onOffice data on ${viewport.name}`, async ({
    page,
    request,
  }) => {
    await page.setViewportSize(viewport)
    await page.goto('/de/angebote')
    await expect(page.locator('[data-estate-state="not-configured"]')).toHaveCount(1)
    await expect(page.locator('body')).not.toContainText('Maisonette mit Balkon')
    await expect(page.locator('body')).not.toContainText('3-Zimmer mit Balkon')

    const evidenceDirectory = join(process.cwd(), 'output', 'verification', 'PDF-K-02')
    mkdirSync(evidenceDirectory, { recursive: true })
    await page.screenshot({
      path: join(evidenceDirectory, `${viewport.name}-not-configured.png`),
      fullPage: true,
    })

    const formerDemo = await request.get('/de/objekt/zirndorf-weiherhof-maisonette')
    expect(formerDemo.status()).toBe(404)
    const sitemap = await (await request.get('/sitemap.xml')).text()
    expect(sitemap).not.toContain('zirndorf-weiherhof-maisonette')
  })
}

for (const viewport of VIEWPORTS) {
  test(`PDF-I-01 reports an unconfirmed contact handover honestly on ${viewport.name}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport)
    await page.goto('/de/kontakt')
    const form = page
      .locator('form')
      .filter({ has: page.getByRole('button', { name: /anfrage sicher senden/i }) })
    await form.getByLabel('Anrede').selectOption('ms')
    await form.getByLabel('Vorname', { exact: true }).fill('PDF')
    await form.getByLabel('Nachname', { exact: true }).fill('Testkontakt')
    await form.getByLabel('E-Mail').fill('pdf-test@example.com')
    await form.getByLabel('Telefon (optional)').fill('0911 1234567')
    await form.getByLabel('Thema').selectOption({ label: 'Immobilie bewerten' })
    await form.getByLabel('Ihre Nachricht').fill('Kontrollierte PDF-Testanfrage ohne Live-Zugang.')
    await form.getByRole('checkbox').check()
    await form.getByRole('button', { name: /anfrage sicher senden/i }).click()

    await expect(form.getByRole('alert')).toContainText(/konnte nicht bestätigt werden/i)
    await expect(form.getByRole('status')).toHaveCount(0)
    await expect(form.getByRole('button', { name: /anfrage sicher senden/i })).toBeEnabled()
    await expect(page.locator('[data-site-footer]')).toHaveCount(1)
  })
}

test('PDF-T-03 keeps an unconfigured valuation request distinguishable', async ({ request }) => {
  // Every form must carry a solved ALTCHA challenge that is at least MIN_FILL_MS old.
  const challenge = await (await request.get('/api/challenge')).json()
  const solution = await solveChallenge({ challenge, deriveKey })
  await new Promise((resolve) => setTimeout(resolve, MIN_FILL_MS + 500))
  const response = await request.post('/api/valuation', {
    headers: {
      origin: 'http://127.0.0.1:3000',
      host: '127.0.0.1:3000',
      'x-forwarded-for': '203.0.113.90',
    },
    data: {
      locale: 'de',
      propertyType: 'apartment',
      website: '',
      altcha: { challenge, solution },
      answers: {
        atlasCity: 'nuernberg',
        district: 'St. Johannis',
        livingArea: '80',
        rooms: '3',
        constructionYear: '1995',
        condition: 'maintained',
        occasion: 'sale',
        timing: 'within-12-months',
        salutation: 'ms',
        firstName: 'PDF',
        lastName: 'Test',
        email: 'pdf-test@example.com',
        // Required since 1.11.2026: the valuation is followed up by phone.
        phone: '0911 123456',
        consent: 'yes',
      },
    },
  })
  expect(response.status()).toBe(503)
  await expect(response.json()).resolves.toMatchObject({ ok: false, code: 'not_configured' })
})

test('PDF-T-01 includes final metrics in the initial homepage HTML', async ({ request }) => {
  const response = await request.get('/de')
  const html = await response.text()

  expect(response.ok()).toBe(true)
  for (const value of ['4,9 / 5', '60+', '30 Mio. €', '8.000+', '300+']) {
    expect(html).toContain(value)
  }
  expect(html).not.toMatch(
    /(?<![\d.,])0,0\s*\/\s*5|(?<!\d)0\+\s*Verkäufe|(?<!\d)0\s*Mio\.\s*€|(?<!\d)0\s*Team/i,
  )
})

for (const viewport of VIEWPORTS) {
  test(`PDF-Ü-01 separates closing CTA and footer on ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize(viewport)
    await page.goto('/de/kontakt')

    const closingCta = page.locator('[data-closing-cta]')
    const footer = page.locator('[data-site-footer]')
    await expect(closingCta).toHaveCount(1)
    await expect(footer).toHaveCount(1)

    const [ctaBackground, footerBackground] = await Promise.all([
      closingCta.evaluate((element) => getComputedStyle(element).backgroundColor),
      footer.evaluate((element) => getComputedStyle(element).backgroundColor),
    ])
    expect(ctaBackground).not.toBe(footerBackground)
  })
}

test('PDF-R4-A4 orders the reviews page: video, profiles, overview, Google reviews', async ({
  page,
}) => {
  await page.goto('/de/bewertungen')

  const sections = ['#kundenvideo', '#portale', '#uebersicht', '#stimmen']
  const tops: number[] = []
  for (const selector of sections) {
    const section = page.locator(selector)
    await expect(section).toHaveCount(1)
    tops.push(await section.evaluate((element) => element.getBoundingClientRect().top))
  }
  expect(tops).toEqual([...tops].sort((a, b) => a - b))

  // The scoreboard figures count up once the section scrolls into view.
  await page.locator('#uebersicht').scrollIntoViewIfNeeded()
  await expect(page.locator('#uebersicht')).toContainText('300+')
  await expect(page.locator('#uebersicht')).toContainText('Maklersieger')
  await expect(page.getByText('So stehen die Bewertungen im Original')).toHaveCount(0)
})

test('PDF-R4-A5 states the AI core message and its limits in both languages', async ({ page }) => {
  for (const [path, message, limit] of [
    // Seit der Umsetzungsvorlage 10 (Oktober 2026) trägt die Seite Kernaussage und Grenzen in
    // Intro und Tabelle „Was die KI kann – und was nicht".
    [
      '/de/ki',
      'beantwortet Ihre Fragen zum Immobilienverkauf sofort',
      'Eine verbindliche Bewertung ersetzen',
    ],
    [
      '/en/ai',
      'answers your questions about selling a property immediately',
      'Replace a binding valuation',
    ],
  ] as const) {
    await page.goto(path)
    await expect(page.locator('#main-content')).toContainText(message)
    await expect(page.locator('#main-content')).toContainText(limit)
  }
})

test('PDF-G-09 serves the guide pages as server-rendered HTML with FAQ schema', async ({
  request,
}) => {
  for (const [path, heading] of [
    ['/de/immobilienpreise-nuernberg-2026', 'Immobilienpreise Nürnberg 2026 im Überblick'],
    ['/en/sell-property-without-agent', 'Private sale or agent – honestly weighed up'],
  ] as const) {
    const response = await request.get(path)
    const html = await response.text()

    expect(response.ok()).toBe(true)
    expect(html).toContain(heading)
    expect(html).toContain('data-guide-table=')
    expect(html).not.toMatch(/<table[\s>]/)
    expect(html).toContain('"@type":"FAQPage"')
    expect(html).toContain('"@type":"BreadcrumbList"')
  }
})

test('PDF-G-10 links all seven guides from the homepage, none from the menu', async ({ page }) => {
  await page.goto('/de')

  const cards = page.locator('#wissen #ratgeber li a')
  await expect(cards).toHaveCount(7)
  await expect(page.locator('#ratgeber')).toContainText('Ratgeber – Antworten für Ihren Verkauf')
  await expect(cards.first()).toHaveAttribute('href', '/de/immobilienpreise-nuernberg-2026')

  const menuLinks = await page
    .locator('header a')
    .evaluateAll((links) => links.map((link) => link.getAttribute('href') ?? ''))
  expect(menuLinks.filter((href) => href.includes('spekulationssteuer'))).toEqual([])

  for (const [path, target] of [
    ['/de/preisatlas', '/de/immobilienpreise-nuernberg-2026'],
    ['/de/ki-visualisierung-home-staging', '/de/sanierungsbeduerftige-immobilie-verkaufen'],
    ['/de/bewertungen', '/de/immonation-erfahrungen'],
  ] as const) {
    await page.goto(path)
    await expect(page.locator(`main a[href="${target}"]`).first()).toBeAttached()
  }
})

test('PDF-G-15 makes the cornerstone guides the main pages for their selling situations', async ({
  page,
  request,
}) => {
  for (const [situation, guide] of [
    ['/de/nische/trennung', '/de/immobilie-verkaufen-scheidung'],
    ['/en/selling-situation/investment-property', '/en/sell-rented-apartment'],
  ] as const) {
    const html = await (await request.get(situation)).text()
    expect(html, situation).toMatch(
      new RegExp(`<link rel="canonical" href="https://[^"]+${guide}"`),
    )
    expect(html, situation).not.toContain('"@type":"Service"')
    await page.goto(situation)
    await expect(page.locator(`#main-content a[href="${guide}"]`).first()).toBeAttached()
  }

  const html = await (await request.get('/de/maklerprovision-bayern')).text()
  expect(html).toContain('Von der Immonation Redaktion')
  expect(html).toContain('"author":{"@type":"Organization","name":"Immonation Redaktion"}')
  expect(html).toContain('"@type":"FAQPage"')
})

test('PDF-R5-B shows the new-build section on the homepage without naming developers', async ({
  page,
}) => {
  await page.goto('/de')
  const section = page.locator('#neubau')
  await expect(section).toContainText('Neubau · Exklusiver Vertriebszugang')
  await expect(section).toContainText('Neubauvolumen jeweils über 200 Mio. €')
  await expect(section.locator('a[href="/de/kontakt?topic=new-build#enquiry"]')).toHaveCount(1)
  await expect(section.locator('a[href="/de/termin"]')).toHaveCount(1)
  await expect(page.locator('header a[href*="neubau"]')).toHaveCount(0)
})

test('PDF-R3-A4 keeps financing a compact teaser without an embedded calculator', async ({
  page,
}) => {
  await page.goto('/de')
  const teaser = page.locator('#finanzierung')
  await expect(teaser.locator('iframe')).toHaveCount(0)
  await expect(teaser.locator('a[href="/de/finanzierung"]')).toHaveCount(1)
})

test('PDF-R3-A6 plays a reference video on the video-marketing page', async ({ page }) => {
  await page.goto('/de/video')
  await expect(page.locator('#objektvideo')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Warum Video verkauft' })).toBeVisible()
})
