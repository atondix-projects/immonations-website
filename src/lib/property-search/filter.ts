import type { EstateMedia } from '@/lib/onoffice/types'
import {
  CONDITIONS,
  ENERGY_CLASSES,
  MARKETING_TYPES,
  MEDIA_TYPES,
  PROPERTY_TYPES,
  RADIUS_KM,
  SEARCH_FEATURE_KEYS,
  SORT_KEYS,
  SUBTYPE_PATTERN,
  USAGE_TYPES,
  type SearchFeature,
  type SortKey,
} from './catalogue'
import { distanceKm, foldText, isRental, type SearchPlace, type SearchableEstate } from './model'

export type Range = { readonly min?: number; readonly max?: number }

export type EstateFilter = {
  readonly q?: string
  readonly place?: string
  readonly radius?: number
  readonly marketing: readonly string[]
  readonly usage: readonly string[]
  readonly type: readonly string[]
  readonly subtype: readonly string[]
  readonly price: Range
  readonly area: Range
  readonly plot: Range
  readonly rooms: Range
  readonly bathroomsMin?: number
  readonly year: Range
  readonly condition: readonly string[]
  readonly energy: readonly string[]
  readonly features: readonly SearchFeature[]
  readonly media: readonly EstateMedia[]
  readonly commissionFree: boolean
  readonly hideReserved: boolean
  readonly sort: SortKey
  /** How results are shown. Like `sort`, not a filter: reset keeps it, the badge ignores it. */
  readonly view: 'list' | 'map'
}

/** Filter dimensions — facets count each one with every *other* dimension applied. */
export type Dimension =
  | 'q'
  | 'place'
  | 'marketing'
  | 'usage'
  | 'type'
  | 'subtype'
  | 'price'
  | 'area'
  | 'plot'
  | 'rooms'
  | 'bathrooms'
  | 'year'
  | 'condition'
  | 'energy'
  | 'features'
  | 'media'
  | 'commissionFree'
  | 'hideReserved'

export const EMPTY_FILTER: EstateFilter = {
  marketing: [],
  usage: [],
  type: [],
  subtype: [],
  price: {},
  area: {},
  plot: {},
  rooms: {},
  year: {},
  condition: [],
  energy: [],
  features: [],
  media: [],
  commissionFree: false,
  hideReserved: false,
  sort: 'newest',
  view: 'list',
}

const MAX_QUERY_LENGTH = 80
const MAX_NUMBER = 1_000_000_000

type ParamSource = URLSearchParams | Record<string, string | string[] | undefined>

function read(source: ParamSource, key: string): string | undefined {
  const value = source instanceof URLSearchParams ? source.get(key) : source[key]
  const first = Array.isArray(value) ? value[0] : value
  return typeof first === 'string' && first.trim() ? first.trim() : undefined
}

function list<T extends string>(raw: string | undefined, allowed: (value: string) => value is T) {
  if (!raw) return []
  return [...new Set(raw.split(',').map((value) => value.trim()))].filter(allowed).slice(0, 40)
}

function oneOf<T extends string>(values: readonly T[]) {
  return (value: string): value is T => (values as readonly string[]).includes(value)
}

function positive(raw: string | undefined): number | undefined {
  if (!raw) return undefined
  const value = Number(raw.replace(',', '.'))
  return Number.isFinite(value) && value > 0 && value <= MAX_NUMBER ? value : undefined
}

function range(source: ParamSource, key: string): Range {
  const min = positive(read(source, `${key}Min`))
  const max = positive(read(source, `${key}Max`))
  // A reversed range is a typo, not a request for nothing.
  if (min !== undefined && max !== undefined && min > max) return { min: max, max: min }
  return { ...(min !== undefined && { min }), ...(max !== undefined && { max }) }
}

/** Untrusted URL parameters → a filter holding only values the catalogue knows. */
export function parseEstateFilter(source: ParamSource): EstateFilter {
  const q = read(source, 'q')?.slice(0, MAX_QUERY_LENGTH)
  const place = read(source, 'place')
  const radius = Number(read(source, 'radius'))
  const sort = read(source, 'sort')
  return {
    ...(q && { q }),
    ...(place && /^[a-z0-9-]{1,60}$/.test(place) && { place }),
    ...((RADIUS_KM as readonly number[]).includes(radius) && { radius }),
    marketing: list(read(source, 'marketing'), oneOf(MARKETING_TYPES)),
    usage: list(read(source, 'usage'), oneOf(USAGE_TYPES)),
    type: list(read(source, 'type'), oneOf(PROPERTY_TYPES)),
    // `constructor`, `toString`, … match the pattern but would resolve to prototype members
    // in a label lookup, so they never count as a subtype.
    subtype: list(
      read(source, 'subtype'),
      (v): v is string => SUBTYPE_PATTERN.test(v) && !(v in Object.prototype),
    ),
    price: range(source, 'price'),
    area: range(source, 'area'),
    plot: range(source, 'plot'),
    rooms: range(source, 'rooms'),
    ...(positive(read(source, 'bathroomsMin')) && {
      bathroomsMin: positive(read(source, 'bathroomsMin')),
    }),
    year: range(source, 'year'),
    condition: list(read(source, 'condition'), oneOf(CONDITIONS)),
    energy: list(read(source, 'energy'), oneOf(ENERGY_CLASSES)),
    features: list(read(source, 'features'), oneOf(SEARCH_FEATURE_KEYS)),
    media: list(read(source, 'media'), oneOf(MEDIA_TYPES)),
    commissionFree: read(source, 'commissionFree') === '1',
    hideReserved: read(source, 'hideReserved') === '1',
    sort: sort && oneOf(SORT_KEYS)(sort) ? sort : 'newest',
    view: read(source, 'view') === 'map' ? 'map' : 'list',
  }
}

/** The inverse of `parseEstateFilter`, omitting defaults so URLs stay short. */
export function serializeEstateFilter(filter: EstateFilter): URLSearchParams {
  const params = new URLSearchParams()
  const set = (key: string, value: string | number | undefined) => {
    if (value !== undefined && value !== '') params.set(key, String(value))
  }
  set('q', filter.q?.trim())
  set('place', filter.place)
  if (filter.place) set('radius', filter.radius)
  for (const key of ['marketing', 'usage', 'type', 'subtype'] as const) {
    if (filter[key].length) set(key, filter[key].join(','))
  }
  for (const key of ['price', 'area', 'plot', 'rooms', 'year'] as const) {
    set(`${key}Min`, filter[key].min)
    set(`${key}Max`, filter[key].max)
  }
  set('bathroomsMin', filter.bathroomsMin)
  for (const key of ['condition', 'energy', 'features', 'media'] as const) {
    if (filter[key].length) set(key, filter[key].join(','))
  }
  if (filter.commissionFree) set('commissionFree', 1)
  if (filter.hideReserved) set('hideReserved', 1)
  if (filter.sort !== 'newest') set('sort', filter.sort)
  if (filter.view === 'map') set('view', 'map')
  return params
}

function inRange(value: number | undefined, { min, max }: Range): boolean {
  if (min === undefined && max === undefined) return true
  // A listing without the value cannot be shown to match a range the visitor asked for.
  if (value === undefined) return false
  return (min === undefined || value >= min) && (max === undefined || value <= max)
}

function inList(value: string | undefined, selected: readonly string[]): boolean {
  return selected.length === 0 || (value !== undefined && selected.includes(value))
}

export function matchesPlace(
  item: SearchableEstate,
  filter: EstateFilter,
  places: readonly SearchPlace[],
) {
  if (!filter.place) return true
  if (item.place === filter.place) return true
  const origin = filter.radius ? places.find((place) => place.key === filter.place)?.geo : undefined
  return Boolean(
    origin && item.geo && filter.radius && distanceKm(origin, item.geo) <= filter.radius,
  )
}

let lastQuery: { readonly raw: string; readonly tokens: readonly string[] } | undefined

/** Folded once per query string, not once per listing × facet option. */
function queryTokens(query: string) {
  if (lastQuery?.raw !== query) {
    lastQuery = { raw: query, tokens: foldText(query).split(/\s+/).filter(Boolean) }
  }
  return lastQuery.tokens
}

function matchesQuery(item: SearchableEstate, query: string | undefined) {
  if (!query) return true
  return queryTokens(query).every((token) => item.haystack.includes(token))
}

/**
 * Which listings the price range speaks about: rents and purchase prices share no scale.
 * A single chosen marketing basis wins, then a single basis in the inventory, else purchases.
 * `true` = monthly rent.
 */
export function priceBasisOf(items: readonly SearchableEstate[], filter: EstateFilter): boolean {
  const selected = new Set(filter.marketing.map(isRental))
  if (selected.size === 1) return [...selected][0] === true
  const inventory = new Set(items.map((item) => isRental(item.marketing)))
  return inventory.size === 1 && [...inventory][0] === true
}

const CHECKS: Record<
  Dimension,
  (
    item: SearchableEstate,
    filter: EstateFilter,
    places: readonly SearchPlace[],
    rentBasis: boolean,
  ) => boolean
> = {
  q: (item, filter) => matchesQuery(item, filter.q),
  place: matchesPlace,
  marketing: (item, filter) => inList(item.marketing, filter.marketing),
  usage: (item, filter) => inList(item.usage, filter.usage),
  type: (item, filter) => inList(item.type, filter.type),
  subtype: (item, filter) => inList(item.subtype, filter.subtype),
  // A purchase-price cap says nothing about a monthly rent, and vice versa.
  price: (item, filter, _places, rentBasis) =>
    isRental(item.marketing) !== rentBasis || inRange(item.price, filter.price),
  area: (item, filter) => inRange(item.livingArea, filter.area),
  plot: (item, filter) => inRange(item.plotArea, filter.plot),
  rooms: (item, filter) => inRange(item.rooms, filter.rooms),
  bathrooms: (item, filter) => inRange(item.bathrooms, { min: filter.bathroomsMin }),
  year: (item, filter) => inRange(item.constructionYear, filter.year),
  condition: (item, filter) => inList(item.condition, filter.condition),
  energy: (item, filter) => inList(item.energyClass, filter.energy),
  features: (item, filter) => filter.features.every((feature) => item.features.includes(feature)),
  media: (item, filter) => filter.media.every((media) => item.media.includes(media)),
  commissionFree: (item, filter) => !filter.commissionFree || item.commissionFree,
  hideReserved: (item, filter) => !filter.hideReserved || !item.reserved,
}

export const DIMENSIONS = Object.keys(CHECKS) as Dimension[]

export function matchesFilter(
  item: SearchableEstate,
  filter: EstateFilter,
  places: readonly SearchPlace[],
  except?: Dimension,
  rentBasis = false,
): boolean {
  return DIMENSIONS.every(
    (dimension) => dimension === except || CHECKS[dimension](item, filter, places, rentBasis),
  )
}

function compareOptional(a: number | undefined, b: number | undefined, direction: 1 | -1) {
  if (a === undefined && b === undefined) return 0
  if (a === undefined) return 1
  if (b === undefined) return -1
  return (a - b) * direction
}

/** Purchases before rentals: a monthly rent must never sort as the "cheapest" purchase. */
function byPriceBasis(a: SearchableEstate, b: SearchableEstate) {
  return Number(isRental(a.marketing)) - Number(isRental(b.marketing))
}

function pricePerSqm(item: SearchableEstate) {
  return item.price && item.livingArea ? item.price / item.livingArea : undefined
}

export function sortEstates(items: readonly SearchableEstate[], sort: SortKey): SearchableEstate[] {
  const byRank = (a: SearchableEstate, b: SearchableEstate) => a.rank - b.rank
  const comparators: Record<SortKey, (a: SearchableEstate, b: SearchableEstate) => number> = {
    newest: byRank,
    priceAsc: (a, b) => byPriceBasis(a, b) || compareOptional(a.price, b.price, 1) || byRank(a, b),
    priceDesc: (a, b) =>
      byPriceBasis(a, b) || compareOptional(a.price, b.price, -1) || byRank(a, b),
    areaDesc: (a, b) => compareOptional(a.livingArea, b.livingArea, -1) || byRank(a, b),
    pricePerSqmAsc: (a, b) =>
      byPriceBasis(a, b) || compareOptional(pricePerSqm(a), pricePerSqm(b), 1) || byRank(a, b),
  }
  return [...items].sort(comparators[sort])
}

export function searchEstates(
  items: readonly SearchableEstate[],
  filter: EstateFilter,
  places: readonly SearchPlace[],
): SearchableEstate[] {
  const rentBasis = priceBasisOf(items, filter)
  return sortEstates(
    items.filter((item) => matchesFilter(item, filter, places, undefined, rentBasis)),
    filter.sort,
  )
}

/** How many filters the visitor has set, for the "Filter (3)" badge. Sort is not a filter. */
export function countActiveFilters(filter: EstateFilter): number {
  const ranges = (['price', 'area', 'plot', 'rooms', 'year'] as const).filter(
    (key) => filter[key].min !== undefined || filter[key].max !== undefined,
  ).length
  const lists = (
    ['marketing', 'usage', 'type', 'subtype', 'condition', 'energy', 'features', 'media'] as const
  ).reduce((sum, key) => sum + filter[key].length, 0)
  return (
    ranges +
    lists +
    (filter.q ? 1 : 0) +
    (filter.place ? 1 : 0) +
    (filter.bathroomsMin ? 1 : 0) +
    (filter.commissionFree ? 1 : 0) +
    (filter.hideReserved ? 1 : 0)
  )
}
