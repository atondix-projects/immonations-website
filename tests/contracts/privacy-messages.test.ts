import { describe, expect, it } from 'vitest'
import de from '../../messages/de.json'
import en from '../../messages/en.json'
import { siteMessages } from '@/i18n/site-messages'

function collection(...keys: string[]) {
  return {
    entries: keys.map((key) => ({
      id: key,
      values: { key, text: { de: 'Alt', en: 'Old' } },
    })),
  }
}

describe('deployed privacy disclosures with legacy Cockpit content', () => {
  const snapshot = {
    collections: {
      messages_CookieConsent: collection('mediaHelp'),
      messages_LegalPrivacy: collection(
        'note',
        'sections.6.heading',
        'sections.7.paragraphs.2',
        'sections.7.paragraphs.3',
        'sections.7.paragraphs.4',
        'sections.8.heading',
      ),
      messages_ReviewsPage: collection('seals.intro', 'seals.provenexpert.text', 'seals.title'),
    },
  }
  for (const [locale, source] of Object.entries({ de, en })) {
    it(locale, () => {
      const old = locale === 'de' ? 'Alt' : 'Old'
      const { LegalPrivacy, CookieConsent, ReviewsPage } = siteMessages(snapshot, locale, source)
      expect(CookieConsent).toEqual(source.CookieConsent)
      expect(LegalPrivacy.note).toBe(source.LegalPrivacy.note)
      expect(LegalPrivacy.sections.slice(6, 8)).toEqual(source.LegalPrivacy.sections.slice(6, 8))
      const paragraphs = LegalPrivacy.sections[8]!.paragraphs
      expect(paragraphs[2]).toBe(old)
      expect(paragraphs.slice(3, 5)).toEqual(
        source.LegalPrivacy.sections[8]!.paragraphs.slice(3, 5),
      )
      expect(paragraphs[3]).toContain('ProvenExpert')
      expect(paragraphs[4]).toContain('onOffice')
      expect(LegalPrivacy.sections[9]!.heading).toBe(old)
      expect(ReviewsPage.seals).toEqual({ ...source.ReviewsPage.seals, title: old })
      expect(siteMessages(null, locale, source)).toEqual(source)
    })
  }
})
