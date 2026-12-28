import { expect, test } from '@playwright/test'

const cities = [
  [
    'fuerth',
    'Fürth',
    'Fürth',
    ['fuerth-altbauwohnung', 'fuerth-mehrfamilienhaus', 'fuerth-renovierte-wohnung'],
  ],
  ['erlangen', 'Erlangen', 'Erlangen', ['erlangen-eigentumswohnung']],
  ['schwabach', 'Schwabach', 'Schwabach', ['schwabach-abenberger']],
  [
    'nuernberg',
    'Nürnberg',
    'Nuremberg',
    ['nuernberg-einfamilienhaus', 'nuernberg-eigentumswohnung', 'nuernberg-reihenendhaus'],
  ],
] as const

for (const [slug, germanName, englishName, references] of cities) {
  for (const locale of ['de', 'en'] as const) {
    const de = locale === 'de'
    const city = de ? germanName : englishName
    const location = de ? `/de/stadt/${slug}` : `/en/city/${slug}`
    const referenceRoot = de ? '/de/referenzen' : '/en/references'

    test(`${city} connects the local sales sections and references in ${locale}`, async ({
      page,
    }) => {
      await page.setViewportSize(de ? { width: 390, height: 844 } : { width: 1440, height: 900 })
      expect((await page.goto(location))?.status()).toBe(200)
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(
        slug === 'nuernberg'
          ? de
            ? 'Immobilien in Nürnberg: Stadtteile & Verkauf'
            : 'Property in Nuremberg: districts & selling'
          : de
            ? `Immobilienmakler für ${city}`
            : `Real-estate agent for ${city}`,
      )
      await expect(
        page.getByRole('link', {
          name: de ? `Beratung für ${city} anfragen` : `Request a consultation for ${city}`,
        }),
      ).toHaveAttribute('href', de ? '/de/kontakt' : '/en/contact')

      const headings = de
        ? [
            `So läuft Ihr Immobilienverkauf in ${city} ab`,
            `So präsentieren wir Ihre Immobilie in ${city}`,
            `Erstgespräch für Ihre Immobilie in ${city}`,
          ]
        : [
            `How to sell your property in ${city}`,
            `How we market your property in ${city}`,
            `Discuss your property in ${city}`,
          ]
      for (const name of headings) {
        await expect(page.getByRole('heading', { level: 2, name, exact: true })).toBeVisible()
      }
      const featured = page.locator('section').filter({
        has: page.getByRole('heading', {
          level: 2,
          name: de ? `Verkaufsreferenzen aus ${city}` : `Property sales in ${city}`,
          exact: true,
        }),
      })
      for (const id of references) {
        await expect(featured.locator(`a[href="${referenceRoot}/${id}"]`)).toBeVisible()
      }
      for (const id of references) {
        expect((await page.goto(`${referenceRoot}/${id}`))?.status()).toBe(200)
        await expect(
          page.getByRole('link', {
            name: de ? `Zur Ortsseite für ${city}` : `Explore our ${city} area page`,
            exact: true,
          }),
        ).toHaveAttribute('href', location)
      }
    })
  }
}
