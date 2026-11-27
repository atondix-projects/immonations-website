import type { AmenityKey } from '@/lib/onoffice/amenities'
import type { EstateMedia } from '@/lib/onoffice/types'

/**
 * Every value the search understands. The lists mirror the onOffice field configuration
 * (module `estate`, read 2026-11-27), so a future rent or commercial listing becomes
 * filterable without code changes. The UI only shows the options the current inventory
 * can actually narrow down — see `facets.ts`.
 *
 * Each key needs a label under `PropertySearch.<group>.<key>` in both message files.
 */
export const MARKETING_TYPES = ['kauf', 'miete', 'pacht', 'erbpacht'] as const

export const USAGE_TYPES = [
  'wohnen',
  'gewerbe',
  'anlage',
  'waz',
  'mixed',
  'office',
  'industry',
] as const

export const PROPERTY_TYPES = [
  'haus',
  'wohnung',
  'grundstueck',
  'zimmer',
  'buero_praxen',
  'einzelhandel',
  'gastgewerbe',
  'hallen_lager_prod',
  'land_und_forstwirtschaft',
  'freizeitimmbilien_gewerblich',
  'sonstige',
] as const

export const CONDITIONS = [
  'erstbezug',
  'neuwertig',
  'erstbezug_nach_sanierung',
  'vollstaendig_renoviert',
  'saniert',
  'modernisiert',
  'gepflegt',
  'renovierungsbeduerftig',
  'nach_vereinbarung',
  'projektiert',
  'rohbau',
  'entkernt',
  'baufaellig',
  'abrissobjekt',
] as const

export const ENERGY_CLASSES = ['A+', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'] as const

export const MEDIA_TYPES = [
  'floorPlan',
  'video',
  'virtualTour',
] as const satisfies readonly EstateMedia[]

/**
 * Buyer-facing features. One feature can stand for several exposé amenities, e.g. "Keller"
 * matches a full or a partial basement.
 */
export const SEARCH_FEATURES = {
  garden: ['garden'],
  balcony: ['balcony'],
  terrace: ['terrace'],
  winterGarden: ['winterGarden'],
  basement: ['basementFull', 'basementPartial'],
  attic: ['attic'],
  fittedKitchen: ['fittedKitchen'],
  openKitchen: ['openKitchen'],
  guestToilet: ['guestToilet'],
  lift: ['lift', 'liftToApartment'],
  stepFree: ['stepFreeEntrance', 'rampAccess', 'barrierFreeShower', 'wheelchairAccessible'],
  garage: ['garage', 'undergroundGarage', 'duplexParking', 'multiStoryGarage'],
  parking: [
    'garage',
    'parkingSpace',
    'carport',
    'undergroundGarage',
    'duplexParking',
    'multiStoryGarage',
    'otherParking',
  ],
  fireplace: ['fireplace'],
  sauna: ['sauna'],
  swimmingPool: ['swimmingPool'],
  underfloorHeating: ['underfloorHeating'],
  heatPump: ['heatPump', 'airWaterHeatPump', 'geothermal'],
  solar: ['solar'],
  fibre: ['fibre'],
  bikeRoom: ['bikeRoom'],
} as const satisfies Record<string, readonly AmenityKey[]>

export type SearchFeature = keyof typeof SEARCH_FEATURES
export const SEARCH_FEATURE_KEYS = Object.keys(SEARCH_FEATURES) as SearchFeature[]

export const SORT_KEYS = ['newest', 'priceAsc', 'priceDesc', 'areaDesc', 'pricePerSqmAsc'] as const
export type SortKey = (typeof SORT_KEYS)[number]

export const RADIUS_KM = [5, 10, 25, 50] as const

/** onOffice `objekttyp` is open-ended (≈150 values); accept any well-formed key. */
export const SUBTYPE_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_-]{0,47}$/
