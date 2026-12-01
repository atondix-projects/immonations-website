import type { AbstractIntlMessages } from 'next-intl'

/** Only translations read by client islands belong in the serialized provider payload. */
export const CLIENT_MESSAGE_PATHS = [
  'Site',
  'Nav.home',
  'Audience',
  'CookieConsent',
  'MobileShell',
  'CornerDock',
  'SiteTour',
  'Chat',
  'VideoDialog',
  'ValuationWizard',
  'ContactIdentity',
  'FormSections',
  'ContactForm',
  'ApplicationForm',
  'HandbookRequest',
  'PriceAtlasPage',
  'SearchRequestForm',
  'Home.hero',
  'Home.valuation',
  'Home.awards.items',
  'KleeblattSeal.alt',
  'ReviewsPage.seals.provenexpert.alt',
  'Footer.backToTop',
  'PropertyDetailPage.gallery',
  'PropertySearch.ui',
  'PropertySearch.map',
  'DownloadsPage.handbook.cover',
  'ReferrersPage.form',
] as const

export function getClientMessages(messages: Record<string, unknown>): AbstractIntlMessages {
  const selected: AbstractIntlMessages = {}
  for (const path of CLIENT_MESSAGE_PATHS) {
    const keys = path.split('.')
    let source: unknown = messages
    let target = selected
    for (const [index, key] of keys.entries()) {
      if (!source || typeof source !== 'object' || !(key in source)) {
        throw new Error(`Missing client translation: ${path}`)
      }
      source = (source as Record<string, unknown>)[key]
      if (index === keys.length - 1) target[key] = source as AbstractIntlMessages[string]
      else target = (target[key] ??= {}) as AbstractIntlMessages
    }
  }
  return selected
}
