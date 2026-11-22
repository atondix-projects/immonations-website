import { expect, test, type Page } from '@playwright/test'

// Bewerbungsformular (Kundenwunsch 2026-11-22). `/api/application` wird hier immer per
// `page.route` abgefangen: kein Request erreicht einen Mailer, es geht keine echte Mail raus.

const PDF = Buffer.from('%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n')

async function fillRequired(page: Page) {
  const form = page.locator('form', { has: page.locator('input[name="cv"]') })
  await form.locator('input[name="firstName"]').fill('Erika')
  await form.locator('input[name="lastName"]').fill('Musterfrau')
  await form.locator('input[name="email"]').fill('erika@example.test')
  await form.locator('input[name="phone"]').fill('+49 911 123456')
  await form.locator('input[name="postalCode"]').fill('90513')
  await form.locator('input[name="city"]').fill('Zirndorf')
  await form.locator('select[name="noticePeriod"]').selectOption('three-months')
  await form.locator('input[name="workload"][value="part-time"]').check()
  await form.locator('input[name="partTimeHours"]').fill('25')
  await form.locator('select[name="experience"]').selectOption('one-to-three-years')
  await form.locator('input[name="qualifications"][value="degree"]').check()
  await form
    .locator('textarea[name="motivation"]')
    .fill('Ich möchte Eigentümer in der Region persönlich beraten.')
  await form.locator('input[name="consent"]').check()
  return form
}

for (const locale of ['de', 'en'] as const) {
  test(`application ${locale}: careers page preselects the initiative application and submits`, async ({
    page,
  }) => {
    let body = ''
    await page.route('**/api/application', async (route) => {
      body = route.request().postDataBuffer()?.toString('latin1') ?? ''
      await route.fulfill({ status: 201, json: { ok: true } })
    })
    await page.goto(locale === 'de' ? '/de/karriere' : '/en/careers')
    const form = await fillRequired(page)
    await expect(form.locator('select[name="position"]')).toHaveValue('initiative')
    await form.locator('input[name="cv"]').setInputFiles({
      name: 'Lebenslauf.pdf',
      mimeType: 'application/pdf',
      buffer: PDF,
    })
    await form.locator('button[type="submit"]').click()
    await expect(page).toHaveURL(
      locale === 'de' ? /\/de\/danke\/karriere$/ : /\/en\/thank-you\/career$/,
    )
    expect(body).toContain('name="position"\r\n\r\ninitiative')
    expect(body).toContain('name="partTimeHours"\r\n\r\n25')
    expect(body).toContain(`name="locale"\r\n\r\n${locale}`)
    expect(body).toContain('filename="Lebenslauf.pdf"')
    expect(body).toContain('%PDF-1.4')
  })
}

test('application: a job page preselects its own position', async ({ page }) => {
  await page.goto('/de/karriere/vertriebsassistenz-zirndorf')
  await expect(page.locator('select[name="position"]')).toHaveValue('sales-assistant')
})

test('application: a non-PDF attachment is rejected before any request is sent', async ({
  page,
}) => {
  let calls = 0
  await page.route('**/api/application', async (route) => {
    calls++
    await route.fulfill({ status: 201, json: { ok: true } })
  })
  await page.goto('/de/karriere')
  const form = await fillRequired(page)
  await form.locator('input[name="cv"]').setInputFiles({
    name: 'Lebenslauf.pdf',
    mimeType: 'application/pdf',
    buffer: PDF,
  })
  await form.locator('input[name="documents"]').setInputFiles({
    name: 'zeugnis.docx',
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    buffer: Buffer.from('not a pdf'),
  })
  await form.locator('button[type="submit"]').click()
  await expect(form.getByRole('alert')).toBeVisible()
  await expect(page).toHaveURL(/\/de\/karriere$/)
  expect(calls).toBe(0)
})

test('application: a server failure keeps the visitor on the form with an error', async ({
  page,
}) => {
  await page.route('**/api/application', (route) =>
    route.fulfill({ status: 503, json: { ok: false, error: 'not_configured' } }),
  )
  await page.goto('/de/karriere')
  const form = await fillRequired(page)
  await form.locator('input[name="cv"]').setInputFiles({
    name: 'Lebenslauf.pdf',
    mimeType: 'application/pdf',
    buffer: PDF,
  })
  await form.locator('button[type="submit"]').click()
  await expect(form.getByRole('alert')).toBeVisible()
  await expect(page).toHaveURL(/\/de\/karriere$/)
})
