import { expect, test } from '@playwright/test'

test('links consolidated district routes and labels both Langwasser price areas', async ({
  request,
}) => {
  for (const [source, target] of [
    ['/de/stadtteil/nuernberg/zabo', '/de/stadtteil/nuernberg/zerzabelshof'],
    ['/en/district/nuernberg/zabo', '/en/district/nuernberg/zerzabelshof'],
  ] as const) {
    const alias = await request.get(source + '?utm_source=test', { maxRedirects: 0 })
    expect(alias.status(), source).toBe(301)
    expect(alias.headers().location, source).toBe(target + '?utm_source=test')
    expect((await request.get(target)).status(), target).toBe(200)
  }

  const district = await request.get('/de/stadtteil/nuernberg/langwasser')
  const html = await district.text()
  expect(district.status()).toBe(200)
  for (const category of ['Eigentumswohnungen', 'Häuser']) {
    expect(html).toContain(category + ' (Langwasser Nord)')
    expect(html).toContain(category + ' (Langwasser Süd)')
  }
  const comparison = await request.get('/de/stadtteil/nuernberg/dutzendteich')
  expect(await comparison.text()).not.toContain('Benachbarte Lagen wie Buchenbühl')
})

test('desktop mega menu supports pointer and keyboard access', async ({ page }) => {
  await page.goto('/de')
  const seller = page.getByRole('button', { name: 'Ich will verkaufen' })
  await seller.click()
  await expect(
    page.getByRole('link', { name: /Was ist meine Immobilie wert/ }).first(),
  ).toBeVisible()
  await expect(page.getByText('Kundenbereich')).toHaveCount(0)

  const knowledge = page.getByRole('button', { name: 'Preise & Wissen' })
  await knowledge.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('link', { name: /Immobilienpreise & Trends/ })).toBeVisible()
})

test('mobile menu sheet is complete, scrollable, dismissible and navigates', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/de')
  // The menu lives in the header below lg (the bottom action bar is gone).
  const menuButton = page.locator('[data-mobile-menu-trigger]')
  await expect(page.getByRole('navigation', { name: 'Schnellzugriff' })).toHaveCount(0)
  await menuButton.click()
  const drawer = page.locator('[data-slot="sheet-content"]')
  await expect(drawer).toBeVisible()
  const menuNav = drawer.getByRole('navigation', { name: 'Menü' })
  await expect(menuNav.getByRole('link', { name: 'Start', exact: true })).toHaveAttribute(
    'aria-current',
    'page',
  )
  const seller = menuNav.getByRole('button', { name: /Ich will verkaufen/ })
  const buyer = menuNav.getByRole('button', { name: /Ich will kaufen/ })
  const valuation = menuNav.getByRole('link', { name: /Was ist meine Immobilie wert/ })
  await expect(menuNav.getByRole('button', { name: 'Immonation' })).toBeVisible()
  await expect(drawer.getByText('Kundenbereich')).toHaveCount(0)
  await expect(drawer.getByRole('link', { name: 'Kontakt' })).toBeVisible()
  await expect(drawer.getByRole('link', { name: 'Termin anfragen' })).toBeVisible()
  await expect(drawer.getByRole('link', { name: /^Anrufen/ })).toHaveAttribute('href', /^tel:/)
  await expect(
    drawer.getByRole('group', { name: 'Sprache' }).getByRole('button', { name: 'DE' }),
  ).toHaveAttribute('aria-pressed', 'true')

  await expect(seller).toHaveAttribute('aria-expanded', 'false')
  await expect(valuation).toBeHidden()
  await seller.focus()
  await page.keyboard.press('Enter')
  await expect(seller).toHaveAttribute('aria-expanded', 'true')
  await expect(seller).toBeFocused()
  await expect(valuation).toBeVisible()
  await expect(
    menuNav
      .getByRole('region', { name: 'Nach Objektart verkaufen' })
      .getByRole('link', { name: 'Mehrfamilienhaus verkaufen' }),
  ).toBeVisible()
  await expect(menuNav.getByRole('region', { name: 'Leistungen' })).toBeVisible()
  await buyer.click()
  await expect(buyer).toHaveAttribute('aria-expanded', 'true')
  await expect(seller).toHaveAttribute('aria-expanded', 'false')
  await expect(valuation).toBeHidden()
  await page.keyboard.press('Escape')
  await expect(drawer).toBeHidden()
  await expect(menuButton).toBeFocused()

  await menuButton.click()
  await expect(buyer).toHaveAttribute('aria-expanded', 'false')
  await seller.click()
  await valuation.click()
  await expect(page).toHaveURL(/\/de\/bewertung$/)
  await expect(drawer).toBeHidden()
})

test('mobile hero and menu lead directly to the local office in both languages', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const [home, office, label, nuremberg] of [
    ['/de', '/de/stadt/zirndorf', 'Standort Zirndorf', 'Nürnberg'],
    ['/en', '/en/city/zirndorf', 'Zirndorf office', 'Nuremberg'],
  ] as const) {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(home)
    const hero = page.locator('[data-home-hero-story]')
    for (const [name, slug] of [
      ['Zirndorf', 'zirndorf'],
      [nuremberg, 'nuernberg'],
      ['Fürth', 'fuerth'],
      ['Erlangen', 'erlangen'],
    ] as const) {
      const city = hero.getByRole('link', { name, exact: true })
      await expect(city).toHaveAttribute('href', office.replace('zirndorf', slug))
      await expect(city).toBeInViewport()
      const size = await city.evaluate((link) => Math.min(link.clientHeight, link.clientWidth))
      expect(size).toBeGreaterThanOrEqual(44)
    }
    await page.setViewportSize({ width: 320, height: 640 })
    await expect(hero.getByRole('link', { name: 'Erlangen', exact: true })).toBeInViewport()
    const menuButton = page.locator('[data-mobile-menu-trigger]')
    const menu = page.locator('[data-mobile-menu]')
    const link = menu.getByRole('link', { name: label, exact: true })
    await menuButton.click()
    await expect(link).toHaveAttribute('href', office)
    await expect(link).toBeInViewport()
    await link.click()
    await expect(page).toHaveURL(new RegExp(office + '$'))
    await expect(menu).toBeHidden()
    await menuButton.click()
    await expect(link).toHaveAttribute('aria-current', 'page')
    await page.keyboard.press('Escape')
    await expect(menu).toBeHidden()
  }
})

test('locale switching follows the translated route identity', async ({ page }) => {
  await page.goto('/de/objektart/haus')
  await page.getByRole('button', { name: 'Switch to English' }).click()
  await expect(page).toHaveURL(/\/en\/property-type\/house$/)
})

test('representative dynamic pages expose canonical and hreflang metadata', async ({ page }) => {
  // Die frühere Situationsseite `/de/nische/umzug` leitet seit „Meine Situation" 04 per 301
  // auf ihre eigene Seite weiter; geprüft wird das Ziel nach der Weiterleitung.
  const movedPage = await page.goto('/de/nische/umzug')
  expect(movedPage?.headers().link ?? '').not.toContain('hreflang=')
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    /\/de\/immobilie-verkaufen-umzug$/,
  )
  await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute(
    'href',
    /\/en\/sell-property-relocation$/,
  )

  // Die verbliebenen Situationsseiten verweisen per Canonical auf ihren Ratgeber.
  await page.goto('/de/nische/trennung')
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    /\/de\/immobilie-verkaufen-scheidung$/,
  )

  const response = await page.goto('/de/nische/unbekannt')
  expect(response?.status()).toBe(404)
})

test('glossary is server rendered and its alphabet filter is accessible', async ({ page }) => {
  await page.goto('/de/lexikon', { waitUntil: 'domcontentloaded' })
  await expect(page.locator('article')).toHaveCount(77)
  const all = page.getByRole('button', { name: 'Alle', exact: true })
  const letterA = page.getByRole('button', { name: 'A', exact: true })
  await expect(all).toHaveAttribute('aria-pressed', 'true')
  await letterA.focus()
  await page.keyboard.press('Enter')
  await expect(letterA).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('article:visible')).not.toHaveCount(77)
})

test('glossary remains complete without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false })
  const page = await context.newPage()
  // Without JavaScript, Chromium loads lazy images eagerly, so waiting for `load` would tie this
  // server-rendering check to every footer image. The document is all it needs.
  await page.goto('/en/glossary', { waitUntil: 'domcontentloaded' })
  await expect(page.locator('article')).toHaveCount(77)
  await expect(page.getByRole('heading', { name: 'Fixed-interest period' })).toBeVisible()
  await context.close()
})

test('reference cards open localized detail stories', async ({ page }) => {
  await page.goto('/de/referenzen')
  await page.getByRole('link', { name: /Neubauwohnung in Deining/ }).click()
  await expect(page).toHaveURL(/\/de\/referenzen\/deining-neubauwohnung$/)
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Neubauwohnung in Deining')
  await expect(page.getByRole('link', { name: 'Nächste Referenz' })).toBeVisible()
})

test('preview interactions stay client-side', async ({ page }) => {
  await page.goto('/de/preisatlas')
  const submissions: string[] = []
  page.on('request', (request) => {
    if (request.method() === 'GET') return
    submissions.push(request.url())
  })
  await page.getByPlaceholder('Stadtteil oder PLZ').fill('St. Johannis')
  await expect(page.getByText('St. Johannis', { exact: true }).first()).toBeVisible()
  expect(submissions).toEqual([])
})

test('header and open mega menu visual contract', async ({ page }) => {
  await page.goto('/de')
  await page.getByRole('button', { name: 'Ich will verkaufen' }).click()
  await expect(page.locator('[data-slot="navigation-menu-content"]')).toBeVisible()
  await expect(page.locator('[data-slot="navigation-menu-content"]')).toHaveScreenshot(
    'desktop-mega-menu.png',
    { animations: 'disabled', maxDiffPixels: 100 },
  )
})

test('buyer mega menu uses the compact variation', async ({ page }) => {
  await page.goto('/de')
  await page.getByRole('button', { name: 'Ich will kaufen' }).click()
  const menu = page.locator('[data-slot="navigation-menu-content"]')
  await expect(menu).toBeVisible()
  await expect(menu).toHaveCSS('width', '760px')
  await expect(menu).toHaveScreenshot('buyer-compact-mega-menu.png', {
    animations: 'disabled',
    maxDiffPixels: 100,
  })
})

test('local sale pages keep internal-path redirects intact', async ({ request }) => {
  // Regression: ein dynamisches `/[localSale]` in PATHNAMES fing diese Weiterleitungen ab.
  const cases = [
    ['/de/property-valuation', '/de/bewertung'],
    ['/en/haus-verkaufen-nuernberg', '/en/sell-house-nuremberg'],
  ] as const
  for (const [from, to] of cases) {
    const response = await request.get(from, { maxRedirects: 0 })
    expect([307, 308], from).toContain(response.status())
    expect(new URL(response.headers().location ?? '', 'http://x').pathname, from).toBe(to)
  }
  for (const path of ['/de/haus-verkaufen-nuernberg', '/en/sell-house-nuremberg']) {
    expect((await request.get(path)).status(), path).toBe(200)
  }
})

test('Forchheim local pages are linked from the other cities', async ({ page }) => {
  await page.goto('/de/haus-verkaufen-nuernberg')
  await expect(page.getByRole('link', { name: 'Haus verkaufen in Forchheim' })).toHaveAttribute(
    'href',
    '/de/haus-verkaufen-forchheim',
  )
})

test('the requested short URLs redirect permanently to the published content', async ({
  request,
}) => {
  for (const [source, target] of [
    ['/immobilienbewertung', '/de/bewertung'],
    ['/ueber-uns', '/de/ueber'],
    ['/immobilie-verkaufen', '/de/verkaufen'],
    ['/leistungen', '/de#leistungen'],
    ['/team', '/de/ueber'],
  ] as const) {
    for (const path of [source, `/de${source}`]) {
      const response = await request.get(path, { maxRedirects: 0 })
      expect(response.status(), path).toBe(301)
      const destination = new URL(response.headers().location ?? '', 'http://localhost')
      expect(destination.pathname + destination.hash, path).toBe(target)
    }
  }
})

test('the Google figures render from one source, never as raw placeholders', async ({ page }) => {
  // Die Kennzahl steht als Platzhalter in `messages` und wird serverseitig aus
  // `getGoogleRatingSummary()` gefüllt. Geprüft wird der sichtbare Text, nicht das HTML:
  // next-intl serialisiert die Rohtexte zusätzlich für Client-Komponenten.
  for (const [path, figure] of [
    ['/de', '246 Google-Bewertungen'],
    ['/en', '246 Google reviews'],
    ['/de/ueber', '246 Google-Bewertungen'],
    ['/de/bewertungen', 'Google: Stand Dezember 2026'],
  ] as const) {
    await page.goto(path)
    const text = await page.locator('body').innerText()
    expect(text, path).toContain(figure)
    if (path === '/de' || path === '/en') {
      await expect(page.getByRole('img', { name: /Google.*4[.,]9.*246/ })).toHaveCount(1)
    }
    expect(text, path).not.toMatch(/\{(rating|count|asOf)\}/)
  }
})
