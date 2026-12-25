import {
  LOCAL_SALE_CITY_NAMES,
  type LocalSaleCopy,
  type LocalSaleLocale,
  type LocalSalePage,
  type LocalSaleType,
} from '@/content/local-sales'
import { getLocalSaleCopy } from '@/content/local-sales/copy'
import { listBuyerProfileRecords, type BuyerProfileRecord } from '@/lib/content/buyer-profiles'
import {
  getPriceAtlasGroup,
  PRICE_ATLAS_CITIES,
  type PriceAtlasEntry,
} from '@/lib/content/price-atlas'
import { listAllReferences, type ReferenceRecord } from '@/lib/content/references'
import { listSoldVideos, type SoldVideo } from '@/lib/content/sold-videos'

/** Eine Zeile aus `LandValuePage.values.rows` (Quelle: `/bodenrichtwert`). */
export type LandValueRow = { city: string; min: number; max: number; source: string }

type CityPriceEstimate = {
  perSquareMetre: number
  asOf: string
  source: string
  sourceUrl: string
}

export type LocalSaleData = {
  page: LocalSalePage
  /** Freigegebener lokaler Text (beide Sprachen) oder `null`. */
  copy: Record<LocalSaleLocale, LocalSaleCopy> | null
  cityName: string
  /** Preisatlas-Werte (Haus/Wohnung) — teuerste zuerst. Bei Grundstücken leer. */
  atlas: {
    entries: readonly PriceAtlasEntry[]
    median: number | null
    low: number | null
    high: number | null
    sampleSize: number
  }
  /** Externe Stadtschätzung (Haus/Wohnung), getrennt von den Immonation-Abschlüssen. */
  cityEstimate: CityPriceEstimate | null
  /** Bodenrichtwert-Spanne der Stadt (nur Grundstücke), sofern vorhanden. */
  landValue: LandValueRow | null
  /** Amtlicher Zugang zu zonenbezogenen Werten ohne stadtweite Spanne. */
  landLookup: { asOf: string; sourceUrl: string } | null
  /** Eigene Verkäufe dieser Objektart in der Stadt; sonst die nächsten in der Region. */
  references: { items: readonly ReferenceRecord[]; nearby: boolean }
  soldClips: readonly SoldVideo[]
  buyerProfiles: readonly BuyerProfileRecord[]
}

const ATLAS_CATEGORY = { house: 'house', apartment: 'apartment' } as const
const EMPTY_ATLAS = { entries: [], median: null, low: null, high: null, sampleSize: 0 }

const SCHWABACH_ESTIMATES = {
  source: 'immowelt',
  sourceUrl: 'https://www.immowelt.de/immobilienpreise/bayern/schwabach-91126/ad08de7634',
  asOf: '2026-11-01',
  prices: { house: 3_776, apartment: 3_300 },
} as const

const REFERENCE_CATEGORY: Record<LocalSaleType, ReferenceRecord['category'] | null> = {
  house: 'house',
  apartment: 'apartment',
  // Keine Grundstücks-Referenzen im Bestand; das Zirndorfer Gewerbegrundstück ist als
  // Gewerbe geführt und passt nicht zu privatem Bauland.
  land: null,
}

// Verkauft-Clips zählen dagegen auch das Zirndorfer Gewerbegrundstück: Es belegt einen
// tatsächlichen Grundstücksverkauf in der Stadt, auch wenn es kein privates Bauland war.
const CLIP_TYPES: Record<LocalSaleType, readonly SoldVideo['type'][]> = {
  house: ['efh', 'dhh', 'rmh', 'townhouse'],
  apartment: ['etw'],
  land: ['commercialLand'],
}

const NEARBY_LIMIT = 3

/**
 * Reihenfolge, in der Referenzen aus anderen Orten als „in der Region" einspringen — die
 * nächstgelegenen zuerst, damit Fürth nicht mit einem Objekt aus Forchheim beginnt.
 */
const NEARBY_TOWNS: Record<LocalSalePage['city'], readonly string[]> = {
  nuernberg: ['fuerth', 'zirndorf', 'oberasbach', 'erlangen', 'schwabach', 'langenzenn'],
  fuerth: ['zirndorf', 'nuernberg', 'oberasbach', 'langenzenn', 'erlangen'],
  erlangen: ['herzogenaurach', 'nuernberg', 'fuerth', 'forchheim', 'hagenbuechach'],
  zirndorf: ['oberasbach', 'fuerth', 'nuernberg', 'langenzenn', 'hagenbuechach'],
  forchheim: ['erlangen', 'heroldsbach', 'adelsdorf', 'herzogenaurach', 'nuernberg'],
  schwabach: ['nuernberg', 'zirndorf', 'oberasbach', 'fuerth', 'erlangen'],
}

function byProximity(city: LocalSalePage['city']) {
  const order = NEARBY_TOWNS[city]
  const rank = (slug: string) => {
    const index = order.indexOf(slug)
    return index === -1 ? order.length : index
  }
  return (a: ReferenceRecord, b: ReferenceRecord) => rank(a.citySlug) - rank(b.citySlug)
}

export function buildLocalSaleData(
  page: LocalSalePage,
  locale: LocalSaleLocale,
  landValueRows: readonly LandValueRow[],
): LocalSaleData {
  const cityNameDe = LOCAL_SALE_CITY_NAMES[page.city].de
  const atlasCity = PRICE_ATLAS_CITIES.find((city) => city === page.city)

  const atlas =
    page.type === 'land' || !atlasCity
      ? EMPTY_ATLAS
      : (() => {
          const group = getPriceAtlasGroup(atlasCity, ATLAS_CATEGORY[page.type])
          return {
            entries: group.entries,
            median: group.cityMedian,
            low: group.scale?.low ?? null,
            high: group.scale?.high ?? null,
            sampleSize: group.entries.reduce((sum, entry) => sum + entry.sampleSize, 0),
          }
        })()
  const cityEstimate =
    !atlas.entries.length && page.city === 'schwabach' && page.type !== 'land'
      ? {
          perSquareMetre: SCHWABACH_ESTIMATES.prices[page.type],
          asOf: SCHWABACH_ESTIMATES.asOf,
          source: SCHWABACH_ESTIMATES.source,
          sourceUrl: SCHWABACH_ESTIMATES.sourceUrl,
        }
      : null

  const category = REFERENCE_CATEGORY[page.type]
  const sameCategory = category
    ? listAllReferences().filter((record) => record.category === category)
    : []
  const local = sameCategory.filter((record) => record.citySlug === page.city)
  const references =
    local.length > 0
      ? { items: local, nearby: false }
      : {
          items: [...sameCategory].sort(byProximity(page.city)).slice(0, NEARBY_LIMIT),
          nearby: sameCategory.length > 0,
        }

  return {
    page,
    copy: getLocalSaleCopy(page.id),
    cityName: LOCAL_SALE_CITY_NAMES[page.city][locale],
    atlas,
    cityEstimate,
    landValue:
      page.type === 'land' && page.id !== 'land-schwabach'
        ? (landValueRows.find((row) => row.city === cityNameDe) ?? null)
        : null,
    landLookup:
      page.id === 'land-schwabach'
        ? {
            asOf: '2026-01-01',
            sourceUrl:
              'https://www.schwabach.de/de/bauordnungsamt/dienstleistungen-des-bauordnungsamts/484-gutachterausschuss-stadt-schwabach.html',
          }
        : null,
    references,
    soldClips: listSoldVideos().filter(
      (clip) => clip.town === cityNameDe && CLIP_TYPES[page.type].includes(clip.type),
    ),
    buyerProfiles: listBuyerProfileRecords().filter(
      (profile) => (profile.city as string) === page.city && profile.propertyType === page.type,
    ),
  }
}

export type LocalSaleReadiness = { ready: boolean; missing: readonly string[] }

/**
 * Veröffentlichungsschranke gegen dünne Seiten (Runde 3, B1): Eine Seite geht nur live,
 * wenn sie lokale Preisdaten mit Quelle, den freigegebenen Text und mindestens einen lokalen
 * Beleg (eigener Verkauf, Verkauft-Clip oder Suchprofil in genau dieser Stadt) hat.
 *
 * Grundstücke (Entscheidung 2026-09-22): Der lokale Beleg entfällt — für Bauland gibt es
 * kaum eigene Verkäufe oder Suchprofile. In Schwabach führt der Preisteil zur amtlichen
 * Auskunft für die jeweilige Bodenrichtwertzone.
 */
export function localSaleReadiness(data: LocalSaleData): LocalSaleReadiness {
  const missing: string[] = []

  const hasPrices =
    data.page.type === 'land'
      ? data.landValue !== null ||
        (data.page.id === 'land-schwabach' &&
          !!data.landLookup?.sourceUrl &&
          !!data.landLookup.asOf)
      : data.atlas.entries.length > 0 || data.cityEstimate !== null
  if (!hasPrices) missing.push(data.page.type === 'land' ? 'land-value' : 'price-atlas')

  if (!data.copy) missing.push('local-text')

  const localProof =
    (data.references.nearby ? 0 : data.references.items.length) +
    data.soldClips.length +
    data.buyerProfiles.length
  if (localProof === 0 && data.page.type !== 'land') missing.push('local-proof')

  return { ready: missing.length === 0, missing }
}
