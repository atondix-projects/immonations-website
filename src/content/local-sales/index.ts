import type { PriceAtlasCityId } from '@/lib/content/price-atlas'

/**
 * Objektart × Stadt — lokale Verkaufsseiten (Kundenvorlage Runde 3, Teil B2).
 *
 * Fünf Preisatlas-Städte und Schwabach, je für Haus, Wohnung und Grundstück.
 * Die Seiten tragen vor allem Daten, die es nur für diese Stadt und Objektart gibt
 * (Preisatlas, Bodenrichtwert, eigene Verkäufe, Suchprofile). Der einzige frei geschriebene
 * Teil ist der lokale Text in `./copy.ts`; solange er fehlt, bleibt die Seite unveröffentlicht
 * (`src/lib/content/local-sales.ts` → `localSaleReadiness`).
 *
 * Diese Datei bleibt bewusst klein und ohne Texte: Der Routenkatalog importiert sie, und der
 * landet über den Sprachumschalter im Client-Bundle. Die Texte liest nur der Server (`./copy.ts`).
 */

export type LocalSaleLocale = 'de' | 'en'
export type LocalSaleCity = PriceAtlasCityId | 'schwabach'
export type LocalSaleType = 'house' | 'apartment' | 'land'

export const LOCAL_SALE_CITIES: readonly LocalSaleCity[] = [
  'nuernberg',
  'fuerth',
  'erlangen',
  'zirndorf',
  'forchheim',
  'schwabach',
]
export const LOCAL_SALE_TYPES: readonly LocalSaleType[] = ['house', 'apartment', 'land']

export const LOCAL_SALE_CITY_NAMES: Record<LocalSaleCity, Record<LocalSaleLocale, string>> = {
  nuernberg: { de: 'Nürnberg', en: 'Nuremberg' },
  fuerth: { de: 'Fürth', en: 'Fürth' },
  erlangen: { de: 'Erlangen', en: 'Erlangen' },
  zirndorf: { de: 'Zirndorf', en: 'Zirndorf' },
  forchheim: { de: 'Forchheim', en: 'Forchheim' },
  schwabach: { de: 'Schwabach', en: 'Schwabach' },
}

/** Stadt-Slug in englischen URLs (ohne Umlaute, „Nuremberg" statt „Nürnberg"). */
const CITY_SLUG_EN: Record<LocalSaleCity, string> = {
  nuernberg: 'nuremberg',
  fuerth: 'fuerth',
  erlangen: 'erlangen',
  zirndorf: 'zirndorf',
  forchheim: 'forchheim',
  schwabach: 'schwabach',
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
  /** Interner Routenschlüssel in `PATHNAMES` (= deutscher Slug). */
  internal: `/${string}`
}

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
      internal: `/${TYPE_SLUG[type].de}-verkaufen-${city}`,
    }
  }),
)

/**
 * Lokale Verkaufsseiten, die freigegeben sind. Alle übrigen bleiben `phased` (noindex, nicht
 * in der Sitemap). `tests/contracts/local-sales.test.ts` lässt nur Seiten zu, die die
 * Veröffentlichungsschranke in `localSaleReadiness` bestehen.
 */
export const PUBLISHED_LOCAL_SALES: readonly LocalSalePage['id'][] = [
  // Freigegeben 2026-09-22 (Texte geprüft). Grundstück Forchheim folgt 2026-11-17 mit der
  // Bodenrichtwertliste des Gutachterausschusses Landkreis Forchheim (Stichtag 01.01.2026).
  'house-nuernberg',
  'apartment-nuernberg',
  'land-nuernberg',
  'house-fuerth',
  'apartment-fuerth',
  'land-fuerth',
  'house-erlangen',
  'apartment-erlangen',
  'land-erlangen',
  'house-zirndorf',
  'apartment-zirndorf',
  'land-zirndorf',
  'house-forchheim',
  'apartment-forchheim',
  'land-forchheim',
  'house-schwabach',
  'apartment-schwabach',
  'land-schwabach',
]

/**
 * Seite zum Routenparameter. next-intl schreibt `/en/sell-house-nuremberg` intern auf den
 * Schlüssel `/haus-verkaufen-nuernberg` um, deshalb ist der Parameter in beiden Sprachen der
 * deutsche Slug.
 */
export function getLocalSalePageByInternalSlug(slug: string): LocalSalePage | undefined {
  return LOCAL_SALE_PAGES.find((page) => page.slugs.de === slug)
}

export function getLocalSalePage(id: LocalSalePage['id']): LocalSalePage | undefined {
  return LOCAL_SALE_PAGES.find((page) => page.id === id)
}
