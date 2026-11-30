import { describe, expect, it, vi } from 'vitest'
import { PDFDocument } from 'pdf-lib'
import { handleSearchRequest } from '@/app/api/search-request/handler'
import type { OnOfficeProvider } from '@/lib/onoffice/types'

// The proof-of-work check has its own suite (`spam-guard.test.ts`).
vi.mock('@/lib/forms/spam-guard', () => ({ verifySpamToken: vi.fn().mockResolvedValue(true) }))

function request(body: unknown, ip = crypto.randomUUID()) {
  return new Request('https://immonationgmbh.de/api/search-request', {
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
    submitLead: vi.fn().mockResolvedValue({ provider: 'onoffice', recordId: '4712' }),
  }
}

const search = {
  locale: 'en',
  propertyTypes: ['house', 'apartment'],
  cities: ['nuernberg', 'fuerth'],
  districts: 'Erlenstegen',
  budgetMax: '650000',
  areaMin: '110',
  roomsMin: '4',
  usage: 'owner-occupied',
  financing: 'equity',
  salutation: 'ms',
  firstName: 'Anna',
  lastName: 'Bauer',
  email: 'Anna@Example.de',
  phone: '0911 1234567',
  message: 'Garten wäre schön.',
  privacy: true,
  website: '',
}

describe('search request route', () => {
  it('hands the complete search criteria to onOffice in German notes and a PDF', async () => {
    const target = provider()
    const response = await handleSearchRequest(request(search), target)
    expect(response.status).toBe(201)
    await expect(response.json()).resolves.toEqual({ ok: true, receiptId: '4712' })
    expect(target.submitLead).toHaveBeenCalledWith({
      kind: 'search-request',
      reference: expect.any(String),
      requestNumber: expect.stringMatching(/^WEB-[0-9A-HJKMNP-TV-Z]{8}$/),
      locale: 'en',
      address: {
        Anrede: 'Frau',
        Vorname: 'Anna',
        Name: 'Bauer',
        Email: 'anna@example.de',
        Telefon1: '0911 1234567',
      },
      notes: {
        Kennzeichnung: 'SUCHAUFTRAG',
        Objektart: 'Haus, Wohnung',
        Orte: 'Nürnberg, Fürth',
        Stadtteile: 'Erlenstegen',
        'Budget bis': expect.stringMatching(/^650\.000\s€$/),
        'Fläche ab': '110 m²',
        'Zimmer ab': '4',
        Nutzung: 'Eigennutzung',
        Finanzierung: 'Eigenkapital vorhanden, Finanzierung noch offen',
        Nachricht: 'Garten wäre schön.',
      },
      consent: { contact: true },
      attachment: {
        filename: expect.stringMatching(/^Suchauftrag-\d{4}-\d{2}-\d{2}\.pdf$/),
        content: expect.any(Uint8Array),
      },
    })
    const attachment = vi.mocked(target.submitLead).mock.calls[0]?.[0].attachment
    const pdf = await PDFDocument.load(attachment!.content)
    expect(pdf.getTitle()).toBe('Suchauftrag Anna Bauer')
    expect(pdf.getAuthor()).toBe('Immonation GmbH')
    expect(pdf.getPageCount()).toBe(1)
  })

  it('accepts a profile with districts only and no optional sizes', async () => {
    const target = provider()
    const response = await handleSearchRequest(
      request({ ...search, areaMin: '', roomsMin: '', cities: [], districts: 'Oberasbach' }),
      target,
    )
    expect(response.status).toBe(201)
    const notes = vi.mocked(target.submitLead).mock.calls[0]?.[0].notes
    expect(notes).not.toHaveProperty('Orte')
    expect(notes).not.toHaveProperty('Fläche ab')
    expect(notes).not.toHaveProperty('Zimmer ab')
  })

  it.each([
    ['an unknown property type', { propertyTypes: ['castle'] }],
    ['no property type', { propertyTypes: [] }],
    ['no location at all', { cities: [], districts: '' }],
    ['an unknown city', { cities: ['berlin'] }],
    ['a missing budget', { budgetMax: '' }],
    ['a budget out of range', { budgetMax: '50' }],
    ['rooms out of range', { roomsMin: '0' }],
    ['an unknown usage', { usage: 'holiday' }],
    ['an unknown financing state', { financing: 'loan' }],
    ['an invalid email', { email: 'anna' }],
    ['an invalid salutation', { salutation: 'unknown' }],
    ['missing consent', { privacy: false }],
  ])('rejects %s', async (_label, override) => {
    const target = provider()
    const response = await handleSearchRequest(request({ ...search, ...override }), target)
    expect(response.status).toBe(400)
    expect(target.submitLead).not.toHaveBeenCalled()
  })

  it('reports 503 instead of success when onOffice is not configured', async () => {
    const response = await handleSearchRequest(request(search), null)
    expect(response.status).toBe(503)
    await expect(response.json()).resolves.toEqual({ ok: false, code: 'not_configured' })
  })

  it('reports 502 when onOffice fails', async () => {
    const target = provider()
    vi.mocked(target.submitLead).mockRejectedValueOnce(new Error('down'))
    const response = await handleSearchRequest(request(search), target)
    expect(response.status).toBe(502)
  })

  it('blocks the honeypot', async () => {
    const target = provider()
    const response = await handleSearchRequest(request({ ...search, website: 'x' }), target)
    expect(response.status).toBe(403)
    expect(target.submitLead).not.toHaveBeenCalled()
  })
})
