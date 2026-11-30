import { describe, expect, it, vi } from 'vitest'
import { handleContact } from '@/app/api/contact/handler'
import { handleValuation } from '@/app/api/valuation/handler'
import type { OnOfficeProvider } from '@/lib/onoffice/types'

// The proof-of-work check has its own suite (`spam-guard.test.ts`).
vi.mock('@/lib/forms/spam-guard', () => ({ verifySpamToken: vi.fn().mockResolvedValue(true) }))

function request(path: string, body: unknown, ip = crypto.randomUUID()) {
  return new Request(`https://immonationgmbh.de${path}`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      origin: 'https://immonationgmbh.de',
      host: 'immonationgmbh.de',
      'x-forwarded-for': ip,
    },
    body: JSON.stringify(body),
  })
}

function provider(): OnOfficeProvider {
  return {
    listEstates: vi.fn().mockResolvedValue([]),
    submitLead: vi.fn().mockResolvedValue({ provider: 'onoffice', recordId: '4711' }),
  }
}

const contact = {
  locale: 'de',
  salutation: 'ms',
  firstName: 'Anna',
  lastName: 'Bauer',
  email: 'anna@example.de',
  phone: '0911 1234567',
  topic: 'sell',
  message: 'Bitte rufen Sie mich zu meinem Hausverkauf zurück.',
  privacy: true,
  website: '',
}

const valuation = {
  locale: 'de',
  propertyType: 'apartment',
  website: '',
  answers: {
    atlasCity: 'nuernberg',
    district: 'St. Johannis',
    livingArea: '80',
    rooms: '3',
    constructionYear: '1995',
    condition: 'maintained',
    occasion: 'sale',
    timing: 'within-12-months',
    salutation: 'ms',
    firstName: 'Anna',
    lastName: 'Bauer',
    email: 'anna@example.de',
    phone: '0911 1234567',
    propertyAddress: 'Johannisstraße 12a',
    consent: 'yes',
  },
}

describe('onOffice lead routes', () => {
  it('confirms contact success only after the provider returns a record id', async () => {
    const target = provider()
    const response = await handleContact(request('/api/contact', contact), target)
    expect(response.status).toBe(201)
    await expect(response.json()).resolves.toEqual({ ok: true, receiptId: '4711' })
    expect(target.submitLead).toHaveBeenCalledWith(
      expect.objectContaining({
        kind: 'contact',
        address: expect.objectContaining({ Email: contact.email }),
      }),
    )
  })

  it.each([
    ['sell', { Thema: 'Immobilie verkaufen' }],
    ['new-build', { Kennzeichnung: 'NEUBAU', Thema: 'Neubau-Immobilie' }],
    ['career', { Kennzeichnung: 'BEWERBUNG', Thema: 'Bewerbung / Karriere' }],
  ])('labels topic %s in German for onOffice regardless of locale', async (topic, notes) => {
    const target = provider()
    await handleContact(request('/api/contact', { ...contact, locale: 'en', topic }), target)
    expect(target.submitLead).toHaveBeenCalledWith(
      expect.objectContaining({ notes: { ...notes, Nachricht: contact.message } }),
    )
  })

  it('validates, blocks cross-origin and distinguishes missing configuration', async () => {
    expect(
      (await handleContact(request('/api/contact', { ...contact, email: 'bad' }), provider()))
        .status,
    ).toBe(400)
    expect(
      (
        await handleContact(
          request('/api/contact', { ...contact, topic: 'Immobilie verkaufen' }),
          provider(),
        )
      ).status,
    ).toBe(400)
    expect((await handleContact(request('/api/contact', contact), null)).status).toBe(503)
    const blocked = request('/api/contact', contact)
    blocked.headers.set('origin', 'https://attacker.example')
    expect((await handleContact(blocked, provider())).status).toBe(403)
  })

  it('maps a complete valuation only after server-side validation', async () => {
    const target = provider()
    const response = await handleValuation(request('/api/valuation', valuation), target)
    expect(response.status).toBe(201)
    expect(target.submitLead).toHaveBeenCalledWith(
      expect.objectContaining({
        kind: 'valuation',
        estate: expect.objectContaining({
          objektart: 'wohnung',
          wohnflaeche: '80',
          ort: 'Nürnberg',
          regionaler_zusatz: 'St. Johannis',
        }),
        // Die Spanne rechnet der Server selbst — der Browser schickt sie nicht mit.
        notes: expect.objectContaining({
          anlass: 'sale',
          objektadresse: 'Johannisstraße 12a',
          online_spanne: expect.stringMatching(/^\d+–\d+ EUR$/),
        }),
      }),
    )
    // onOffice braucht die im Formular gezeigten Aussagen nicht (13.11.2026).
    const notes = vi.mocked(target.submitLead).mock.calls[0]?.[0].notes ?? {}
    expect(Object.keys(notes).sort()).toEqual(
      ['anlass', 'objektadresse', 'online_spanne', 'zeithorizont'].filter((key) => key in notes),
    )
    expect(JSON.stringify(notes)).not.toMatch(/Preisatlas|Zustand:/)
    for (const answers of [
      { ...valuation.answers, consent: '' },
      { ...valuation.answers, salutation: 'none' },
      // Stadtteil, der nicht zur gewählten Stadt gehört.
      { ...valuation.answers, atlasCity: 'fuerth' },
    ]) {
      expect(
        (await handleValuation(request('/api/valuation', { ...valuation, answers }), target))
          .status,
      ).toBe(400)
    }
  })

  it('reports provider failure and rate limiting without a false success', async () => {
    const failing = provider()
    vi.mocked(failing.submitLead).mockRejectedValueOnce(new Error('provider unavailable'))
    expect((await handleContact(request('/api/contact', contact), failing)).status).toBe(502)

    vi.stubEnv('TRUST_PROXY', 'true')
    const statuses = []
    for (let index = 0; index < 6; index += 1) {
      const limited = new Request('https://immonationgmbh.de/api/contact', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          origin: 'https://immonationgmbh.de',
          host: 'immonationgmbh.de',
          'x-real-ip': '203.0.113.25',
        },
        body: JSON.stringify(contact),
      })
      statuses.push((await handleContact(limited, null)).status)
    }
    vi.unstubAllEnvs()
    expect(statuses.at(-1)).toBe(429)
  })
})
