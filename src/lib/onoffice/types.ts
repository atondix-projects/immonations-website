import type { LeadSection } from '@/lib/leads/lead-presentation'
import type { LeadSource } from '@/lib/leads/lead-source'
import type { EstateAmenity } from './amenities'

export type EstateStatus = 'available' | 'reserved'

export type EstateListing = {
  id: string
  externalId: string
  slug: string
  title: string
  location: string
  postalCode: string
  propertyType: string
  livingArea?: number
  rooms?: number
  price?: number
  status: EstateStatus
  description: string
  images: readonly string[]
  updatedAt?: string
  constructionYear?: number
  bathrooms?: number
  floor?: number
  plotArea?: number
  monthlyCharges?: number
  buyerCommission?: string
  balconyCount?: number
  hasBalcony?: boolean
  hasLift?: boolean
  heating?: readonly string[]
  bedrooms?: number
  usableArea?: number
  /** Raw onOffice `zustand` key, e.g. `gepflegt` or `modernisiert`. */
  condition?: string
  lastModernisationYear?: number
  amenities?: readonly EstateAmenity[]
  energyConsumption?: number
  energyDemand?: number
  equipmentDescription?: string
  locationDescription?: string
}

export type LeadKind =
  'contact' | 'valuation' | 'search-request' | 'referral' | 'handbook' | 'download'

export type OnOfficeLeadAttachment = {
  readonly filename: string
  readonly content: Uint8Array
}

export type OnOfficeLeadInput = {
  kind: LeadKind
  reference?: string
  requestNumber?: string
  locale: 'de' | 'en'
  address: Readonly<Record<string, string>>
  estate?: Readonly<Record<string, string>>
  notes: Readonly<Record<string, string>>
  consent: Readonly<Record<string, boolean>>
  /** Seite, Referrer und UTM-Parameter — vom Server geprüft (`parseLeadSource`). */
  source?: LeadSource
  attachment?: OnOfficeLeadAttachment
  noteSections?: readonly LeadSection[]
}

export type LeadReceipt = {
  provider: 'onoffice'
  recordId: string
}

export interface OnOfficeProvider {
  listEstates(): Promise<readonly EstateListing[]>
  submitLead(input: OnOfficeLeadInput): Promise<LeadReceipt>
}
