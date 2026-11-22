/**
 * Field model of the Suchauftrag form (`/suchauftrag`). The client submits stable keys; the
 * server validates them here and resolves them to the German labels staff read in onOffice,
 * independent of the visitor's locale.
 *
 * Today the request lands in onOffice as a lead with one note line per criterion. A real
 * onOffice Suchprofil (search criteria linked to the address) is an open TODO — see `TODO.md`,
 * "Production data and conversions".
 */

import { isSpamName, isSpamText } from './content-filter'
import { parseContactIdentity } from './contact-identity'

export const SEARCH_PROPERTY_TYPES = {
  house: 'Haus',
  apartment: 'Wohnung',
  'multi-family': 'Mehrfamilienhaus',
  land: 'Grundstück',
} as const

export const SEARCH_CITIES = {
  nuernberg: 'Nürnberg',
  fuerth: 'Fürth',
  erlangen: 'Erlangen',
  zirndorf: 'Zirndorf',
  schwabach: 'Schwabach',
  umland: 'Umland (Landkreise)',
} as const

export const SEARCH_USAGES = {
  'owner-occupied': 'Eigennutzung',
  investment: 'Kapitalanlage',
  both: 'Beides denkbar',
} as const

export const SEARCH_FINANCING = {
  checked: 'Finanzierung bestätigt',
  equity: 'Eigenkapital vorhanden, Finanzierung noch offen',
  cash: 'Barkauf',
  open: 'Noch offen / Beratung gewünscht',
} as const

export type SearchPropertyType = keyof typeof SEARCH_PROPERTY_TYPES
export type SearchCity = keyof typeof SEARCH_CITIES
export type SearchUsage = keyof typeof SEARCH_USAGES
export type SearchFinancing = keyof typeof SEARCH_FINANCING

export const SEARCH_PROPERTY_TYPE_KEYS = Object.keys(SEARCH_PROPERTY_TYPES) as SearchPropertyType[]
export const SEARCH_CITY_KEYS = Object.keys(SEARCH_CITIES) as SearchCity[]
export const SEARCH_USAGE_KEYS = Object.keys(SEARCH_USAGES) as SearchUsage[]
export const SEARCH_FINANCING_KEYS = Object.keys(SEARCH_FINANCING) as SearchFinancing[]

export const SEARCH_LIMITS = {
  budget: { min: 10_000, max: 20_000_000 },
  area: { min: 10, max: 10_000 },
  rooms: { min: 1, max: 20 },
} as const

export type SearchRequest = {
  locale: 'de' | 'en'
  propertyTypes: SearchPropertyType[]
  cities: SearchCity[]
  districts: string
  budgetMax: number
  areaMin?: number
  roomsMin?: number
  usage: SearchUsage
  financing: SearchFinancing
  identity: NonNullable<ReturnType<typeof parseContactIdentity>>
  email: string
  phone: string
  message: string
}

function text(value: unknown, maxLength: number) {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : ''
}

function keysOf<K extends string>(value: unknown, allowed: Record<K, string>): K[] | null {
  if (!Array.isArray(value)) return null
  const keys = [...new Set(value)]
  return keys.every((key) => typeof key === 'string' && Object.hasOwn(allowed, key))
    ? (keys as K[])
    : null
}

function keyOf<K extends string>(value: unknown, allowed: Record<K, string>): K | null {
  return typeof value === 'string' && Object.hasOwn(allowed, value) ? (value as K) : null
}

/** `undefined` for an empty optional field, `null` for a value outside the limits. */
function wholeNumber(value: unknown, limits: { min: number; max: number }) {
  if (value === undefined || value === null || value === '') return undefined
  const number = typeof value === 'number' ? value : Number(value)
  if (!Number.isFinite(number)) return null
  const rounded = Math.round(number)
  return rounded >= limits.min && rounded <= limits.max ? rounded : null
}

function validEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

/** Validates a raw request body. Returns `null` when any field is missing or out of range. */
export function parseSearchRequest(input: Record<string, unknown>): SearchRequest | null {
  const propertyTypes = keysOf(input.propertyTypes, SEARCH_PROPERTY_TYPES)
  const cities = keysOf(input.cities, SEARCH_CITIES)
  const districts = text(input.districts, 300)
  const budgetMax = wholeNumber(input.budgetMax, SEARCH_LIMITS.budget)
  const areaMin = wholeNumber(input.areaMin, SEARCH_LIMITS.area)
  const roomsMin = wholeNumber(input.roomsMin, SEARCH_LIMITS.rooms)
  const usage = keyOf(input.usage, SEARCH_USAGES)
  const financing = keyOf(input.financing, SEARCH_FINANCING)
  const identity = parseContactIdentity(input)
  const email = text(input.email, 254).toLowerCase()
  const message = text(input.message, 2000)

  if (
    !identity ||
    isSpamName(districts) ||
    isSpamText(message) ||
    !propertyTypes?.length ||
    !cities ||
    (cities.length === 0 && !districts) ||
    budgetMax === undefined ||
    budgetMax === null ||
    areaMin === null ||
    roomsMin === null ||
    !usage ||
    !financing ||
    !validEmail(email) ||
    input.privacy !== true
  ) {
    return null
  }

  return {
    locale: input.locale === 'en' ? 'en' : 'de',
    propertyTypes,
    cities,
    districts,
    budgetMax,
    ...(areaMin === undefined ? {} : { areaMin }),
    ...(roomsMin === undefined ? {} : { roomsMin }),
    usage,
    financing,
    identity,
    email,
    phone: text(input.phone, 40),
    message,
  }
}

const EURO = new Intl.NumberFormat('de-DE', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
})

/** The note lines written to onOffice — German, one line per criterion. */
export function searchRequestNotes(request: SearchRequest): Record<string, string> {
  return {
    Kennzeichnung: 'SUCHAUFTRAG',
    Objektart: request.propertyTypes.map((key) => SEARCH_PROPERTY_TYPES[key]).join(', '),
    ...(request.cities.length
      ? { Orte: request.cities.map((key) => SEARCH_CITIES[key]).join(', ') }
      : {}),
    ...(request.districts ? { Stadtteile: request.districts } : {}),
    'Budget bis': EURO.format(request.budgetMax),
    ...(request.areaMin === undefined ? {} : { 'Fläche ab': `${request.areaMin} m²` }),
    ...(request.roomsMin === undefined ? {} : { 'Zimmer ab': String(request.roomsMin) }),
    Nutzung: SEARCH_USAGES[request.usage],
    Finanzierung: SEARCH_FINANCING[request.financing],
    ...(request.message ? { Nachricht: request.message } : {}),
  }
}
