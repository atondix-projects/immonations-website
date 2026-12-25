import { test, expect, type Page } from '@playwright/test'

const seal = 'img[src^="https://images.provenexpert.com/"]'
async function intercept(page: Page) {
  const events: string[] = []
  await page.route('https://images.provenexpert.com/**', (r) => {
    events.push('seal')
    return r.fulfill({
      contentType: 'image/png',
      body: Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
        'base64',
      ),
    })
  })
  await page.route('https://image.onoffice.de/**', (r) => {
    events.push('listing')
    return r.abort()
  })
  await page.route('**/api/analytics', (r) => {
    events.push('analytics')
    return r.fulfill({ status: 204 })
  })
  return events
}

test('no automatic storage for the tour or an untouched valuation', async ({ page, context }) => {
  const events = await intercept(page)
  await page.goto('/de')
  const notice = page.getByRole('complementary', { name: 'Cookie-Hinweis' })
  await expect(notice).toBeVisible()
  await expect(page.locator(seal)).toHaveCount(0)
  await expect(page.locator('footer a[href*="provenexpert.com"]').first()).toBeVisible()
  expect((await context.cookies()).find((c) => c.name === 'NEXT_LOCALE')).toBeUndefined()
  await notice.getByRole('button', { name: 'Nur notwendige' }).click()
  await page.locator('[data-site-footer]').scrollIntoViewIfNeeded()
  await page.goto('/de/bewertung')
  const city = page.locator('#vw-atlasCity')
  await expect(city).toBeVisible()
  const draft = () => page.evaluate(() => sessionStorage.getItem('immonation.valuation.draft.v1'))
  expect(await draft()).toBeNull()
  await city.selectOption('nuernberg')
  await expect.poll(draft).toContain('nuernberg')
  await page.reload()
  await expect(city).toHaveValue('nuernberg')
  const keys = await page.evaluate(() => [
    ...Object.keys(sessionStorage),
    ...Object.keys(localStorage),
  ])
  expect(keys.filter((k) => /site-tour|session-start/.test(k))).toEqual([])
  expect(events).toEqual([])
})

test('old media consent does not extend to ProvenExpert, explicit opt-in and withdrawal work', async ({
  page,
}) => {
  const events = await intercept(page)
  await page.addInitScript(() => localStorage.setItem('immonation.consent.v2', 'all:no'))
  await page.goto('/en/contact')
  const footer = page.locator('[data-site-footer]')
  await footer.scrollIntoViewIfNeeded()
  await expect(page.locator(seal)).toHaveCount(0)
  const settings = footer.getByRole('button', { name: 'Privacy settings' })
  const panel = page.getByRole('complementary', { name: 'Cookie notice' })
  await settings.click()
  await expect(panel.getByRole('checkbox', { name: 'Statistics' })).not.toBeChecked()
  expect(events).toEqual([])
  await panel.getByRole('button', { name: 'Save choices' }).click()
  await expect(footer.locator(seal)).toBeVisible()
  await expect.poll(() => events).toContain('seal')
  await settings.click()
  await panel.getByRole('checkbox', { name: 'External media' }).uncheck()
  await panel.getByRole('button', { name: 'Save choices' }).click()
  await expect(page.locator(seal)).toHaveCount(0)
  expect(events).not.toContain('analytics')
})

test('language is only saved on an explicit switch and never overrides a localized URL', async ({
  page,
  context,
}) => {
  const preference = async () => (await context.cookies()).find((c) => c.name === 'NEXT_LOCALE')
  await page.goto('/de/objektart/haus')
  await page.getByRole('button', { name: 'Nur notwendige' }).click()
  expect(await preference()).toBeUndefined()
  await page.getByRole('button', { name: 'Switch to English' }).click()
  await expect(page).toHaveURL(/\/en\/property-type\/house$/)
  expect((await preference())?.value).toBe('en')
  await page.goto('/de/kontakt')
  await expect(page).toHaveURL(/\/de\/kontakt$/)
  expect((await preference())?.value).toBe('en')
  await page.goto('/')
  await expect(page).toHaveURL(/\/en$/)
})
