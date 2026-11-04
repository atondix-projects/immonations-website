/**
 * Curated customer reference stories from the master prototype (#referenzen).
 * Copy lives in `ReferencesPage.stories`; images reuse approved testimonial assets.
 */

export const REFERENCE_STORY_IDS = ['frau-hartmann', 'herr-sippel', 'frau-berthold'] as const

export type ReferenceStoryId = (typeof REFERENCE_STORY_IDS)[number]

/** Anker der Kundengeschichten auf der Referenzseite — Kundenstimmen verlinken dorthin. */
export const REFERENCE_STORIES_ANCHOR = 'kundengeschichten'

export function isReferenceStoryId(id: string): id is ReferenceStoryId {
  return (REFERENCE_STORY_IDS as readonly string[]).includes(id)
}

const REFERENCE_STORY_MEDIA: Record<
  ReferenceStoryId,
  {
    propertyImage: string
    propertyAlt: { de: string; en: string }
    /** Kundenbild aus `assets/Testimonial Kunden - mit Bild`, quadratisch beschnitten. */
    portrait: string
  }
> = {
  'frau-hartmann': {
    propertyImage: '/images/testimonials/frau-hartmann-property.jpg',
    portrait: '/images/testimonials/frau-hartmann-portrait.webp',
    propertyAlt: {
      de: 'Denkmalgeschützte Altbauwohnung in Nürnberg-St. Johannis',
      en: 'Heritage apartment in Nuremberg-St. Johannis',
    },
  },
  'herr-sippel': {
    propertyImage: '/images/testimonials/herr-sippel-property.jpg',
    portrait: '/images/testimonials/herr-sippel-portrait.webp',
    propertyAlt: {
      de: 'Geerbte Doppelhaushälfte in Erlangen',
      en: 'Inherited semi-detached home in Erlangen',
    },
  },
  'frau-berthold': {
    propertyImage: '/images/testimonials/frau-berthold-property.jpg',
    portrait: '/images/testimonials/frau-berthold-portrait.webp',
    propertyAlt: {
      de: 'Terrassenwohnung in Fürth',
      en: 'Terrace apartment in Fürth',
    },
  },
}

/**
 * KPI wie in `ReferencesPage.stories.items`: Freitext oder eine Wochenzahl, die erst
 * beim Rendern über `stories.weeks` (ICU-Plural, „1 Woche" / „2 Wochen") Text wird.
 */
export type ReferenceStoryKpiSource = { label: string } & ({ value: string } | { weeks: number })

export type ReferenceStoryItemSource = Omit<ReferenceStoryItem, 'kpis'> & {
  kpis: ReferenceStoryKpiSource[]
}

export type ReferenceStoryItem = {
  id: ReferenceStoryId
  type: string
  location: string
  name: string
  kpis: { value: string; label: string }[]
  startingPoint: string
  challenge: string
  result: string
  quote: string
}

export function referenceStoryImage(id: ReferenceStoryId) {
  return REFERENCE_STORY_MEDIA[id].propertyImage
}

export function referenceStoryPortrait(id: ReferenceStoryId) {
  return REFERENCE_STORY_MEDIA[id].portrait
}

export function referenceStoryPropertyAlt(id: ReferenceStoryId, locale: 'de' | 'en') {
  return REFERENCE_STORY_MEDIA[id].propertyAlt[locale]
}

/**
 * Stories in fixed order, with week KPIs rendered through `formatWeeks` so a single
 * week reads „1 Woche" rather than „1 Wochen".
 */
export function listReferenceStories(
  items: ReferenceStoryItemSource[],
  formatWeeks: (count: number) => string,
): ReferenceStoryItem[] {
  const byId = new Map(items.map((item) => [item.id, item]))
  return REFERENCE_STORY_IDS.flatMap((id) => {
    const item = byId.get(id)
    if (!item) return []
    const kpis = item.kpis.map((kpi) => ({
      label: kpi.label,
      value: 'weeks' in kpi ? formatWeeks(kpi.weeks) : kpi.value,
    }))
    return [{ ...item, kpis }]
  })
}
