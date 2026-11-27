import 'server-only'
import { getTranslations } from 'next-intl/server'
import { MEDIA_TYPES, SEARCH_FEATURE_KEYS } from '@/lib/property-search/catalogue'
import type { EstateFilter } from '@/lib/property-search/filter'
import type { SearchableEstate } from '@/lib/property-search/model'
import type { OptionLabels } from './option-labels'

type Group = 'marketing' | 'usage' | 'propertyType' | 'subtype' | 'condition' | 'feature' | 'media'

/**
 * Labels for every key that can appear in the UI right now: values present in the inventory
 * plus anything the URL selected (so its chip can still be named and removed).
 */
export async function resolveOptionLabels(
  locale: string,
  items: readonly SearchableEstate[],
  filter: EstateFilter,
): Promise<OptionLabels> {
  const t = await getTranslations({ locale, namespace: 'PropertySearch' })
  const pick = (group: Group, keys: Iterable<string | undefined>) => {
    const labels = new Map<string, string>()
    for (const key of keys) {
      if (!key || labels.has(key) || key in Object.prototype) continue
      const path = `${group}.${key}`
      // An unknown CRM value still gets a readable label instead of a missing-message error.
      labels.set(key, t.has(path) ? t(path) : key.replace(/_/g, ' '))
    }
    return Object.fromEntries(labels)
  }
  return {
    marketing: pick('marketing', [...items.map((i) => i.marketing), ...filter.marketing]),
    usage: pick('usage', [...items.map((i) => i.usage), ...filter.usage]),
    type: pick('propertyType', [...items.map((i) => i.type), ...filter.type]),
    subtype: pick('subtype', [...items.map((i) => i.subtype), ...filter.subtype]),
    condition: pick('condition', [...items.map((i) => i.condition), ...filter.condition]),
    feature: pick('feature', SEARCH_FEATURE_KEYS),
    media: pick('media', MEDIA_TYPES),
  }
}
