import { expect, test } from '@playwright/test'

const HOME_CHAPTERS = [
  'hero',
  'proof',
  'difference',
  'process',
  'guidance',
  'situations',
  'sales-system',
  'market',
  'results',
  'trust',
  'local',
  'company',
  'faq',
  'next-step',
] as const

const CLIENT_TOPIC_ANCHORS = [
  'darum-immonation',
  'warnsignale',
  'verkaufen',
  'virtuelle-besichtigung',
  'ki-visualisierung',
  'social',
  'objektarten',
  'leistungen',
  'kundenstimmen',
  'referenzen',
  'magazin',
  'beurkundet',
  'bewertungen',
  'auszeichnungen',
  'uebergabe',
  'preisatlas',
  'marktdaten',
  'regionen',
  'angebote',
  'wissen',
  'ratgeber',
  'immobilien-assistent',
  'wer-wir-sind',
  'unternehmensgruppe',
  'zusammenarbeiten',
  'faq',
  'bewertung',
  'kontakt',
] as const

/** Scrolls to the end of the pinned logo-to-house story. */
async function finishHeroStory(page: import('@playwright/test').Page) {
  await page.locator('[data-home-hero-story]').evaluate((story) => {
    const box = story.getBoundingClientRect()
    const travel = Math.max(box.height - window.innerHeight, 0)
    window.scrollTo({ top: box.top + window.scrollY + travel, behavior: 'instant' })
  })
  await expect(page.locator('[data-home-hero-story]')).toHaveAttribute('data-hero-phase', 'house')
}

for (const locale of ['de', 'en'] as const) {
  test(`${locale} homepage follows the 14-chapter conversion journey`, async ({ page }) => {
    await page.goto(`/${locale}`)

    const heroStory = page.locator('[data-home-hero-story]')
    await expect(page.locator('main h1')).toHaveCount(1)
    await expect(heroStory).toHaveAttribute('data-hero-phase', 'logo')

    // Headline and valuation entry are part of the first frame, not the end of the story.
    await expect(heroStory.locator('h1')).toBeInViewport()
    await expect(heroStory.locator('[data-valuation-entry]:visible')).toBeInViewport()
    await expect(page.locator('[data-home-chapter="hero"]')).not.toContainText('300+')

    await finishHeroStory(page)
    await expect(heroStory.locator('h1')).toBeInViewport()
    await expect(heroStory.locator('[data-valuation-entry]:visible')).toBeInViewport()

    const chapterOrder = await page
      .locator('[data-home-chapter]')
      .evaluateAll((elements) =>
        elements.map((element) => element.getAttribute('data-home-chapter')),
      )

    expect(chapterOrder).toEqual(HOME_CHAPTERS)

    const headings = await page
      .locator('#neubau :is(h2,h3,h4)')
      .evaluateAll((nodes) => nodes.map((node) => Number(node.tagName.slice(1))))
    expect(headings[0]).toBe(2)
    for (const [index, level] of headings.entries()) {
      if (index > 0) expect(level).toBeLessThanOrEqual(headings[index - 1]! + 1)
    }

    for (const anchor of CLIENT_TOPIC_ANCHORS) {
      await expect(page.locator(`#${anchor}`), `#${anchor} should remain addressable`).toHaveCount(
        1,
      )
    }
  })
}

test('homepage valuation entry links to the one valuation flow', async ({ page }) => {
  await page.goto('/de')
  const hero = page.locator('[data-home-chapter="hero"]')
  const valuationEntry = hero.locator('[data-valuation-entry]:visible')

  // Die Startseite fragt nichts ab — sie verlinkt nur auf /bewertung.
  await expect(valuationEntry.locator('input')).toHaveCount(0)
  // Die vier Schritt-Kacheln sehen wie Schaltflächen aus — also müssen sie auch tippbar sein.
  const stepTiles = valuationEntry.locator('ol a')
  await expect(stepTiles).toHaveCount(4)
  for (const tile of await stepTiles.all()) {
    await expect(tile).toHaveAttribute('href', '/de/bewertung')
  }
  await valuationEntry.getByRole('link', { name: /Bewertung starten/ }).click()

  await expect(page).toHaveURL(/\/de\/bewertung$/)
})

test('homepage shows the finished house when reduced motion is requested', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/de')

  const heroStory = page.locator('[data-home-hero-story]')
  await expect(heroStory).toHaveAttribute('data-hero-phase', 'house')
  await expect(heroStory.locator('[inert]')).toHaveCount(0)
  await expect(heroStory.locator('[data-valuation-entry]:visible')).toBeVisible()
})

test('homepage hero keeps the valuation entry in view without horizontal overflow', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })

  for (const viewport of [
    { width: 390, height: 844 },
    { width: 1024, height: 768 },
    { width: 1440, height: 900 },
  ]) {
    await page.setViewportSize(viewport)
    await page.goto('/de')

    const hero = page.locator('[data-home-hero-story]')
    await expect(hero.locator('[data-valuation-entry]:visible')).toBeInViewport()
    // Reduced motion keeps the hero film a still: the poster, no video element. `still`
    // is only reported once the start delay has passed, so this cannot pass too early.
    // (The intro video with sound lives in the site-tour card, not here.)
    await expect(hero.locator('[data-hero-film] img')).toHaveCount(1)
    await expect(hero.locator('[data-hero-film]')).toHaveAttribute('data-hero-film', 'still')
    await expect(hero.locator('video, [data-video-dialog]')).toHaveCount(0)
    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    )
    expect(hasHorizontalOverflow).toBe(false)
  }
})

test('homepage hero film loops silently as a blurred backdrop', async ({ page }) => {
  await page.goto('/de')

  const film = page.locator('[data-home-hero-story] [data-hero-film]')
  const video = film.locator('video')
  const isPaused = () => video.evaluate((element: HTMLVideoElement) => element.paused)

  // The video only mounts a moment after the window load event; the poster is there
  // from the start.
  await expect(film.locator('img')).toHaveCount(1)
  await expect(film).toHaveAttribute('data-hero-film', 'film')
  await expect(video).toHaveCount(1)
  await expect(video).toHaveJSProperty('muted', true)
  await expect(video).toHaveJSProperty('loop', true)
  await expect.poll(isPaused).toBe(false)
  // Pure backdrop: no control of its own.
  await expect(film.getByRole('button')).toHaveCount(0)
})

test('homepage hero film stays a still for visitors who save data', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'connection', {
      value: { saveData: true },
      configurable: true,
    })
  })
  await page.goto('/de')

  const film = page.locator('[data-home-hero-story] [data-hero-film]')
  await expect(film.locator('img')).toHaveCount(1)
  // Reported once the start delay has passed and the film was decided against.
  await expect(film).toHaveAttribute('data-hero-film', 'still')
  await expect(film.locator('video')).toHaveCount(0)
  await expect(film.getByRole('button')).toHaveCount(0)
})

test('corner dock is one help button that reveals the assistant and back-to-top', async ({
  page,
}) => {
  await page.goto('/de')
  await page.getByRole('button', { name: 'Nur notwendige' }).click()

  const dock = page.locator('[data-corner-dock]')
  const help = dock.getByRole('button', { name: 'Hilfe öffnen' })
  const assistant = dock.getByRole('button', { name: 'Immonation KI-Assistent öffnen' })
  const backToTop = dock.getByRole('button', { name: 'Zurück nach oben' })
  const card = page.getByRole('region', { name: 'Die Website in zwei Minuten' })

  // The cookie button sat in the same corner: move the pointer off the dock first.
  await page.mouse.move(0, 0)
  // At rest only the one button shows; back-to-top exists only once there is a way back.
  await expect(assistant).toBeHidden()
  await expect(backToTop).toHaveCount(0)

  // Reading on is no reason to interrupt: the tour card does not offer itself early.
  await page.evaluate(() => window.scrollTo({ top: window.innerHeight * 2, behavior: 'instant' }))
  await page.waitForTimeout(3_000)
  await expect(card).toBeHidden()

  await help.hover()
  await expect(assistant).toBeVisible()
  await expect(backToTop).toBeVisible()
  await page.mouse.move(0, 0)
  await expect(assistant).toBeHidden()

  // With a mouse the hover shows the options, so a click goes straight to the assistant.
  await help.click()
  const chat = page.getByRole('dialog', { name: 'Immonation KI-Assistent' })
  await expect(chat).toBeVisible()

  // After the first visit the tour lives on the assistant's start screen.
  await chat.getByRole('button', { name: /Video abspielen/ }).click()
  await expect(page.getByRole('dialog', { name: 'Willkommen bei Immonation' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog', { name: 'Willkommen bei Immonation' })).toBeHidden()
  await expect(page.locator('dialog[open]:not(#immonation-chat)')).toHaveCount(0)
  // Closing the video must leave the chat open and in charge of the next Escape.
  await expect(chat).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(chat).toBeHidden()
  await expect(help).toBeFocused()

  // The circle closes what it opened: while the chat is up it shows ✕.
  await help.click()
  await expect(chat).toBeVisible()
  await dock.getByRole('button', { name: 'Hilfe schließen' }).click()
  await expect(chat).toBeHidden()
  await expect(help).toBeFocused()

  await help.hover()
  await backToTop.click()
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
})

test.describe('mobile dock on touch screens', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } })

  test('help opens the assistant overview with the tour; the corner dock is desktop only', async ({
    page,
  }) => {
    await page.goto('/de')
    await page.getByRole('button', { name: 'Nur notwendige' }).click()
    await expect(page.locator('[data-corner-dock]')).toHaveCount(0)
    const dock = page.locator('[data-mobile-dock]')

    // Help fans out; the tour bubble opens the assistant overview with the video.
    await dock.getByRole('button', { name: 'Hilfe öffnen' }).tap()
    await dock.getByRole('button', { name: 'Website-Tour ansehen' }).tap()
    const chat = page.getByRole('dialog', { name: 'Immonation KI-Assistent' })
    await expect(chat).toBeVisible()
    // The overview carries the website tour; the conversation starts from there.
    await expect(chat.getByRole('button', { name: /Video abspielen/ })).toBeVisible()
    await chat.getByRole('button', { name: 'Assistent schließen' }).tap()
    await expect(chat).toBeHidden()
  })
})

test('homepage header stays dark through the hero story and turns light afterwards', async ({
  page,
}) => {
  await page.goto('/de')
  const header = page.locator('header[data-header-tone]')

  await expect(header).toHaveAttribute('data-header-tone', 'dark')
  await finishHeroStory(page)
  await expect(header).toHaveAttribute('data-header-tone', 'dark')

  await page.locator('[data-home-chapter="proof"]').scrollIntoViewIfNeeded()
  await expect(header).toHaveAttribute('data-header-tone', 'light')
})

test('homepage statistics show their final values with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/de')

  const rating = page.locator('[data-home-chapter="proof"] [aria-label="4,9 / 5"]')
  await rating.scrollIntoViewIfNeeded()
  await expect(rating).toContainText('4,9 / 5')
})

test('count-up numbers keep their final value in the DOM text while animating', async ({
  page,
}) => {
  await page.goto('/de')

  // Crawlers that run JS read textContent/innerText; the moving digits live in
  // `::after`, so the text must already be the end value before anything scrolls in.
  await expect(page.locator('[data-count]').first()).toBeAttached()
  const texts = await page
    .locator('[data-count]')
    .evaluateAll((nodes) =>
      nodes.map((node) => ({ text: node.textContent ?? '', label: node.parentElement?.ariaLabel })),
    )
  expect(texts.length).toBeGreaterThan(0)
  for (const { text, label } of texts) {
    expect(label?.startsWith(text)).toBe(true)
  }
})

test('review-portal marquee counts up only on the real track, never on its loop copy', async ({
  page,
}) => {
  await page.goto('/de/bewertungen')

  const region = page.locator('[role="region"]').filter({ has: page.locator('ul[inert]') })
  // Hydrated: the real track has its counters armed.
  await expect(region.locator('ul:not([aria-hidden]) [data-count]').first()).toBeAttached()
  const copy = region.locator('ul[aria-hidden="true"]')
  await expect(copy.locator('span.tabular-nums').first()).toBeAttached()
  await expect(copy.locator('[data-count]')).toHaveCount(0)
})

test('header shows the Impressum phone number as a call link', async ({ page }) => {
  await page.goto('/de')

  // A plain link below lg, the top row between lg and xl, a button next to the CTA from xl.
  const phone = page.locator('header a[href="tel:+4991121283890"]:visible')
  await expect(phone).toBeVisible()
  await expect(phone).toContainText('0911 / 212 838 90')
})

test('homepage staging teaser compares a labelled original and links to the staging page', async ({
  page,
}) => {
  await page.goto('/de')

  const teaser = page.locator('#ki-visualisierung')
  await teaser.scrollIntoViewIfNeeded()

  const comparison = teaser.locator('[data-visualization-compare]')
  await expect(comparison).toHaveCount(1)
  await expect(comparison).toContainText('Original')
  await expect(comparison).toContainText('Visualisierung')

  const slider = comparison.getByRole('slider')
  await slider.focus()
  await slider.press('ArrowRight')
  await expect(slider).toHaveValue('51')

  await expect(teaser.locator('a[href="/de/ki-visualisierung-home-staging"]')).toHaveCount(1)
})

test('homepage process matches the ten prototype steps', async ({ page }) => {
  await page.goto('/de')

  const process = page.getByTestId('sales-process-carousel')
  const expectedSteps: Array<[string, string]> = [
    ['Kostenlose Immobilienbewertung', 'Online-Ersteinschätzung und Terminvereinbarung.'],
    ['Persönliche Beratung', 'Ziele, Zeitrahmen und Fragen im Erstgespräch.'],
    ['Unterlagenprüfung', 'Wir sichten und beschaffen fehlende Dokumente.'],
    ['Professionelle Objektaufnahme', 'Fotos, Video-Exposé und 360°-Rundgang.'],
    ['Marketingstrategie', 'Preisstrategie, Zielgruppen und Vermarktungsplan.'],
    ['Käuferqualifizierung', 'Solvenz- und Finanzierungsprüfung der Interessenten.'],
    ['Besichtigungen', 'Nur ernsthafte, geprüfte Käufer vor Ort.'],
    ['Verhandlung', 'Wir führen die Preisverhandlung für Sie.'],
    ['Notar', 'Vertragsvorbereitung und Notartermin.'],
    ['Übergabe', 'Schlüsselübergabe und Abschluss.'],
  ]

  await expect(process.getByRole('tab')).toHaveCount(10)

  for (const [title, summary] of expectedSteps) {
    await process.getByRole('tab', { name: new RegExp(title) }).click()
    await expect(process.locator('h3')).toHaveText(title)
    await expect(process.locator('p').filter({ hasText: summary })).toHaveCount(1)
  }

  await process.getByRole('tab', { name: /Kostenlose Immobilienbewertung/ }).click()
  await expect(process.locator('article')).toHaveCount(2)
  await expect(process.locator('article').nth(0)).toContainText(
    'Online-Preisindikation für Ihre Immobilie erstellen',
  )
  await expect(process.locator('article').nth(1)).toContainText(
    'Sie wissen, wo Ihr Verkauf sinnvoll startet',
  )
})
