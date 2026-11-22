import { expect, test } from '@playwright/test'

for (const locale of ['de', 'en'] as const) {
  for (const mobile of [false, true]) {
    test(`assistant ${locale}, ${mobile ? 'mobile' : 'desktop'}: opens straight into the chat, citations, guarded back and keyboard close`, async ({
      page,
    }) => {
      await page.setViewportSize(
        mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
      )
      await page.emulateMedia({ reducedMotion: 'reduce' })
      let calls = 0
      await page.route('**/api/chat', async (route) => {
        calls++
        const body = route.request().postDataJSON()
        expect(body.locale).toBe(locale)
        expect(body.page).toBe(`/${locale}`)
        expect(body.messages.at(-1).role).toBe('user')
        await route.fulfill({
          json: {
            ok: true,
            answer:
              locale === 'de'
                ? 'Unser Team hilft Ihnen beim Immobilienverkauf.'
                : 'Our team helps you sell your property.',
            sources: [
              {
                id: 'contact',
                title: locale === 'de' ? 'Kontakt' : 'Contact',
                url: locale === 'de' ? '/de/kontakt' : '/en/contact',
              },
            ],
          },
        })
      })
      await page.goto(`/${locale}`)
      const launcher = page.getByRole('button', {
        name: locale === 'de' ? 'Immonation KI-Assistent öffnen' : 'Open Immonation AI assistant',
      })
      // The launcher sits in the corner dock's menu, behind the single help button.
      const help = page.getByRole('button', {
        name: locale === 'de' ? 'Hilfe öffnen' : 'Open help',
      })
      await expect(launcher).toHaveCount(0)
      await page
        .getByRole('button', {
          name: locale === 'de' ? 'Nur notwendige' : 'Necessary only',
          exact: true,
        })
        .click()
      // Phones have no corner dock: the action bar's help slot opens the assistant overview.
      const barHelp = page
        .getByRole('navigation', { name: locale === 'de' ? 'Schnellzugriff' : 'Quick actions' })
        .getByRole('button', { name: locale === 'de' ? 'Hilfe' : 'Help', exact: true })
      const openChat = async () => {
        if (mobile) {
          await barHelp.click()
          await page
            .getByRole('dialog')
            .getByRole('button', { name: locale === 'de' ? 'Chat starten' : 'Start chat' })
            .click()
        } else {
          await help.hover()
          await launcher.click()
        }
      }
      if (mobile) await expect(help).toHaveCount(0)
      await openChat()
      const dialog = page.getByRole('dialog', {
        name: locale === 'de' ? 'Immonation KI-Assistent' : 'Immonation AI assistant',
      })
      await expect(dialog).toBeVisible()
      // No start step: the question field is there at once, and nothing is sent until asked.
      await expect(dialog.getByRole('textbox')).toBeVisible()
      // Phones keep focus off the field, so the keyboard does not cover the suggestions.
      if (!mobile) await expect(dialog.getByRole('textbox')).toBeFocused()
      await expect(dialog).toContainText(
        locale === 'de' ? 'Datenschutzhinweisen' : 'privacy information',
      )
      expect(calls).toBe(0)
      await dialog
        .getByRole('textbox')
        .fill(
          locale === 'de'
            ? 'Wie hilft Immonation beim Verkauf?'
            : 'How does Immonation help with selling?',
        )
      await dialog
        .getByRole('button', { name: locale === 'de' ? 'Senden' : 'Send', exact: true })
        .click()
      await expect(dialog.getByRole('log')).toContainText(
        locale === 'de' ? 'Unser Team hilft' : 'Our team helps',
      )
      // Sources are numbered chips; a click opens the detail with the actual link.
      const chip = dialog
        .getByRole('log')
        .getByRole('button', { name: locale === 'de' ? 'Kontakt' : 'Contact', exact: true })
      await expect(chip).toHaveAttribute('aria-expanded', 'false')
      await chip.click()
      await expect(chip).toHaveAttribute('aria-expanded', 'true')
      await expect(dialog.getByRole('log').getByRole('link')).toHaveAttribute(
        'href',
        locale === 'de' ? '/de/kontakt' : '/en/contact',
      )
      expect(calls).toBe(1)
      const bounds = await dialog.boundingBox()
      expect(bounds!.x).toBeGreaterThanOrEqual(0)
      expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(mobile ? 390 : 1440)
      expect(bounds!.y).toBeGreaterThanOrEqual(0)
      const screenshotPath = `output/playwright/chat-${locale}-${mobile ? 'mobile' : 'desktop'}.png`
      await page.screenshot({ path: screenshotPath })
      // Back ends the chat, so it warns first; "keep chatting" leaves the conversation intact.
      const back = dialog.getByRole('button', {
        name: locale === 'de' ? 'Zurück zur Übersicht' : 'Back to the overview',
      })
      const warning = dialog.getByRole('alertdialog', {
        name: locale === 'de' ? 'Chat beenden?' : 'End this chat?',
      })
      await back.click()
      await expect(warning).toBeVisible()
      await warning
        .getByRole('button', { name: locale === 'de' ? 'Weiter chatten' : 'Keep chatting' })
        .click()
      await expect(warning).toHaveCount(0)
      await expect(dialog.getByRole('log')).toContainText(
        locale === 'de' ? 'Unser Team hilft' : 'Our team helps',
      )
      await back.click()
      await warning
        .getByRole('button', { name: locale === 'de' ? 'Chat beenden' : 'End chat', exact: true })
        .click()
      const startButton = dialog.getByRole('button', {
        name: locale === 'de' ? 'Chat starten' : 'Start chat',
      })
      await expect(startButton).toBeFocused()
      await expect(dialog.getByRole('log')).toHaveCount(0)
      // From the overview, an empty chat goes back without a warning.
      await startButton.click()
      await back.click()
      await expect(warning).toHaveCount(0)
      await expect(startButton).toBeVisible()
      await page.keyboard.press('Escape')
      await expect(dialog).not.toBeVisible()
      await expect(mobile ? barHelp : help).toBeFocused()
      await page.reload()
      await openChat()
      await expect(dialog.getByRole('textbox')).toBeVisible()
      await expect(dialog.getByRole('log')).toBeEmpty()
      expect(calls).toBe(1)
    })
  }
}

test('assistant displays rate limit and permits a clean retry without duplicate user turns', async ({
  page,
}) => {
  await page.addInitScript(() => localStorage.setItem('immonation.consent.v1', 'necessary'))
  let calls = 0
  await page.route('**/api/chat', async (route) => {
    calls++
    if (calls === 1) return route.fulfill({ status: 429, json: { ok: false, code: 'limited' } })
    expect(route.request().postDataJSON().messages).toHaveLength(1)
    await route.fulfill({ json: { ok: true, answer: 'Public answer.', sources: [] } })
  })
  await page.goto('/en')
  await page.getByRole('button', { name: 'Open help' }).hover()
  await page.getByRole('button', { name: 'Open Immonation AI assistant' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('textbox').fill('How do I contact Immonation?')
  await dialog.getByRole('button', { name: 'Send', exact: true }).click()
  await expect(dialog.getByRole('alert')).toContainText('request limit')
  await expect(dialog.getByRole('textbox')).toHaveValue('How do I contact Immonation?')
  await dialog.getByRole('button', { name: 'Send', exact: true }).click()
  await expect(dialog.getByRole('log')).toContainText('Public answer.')
})

for (const reduced of [false, true]) {
  test(`property-aware assistant shows an animated loading state, reduced motion ${reduced}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.emulateMedia({ reducedMotion: reduced ? 'reduce' : 'no-preference' })
    await page.addInitScript(() => localStorage.setItem('immonation.consent.v1', 'necessary'))
    let release: () => void = () => {}
    const gate = new Promise<void>((resolve) => {
      release = resolve
    })
    await page.route('**/api/chat', async (route) => {
      expect(route.request().postDataJSON().page).toBe('/en/property/in-607-1935')
      await gate
      await route.fulfill({
        json: {
          ok: true,
          answer:
            'This house offers six rooms and two balconies. ' +
            'The description covers the layout, outdoor space, fittings and location. '.repeat(16),
          sources: [
            {
              id: 'estate:en:in-607-1935',
              title: 'House in Nürnberg Gaulnhofen',
              url: '/en/property/in-607-1935',
            },
          ],
        },
      })
    })
    // Served by the second web server, which reads listings from the mocked onOffice API.
    await page.goto('http://localhost:3101/en/property/in-607-1935')
    // Phone width: the action bar's help slot opens the overview, the chat starts from there.
    await page
      .getByRole('navigation', { name: 'Quick actions' })
      .getByRole('button', { name: 'Help', exact: true })
      .click()
    const dialog = page.getByRole('dialog')
    await dialog.getByRole('button', { name: 'Start chat' }).click()
    await expect(dialog).toContainText('Your questions about this property')
    await expect(dialog).not.toContainText(/public information|Zero Data Retention|OpenRouter/)
    await dialog.getByRole('textbox').fill('What is so special about this property?')
    await dialog.getByRole('textbox').press('Enter')
    await expect(dialog.getByRole('status')).toContainText('Let me take a look')
    await expect(dialog.getByRole('button', { name: 'Send', exact: true })).toBeDisabled()
    const names = await dialog
      .locator('.animate-chat-dot')
      .evaluateAll((dots) => dots.map((dot) => getComputedStyle(dot).animationName))
    expect(names.every((name) => (reduced ? name === 'none' : name === 'chat-dot'))).toBe(true)
    await page.screenshot({
      path: `output/playwright/chat-loading-${reduced ? 'reduced' : 'animated'}.png`,
    })
    release()
    await expect(dialog.getByRole('log')).toContainText('six rooms and two balconies')
    await expect(dialog.getByRole('status')).toHaveCount(0)
    const answerStart = await dialog.locator('[data-chat-answer]').boundingBox()
    const visiblePane = await dialog.locator('.overscroll-contain').boundingBox()
    expect(answerStart!.y).toBeGreaterThanOrEqual(visiblePane!.y - 4)
    await page.screenshot({
      path: `output/playwright/chat-polished-${reduced ? 'reduced' : 'animated'}.png`,
    })
  })
}

test('callback request inside the assistant sends only the form, never the conversation', async ({
  page,
}) => {
  await page.addInitScript(() => localStorage.setItem('immonation.consent.v1', 'necessary'))
  await page.route('**/api/chat', (route) =>
    route.fulfill({ json: { ok: true, answer: 'Unser Team ruft gern zurück.', sources: [] } }),
  )
  let lead: Record<string, unknown> | null = null
  await page.route('**/api/chat-lead', async (route) => {
    lead = route.request().postDataJSON()
    await route.fulfill({ status: 201, json: { ok: true, receiptId: '4712' } })
  })
  await page.goto('/de')
  await page.getByRole('button', { name: 'Hilfe öffnen' }).hover()
  await page.getByRole('button', { name: 'Immonation KI-Assistent öffnen' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('textbox').fill('Mein Haus in der Musterstraße 3 – wer ruft mich an?')
  await dialog.getByRole('button', { name: 'Senden', exact: true }).click()
  await expect(dialog.getByRole('log')).toContainText('ruft gern zurück')

  const open = dialog.getByRole('button', { name: 'Rückruf anfordern' })
  await open.click()
  const form = dialog.getByRole('form', { name: 'Rückruf anfordern' })
  await expect(form.getByRole('heading', { name: 'Rückruf anfordern' })).toBeFocused()
  await form.getByLabel('Anrede').selectOption('ms')
  await form.getByLabel('Vorname', { exact: true }).fill('Anna')
  await form.getByLabel('Nachname', { exact: true }).fill('Bauer')
  await form.getByLabel('Ich stimme der Verarbeitung').check()
  // Phone or e-mail is required; the form says so before anything is sent.
  await form.getByRole('button', { name: 'Rückruf anfordern' }).click()
  await expect(form.getByRole('alert')).toContainText('Telefonnummer oder eine E-Mail-Adresse')
  await expect(form.getByLabel('Telefon')).toBeFocused()
  expect(lead).toBeNull()
  await form.getByLabel('Telefon').fill('0911 1234567')
  await form.getByLabel('Worum geht es?').fill('Bitte vormittags.')
  await form.getByRole('button', { name: 'Rückruf anfordern' }).click()
  await expect(dialog.getByRole('status')).toContainText('Danke, wir melden uns.')
  expect(lead).toMatchObject({
    locale: 'de',
    salutation: 'ms',
    firstName: 'Anna',
    lastName: 'Bauer',
    phone: '0911 1234567',
    email: '',
    message: 'Bitte vormittags.',
    privacy: true,
  })
  expect(lead).not.toHaveProperty('messages')
  expect(JSON.stringify(lead)).not.toContain('Musterstraße')
  await page.screenshot({ path: 'output/playwright/chat-callback-sent.png' })

  // The conversation is still there afterwards.
  await dialog.getByRole('button', { name: 'Zurück zum Assistenten' }).click()
  await expect(dialog.getByRole('log')).toContainText('ruft gern zurück')
  await expect(open).toBeFocused()
})
