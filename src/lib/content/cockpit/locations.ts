import 'server-only'
import * as fallback from '@/lib/content/locations'
import type { Locale } from '@/i18n/routing'
import { getManagedTree } from './server'
export * from '@/lib/content/locations'
export async function getLocation(locale: Locale, slug: string) {
  const original = fallback.getLocation(locale, slug)
  if (!original) return undefined
  const location = await getManagedTree(`location_${slug.replaceAll('-', '_')}`, locale, original)
  if (slug !== 'zirndorf') return location

  // Replace only the old seeded headings. Keep either field if edited independently.
  const imported =
    locale === 'de' ? 'Immobilienmakler für Zirndorf' : 'Real-estate agent for Zirndorf'
  return {
    ...location,
    title: location.title === imported ? original.title : location.title,
    metaTitle: location.metaTitle === imported ? original.metaTitle : location.metaTitle,
  }
}
export async function listLocations(locale: Locale) {
  return Promise.all(
    fallback.listLocations(locale).map((item) => getLocation(locale, item.slug)),
  ).then((items) => items.filter((item): item is NonNullable<typeof item> => !!item))
}
