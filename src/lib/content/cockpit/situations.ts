import 'server-only'
import * as fallback from '@/lib/content/situations'
import type { Locale } from '@/i18n/routing'
import { getManagedTree } from './server'
export * from '@/lib/content/situations'
export async function getSituationGuide(locale: Locale, slug: string) {
  const original = fallback.getSituationGuide(locale, slug)
  return original
    ? getManagedTree(`situation_${original.translationKey.replaceAll('-', '_')}`, locale, original)
    : undefined
}
