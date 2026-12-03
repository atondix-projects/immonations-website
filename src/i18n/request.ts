import { getRequestConfig } from 'next-intl/server'
import { hasLocale } from 'next-intl'
import { routing } from './routing'
import { getManagedState } from '@/lib/content/cockpit/server'
import { managedMessages } from '@/lib/content/cockpit/messages'

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale
  const source =
    locale === 'de'
      ? (await import('../../messages/de.json')).default
      : (await import('../../messages/en.json')).default
  const privacySections = source.LegalPrivacy.sections
  const storageIndex = 6
  const analyticsIndex = storageIndex + 1
  // The Cockpit collection uses numeric array positions. Give it the existing
  // positions, then apply the consent disclosures from the deployed implementation.
  const existingSections = privacySections.filter((_, index) => index !== analyticsIndex)
  const messages = managedMessages((await getManagedState()).snapshot, locale, {
    ...source,
    LegalPrivacy: { ...source.LegalPrivacy, sections: existingSections },
  })
  const sections = messages.LegalPrivacy.sections.slice()
  sections.splice(storageIndex, 1, ...privacySections.slice(storageIndex, analyticsIndex + 1))

  return {
    locale,
    messages: {
      ...messages,
      CookieConsent: source.CookieConsent,
      LegalPrivacy: { ...messages.LegalPrivacy, sections },
    },
  }
})
