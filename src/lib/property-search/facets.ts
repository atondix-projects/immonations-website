import {
  CONDITIONS,
  ENERGY_CLASSES,
  MARKETING_TYPES,
  MEDIA_TYPES,
  PROPERTY_TYPES,
  SEARCH_FEATURE_KEYS,
  USAGE_TYPES,
} from './catalogue'
import {
  matchesFilter,
  matchesPlace,
  priceBasisOf,
  type Dimension,
  type EstateFilter,
} from './filter'
import { isRental, type SearchPlace, type SearchableEstate } from './model'

/** `count` = matches if this option were added, given every *other* active filter. */
export type OptionFacet = { readonly key: string; readonly count: number }
export type RangeBounds = { readonly min: number; readonly max: number }

/**
 * What the UI may offer right now. An empty list or `undefined` means "hide this control":
 * no listing carries that value at all, or a single-value dimension (type, marketing, …)
 * has only one value and so offers no choice. Options the *other* filters rule out come
 * back with `count: 0` and are rendered disabled, never removed.
 */
export type SearchFacets = {
  readonly total: number
  readonly places: readonly (SearchPlace & { readonly matches: number })[]
  readonly radius: boolean
  readonly marketing: readonly OptionFacet[]
  readonly usage: readonly OptionFacet[]
  readonly type: readonly OptionFacet[]
  readonly subtype: readonly OptionFacet[]
  readonly condition: readonly OptionFacet[]
  readonly energy: readonly OptionFacet[]
  readonly features: readonly OptionFacet[]
  readonly media: readonly OptionFacet[]
  readonly bathrooms: readonly OptionFacet[]
  readonly price?: RangeBounds
  /** The price control is about monthly rent, not purchase price. */
  readonly priceIsRent: boolean
  readonly area?: RangeBounds
  readonly plot?: RangeBounds
  readonly rooms?: RangeBounds
  readonly year?: RangeBounds
  readonly commissionFree?: number
  readonly hideReserved?: number
}

type Context = {
  readonly items: readonly SearchableEstate[]
  readonly filter: EstateFilter
  readonly places: readonly SearchPlace[]
  readonly rentBasis: boolean
}

function countWhere(
  { items, filter, places, rentBasis }: Context,
  dimension: Dimension,
  test: (item: SearchableEstate) => boolean,
) {
  return items.filter(
    (item) => test(item) && matchesFilter(item, filter, places, dimension, rentBasis),
  ).length
}

/**
 * Single-value dimensions (type, condition, …): an option shows when some listing has it.
 * A lone option is no choice, so the dimension is hidden — unless the visitor already
 * selected something (e.g. from the URL), which must stay visible so it can be cleared.
 */
function singleValueFacet(
  context: Context,
  dimension: Dimension,
  order: readonly string[] | null,
  valueOf: (item: SearchableEstate) => string | undefined,
  selected: readonly string[],
): OptionFacet[] {
  const totals = new Map<string, number>()
  for (const item of context.items) {
    const value = valueOf(item)
    if (value) totals.set(value, (totals.get(value) ?? 0) + 1)
  }
  const keys = order
    ? order.filter((key) => totals.has(key) || selected.includes(key))
    : [...new Set([...totals.keys(), ...selected])].sort(
        (a, b) => (totals.get(b) ?? 0) - (totals.get(a) ?? 0) || a.localeCompare(b),
      )
  if (keys.length < 2 && selected.length === 0) return []
  return keys.map((key) => ({
    key,
    count: countWhere(context, dimension, (item) => valueOf(item) === key),
  }))
}

/** Multi-value flags (features, media): show a flag when at least one listing has it. */
function flagFacet(
  context: Context,
  dimension: Dimension,
  order: readonly string[],
  has: (item: SearchableEstate, key: string) => boolean,
  selected: readonly string[],
): OptionFacet[] {
  return order
    .filter((key) => selected.includes(key) || context.items.some((item) => has(item, key)))
    .map((key) => ({
      key,
      count: countWhere(
        context,
        dimension,
        (item) => has(item, key) && selected.every((other) => has(item, other)),
      ),
    }))
}

function bounds(
  items: readonly SearchableEstate[],
  valueOf: (item: SearchableEstate) => number | undefined,
  active: boolean,
): RangeBounds | undefined {
  const values = items.map(valueOf).filter((value): value is number => value !== undefined)
  // An active range stays editable even if the listing that carried the value has gone.
  if (values.length === 0) return active ? { min: 0, max: 0 } : undefined
  return { min: Math.min(...values), max: Math.max(...values) }
}

function isActive(range: { min?: number; max?: number }) {
  return range.min !== undefined || range.max !== undefined
}

/** `exists` decides visibility (does any listing carry the trait?), `test` the count. */
function booleanFacet(
  context: Context,
  dimension: Dimension,
  test: (item: SearchableEstate) => boolean,
  exists: boolean,
  active: boolean,
): number | undefined {
  if (!active && !exists) return undefined
  return countWhere(context, dimension, test)
}

export function buildFacets(
  items: readonly SearchableEstate[],
  filter: EstateFilter,
  places: readonly SearchPlace[],
): SearchFacets {
  const rentBasis = priceBasisOf(items, filter)
  const context: Context = { items, filter, places, rentBasis }
  const placeFacets =
    places.length > 0 || filter.place
      ? places.map((place) => ({
          ...place,
          // Same rule as the results, radius included, so the number matches what a click shows.
          matches: countWhere(context, 'place', (item) =>
            matchesPlace(item, { ...filter, place: place.key }, places),
          ),
        }))
      : []
  const bathroomThresholds = [
    ...new Set([
      ...[1, 2, 3, 4, 5].filter((min) => items.some((item) => (item.bathrooms ?? 0) >= min)),
      // A value from the URL keeps its button, so it can be seen and cleared.
      ...(filter.bathroomsMin ? [filter.bathroomsMin] : []),
    ]),
  ].sort((a, b) => a - b)
  // Rents and purchase prices share no scale: offer the price control only when one basis is
  // in play (the inventory has one, or the visitor picked one) — or a range is already set.
  const singleBasis =
    new Set(filter.marketing.map(isRental)).size === 1 ||
    new Set(items.map((item) => isRental(item.marketing))).size <= 1
  const priceItems =
    singleBasis || isActive(filter.price)
      ? items.filter((item) => isRental(item.marketing) === rentBasis)
      : []

  return {
    total: items.length,
    places: placeFacets,
    radius: places.filter((place) => place.geo).length > 1,
    marketing: singleValueFacet(
      context,
      'marketing',
      MARKETING_TYPES,
      (i) => i.marketing,
      filter.marketing,
    ),
    usage: singleValueFacet(context, 'usage', USAGE_TYPES, (i) => i.usage, filter.usage),
    type: singleValueFacet(context, 'type', PROPERTY_TYPES, (i) => i.type, filter.type),
    subtype: singleValueFacet(context, 'subtype', null, (i) => i.subtype, filter.subtype),
    condition: singleValueFacet(
      context,
      'condition',
      CONDITIONS,
      (i) => i.condition,
      filter.condition,
    ),
    energy: singleValueFacet(
      context,
      'energy',
      ENERGY_CLASSES,
      (i) => i.energyClass,
      filter.energy,
    ),
    features: flagFacet(
      context,
      'features',
      SEARCH_FEATURE_KEYS,
      (item, key) => (item.features as readonly string[]).includes(key),
      filter.features,
    ),
    media: flagFacet(
      context,
      'media',
      MEDIA_TYPES,
      (item, key) => (item.media as readonly string[]).includes(key),
      filter.media,
    ),
    // A single threshold next to "any" is no real choice either.
    bathrooms:
      bathroomThresholds.length > 1 || filter.bathroomsMin
        ? bathroomThresholds.map((min) => ({
            key: String(min),
            count: countWhere(context, 'bathrooms', (item) => (item.bathrooms ?? 0) >= min),
          }))
        : [],
    price: bounds(priceItems, (item) => item.price, isActive(filter.price)),
    priceIsRent: rentBasis,
    area: bounds(items, (item) => item.livingArea, isActive(filter.area)),
    plot: bounds(items, (item) => item.plotArea, isActive(filter.plot)),
    rooms: bounds(items, (item) => item.rooms, isActive(filter.rooms)),
    year: bounds(items, (item) => item.constructionYear, isActive(filter.year)),
    commissionFree: booleanFacet(
      context,
      'commissionFree',
      (i) => i.commissionFree,
      items.some((i) => i.commissionFree),
      filter.commissionFree,
    ),
    // "Hide reserved" only means something once a listing is reserved.
    hideReserved: booleanFacet(
      context,
      'hideReserved',
      (i) => !i.reserved,
      items.some((i) => i.reserved),
      filter.hideReserved,
    ),
  }
}
