import { getRequestConfig } from 'next-intl/server'
import { hasLocale } from 'next-intl'
import { routing } from './routing'
import { getManagedState } from '@/lib/content/cockpit/server'
import { siteMessages } from './site-messages'

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale
  const source =
    locale === 'de'
      ? (await import('../../messages/de.json')).default
      : (await import('../../messages/en.json')).default
  return { locale, messages: siteMessages((await getManagedState()).snapshot, locale, source) }
})
