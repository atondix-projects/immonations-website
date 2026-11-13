import { describe, expect, it } from 'vitest'
import de from '../../messages/de.json'
import en from '../../messages/en.json'
import { getClientMessages } from '@/i18n/client-messages'

describe('client translation payload', () => {
  for (const [locale, messages] of Object.entries({ de, en })) {
    it(`${locale} preserves interactive content without serializing server-only pages`, () => {
      const before = JSON.stringify(messages)
      const selected = getClientMessages(messages)
      expect(selected.Home).toMatchObject({
        hero: messages.Home.hero,
        valuation: messages.Home.valuation,
        awards: { items: messages.Home.awards.items },
      })
      expect(selected.ValuationWizard).toEqual(messages.ValuationWizard)
      expect(selected.CookieConsent).toEqual(messages.CookieConsent)
      expect(selected.PriceAtlasPage).toEqual(messages.PriceAtlasPage)
      expect(selected).not.toHaveProperty('LegalPrivacy')
      expect(selected).not.toHaveProperty('CareersPage')
      expect(JSON.stringify(selected).length).toBeLessThan(before.length * 0.2)
      expect(JSON.stringify(messages)).toBe(before)
    })
  }

  it('fails at build time when a required interactive namespace is missing', () => {
    expect(() => getClientMessages({})).toThrow('Missing client translation')
  })
})
