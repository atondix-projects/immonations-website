import { getRequestConfig } from 'next-intl/server'
import { hasLocale } from 'next-intl'
import { routing } from './routing'
import { getManagedState } from '@/lib/content/cockpit/server'
import { managedMessages } from '@/lib/content/cockpit/messages'

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale

  return {
    locale,
    messages: managedMessages(
      (await getManagedState()).snapshot,
      locale,
      (await import(`../../messages/${locale}.json`)).default,
    ),
  }
})
