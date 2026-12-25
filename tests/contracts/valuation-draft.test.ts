import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { clearDraft, readDraft, writeDraft } from '@/lib/valuation/draft'

const KEY = 'immonation.valuation.draft.v1'

function memoryStorage() {
  const data = new Map<string, string>()
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
    removeItem: (key: string) => void data.delete(key),
  }
}

describe('valuation draft', () => {
  beforeEach(() => {
    vi.stubGlobal('window', { sessionStorage: memoryStorage() })
  })
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('round-trips the property answers but never contact data or consents', () => {
    writeDraft({
      step: 3,
      propertyType: 'house',
      answers: {
        atlasCity: 'nuernberg',
        livingArea: '140',
        firstName: 'Max',
        email: 'max@example.com',
        phone: '0911 123456',
        propertyAddress: 'Hauptstraße 1',
        consent: 'yes',
        marketingConsent: 'yes',
      },
    })
    const stored = window.sessionStorage.getItem(KEY) ?? ''
    for (const personal of ['Max', 'example.com', '0911', 'Hauptstraße', 'consent']) {
      expect(stored).not.toContain(personal)
    }
    expect(readDraft(3)).toEqual({
      step: 3,
      propertyType: 'house',
      answers: { atlasCity: 'nuernberg', livingArea: '140' },
    })
  })

  it('drops tampered or foreign data', () => {
    window.sessionStorage.setItem(
      KEY,
      JSON.stringify({
        step: 2,
        propertyType: 'castle',
        answers: { city: 'Fürth', rooms: 4, email: 'a@b.de', long: 'x'.repeat(600) },
      }),
    )
    expect(readDraft(3)).toEqual({ step: 2, propertyType: null, answers: { city: 'Fürth' } })

    window.sessionStorage.setItem(KEY, JSON.stringify({ step: 9, propertyType: null, answers: {} }))
    expect(readDraft(3)).toBeNull()
    window.sessionStorage.setItem(KEY, '{not json')
    expect(readDraft(3)).toBeNull()
  })

  it('never creates a draft for blank or contact-only answers', () => {
    for (const answers of [{}, { atlasCity: '', district: ' ' }, { email: 'test@example.org' }]) {
      writeDraft({ step: 0, propertyType: null, answers })
      expect(window.sessionStorage.getItem(KEY)).toBeNull()
    }
  })

  it('clears after a successful submit and survives missing storage', () => {
    writeDraft({ step: 1, propertyType: 'house', answers: {} })
    clearDraft()
    expect(readDraft(3)).toBeNull()

    vi.stubGlobal('window', {
      get sessionStorage(): Storage {
        throw new Error('blocked')
      },
    })
    expect(() => writeDraft({ step: 1, propertyType: 'house', answers: {} })).not.toThrow()
    expect(readDraft(3)).toBeNull()
    expect(() => clearDraft()).not.toThrow()
  })
})
