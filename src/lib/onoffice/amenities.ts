/**
 * Turns the onOffice equipment fields into an ordered, de-duplicated list of
 * amenity keys. The keys double as message keys under
 * `PropertyDetailPage.amenity.*`, so every key listed in `AMENITY_KEYS` needs a
 * translation in both `messages/de.json` and `messages/en.json`.
 *
 * Field names and permitted values were read from the live onOffice field
 * configuration (module `estate`) on 2026-11-22.
 */

export const AMENITY_KEYS = [
  'garden',
  'terrace',
  'balcony',
  'winterGarden',
  'garage',
  'parkingSpace',
  'carport',
  'undergroundGarage',
  'duplexParking',
  'multiStoryGarage',
  'otherParking',
  'electricGarageDoor',
  'basementFull',
  'basementPartial',
  'attic',
  'fittedKitchen',
  'openKitchen',
  'pantryKitchen',
  'guestToilet',
  'lift',
  'stepFreeEntrance',
  'liftToApartment',
  'rampAccess',
  'barrierFreeShower',
  'wideDoorways',
  'wheelchairAccessible',
  'underfloorHeating',
  'centralHeating',
  'oilCentralHeating',
  'gasHeating',
  'districtHeating',
  'heatPump',
  'airWaterHeatPump',
  'geothermal',
  'solar',
  'pelletHeating',
  'combinedHeatPower',
  'floorHeating',
  'stoveHeating',
  'storageHeating',
  'electricHeating',
  'fireplace',
  'sauna',
  'swimmingPool',
  'fibre',
  'cableInternet',
  'vdsl',
  'dsl',
  'cableSatTv',
  'bikeRoom',
] as const

export type AmenityKey = (typeof AMENITY_KEYS)[number]

export type EstateAmenity = {
  readonly key: AmenityKey
  /** Present only where a count adds information (e.g. "2 Garagen"). */
  readonly count?: number
}

type Elements = Record<string, unknown>

const TRUE_VALUES = new Set(['1', 'true', 'ja', 'yes'])

function flag(value: unknown) {
  return TRUE_VALUES.has(
    String(value ?? '')
      .trim()
      .toLowerCase(),
  )
}

function count(value: unknown): number {
  const parsed = Number(
    String(value ?? '')
      .trim()
      .replace(',', '.'),
  )
  return Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed) : 0
}

function values(value: unknown): readonly string[] {
  if (Array.isArray(value)) return value.filter((item): item is string => typeof item === 'string')
  return typeof value === 'string' && value.trim() ? [value.trim()] : []
}

function fromMap(value: unknown, map: Readonly<Record<string, AmenityKey>>): AmenityKey[] {
  return values(value).flatMap((item) => (map[item] ? [map[item]] : []))
}

const HEATING: Readonly<Record<string, AmenityKey>> = {
  fussboden: 'underfloorHeating',
  zentral: 'centralHeating',
  zentral_oel: 'oilCentralHeating',
  gas: 'gasHeating',
  fern: 'districtHeating',
  waermepumpe: 'heatPump',
  block: 'combinedHeatPower',
  etage: 'floorHeating',
  ofen: 'stoveHeating',
  nachtspeicherheizung: 'storageHeating',
  electricHeating: 'electricHeating',
  woodPelletHeating: 'pelletHeating',
  solarHeating: 'solar',
}

/** Only the energy sources that add something a buyer looks for. */
const FUEL: Readonly<Record<string, AmenityKey>> = {
  luftwp: 'airWaterHeatPump',
  erdwaerme: 'geothermal',
  solar: 'solar',
  pellet: 'pelletHeating',
}

const KITCHEN: Readonly<Record<string, AmenityKey>> = {
  ebk: 'fittedKitchen',
  offen: 'openKitchen',
  pantry: 'pantryKitchen',
}

const INTERNET: Readonly<Record<string, AmenityKey>> = {
  fiber: 'fibre',
  ftth: 'fibre',
  fttc: 'vdsl',
  vdsl: 'vdsl',
  cable: 'cableInternet',
  dsl: 'dsl',
  adsl: 'dsl',
  sdsl: 'dsl',
}

const ACCESSIBILITY: Readonly<Record<string, AmenityKey>> = {
  stepFreeEntrance: 'stepFreeEntrance',
  elevatorAccess: 'liftToApartment',
  rampAccess: 'rampAccess',
  barrierFreeShower: 'barrierFreeShower',
  wideDoorways: 'wideDoorways',
  meetsDin18040_2: 'wheelchairAccessible',
}

const PARKING: Readonly<Record<string, AmenityKey>> = {
  garage: 'garage',
  parkingSpace: 'parkingSpace',
  carport: 'carport',
  undergroundGarage: 'undergroundGarage',
  duplex: 'duplexParking',
  multiStoryGarage: 'multiStoryGarage',
  otherParkingLot: 'otherParking',
}

const BOOLEAN_AMENITIES: Readonly<Record<string, AmenityKey>> = {
  wintergarten: 'winterGarden',
  electricGarageDoor: 'electricGarageDoor',
  dachboden: 'attic',
  kamin: 'fireplace',
  sauna: 'sauna',
  swimmingpool: 'swimmingPool',
  kabel_sat_tv: 'cableSatTv',
  fahrradraum: 'bikeRoom',
}

/** onOffice field names this module reads — appended to the estate read request. */
export const AMENITY_FIELDS = [
  'gartennutzung',
  'terrasse',
  'anzahl_terrassen',
  'balkon',
  'anzahl_balkone',
  'multiParkingLot',
  'unterkellert',
  'kueche',
  'anzahl_sep_wc',
  'fahrstuhl',
  'accessibility',
  'heizungsart',
  'befeuerung',
  'internetAccessType',
  ...Object.keys(BOOLEAN_AMENITIES),
] as const

function parking(value: unknown): EstateAmenity[] {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return []
  return Object.entries(value as Record<string, unknown>).flatMap(([type, entry]) => {
    const key = PARKING[type]
    const amount = entry && typeof entry === 'object' ? count((entry as Elements).Count) : 0
    return key && amount > 0 ? [{ key, count: amount }] : []
  })
}

function withCount(key: AmenityKey, amount: number, present: boolean): EstateAmenity[] {
  if (amount > 0) return [{ key, count: amount }]
  return present ? [{ key }] : []
}

export function mapEstateAmenities(elements: Elements): readonly EstateAmenity[] {
  const fuel = fromMap(elements.befeuerung, FUEL)
  const rawHeating = fromMap(elements.heizungsart, HEATING)
  // Drop the generic label when a more specific one says the same thing:
  // "Luft-Wasser-Wärmepumpe"/"Erdwärme" over "Wärmepumpe", "Öl-Zentralheizung" over "Zentralheizung".
  const heating = rawHeating.filter(
    (key) =>
      (key !== 'heatPump' || !fuel.some((f) => f === 'airWaterHeatPump' || f === 'geothermal')) &&
      (key !== 'centralHeating' || !rawHeating.includes('oilCentralHeating')),
  )
  const basement = String(elements.unterkellert ?? '').toUpperCase()
  const toilets = count(elements.anzahl_sep_wc)

  const collected: EstateAmenity[] = [
    ...(flag(elements.gartennutzung) ? [{ key: 'garden' as const }] : []),
    ...withCount('terrace', count(elements.anzahl_terrassen), flag(elements.terrasse)),
    ...withCount('balcony', count(elements.anzahl_balkone), flag(elements.balkon)),
    ...parking(elements.multiParkingLot),
    ...(basement === 'JA' ? [{ key: 'basementFull' as const }] : []),
    ...(basement === 'TEIL' ? [{ key: 'basementPartial' as const }] : []),
    ...fromMap(elements.kueche, KITCHEN).map((key) => ({ key })),
    ...(toilets > 0 ? [{ key: 'guestToilet' as const, count: toilets }] : []),
    ...(values(elements.fahrstuhl).includes('personen') ? [{ key: 'lift' as const }] : []),
    ...fromMap(elements.accessibility, ACCESSIBILITY).map((key) => ({ key })),
    ...heating.map((key) => ({ key })),
    ...fuel.map((key) => ({ key })),
    ...fromMap(elements.internetAccessType, INTERNET).map((key) => ({ key })),
    ...Object.entries(BOOLEAN_AMENITIES).flatMap(([field, key]) =>
      flag(elements[field]) ? [{ key }] : [],
    ),
  ]

  const order = new Map<AmenityKey, number>(AMENITY_KEYS.map((key, index) => [key, index]))
  const unique = new Map<AmenityKey, EstateAmenity>()
  for (const amenity of collected) if (!unique.has(amenity.key)) unique.set(amenity.key, amenity)
  return [...unique.values()].sort((a, b) => order.get(a.key)! - order.get(b.key)!)
}
