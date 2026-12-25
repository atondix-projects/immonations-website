import 'server-only'
import { FAQ_CATEGORY_ORDER, FAQ_ENTRIES } from '@/content/faqs/entries'
import { refreshImportedGoogleCount } from '../google-rating'
import {
  listFaqsByCategory as group,
  selectFaqsForPage as select,
  type FaqEntryDef,
  type PageFaqKey,
  type PageFaqProfile,
} from '@/lib/content/faqs'
import { localized } from './model'
import { getManagedState } from './server'
export { toFaqSectionItems } from '@/lib/content/faqs'
export { FAQ_CATEGORY_ORDER } from '@/content/faqs/entries'
export type { FaqCategoryId } from '@/lib/content/faqs'

async function entries(): Promise<FaqEntryDef[]> {
  const collection = (await getManagedState()).snapshot?.collections.faqs
  if (!collection) return FAQ_ENTRIES
  return collection.entries.flatMap((entry) => {
    const value = entry.values
    if (!FAQ_CATEGORY_ORDER.includes(value.category as FaqEntryDef['category'])) return []
    const copy = (locale: string) => {
      const answer = localized(value.answer, locale)
      return {
        question: localized(value.question, locale),
        answer:
          entry.id === 'why-immonation' && typeof answer === 'string'
            ? refreshImportedGoogleCount(answer)
            : answer,
      }
    }
    const de = copy('de'),
      en = copy('en')
    if (
      ![de.question, de.answer, en.question, en.answer].every(
        (item) => typeof item === 'string' && item.trim(),
      )
    )
      return []
    return [
      {
        id: entry.id,
        category: value.category,
        priority: typeof value.priority === 'number' ? value.priority : 100,
        tags: Array.isArray(value.tags) ? value.tags.filter((tag) => typeof tag === 'string') : [],
        de,
        en,
      } as FaqEntryDef,
    ]
  })
}
export async function listFaqsByCategory(locale: 'de' | 'en') {
  return group(locale, await entries())
}
export async function selectFaqsForPage(
  locale: 'de' | 'en',
  key: PageFaqKey,
  overrides?: Partial<PageFaqProfile>,
) {
  return select(locale, key, overrides, await entries())
}
