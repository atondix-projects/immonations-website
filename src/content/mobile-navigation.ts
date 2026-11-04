import type { Locale } from '@/i18n/routing'
import { getNavigation, type NavigationLink } from './navigation'

/**
 * Mobile-only structure on top of the shared navigation data.
 *
 * The desktop mega menu shows each group as columns; on a phone the same 15-item groups read as
 * one undifferentiated list. This file sorts every visible link into a short, labelled section,
 * so the sheet can show a featured card plus three or four scannable blocks per group.
 * Labels, hrefs and order inside a section still come from `navigation.ts`.
 *
 * `tests/contracts/mobile-navigation.test.ts` fails when a visible link is not assigned here,
 * and `getMobileNavigation` collects any such link in a trailing "more" section at runtime,
 * so a link added to `navigation.ts` can never silently disappear from the phone menu.
 */

type LocalizedText = Record<Locale, string>

type SectionDefinition = {
  id: string
  /** Omit for a group that renders as one flat list. */
  label?: LocalizedText
  layout?: MobileNavigationLayout
  links: readonly string[]
}

type GroupDefinition = {
  /** One line under the group name on level 1: what the visitor finds inside. */
  summary: LocalizedText
  sections: readonly SectionDefinition[]
}

export type MobileNavigationLayout = 'list' | 'tiles'

export type MobileNavigationItem = NavigationLink & {
  /** Short form for half-width tiles, where the section heading carries the verb. */
  shortLabel: string
}

export type MobileNavigationSection = {
  id: string
  label: string | null
  layout: MobileNavigationLayout
  links: MobileNavigationItem[]
}

export type MobileNavigationGroup = {
  id: string
  label: string
  summary: string
  featured: MobileNavigationItem | null
  sections: MobileNavigationSection[]
}

const text = (de: string, en: string): LocalizedText => ({ de, en })

export const MOBILE_FALLBACK_SECTION_ID = 'more'

const FALLBACK_LABEL = text('Weitere Themen', 'More topics')

const SHORT_LABELS: Record<string, LocalizedText> = {
  house: text('Haus', 'House'),
  apartment: text('Wohnung', 'Apartment'),
  land: text('Grundstück', 'Land'),
  'apartment-building': text('Mehrfamilienhaus', 'Apartment building'),
}

const GROUPS: Record<string, GroupDefinition> = {
  sell: {
    summary: text('Bewertung · Ablauf · Objektarten', 'Valuation · Process · Property types'),
    sections: [
      {
        id: 'process',
        label: text('Verkaufen mit Immonation', 'Selling with Immonation'),
        links: ['sell', 'situations', 'appointment'],
      },
      {
        id: 'property-types',
        label: text('Nach Objektart verkaufen', 'Sell by property type'),
        layout: 'tiles',
        links: ['house', 'apartment', 'land', 'apartment-building'],
      },
      {
        id: 'services',
        label: text('Leistungen', 'Services'),
        links: ['living-area', 'active-buyers', 'virtual', 'ai'],
      },
      {
        id: 'good-to-know',
        label: text('Gut zu wissen', 'Good to know'),
        links: ['price-atlas', 'warning-signs', 'referrers-sell'],
      },
    ],
  },
  buy: {
    summary: text('Objekte · Suchauftrag · Finanzierung', 'Listings · Search request · Financing'),
    sections: [{ id: 'buy', links: ['search-request', 'financing'] }],
  },
  knowledge: {
    summary: text('Marktpreise · Ratgeber · Lexikon', 'Market prices · Guides · Glossary'),
    sections: [
      {
        id: 'prices',
        label: text('Preise & Markt', 'Prices & market'),
        links: ['market-data', 'market', 'cities', 'land-value'],
      },
      {
        id: 'guides',
        label: text('Ratgeber & Unterlagen', 'Guides & documents'),
        links: ['news', 'glossary', 'faq', 'downloads'],
      },
    ],
  },
  company: {
    summary: text('Team · Referenzen · Karriere', 'Team · References · Careers'),
    sections: [
      {
        id: 'about',
        label: text('Über uns', 'About us'),
        links: ['about', 'founder', 'group', 'engagement', 'contact'],
      },
      {
        id: 'proof',
        label: text('Erfolge & Stimmen', 'Results & reviews'),
        links: ['reviews', 'testimonials', 'sold', 'magazine', 'awards'],
      },
      {
        id: 'work-with-us',
        label: text('Zusammenarbeit', 'Work with us'),
        links: ['careers', 'partners', 'referrers-company', 'district-demand'],
      },
    ],
  },
}

const toItem = (item: NavigationLink, locale: Locale): MobileNavigationItem => ({
  ...item,
  shortLabel: SHORT_LABELS[item.id]?.[locale] ?? item.label,
})

export function getMobileNavigation(locale: Locale): MobileNavigationGroup[] {
  return getNavigation(locale).map((group) => {
    const definition = GROUPS[group.id]
    const byId = new Map(group.links.map((item) => [item.id, item]))
    const featuredLink = byId.get(group.highlightId)
    const assigned = new Set([group.highlightId])

    const sections: MobileNavigationSection[] = (definition?.sections ?? []).map((section) => {
      const links = section.links.flatMap((id) => {
        const item = byId.get(id)
        if (!item) return []
        assigned.add(id)
        return [toItem(item, locale)]
      })
      return {
        id: section.id,
        label: section.label?.[locale] ?? null,
        layout: section.layout ?? 'list',
        links,
      }
    })

    const leftovers = group.links.filter((item) => !item.hiddenFromList && !assigned.has(item.id))
    const withFallback =
      leftovers.length > 0
        ? [
            ...sections,
            {
              id: MOBILE_FALLBACK_SECTION_ID,
              label: FALLBACK_LABEL[locale],
              layout: 'list' as const,
              links: leftovers.map((item) => toItem(item, locale)),
            },
          ]
        : sections

    return {
      id: group.id,
      label: group.label,
      summary: definition?.summary[locale] ?? '',
      featured: featuredLink ? toItem(featuredLink, locale) : null,
      sections: withFallback.filter((section) => section.links.length > 0),
    }
  })
}
