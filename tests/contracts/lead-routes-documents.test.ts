import { describe, expect, it, vi } from 'vitest'
import { handleDownloads } from '@/app/api/downloads/handler'
import { handleHandbook } from '@/app/api/handbook/handler'
import { handleReferral } from '@/app/api/referrals/handler'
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

const referral = {
  locale: 'de',
  salutation: 'mr',
  firstName: 'Peter',
  lastName: 'Lang',
  email: 'peter@example.de',
  phone: '0911 7654321',
  propertyType: 'house',
  location: '90513 Zirndorf',
  timeline: 'three-months',
  note: 'Nachbarin denkt über Verkauf nach.',
  ownerConsent: 'yes',
  privacy: 'yes',
  website: '',
}

const handbook = {
  locale: 'en',
  salutation: 'ms',
  firstName: 'Anna',
  lastName: 'Bauer',
  email: 'anna@example.de',
  situation: 'preparing',
  privacy: true,
  website: '',
}

const download = {
  locale: 'de',
  salutation: 'ms',
  firstName: 'Anna',
  lastName: 'Bauer',
  email: 'anna@example.de',
  privacy: true,
  website: '',
}

describe('onOffice document and referral routes', () => {
  it('files a referral as a labelled onOffice lead with German notes', async () => {
    const target = provider()
    const response = await handleReferral(
      request('/api/referrals', { ...referral, locale: 'en' }),
      target,
    )
    expect(response.status).toBe(201)
    expect(target.submitLead).toHaveBeenCalledWith(
      expect.objectContaining({
        kind: 'referral',
        address: {
          Anrede: 'Herr',
          Vorname: 'Peter',
          Name: 'Lang',
          Email: 'peter@example.de',
          Telefon1: '0911 7654321',
        },
        notes: expect.objectContaining({
          Kennzeichnung: 'TIPPGEBER',
          Objektart: 'Haus',
          Zeitrahmen: 'Innerhalb von 3 Monaten',
        }),
      }),
    )
  })

  it('rejects a referral without owner consent or with an unknown property type', async () => {
    const target = provider()
    for (const override of [{ ownerConsent: '' }, { propertyType: 'castle' }, { phone: '1' }]) {
      const response = await handleReferral(
        request('/api/referrals', { ...referral, ...override }),
        target,
      )
      expect(response.status).toBe(400)
    }
    expect(target.submitLead).not.toHaveBeenCalled()
  })

  it('files a handbook request with the situation in German', async () => {
    const target = provider()
    const response = await handleHandbook(request('/api/handbook', handbook), target)
    expect(response.status).toBe(201)
    expect(target.submitLead).toHaveBeenCalledWith(
      expect.objectContaining({
        kind: 'handbook',
        notes: { Kennzeichnung: 'HANDBUCH', Situation: 'Bereitet einen Verkauf vor' },
      }),
    )
    expect(
      (await handleHandbook(request('/api/handbook', { ...handbook, situation: 'x' }), target))
        .status,
    ).toBe(400)
  })

  it('unlocks downloads only after onOffice accepted the address', async () => {
    const target = provider()
    expect((await handleDownloads(request('/api/downloads', download), target)).status).toBe(201)
    expect(target.submitLead).toHaveBeenCalledWith(
      expect.objectContaining({
        kind: 'download',
        address: { Anrede: 'Frau', Vorname: 'Anna', Name: 'Bauer', Email: 'anna@example.de' },
      }),
    )
    for (const invalid of [
      { salutation: undefined },
      { salutation: 'none' },
      { firstName: ' ' },
      { lastName: ' ' },
      { privacy: undefined },
    ]) {
      const response = await handleDownloads(
        request('/api/downloads', { ...download, ...invalid }),
        target,
      )
      expect(response.status).toBe(400)
    }
    expect(target.submitLead).toHaveBeenCalledTimes(1)
  })

  it('rejects link spam in names and free text', async () => {
    const target = provider()
    for (const override of [
      { firstName: 'Cheap pills https://spam.example' },
      { note: 'https://a.example https://b.example https://c.example' },
      { note: '[url=https://spam.example]click[/url]' },
    ]) {
      const response = await handleReferral(
        request('/api/referrals', { ...referral, ...override }),
        target,
      )
      expect(response.status).toBe(400)
    }
    const oneLink = await handleReferral(
      request('/api/referrals', { ...referral, note: 'Exposé: https://immonationgmbh.de/x' }),
      target,
    )
    expect(oneLink.status).toBe(201)
  })

  it('distinguishes missing configuration, provider failure and bots', async () => {
    expect((await handleDownloads(request('/api/downloads', download), null)).status).toBe(503)

    const failing = provider()
    vi.mocked(failing.submitLead).mockRejectedValueOnce(new Error('down'))
    expect((await handleHandbook(request('/api/handbook', handbook), failing)).status).toBe(502)

    const target = provider()
    const bot = await handleReferral(
      request('/api/referrals', { ...referral, website: 'spam.example' }),
      target,
    )
    expect(bot.status).toBe(403)
    expect(target.submitLead).not.toHaveBeenCalled()
  })
})
