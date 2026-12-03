import { expect, test, type Page } from '@playwright/test'

type Event = { kind: string; path: string; campaign?: string; formType?: string }

async function capture(page: Page) {
  const events: Event[] = []
  await page.route('**/api/analytics', (route) => {
    events.push(route.request().postDataJSON() as Event)
    return route.fulfill({ status: 204 })
  })
  return events
}

test('returning visitors can enable statistics separately and revoke it across tabs', async ({
  context,
  page,
}) => {
  await page.addInitScript(() => localStorage.setItem('immonation.consent.v1', 'all'))
  const events = await capture(page)
  await page.goto('/de?utm_source=immonation&utm_campaign=profil&email=test@example.org')
  const notice = page.getByRole('complementary', { name: 'Cookie-Hinweis' })
  await expect(notice).toBeVisible()
  expect(events).toHaveLength(0)
  await notice.getByRole('button', { name: 'Datenschutzeinstellungen' }).click()
  await expect(notice.getByRole('checkbox', { name: 'Externe Medien' })).toBeChecked()
  await expect(notice.getByRole('checkbox', { name: 'Statistik' })).not.toBeChecked()
  await notice.getByRole('checkbox', { name: 'Externe Medien' }).uncheck()
  await notice.getByRole('checkbox', { name: 'Statistik' }).check()
  await notice.getByRole('button', { name: 'Auswahl speichern' }).click()
  await expect
    .poll(() => events)
    .toEqual([
      { kind: 'pageview', path: '/de', campaign: 'utm_source=immonation&utm_campaign=profil' },
    ])

  const second = await context.newPage()
  const secondEvents = await capture(second)
  await second.goto('/en/contact')
  await expect.poll(() => secondEvents.map(({ kind }) => kind)).toEqual(['pageview'])
  await second.getByRole('button', { name: 'Privacy settings' }).click()
  const panel = second.getByRole('complementary', { name: 'Cookie notice' })
  await panel.getByRole('checkbox', { name: 'Statistics' }).uncheck()
  await panel.getByRole('button', { name: 'Save choices' }).click()
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem('immonation.consent.v2')))
    .toBe('necessary:no')
  await page.locator('footer').getByRole('link', { name: 'Datenschutz' }).click()
  await expect(page).toHaveURL(/\/de\/datenschutz$/)
  await expect(page.getByRole('heading', { name: 'Reichweitenmessung mit Umami' })).toBeVisible()
  expect(events).toHaveLength(1)
})

test('tracks a confirmed request while a failed analytics request leaves the form usable', async ({
  page,
}) => {
  const events: Event[] = []
  await page.route('**/api/analytics', (route) => {
    events.push(route.request().postDataJSON() as Event)
    return route.fulfill({ status: 502 })
  })
  await page.addInitScript(() => localStorage.setItem('immonation.consent.v2', 'necessary:yes'))
  await page.route('**/api/contact', (route) =>
    route.fulfill({ status: 201, json: { ok: true, receiptId: 'private-test-id' } }),
  )
  await page.goto('/de/kontakt')
  const form = page.locator('main form').first()
  await form.locator('select[name="salutation"]').selectOption('ms')
  await form.locator('[name="firstName"]').fill('Test')
  await form.locator('[name="lastName"]').fill('Person')
  await form.locator('[name="email"]').fill('test@example.invalid')
  await form.locator('[name="message"]').fill('Kontrollierter Formularversuch ohne Versand.')
  await form.locator('[name="privacy"]').check()
  await form.locator('button[type="submit"]').click()
  await expect(page).toHaveURL(/\/de\/danke\//)
  await expect
    .poll(() => events.filter(({ kind }) => kind === 'lead_submitted'))
    .toEqual([{ kind: 'lead_submitted', path: '/de/kontakt', formType: 'contact' }])
  await page.reload()
  expect(events.filter(({ kind }) => kind === 'lead_submitted')).toHaveLength(1)
})
