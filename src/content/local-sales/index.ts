import type { PriceAtlasCityId } from '@/lib/content/price-atlas'

/**
 * Objektart × Stadt — lokale Verkaufsseiten (Kundenvorlage Runde 3, Teil B2).
 *
 * Entscheidung 2026-09-22: fünf Städte des Preisatlas × Haus, Wohnung, Grundstück = 15 Seiten.
 * Die Seiten tragen vor allem Daten, die es nur für diese Stadt und Objektart gibt
 * (Preisatlas, Bodenrichtwert, eigene Verkäufe, Suchprofile). Der einzige frei geschriebene
 * Teil ist `localText`; solange er fehlt, bleibt die Seite unveröffentlicht
 * (`src/lib/content/local-sales.ts` → `localSaleReadiness`).
 */

export type LocalSaleLocale = 'de' | 'en'
export type LocalSaleCity = Extract<
  PriceAtlasCityId,
  'nuernberg' | 'fuerth' | 'erlangen' | 'zirndorf' | 'forchheim'
>
export type LocalSaleType = 'house' | 'apartment' | 'land'

export const LOCAL_SALE_CITIES: readonly LocalSaleCity[] = [
  'nuernberg',
  'fuerth',
  'erlangen',
  'zirndorf',
  'forchheim',
]
export const LOCAL_SALE_TYPES: readonly LocalSaleType[] = ['house', 'apartment', 'land']

export const LOCAL_SALE_CITY_NAMES: Record<LocalSaleCity, Record<LocalSaleLocale, string>> = {
  nuernberg: { de: 'Nürnberg', en: 'Nuremberg' },
  fuerth: { de: 'Fürth', en: 'Fürth' },
  erlangen: { de: 'Erlangen', en: 'Erlangen' },
  zirndorf: { de: 'Zirndorf', en: 'Zirndorf' },
  forchheim: { de: 'Forchheim', en: 'Forchheim' },
}

/** Stadt-Slug in englischen URLs (ohne Umlaute, „Nuremberg" statt „Nürnberg"). */
const CITY_SLUG_EN: Record<LocalSaleCity, string> = {
  nuernberg: 'nuremberg',
  fuerth: 'fuerth',
  erlangen: 'erlangen',
  zirndorf: 'zirndorf',
  forchheim: 'forchheim',
}

const TYPE_SLUG: Record<LocalSaleType, Record<LocalSaleLocale, string>> = {
  house: { de: 'haus', en: 'house' },
  apartment: { de: 'wohnung', en: 'apartment' },
  land: { de: 'grundstueck', en: 'land' },
}

export type LocalSaleCopy = {
  /** Handgeschriebener Absatz zum lokalen Markt für genau diese Stadt und Objektart. */
  localText: string
  /** Zusätzliche, stadtspezifische Fragen über die datengestützten FAQ hinaus. */
  faq?: readonly { question: string; answer: string }[]
}

export type LocalSalePage = {
  id: `${LocalSaleType}-${LocalSaleCity}`
  city: LocalSaleCity
  type: LocalSaleType
  slugs: Record<LocalSaleLocale, string>
  /** Redaktioneller Text je Sprache; `null`, solange er noch nicht geschrieben/freigegeben ist. */
  copy: Record<LocalSaleLocale, LocalSaleCopy> | null
}

/**
 * Freigegebene Texte je Seite. Phase B trägt sie hier ein; eine Seite ohne Eintrag
 * rendert ohne lokalen Absatz und bleibt `phased` (noindex, nicht in der Sitemap).
 */
const COPY: Partial<Record<LocalSalePage['id'], Record<LocalSaleLocale, LocalSaleCopy>>> = {}

export const LOCAL_SALE_PAGES: readonly LocalSalePage[] = LOCAL_SALE_CITIES.flatMap((city) =>
  LOCAL_SALE_TYPES.map((type): LocalSalePage => {
    const id = `${type}-${city}` as const
    return {
      id,
      city,
      type,
      slugs: {
        de: `${TYPE_SLUG[type].de}-verkaufen-${city}`,
        en: `sell-${TYPE_SLUG[type].en}-${CITY_SLUG_EN[city]}`,
      },
      copy: COPY[id] ?? null,
    }
  }),
)

export function getLocalSalePageBySlug(
  locale: LocalSaleLocale,
  slug: string,
): LocalSalePage | undefined {
  return LOCAL_SALE_PAGES.find((page) => page.slugs[locale] === slug)
}

export function getLocalSalePage(id: LocalSalePage['id']): LocalSalePage | undefined {
  return LOCAL_SALE_PAGES.find((page) => page.id === id)
}
