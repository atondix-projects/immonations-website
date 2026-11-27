import type { AmenityKey } from '@/lib/onoffice/amenities'
import type { EstateListing, EstateMedia } from '@/lib/onoffice/types'
import { SEARCH_FEATURES, SEARCH_FEATURE_KEYS, type SearchFeature } from './catalogue'

export type Geo = { readonly lat: number; readonly lng: number }

/**
 * The slim, serialisable view of a listing that the search runs on. It goes to the browser,
 * so it holds only facts the public exposé already shows — never a CRM record, never exact
 * coordinates (the provider rounds them to ≈ 1 km).
 */
export type SearchableEstate = {
  readonly id: string
  readonly place: string
  readonly postalCode: string
  /** Lower-cased, umlaut-folded text the free-text search matches against. */
  readonly haystack: string
  readonly marketing?: string
  readonly usage?: string
  readonly type: string
  readonly subtype?: string
  /** Purchase price for sale listings, cold rent (else warm rent) for rentals. */
  readonly price?: number
  readonly livingArea?: number
  readonly plotArea?: number
  readonly rooms?: number
  readonly bathrooms?: number
  readonly constructionYear?: number
  readonly condition?: string
  readonly energyClass?: string
  readonly features: readonly SearchFeature[]
  readonly media: readonly EstateMedia[]
  readonly commissionFree: boolean
  readonly reserved: boolean
  /** Position in the provider order (newest change first). */
  readonly rank: number
  readonly geo?: Geo
}

export type SearchPlace = {
  readonly key: string
  readonly label: string
  readonly count: number
  /** Mean of the listings' rounded coordinates; absent when none carry a position. */
  readonly geo?: Geo
}

export function foldText(value: string): string {
  return value
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
}

export function placeKey(location: string): string {
  return foldText(location)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60)
}

export function isRental(marketing: string | undefined) {
  return marketing !== undefined && marketing !== 'kauf'
}

export function askingPrice(listing: EstateListing): number | undefined {
  if (isRental(listing.marketingType)) return listing.coldRent ?? listing.warmRent
  return listing.price
}

/** The label that matches the field `askingPrice` actually used. */
export function priceLabelKey(listing: EstateListing): 'purchasePrice' | 'coldRent' | 'warmRent' {
  if (!isRental(listing.marketingType)) return 'purchasePrice'
  return listing.coldRent === undefined && listing.warmRent !== undefined ? 'warmRent' : 'coldRent'
}

function featuresOf(amenities: readonly { key: AmenityKey }[] | undefined): SearchFeature[] {
  const present = new Set((amenities ?? []).map((amenity) => amenity.key))
  return SEARCH_FEATURE_KEYS.filter((feature) =>
    (SEARCH_FEATURES[feature] as readonly AmenityKey[]).some((key) => present.has(key)),
  )
}

/** onOffice reports an empty number field as 0 ("Preis auf Anfrage", Baujahr unbekannt). */
function known(value: number | undefined): number | undefined {
  return value !== undefined && value > 0 ? value : undefined
}

export function toSearchableEstate(listing: EstateListing, rank: number): SearchableEstate {
  const title = listing.title.replace(/^IMMONATION!\s*/i, '')
  return {
    id: listing.id,
    place: placeKey(listing.location) || 'unbekannt',
    postalCode: listing.postalCode,
    haystack: foldText([title, listing.location, listing.postalCode, listing.externalId].join(' ')),
    marketing: listing.marketingType,
    usage: listing.usageType,
    type: listing.propertyType.toLowerCase(),
    subtype: listing.propertySubtype,
    price: known(askingPrice(listing)),
    livingArea: known(listing.livingArea),
    plotArea: known(listing.plotArea),
    rooms: known(listing.rooms),
    bathrooms: known(listing.bathrooms),
    constructionYear: known(listing.constructionYear),
    condition: listing.condition,
    energyClass: listing.energyClass,
    features: featuresOf(listing.amenities),
    media: listing.media ?? [],
    commissionFree: listing.commissionFree === true,
    reserved: listing.status === 'reserved',
    rank,
    geo: listing.approximateGeo,
  }
}

export function buildPlaces(listings: readonly EstateListing[]): SearchPlace[] {
  const groups = new Map<string, { label: string; geos: Geo[]; count: number }>()
  for (const listing of listings) {
    const key = placeKey(listing.location)
    if (!key) continue
    const group = groups.get(key) ?? { label: listing.location, geos: [], count: 0 }
    groups.set(key, {
      label: group.label,
      count: group.count + 1,
      geos: listing.approximateGeo ? [...group.geos, listing.approximateGeo] : group.geos,
    })
  }
  return [...groups.entries()]
    .map(([key, { label, geos, count }]) => ({
      key,
      label,
      count,
      geo: geos.length
        ? {
            lat: geos.reduce((sum, geo) => sum + geo.lat, 0) / geos.length,
            lng: geos.reduce((sum, geo) => sum + geo.lng, 0) / geos.length,
          }
        : undefined,
    }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, 'de'))
}

/** Great-circle distance in kilometres. */
export function distanceKm(a: Geo, b: Geo): number {
  const rad = Math.PI / 180
  const dLat = (b.lat - a.lat) * rad
  const dLng = (b.lng - a.lng) * rad
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2
  return 6371 * 2 * Math.asin(Math.min(1, Math.sqrt(h)))
}
