import { createHmac } from 'node:crypto'
import { AMENITY_FIELDS, mapEstateAmenities } from './amenities'
import { formatOnOfficeLeadNote } from './lead-note'
import type {
  EstateListing,
  EstateMedia,
  EstateStatus,
  LeadReceipt,
  OnOfficeLeadAttachment,
  OnOfficeLeadInput,
  OnOfficeProvider,
} from './types'

const READ_ACTION = 'urn:onoffice-de-ns:smart:2.5:smartml:action:read'
const CREATE_ACTION = 'urn:onoffice-de-ns:smart:2.5:smartml:action:create'
const GET_ACTION = 'urn:onoffice-de-ns:smart:2.5:smartml:action:get'
const DO_ACTION = 'urn:onoffice-de-ns:smart:2.5:smartml:action:do'
const IMMONATION_ADDRESS_NOTES_FIELD = 'ind_1968_Feld_adressen0'
/** onOffice caps a read at 500 records; pages of 100 keep each response small. */
const ESTATE_PAGE_SIZE = 100
const ESTATE_MAX_RECORDS = 1_000
const PHOTO_CATEGORIES = ['Titelbild', 'Foto', 'Foto_gross'] as const
const MEDIA_CATEGORIES: Readonly<Record<string, EstateMedia>> = {
  Grundriss: 'floorPlan',
  'Film-Link': 'video',
  'Ogulo-Link': 'virtualTour',
  'Objekt-Link': 'virtualTour',
}

type ProviderConfig = {
  token: string
  secret: string
  apiUrl: string
}

type RawRecord = {
  id: string | number
  elements?: Record<string, unknown> | Record<string, unknown>[]
}

type ApiResult = {
  status?: { errorcode?: number; message?: string }
  data?: { records?: RawRecord[] }
}

type ApiResponse = {
  status?: { errorcode?: number; message?: string }
  response?: { results?: ApiResult[] }
}

export class OnOfficeProviderError extends Error {
  constructor(
    readonly code: 'not_configured' | 'provider_error',
    message: string,
  ) {
    super(message)
    this.name = 'OnOfficeProviderError'
  }
}

export function createOnOfficeHmac(input: {
  timestamp: number
  token: string
  secret: string
  resourceType: string
  actionId: string
}) {
  return createHmac('sha256', input.secret)
    .update(`${input.timestamp}${input.token}${input.resourceType}${input.actionId}`)
    .digest('base64')
}

function text(value: unknown): string {
  if (typeof value === 'string') return value.trim()
  if (typeof value === 'number') return String(value)
  return ''
}

function number(value: unknown): number | undefined {
  const normalized = text(value).replace(',', '.')
  if (!normalized) return undefined
  const parsed = Number(normalized)
  return Number.isFinite(parsed) ? parsed : undefined
}

function modernisationYear(value: unknown): number | undefined {
  const year = Number(text(value))
  return Number.isInteger(year) && year >= 1800 && year <= 2100 ? year : undefined
}

function flagValue(value: unknown): boolean {
  return ['1', 'true', 'ja', 'yes'].includes(text(value).toLowerCase())
}

/** Two decimals ≈ 1 km: enough for a radius search, never an address. */
function approximateGeo(lat: unknown, lng: unknown): EstateListing['approximateGeo'] {
  const latitude = number(lat)
  const longitude = number(lng)
  if (latitude === undefined || longitude === undefined) return undefined
  if (Math.abs(latitude) > 90 || Math.abs(longitude) > 180) return undefined
  if (latitude === 0 && longitude === 0) return undefined
  return { lat: Math.round(latitude * 100) / 100, lng: Math.round(longitude * 100) / 100 }
}

function slugPart(value: string) {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

function estateStatus(elements: Record<string, unknown>): EstateStatus | null {
  const status = text(elements.status).toLowerCase()
  if (!['1', 'aktiv', 'active', 'veroeffentlicht', 'veröffentlicht'].includes(status)) return null
  // Defense in depth: never trust only the upstream publication filter.
  const published = text(elements.veroeffentlichen).toLowerCase()
  const sold = text(elements.verkauft).toLowerCase()
  if (!['1', 'true', 'ja', 'yes'].includes(published)) return null
  if (!['0', 'false', 'nein', 'no'].includes(sold)) return null
  const reserved = text(elements.reserviert).toLowerCase()
  return ['1', 'true', 'ja', 'yes'].includes(reserved) ? 'reserved' : 'available'
}

export function mapOnOfficeEstate(record: RawRecord): EstateListing | null {
  if (
    !/^\d+$/.test(String(record.id)) ||
    Number(record.id) <= 0 ||
    !Number.isSafeInteger(Number(record.id))
  )
    return null
  if (Array.isArray(record.elements)) return null
  const elements = record.elements ?? {}
  const status = estateStatus(elements)
  if (!status) return null

  const id = String(record.id)
  const externalId = text(elements.objektnr_extern) || id
  const title = text(elements.objekttitel) || 'Immobilienangebot'
  const location = text(elements.ort)

  return {
    id,
    externalId,
    slug: `${slugPart(externalId) || 'objekt'}-${id}`,
    title,
    location,
    postalCode: text(elements.plz),
    propertyType: text(elements.objektart) || text(elements.objekttyp) || 'Immobilie',
    propertySubtype: text(elements.objekttyp) || undefined,
    marketingType: text(elements.vermarktungsart).toLowerCase() || undefined,
    usageType: text(elements.nutzungsart).toLowerCase() || undefined,
    coldRent: number(elements.kaltmiete) || undefined,
    warmRent: number(elements.warmmiete) || undefined,
    energyClass: text(elements.energyClass).toUpperCase() || undefined,
    parkingSpaces: number(elements.anzahl_stellplaetze) || undefined,
    commissionFree: flagValue(elements.provisionsfrei) || undefined,
    approximateGeo: approximateGeo(elements.breitengrad, elements.laengengrad),
    livingArea: number(elements.wohnflaeche),
    rooms: number(elements.anzahl_zimmer),
    price: number(elements.kaufpreis),
    status,
    description: text(elements.objektbeschreibung),
    images: [],
    media: [],
    updatedAt: text(elements.geaendert_am) || undefined,
    constructionYear: number(elements.baujahr),
    bathrooms: number(elements.anzahl_badezimmer),
    floor: number(elements.etage),
    plotArea: number(elements.grundstuecksflaeche),
    monthlyCharges: number(elements.hausgeld),
    buyerCommission: text(elements.aussen_courtage) || undefined,
    balconyCount: number(elements.anzahl_balkone),
    hasBalcony: ['1', 'true'].includes(text(elements.balkon)),
    hasLift: Array.isArray(elements.fahrstuhl) && elements.fahrstuhl.includes('personen'),
    heating: Array.isArray(elements.heizungsart)
      ? elements.heizungsart.filter((value): value is string => typeof value === 'string')
      : [],
    bedrooms: number(elements.anzahl_schlafzimmer) || undefined,
    usableArea: number(elements.nutzflaeche) || undefined,
    condition: text(elements.zustand) || undefined,
    lastModernisationYear: modernisationYear(elements.jahrLetzteModernisierung),
    amenities: mapEstateAmenities(elements),
    energyConsumption: number(elements.energieverbrauchskennwert),
    energyDemand: number(elements.endenergiebedarf),
    equipmentDescription: text(elements.ausstatt_beschr) || undefined,
    locationDescription: text(elements.lage) || undefined,
  }
}

const ESTATE_FIELDS = [
  'Id',
  'objektnr_extern',
  'objekttitel',
  'ort',
  'plz',
  'objektart',
  'objekttyp',
  'vermarktungsart',
  'nutzungsart',
  'wohnflaeche',
  'anzahl_zimmer',
  'kaufpreis',
  'kaltmiete',
  'warmmiete',
  'objektbeschreibung',
  'status',
  'reserviert',
  'verkauft',
  'veroeffentlichen',
  'geaendert_am',
  'baujahr',
  'anzahl_badezimmer',
  'etage',
  'grundstuecksflaeche',
  'hausgeld',
  'aussen_courtage',
  'provisionsfrei',
  'energieverbrauchskennwert',
  'endenergiebedarf',
  'energyClass',
  'ausstatt_beschr',
  'lage',
  'anzahl_schlafzimmer',
  'nutzflaeche',
  'zustand',
  'jahrLetzteModernisierung',
  'anzahl_stellplaetze',
  'breitengrad',
  'laengengrad',
  ...AMENITY_FIELDS,
]

export class OnOfficeApiProvider implements OnOfficeProvider {
  constructor(
    private readonly config: ProviderConfig,
    private readonly fetcher: typeof fetch = fetch,
  ) {}

  private async action(
    resourceType: string,
    actionId: string,
    parameters: Record<string, unknown>,
    resourceId: string | null = '',
    signal = AbortSignal.timeout(10_000),
  ) {
    const timestamp = Math.floor(Date.now() / 1000)
    const action = {
      timestamp,
      hmac_version: 2,
      hmac: createOnOfficeHmac({
        timestamp,
        token: this.config.token,
        secret: this.config.secret,
        resourceType,
        actionId,
      }),
      actionid: actionId,
      resourceid: resourceId,
      identifier: '',
      resourcetype: resourceType,
      parameters,
    }
    const response = await this.fetcher(this.config.apiUrl, {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({ token: this.config.token, request: { actions: [action] } }),
      cache: 'no-store',
      signal,
    })
    if (!response.ok) {
      throw new OnOfficeProviderError('provider_error', `onOffice HTTP ${response.status}`)
    }
    const payload = (await response.json()) as ApiResponse
    const result = payload.response?.results?.[0]
    const errorCode = result?.status?.errorcode ?? payload.status?.errorcode ?? -1
    if (errorCode !== 0 || !result) {
      throw new OnOfficeProviderError(
        'provider_error',
        result?.status?.message ?? payload.status?.message ?? 'onOffice rejected the request',
      )
    }
    return result
  }

  private async uploadAddressFile(id: string, attachment: OnOfficeLeadAttachment) {
    const relatedRecordId = Number(id)
    if (!/^\d+$/.test(id) || !Number.isSafeInteger(relatedRecordId) || relatedRecordId <= 0) {
      throw new OnOfficeProviderError('provider_error', 'Invalid address id for file upload')
    }

    const signal = AbortSignal.timeout(10_000)
    const uploaded = await this.action(
      'uploadfile',
      DO_ACTION,
      { data: Buffer.from(attachment.content).toString('base64') },
      null,
      signal,
    )
    const elements = uploaded.data?.records?.[0]?.elements
    const tmpUploadId = Array.isArray(elements) ? undefined : elements?.tmpUploadId
    if (typeof tmpUploadId !== 'string' || !tmpUploadId.trim()) {
      throw new OnOfficeProviderError('provider_error', 'onOffice returned no temporary upload id')
    }

    await this.action(
      'uploadfile',
      DO_ACTION,
      { module: 'address', relatedRecordId, file: attachment.filename, tmpUploadId },
      null,
      signal,
    )
  }

  private async readEstatePage(offset: number) {
    return this.action('estate', READ_ACTION, {
      data: ESTATE_FIELDS,
      filter: {
        status: [{ op: '=', val: 1 }],
        veroeffentlichen: [{ op: '=', val: 1 }],
        verkauft: [{ op: '=', val: 0 }],
      },
      listlimit: ESTATE_PAGE_SIZE,
      listoffset: offset,
      sortby: { geaendert_am: 'DESC' },
    })
  }

  /** Every published record, page by page — a fixed limit used to hide listings silently. */
  private async readAllEstateRecords(): Promise<RawRecord[]> {
    // Keyed by id: a record edited between two page reads moves to the front of the
    // `geaendert_am` sort and would otherwise appear on two pages.
    const records = new Map<string, RawRecord>()
    for (let offset = 0; offset < ESTATE_MAX_RECORDS; offset += ESTATE_PAGE_SIZE) {
      const page = (await this.readEstatePage(offset)).data?.records ?? []
      for (const record of page) {
        const id = String(record.id ?? '')
        if (!records.has(id) || !id) records.set(id || `#${records.size}`, record)
      }
      if (page.length < ESTATE_PAGE_SIZE) return [...records.values()]
    }
    console.error(`onOffice: listing read stopped at the ${ESTATE_MAX_RECORDS}-record cap`)
    return [...records.values()]
  }

  async listEstates(): Promise<readonly EstateListing[]> {
    const estates = (await this.readAllEstateRecords())
      .map(mapOnOfficeEstate)
      .filter((estate): estate is EstateListing => estate !== null)

    if (estates.length === 0) return estates

    const ids = estates.map((estate) => Number(estate.id))
    // Two calls on purpose: an element without `type` can then only be a photo, so a floor
    // plan or tour link never lands in the gallery, whatever shape the response takes.
    const photos = await this.readPictures(ids, PHOTO_CATEGORIES).catch((error: unknown) => {
      console.error('onOffice: listing photos unavailable, serving listings without images', error)
      return undefined
    })
    if (!photos) return estates
    const media = await this.readPictures(ids, Object.keys(MEDIA_CATEGORIES)).catch(
      (error: unknown) => {
        console.error('onOffice: listing media unavailable, media filter left empty', error)
        return []
      },
    )

    const imagesByEstate = new Map<string, string[]>()
    for (const { estateId, url } of photos) {
      imagesByEstate.set(estateId, [...(imagesByEstate.get(estateId) ?? []), url])
    }
    const mediaByEstate = new Map<string, Set<EstateMedia>>()
    for (const { estateId, type } of media) {
      const kind = MEDIA_CATEGORIES[type]
      if (kind) mediaByEstate.set(estateId, (mediaByEstate.get(estateId) ?? new Set()).add(kind))
    }
    return estates.map((estate) => ({
      ...estate,
      images: imagesByEstate.get(estate.id) ?? [],
      media: [...(mediaByEstate.get(estate.id) ?? [])],
    }))
  }

  /** Published (`Homepage`) files of the given categories, with an https URL. */
  private async readPictures(
    estateIds: readonly number[],
    categories: readonly string[],
  ): Promise<{ estateId: string; url: string; type: string }[]> {
    const result = await this.action('estatepictures', GET_ACTION, {
      estateids: estateIds,
      categories,
      size: 'original',
      publicationSetting: 'Homepage',
    })
    const files: { estateId: string; url: string; type: string }[] = []
    for (const record of result.data?.records ?? []) {
      const elements = Array.isArray(record.elements) ? record.elements : [record.elements ?? {}]
      for (const element of elements) {
        const estateId = text(element.estateid)
        const url = text(element.url)
        const type = text(element.type)
        if (!estateId || !/^https:\/\//.test(url)) continue
        if (type && !categories.includes(type)) continue
        files.push({ estateId, url, type })
      }
    }
    return files
  }

  async submitLead(input: OnOfficeLeadInput): Promise<LeadReceipt> {
    const { Email: email, Telefon1: phone, ...address } = input.address
    if (!address.Anrede?.trim() || !address.Vorname?.trim() || !address.Name?.trim()) {
      throw new OnOfficeProviderError('provider_error', 'Incomplete onOffice contact identity')
    }
    const result = await this.action('address', CREATE_ACTION, {
      ...address,
      email,
      phone,
      [IMMONATION_ADDRESS_NOTES_FIELD]: formatOnOfficeLeadNote(input),
      HerkunftKontakt: ['webseite_system'],
    })
    const id = result.data?.records?.[0]?.id
    if (id === undefined) {
      throw new OnOfficeProviderError('provider_error', 'onOffice returned no address record id')
    }
    const recordId = String(id)
    if (input.attachment) {
      try {
        await this.uploadAddressFile(recordId, input.attachment)
      } catch {
        console.error('Lead attachment failed: onOffice PDF upload', { reference: input.reference })
      }
    }
    return { provider: 'onoffice', recordId }
  }
}

export function createOnOfficeProvider(
  env: NodeJS.ProcessEnv = process.env,
  fetcher: typeof fetch = fetch,
): OnOfficeProvider | null {
  const token = env.ONOFFICE_API_TOKEN?.trim()
  const secret = env.ONOFFICE_API_SECRET?.trim()
  if (!token || !secret) return null
  return new OnOfficeApiProvider(
    {
      token,
      secret,
      apiUrl: env.ONOFFICE_API_URL?.trim() || 'https://api.onoffice.de/api/stable/api.php',
    },
    fetcher,
  )
}
