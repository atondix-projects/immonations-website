import { expect, test } from '@playwright/test'

const references = [
  'zirndorf-einfamilienhaus',
  'zirndorf-gartenwohnung',
  'zirndorf-gutenbergstrasse',
]

for (const locale of ['de', 'en'] as const) {
  const de = locale === 'de'
  const city = de ? '/de/stadt/zirndorf' : '/en/city/zirndorf'
  const referenceRoot = de ? '/de/referenzen' : '/en/references'

  test(`Zirndorf pilot links the office and local sales in ${locale}`, async ({ page }) => {
    await page.setViewportSize(de ? { width: 390, height: 844 } : { width: 1440, height: 900 })
    const response = await page.goto(city)
    expect(response?.status()).toBe(200)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      de ? 'Immobilienmakler Zirndorf' : 'Real estate agent in Zirndorf',
    )
    await expect(
      page.getByText('Nürnberger Straße 18, 90513 Zirndorf', { exact: true }).first(),
    ).toBeVisible()
    await expect(
      page.getByRole('link', {
        name: de ? 'Beratung in Zirndorf anfragen' : 'Ask about selling in Zirndorf',
      }),
    ).toHaveAttribute('href', de ? '/de/kontakt' : '/en/contact')
    await expect(
      page.getByRole('link', {
        name: de ? 'Anfahrt zum Zirndorfer Büro' : 'Directions to our Zirndorf office',
      }),
    ).toHaveAttribute('href', de ? '/de/anfahrt' : '/en/directions')
    for (const heading of de
      ? [
          'So läuft Ihr Immobilienverkauf in Zirndorf ab',
          'So präsentieren wir Ihre Immobilie in Zirndorf',
          'Erstgespräch im Zirndorfer Büro',
        ]
      : [
          'How to sell your property in Zirndorf',
          'How we market your property in Zirndorf',
          'Book a consultation at our Zirndorf office',
        ]) {
      await expect(page.getByRole('heading', { level: 2, name: heading })).toBeVisible()
    }
    const process = page.getByTestId('sales-process-carousel')
    const secondStep = process.getByRole('tab').nth(1)
    await secondStep.click()
    await expect(secondStep).toHaveAttribute('aria-selected', 'true')
    const featured = page.locator('section').filter({
      has: page.getByRole('heading', {
        level: 2,
        name: de ? 'Verkaufsreferenzen aus Zirndorf' : 'Property sales in Zirndorf',
        exact: true,
      }),
    })
    for (const id of references) {
      const path = `${referenceRoot}/${id}`
      await expect(featured.locator(`a[href="${path}"]`)).toBeVisible()
    }
    for (const id of references) {
      const response = await page.goto(`${referenceRoot}/${id}`)
      expect(response?.status()).toBe(200)
      await expect(
        page.getByRole('link', {
          name: de
            ? 'Immobilienmakler in Zirndorf kennenlernen'
            : 'Meet your real estate agent in Zirndorf',
        }),
      ).toHaveAttribute('href', city)
    }
  })
}
