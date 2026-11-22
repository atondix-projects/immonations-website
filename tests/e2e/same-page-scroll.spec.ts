import { expect, test } from '@playwright/test'

// `SamePageScroll`: a link to the page you are on scrolls back to the top; a CTA that
// points at an anchor on the same page (`#tipp-geben`) jumps to that section instead.

test('a header link to the current page scrolls back to the top', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/de/karriere')
  await page.evaluate(() => window.scrollTo({ top: 2000, behavior: 'instant' }))
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(500)
  await page.evaluate(() => {
    const link = document.querySelector<HTMLAnchorElement>('a[href="/de/karriere"]')
    link?.click()
  })
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
  await expect(page).toHaveURL(/\/de\/karriere$/)
})

test('the referrer hero CTA jumps to the tip form on the same page', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/de/tippgeber')
  await page.locator('main a[href="#tipp-geben"]').first().click()
  await expect(page).toHaveURL(/#tipp-geben$/)
  await expect(page.locator('#tipp-geben')).toBeInViewport()
})
