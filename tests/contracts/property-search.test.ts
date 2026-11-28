import { describe, expect, it } from 'vitest'
import type { EstateListing } from '@/lib/onoffice/types'
import { labelOf } from '@/components/site/property-search/option-labels'
import { buildFacets } from '@/lib/property-search/facets'
import {
  EMPTY_FILTER,
  countActiveFilters,
  parseEstateFilter,
  searchEstates,
  serializeEstateFilter,
  type EstateFilter,
} from '@/lib/property-search/filter'
import {
  buildPlaces,
  distanceKm,
  placeKey,
  priceLabelKey,
  toSearchableEstate,
} from '@/lib/property-search/model'

function listing(overrides: Partial<EstateListing> & { id: string }): EstateListing {
  return {
    externalId: `IM-${overrides.id}`,
    slug: `im-${overrides.id}`,
    title: 'IMMONATION! Objekt',
    location: 'Nürnberg',
    postalCode: '90429',
    propertyType: 'wohnung',
    status: 'available',
    description: '',
    images: [],
    marketingType: 'kauf',
    usageType: 'wohnen',
    ...overrides,
  }
}

const LISTINGS: EstateListing[] = [
  listing({
    id: '1',
    title: 'Dachgeschosswohnung mit Balkon',
    propertySubtype: 'dachgeschoss',
    price: 329_000,
    livingArea: 98,
    rooms: 4,
    bathrooms: 1,
    constructionYear: 1965,
    condition: 'gepflegt',
    amenities: [{ key: 'balcony' }, { key: 'basementPartial' }],
    approximateGeo: { lat: 49.46, lng: 11.04 },
  }),
  listing({
    id: '2',
    location: 'Fürth',
    postalCode: '90766',
    propertyType: 'haus',
    propertySubtype: 'doppelhaushaelfte',
    price: 619_000,
    livingArea: 156,
    plotArea: 433,
    rooms: 5.5,
    bathrooms: 2,
    constructionYear: 2005,
    condition: 'modernisiert',
    status: 'reserved',
    amenities: [{ key: 'garden' }, { key: 'basementFull' }, { key: 'garage', count: 1 }],
    approximateGeo: { lat: 49.48, lng: 10.95 },
  }),
  listing({
    id: '3',
    location: 'Erlangen',
    postalCode: '91052',
    propertyType: 'grundstueck',
    plotArea: 953,
    approximateGeo: { lat: 49.59, lng: 11.03 },
  }),
]

const ITEMS = LISTINGS.map(toSearchableEstate)
const PLACES = buildPlaces(LISTINGS)
const filter = (overrides: Partial<EstateFilter>): EstateFilter => ({
  ...EMPTY_FILTER,
  ...overrides,
})
const ids = (f: EstateFilter) => searchEstates(ITEMS, f, PLACES).map((item) => item.id)

describe('property search — URL parsing', () => {
  it('keeps only catalogue values and drops everything else', () => {
    const parsed = parseEstateFilter(
      new URLSearchParams(
        'type=haus,villa_xyz,haus&marketing=kauf,lease&features=garden,unicorn&radius=7&sort=evil&priceMax=abc&roomsMin=3&place=../etc',
      ),
    )
    expect(parsed.type).toEqual(['haus'])
    expect(parsed.marketing).toEqual(['kauf'])
    expect(parsed.features).toEqual(['garden'])
    expect(parsed.radius).toBeUndefined()
    expect(parsed.sort).toBe('newest')
    expect(parsed.price).toEqual({})
    expect(parsed.rooms).toEqual({ min: 3 })
    expect(parsed.place).toBeUndefined()
  })

  it('swaps a reversed range instead of matching nothing', () => {
    expect(parseEstateFilter({ priceMin: '500000', priceMax: '200000' }).price).toEqual({
      min: 200_000,
      max: 500_000,
    })
  })

  it('round-trips through the URL and omits defaults', () => {
    const original = filter({
      q: 'balkon',
      place: 'fuerth',
      radius: 10,
      type: ['haus', 'wohnung'],
      price: { max: 600_000 },
      features: ['garden'],
      hideReserved: true,
      sort: 'priceAsc',
    })
    const params = serializeEstateFilter(original)
    expect(parseEstateFilter(params)).toEqual(original)
    expect(serializeEstateFilter(EMPTY_FILTER).toString()).toBe('')
  })
})

describe('property search — matching', () => {
  it('matches free text across title, place and postcode, ignoring umlauts', () => {
    expect(ids(filter({ q: 'fürth' }))).toEqual(['2'])
    expect(ids(filter({ q: 'FUERTH' }))).toEqual(['2'])
    expect(ids(filter({ q: '91052' }))).toEqual(['3'])
    expect(ids(filter({ q: 'balkon dachgeschoss' }))).toEqual(['1'])
  })

  it('excludes listings without a value once a range is set (price on request)', () => {
    expect(ids(filter({ price: { max: 700_000 } }))).toEqual(['1', '2'])
    expect(ids(filter({ rooms: { min: 5 } }))).toEqual(['2'])
  })

  it('treats a zero price or year as unknown, not as a value', () => {
    const onRequest = toSearchableEstate(listing({ id: '8', price: 0, constructionYear: 0 }), 8)
    expect(onRequest.price).toBeUndefined()
    expect(onRequest.constructionYear).toBeUndefined()
    expect(buildFacets([...ITEMS, onRequest], EMPTY_FILTER, PLACES).price?.min).toBe(329_000)
  })

  it('groups exposé amenities into buyer features', () => {
    expect(ids(filter({ features: ['basement'] }))).toEqual(['1', '2'])
    expect(ids(filter({ features: ['basement', 'garden'] }))).toEqual(['2'])
    expect(ids(filter({ features: ['parking'] }))).toEqual(['2'])
  })

  it('searches a radius around a known place', () => {
    expect(ids(filter({ place: 'nuernberg' }))).toEqual(['1'])
    expect(ids(filter({ place: 'nuernberg', radius: 10 }))).toEqual(['1', '2'])
    expect(ids(filter({ place: 'nuernberg', radius: 25 }))).toEqual(['1', '2', '3'])
  })

  it('hides reserved listings on request and sorts with unknown prices last', () => {
    expect(ids(filter({ hideReserved: true }))).toEqual(['1', '3'])
    expect(ids(filter({ sort: 'priceDesc' }))).toEqual(['2', '1', '3'])
    expect(ids(filter({ sort: 'priceAsc' }))).toEqual(['1', '2', '3'])
  })

  it('counts active filters for the badge, not the sort order', () => {
    expect(countActiveFilters(filter({ sort: 'priceAsc' }))).toBe(0)
    expect(countActiveFilters(filter({ type: ['haus'], price: { max: 1 }, q: 'x' }))).toBe(3)
  })
})

describe('property search — facets', () => {
  it('shows every value some listing has and hides values none has', () => {
    const facets = buildFacets(ITEMS, EMPTY_FILTER, PLACES)
    // Every listing is a residential purchase: a lone option is no choice, so marketing and
    // usage are hidden. No listing has media, so that section stays hidden too.
    expect(facets.marketing).toEqual([])
    expect(facets.usage).toEqual([])
    expect(facets.media).toEqual([])
    expect(facets.type.map((option) => option.key)).toEqual(['haus', 'wohnung', 'grundstueck'])
    expect(facets.features.map((option) => option.key)).toEqual([
      'garden',
      'balcony',
      'basement',
      'garage',
      'parking',
    ])
    expect(facets.price).toEqual({ min: 329_000, max: 619_000 })
    expect(facets.hideReserved).toBe(2)
    expect(facets.commissionFree).toBeUndefined()
  })

  it('keeps a lone option visible once it is selected, so it can be cleared', () => {
    const facets = buildFacets(ITEMS, filter({ usage: ['wohnen'] }), PLACES)
    expect(facets.usage).toEqual([{ key: 'wohnen', count: 3 }])
  })

  it('hides "hide reserved" until a listing is reserved', () => {
    const available = ITEMS.filter((item) => !item.reserved)
    expect(buildFacets(available, EMPTY_FILTER, PLACES).hideReserved).toBeUndefined()
  })

  it('counts each option against the other active filters', () => {
    const facets = buildFacets(ITEMS, filter({ type: ['wohnung'] }), PLACES)
    expect(facets.type.find((option) => option.key === 'haus')?.count).toBe(1)
    expect(facets.features.find((option) => option.key === 'garden')?.count).toBe(0)
  })

  it('becomes ready for rentals the moment one appears', () => {
    const rental = listing({ id: '9', marketingType: 'miete', coldRent: 1_250, livingArea: 80 })
    const items = [...LISTINGS, rental].map(toSearchableEstate)
    const facets = buildFacets(items, EMPTY_FILTER, buildPlaces([...LISTINGS, rental]))
    expect(facets.marketing.map((option) => option.key)).toEqual(['kauf', 'miete'])
    expect(items.at(-1)?.price).toBe(1_250)
  })

  it('keeps a selected option visible so it can be removed', () => {
    const facets = buildFacets(ITEMS, filter({ media: ['video'] }), PLACES)
    expect(facets.media).toEqual([{ key: 'video', count: 0 }])
  })
})

describe('property search — places', () => {
  it('derives place keys and centroids from the listings', () => {
    expect(placeKey('Forchheim / Buckenhofen')).toBe('forchheim-buckenhofen')
    expect(PLACES.map((place) => place.key)).toEqual(['erlangen', 'fuerth', 'nuernberg'])
    expect(distanceKm({ lat: 49.46, lng: 11.04 }, { lat: 49.48, lng: 10.95 })).toBeCloseTo(6.9, 0)
  })
})

describe('property search — review fixes', () => {
  it('reads labels as own keys only', () => {
    const labels = { villa: 'Villa' }
    expect(labelOf(labels, 'villa')).toBe('Villa')
    expect(labelOf(labels, '__proto__')).toBe('__proto__')
    expect(labelOf(labels, 'constructor')).toBe('constructor')
  })

  it('never resolves prototype members as a subtype', () => {
    expect(
      parseEstateFilter(new URLSearchParams('subtype=__proto__,constructor,toString,villa'))
        .subtype,
    ).toEqual(['villa'])
  })

  it('counts places with the active radius, like the results', () => {
    const facets = buildFacets(ITEMS, filter({ place: 'nuernberg', radius: 10 }), PLACES)
    const fuerth = facets.places.find((place) => place.key === 'fuerth')
    expect(fuerth?.matches).toBe(ids(filter({ place: 'fuerth', radius: 10 })).length)
  })

  it('keeps a URL bathroom threshold selectable so it can be cleared', () => {
    const facets = buildFacets(ITEMS, filter({ bathroomsMin: 4 }), PLACES)
    expect(facets.bathrooms.map((option) => option.key)).toContain('4')
  })

  it('never mixes monthly rents with purchase prices', () => {
    const rental = listing({ id: '9', marketingType: 'miete', coldRent: 1_250, livingArea: 80 })
    const items = [...LISTINGS, rental].map(toSearchableEstate)
    const places = buildPlaces([...LISTINGS, rental])
    // Mixed inventory, no marketing chosen: no shared price control.
    expect(buildFacets(items, EMPTY_FILTER, places).price).toBeUndefined()
    const rentOnly = buildFacets(items, filter({ marketing: ['miete'] }), places)
    expect(rentOnly.price).toEqual({ min: 1_250, max: 1_250 })
    expect(rentOnly.priceIsRent).toBe(true)
    // Purchases sort before rentals, so a rent is never "the cheapest purchase".
    expect(searchEstates(items, filter({ sort: 'priceAsc' }), places).map((i) => i.id)).toEqual([
      '1',
      '2',
      '3',
      '9',
    ])
  })

  it('applies an active price range only to listings on the price basis', () => {
    const rental = listing({ id: '9', marketingType: 'miete', coldRent: 1_250, livingArea: 80 })
    const items = [...LISTINGS, rental].map(toSearchableEstate)
    const places = buildPlaces([...LISTINGS, rental])
    const capped = filter({ price: { max: 400_000 } })
    // Purchases are capped; the rent is not compared with a purchase price.
    expect(searchEstates(items, capped, places).map((i) => i.id)).toEqual(['1', '9'])
    // The active range keeps its control so it can be cleared.
    expect(buildFacets(items, capped, places).price).toEqual({ min: 329_000, max: 619_000 })
    // Choosing rent switches the basis: now the cap speaks about the monthly rent.
    const rentCap = filter({ marketing: ['miete'], price: { max: 1_000 } })
    expect(searchEstates(items, rentCap, places)).toEqual([])
  })

  it('labels the rent by the field that supplied it', () => {
    expect(priceLabelKey(listing({ id: 'a', marketingType: 'miete', warmRent: 900 }))).toBe(
      'warmRent',
    )
    expect(priceLabelKey(listing({ id: 'b', marketingType: 'miete', coldRent: 700 }))).toBe(
      'coldRent',
    )
    expect(priceLabelKey(listing({ id: 'c' }))).toBe('purchasePrice')
  })
})
