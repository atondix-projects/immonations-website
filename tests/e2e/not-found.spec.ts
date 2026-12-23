import { expect, test } from '@playwright/test'

const DE = 'Diese Seite gibt es nicht (mehr).'
const EN = 'This page does not exist (any more).'
const NEXT_DEFAULT = 'This page could not be found'

// URLs outside the route tree get the global, bilingual 404.
test('unmatched /de/a/b/c shows the branded bilingual 404', async ({ page }) => {
  const response = await page.goto('/de/a/b/c')
  expect(response?.status()).toBe(404)
  await expect(page.getByRole('heading', { level: 1, name: DE })).toBeVisible()
  await expect(page.getByRole('heading', { level: 2, name: EN })).toBeVisible()
  await expect(page.getByText(NEXT_DEFAULT)).toHaveCount(0)
  await expect(page.getByRole('link', { name: 'Zur Startseite' })).toHaveAttribute('href', '/de')
  await expect(page.getByRole('link', { name: 'Go to the home page' })).toHaveAttribute(
    'href',
    '/en',
  )
  await expect(page.getByRole('link', { name: 'Kostenlose Bewertung' })).toHaveAttribute(
    'href',
    '/de/bewertung',
  )
  await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute('content', /noindex/)
})

// Missing entries on dynamic routes render the localized 404 within the site shell.
for (const { path, title, home } of [
  { path: '/de/gibt-es-nicht', title: DE, home: 'Zur Startseite' },
  { path: '/en/does-not-exist', title: EN, home: 'Go to the home page' },
  { path: '/de/objektart/gibt-es-nicht', title: DE, home: 'Zur Startseite' },
  { path: '/en/property-type/does-not-exist', title: EN, home: 'Go to the home page' },
  { path: '/de/stadt/gibt-es-nicht', title: DE, home: 'Zur Startseite' },
  { path: '/en/city/does-not-exist', title: EN, home: 'Go to the home page' },
]) {
  test(`notFound() at ${path} is localized inside the site shell`, async ({ page }) => {
    const response = await page.goto(path)
    expect(response?.status()).toBe(404)
    const html = (await response?.text())?.replace(/<script\b[\s\S]*?<\/script>/gi, '') ?? ''
    expect(html).toContain(title)
    expect(html).not.toContain('rel="canonical"')
    await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible()
    await expect(page.getByText(NEXT_DEFAULT)).toHaveCount(0)
    await expect(page.locator('header').first()).toBeVisible()
    await expect(page.getByRole('link', { name: home })).toBeVisible()
    const robots = await page
      .locator('meta[name="robots"]')
      .evaluateAll((metas) => metas.map((meta) => meta.getAttribute('content')))
    expect(robots.every((content) => content?.includes('noindex'))).toBe(true)
  })
}
