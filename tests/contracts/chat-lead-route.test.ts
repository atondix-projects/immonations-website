import { describe, expect, it, vi } from 'vitest'
import { handleChatLead } from '@/app/api/chat-lead/handler'
import type { OnOfficeProvider } from '@/lib/onoffice/types'

vi.mock('@/lib/forms/spam-guard', () => ({ verifySpamToken: vi.fn().mockResolvedValue(true) }))

function request(body: unknown, ip = crypto.randomUUID()) {
  return new Request('https://immonationgmbh.de/api/chat-lead', {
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

const lead = {
  locale: 'de',
  salutation: 'ms',
  firstName: 'Anna',
  lastName: 'Bauer',
  phone: '0911 1234567',
  email: '',
  message: 'Bitte morgen Vormittag anrufen.',
  privacy: true,
  website: '',
}

describe('chat lead route', () => {
  it('delivers a marked callback request without any conversation content', async () => {
    const target = provider()
    const response = await handleChatLead(
      request({
        ...lead,
        // A client that sends the transcript anyway must not get it into onOffice.
        messages: [{ role: 'user', content: 'Mein Haus in der Musterstraße 3' }],
      }),
      target,
    )
    expect(response.status).toBe(201)
    await expect(response.json()).resolves.toEqual({ ok: true, receiptId: '4712' })
    const submitted = vi.mocked(target.submitLead).mock.calls[0]?.[0]
    expect(submitted).toMatchObject({
      kind: 'contact',
      address: { Anrede: 'Frau', Vorname: 'Anna', Name: 'Bauer', Telefon1: '0911 1234567' },
      notes: {
        Kennzeichnung: 'KI-ASSISTENT',
        Thema: 'Rückrufwunsch aus dem KI-Assistenten',
        Nachricht: lead.message,
      },
    })
    expect(submitted?.address).not.toHaveProperty('Email')
    expect(JSON.stringify(submitted)).not.toContain('Musterstraße')
  })

  it('accepts e-mail instead of phone and an empty message', async () => {
    const target = provider()
    const response = await handleChatLead(
      request({ ...lead, phone: '', email: 'Anna@Example.de', message: '' }),
      target,
    )
    expect(response.status).toBe(201)
    const submitted = vi.mocked(target.submitLead).mock.calls[0]?.[0]
    expect(submitted?.address).toEqual({
      Anrede: 'Frau',
      Vorname: 'Anna',
      Name: 'Bauer',
      Email: 'anna@example.de',
    })
    expect(submitted?.notes).not.toHaveProperty('Nachricht')
  })

  it.each([
    ['no way to reach the person', { phone: '', email: '' }],
    ['an invalid phone number', { phone: '12' }],
    ['an invalid e-mail', { phone: '', email: 'anna@' }],
    ['a missing name', { lastName: '' }],
    ['no consent', { privacy: false }],
  ])('rejects %s', async (_, change) => {
    const target = provider()
    const response = await handleChatLead(request({ ...lead, ...change }), target)
    expect(response.status).toBe(400)
    expect(target.submitLead).not.toHaveBeenCalled()
  })

  it('blocks cross-origin requests and reports missing configuration', async () => {
    const blocked = request(lead)
    blocked.headers.set('origin', 'https://attacker.example')
    expect((await handleChatLead(blocked, provider())).status).toBe(403)
    expect((await handleChatLead(request(lead), null)).status).toBe(503)
  })
})
