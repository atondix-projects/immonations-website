import { expect, test } from '@playwright/test'

// `?property=` aus einer Objektseite: Nachricht vorbelegt, Thema „Kaufen", Telefon Pflicht.
// Es wird nichts abgeschickt.

test('contact: ?property= prefills the enquiry and requires a phone number', async ({ page }) => {
  await page.goto('/de/kontakt?property=ABC-123')
  const form = page.locator('form#enquiry')
  await expect(form.locator('textarea').first()).toHaveValue(/ABC-123/)
  await expect(form.locator('input[type="tel"]')).toHaveAttribute('required', '')
})

test('contact: without a valid property reference the phone stays optional', async ({ page }) => {
  await page.goto('/de/kontakt?property=%3Cscript%3E')
  const form = page.locator('form#enquiry')
  await expect(form.locator('textarea').first()).not.toHaveValue(/script/)
  await expect(form.locator('input[type="tel"]')).not.toHaveAttribute('required', '')
})
