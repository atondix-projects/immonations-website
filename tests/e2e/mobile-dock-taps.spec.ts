import { expect, test, type Locator, type Page } from '@playwright/test'

/**
 * The mobile dock sits in the bottom-right corner, exactly where forms put their submit
 * button. Its folded parts (hidden booking pill, folded fan-out) still take up layout, so
 * the wrappers must stay tap-transparent — otherwise a tap on "Weiter" lands on an invisible
 * box and nothing happens (iPhone report, 2026-12-14).
 *
 * Playwright's `tap()` scrolls and waits until a target is hittable, which hides exactly this
 * bug. These tests hit-test and tap raw coordinates instead.
 */

test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 664 } })

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('immonation.consent.v2', 'necessary:no'))
})

/** Topmost element at a point of the target (fraction of its width), and whether it is the target. */
async function hitAt(target: Locator, xFraction: number) {
  return target.evaluate((element, fraction) => {
    const rect = element.getBoundingClientRect()
    const x = rect.left + rect.width * fraction
    const y = rect.top + rect.height / 2
    const top = document.elementFromPoint(x, y)
    return { x, y, hit: Boolean(top && (top === element || element.contains(top))) }
  }, xFraction)
}

/** Area (px²) in the bottom-right corner where a tap would land on the dock. */
function dockTapArea(page: Page) {
  return page.evaluate(() => {
    const dock = document.querySelector('[data-mobile-dock]')
    if (!dock) return 0
    let samples = 0
    for (let y = innerHeight - 4; y > innerHeight - 340; y -= 8) {
      for (let x = innerWidth - 4; x > innerWidth - 340; x -= 8) {
        const element = document.elementFromPoint(x, y)
        if (element && dock.contains(element)) samples += 1
      }
    }
    return samples * 64
  })
}

test('valuation submit near the bottom edge takes a raw tap', async ({ page }) => {
  await page.goto('/de/bewertung')
  const district = page.locator('#vw-district')
  // Before hydration the city select changes nothing; retry until the district opens up.
  await expect(async () => {
    await page.locator('#vw-atlasCity').selectOption({ index: 1 })
    await expect(district).toBeEnabled({ timeout: 1_000 })
  }).toPass()
  await district.selectOption({ index: 1 })

  const submit = page.locator('form button[type="submit"]')
  await submit.evaluate((element) => {
    const rect = element.getBoundingClientRect()
    window.scrollBy({ top: rect.bottom - (innerHeight - 40), behavior: 'instant' })
  })

  // The dock steps aside while the submit sits in its corner; give it time to settle.
  await expect.poll(async () => (await hitAt(submit, 0.9)).hit).toBe(true)
  const { x, y } = await hitAt(submit, 0.9)
  await page.touchscreen.tap(x, y)
  await expect(page.locator('input[name="vw-propertyType"]').first()).toBeAttached()
})

test('only the visible dock button takes taps', async ({ page }) => {
  await page.goto('/de/bewertung')
  // First screen: the wizard's submit is still below the fold, so the dock is shown.
  await expect(
    page.locator('[data-mobile-dock] button[aria-controls]:not([aria-haspopup])'),
  ).toBeVisible({
    timeout: 15_000,
  })
  // One 48 px circle is ~2,300 px²; the folded pill and fan-out used to add ~56,000 px².
  await expect.poll(() => dockTapArea(page)).toBeLessThan(3_000)
})
