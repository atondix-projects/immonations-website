import 'server-only'
import * as fallback from '@/lib/content/locations'
import type { Locale } from '@/i18n/routing'
import { getManagedTree } from './server'
export * from '@/lib/content/locations'
export async function getLocation(locale: Locale, slug: string) {
  const original = fallback.getLocation(locale, slug)
  return original
    ? getManagedTree(`location_${slug.replaceAll('-', '_')}`, locale, original)
    : undefined
}
export async function listLocations(locale: Locale) {
  return Promise.all(
    fallback.listLocations(locale).map((item) => getLocation(locale, item.slug)),
  ).then((items) => items.filter((item): item is NonNullable<typeof item> => !!item))
}
