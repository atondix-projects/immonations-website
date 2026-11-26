import { expect, test } from '@playwright/test'

// `SamePageScroll`: a link to the page you are on scrolls back to the top; a CTA that
// points at an anchor on the same page (`#tipp-geben`) jumps to that section instead.

test('a header link to the current page scrolls back to the top', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/de/karriere')
  await expect(page.locator('a[href="/de/karriere"]').first()).toBeAttached()
  // `SamePageScroll` attaches its listener after hydration. On a slow CI runner the first
  // click can land before that and just reloads the same URL, keeping the scroll position.
  // Repeat scroll + click until the hydrated listener answers.
  await expect(async () => {
    await page.evaluate(() => window.scrollTo({ top: 2000, behavior: 'instant' }))
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(500)
    await page.evaluate(() => {
      document.querySelector<HTMLAnchorElement>('a[href="/de/karriere"]')?.click()
    })
    await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 1500 }).toBe(0)
  }).toPass({ timeout: 15_000 })
  await expect(page).toHaveURL(/\/de\/karriere$/)
})

test('the referrer hero CTA jumps to the tip form on the same page', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/de/tippgeber')
  await page.locator('main a[href="#tipp-geben"]').first().click()
  await expect(page).toHaveURL(/#tipp-geben$/)
  await expect(page.locator('#tipp-geben')).toBeInViewport()
})
