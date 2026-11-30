import 'server-only'
import * as fallback from '@/lib/content/seller-guides'
import type { Locale } from '@/i18n/routing'
import { getManagedTree } from './server'
export * from '@/lib/content/seller-guides'
export async function getSellerGuide(locale: Locale, slug: string) {
  const original = fallback.getSellerGuide(locale, slug)
  return original
    ? getManagedTree(`seller_${original.translationKey.replaceAll('-', '_')}`, locale, original)
    : undefined
}
export async function listSellerGuides(locale: Locale) {
  return Promise.all(
    fallback.listSellerGuides(locale).map((item) => getSellerGuide(locale, item.slug)),
  ).then((items) => items.filter((item): item is NonNullable<typeof item> => !!item))
}
