import type { EstateListing } from '@/lib/onoffice/types'
import type { ChatDocument, ChatLocale } from './types'
import { containsCredential } from './guards'

// These are displayed on the public property detail page. Never spread a CRM record.
export function publicEstateDocument(
  estate: EstateListing,
  locale: ChatLocale,
): ChatDocument | null {
  if (!/^[a-z0-9-]+$/.test(estate.slug) || !['available', 'reserved'].includes(estate.status))
    return null
  const details = {
    title: estate.title,
    reference: estate.externalId,
    location: estate.location,
    postalCode: estate.postalCode,
    propertyType: estate.propertyType,
    livingArea: estate.livingArea,
    rooms: estate.rooms,
    priceEUR: estate.price,
    status: estate.status,
    constructionYear: estate.constructionYear,
    bathrooms: estate.bathrooms,
    floor: estate.floor,
    plotArea: estate.plotArea,
    monthlyChargesEUR: estate.monthlyCharges,
    buyerCommission: estate.buyerCommission,
    balconyCount: estate.balconyCount,
    hasBalcony: Boolean(estate.hasBalcony || (estate.balconyCount ?? 0) > 0),
    hasLift: estate.hasLift,
    heating: estate.heating,
    energyConsumption: estate.energyConsumption,
    energyDemand: estate.energyDemand,
    description: estate.description.slice(0, 8_000),
    equipmentDescription: estate.equipmentDescription?.slice(0, 4_000),
    locationDescription: estate.locationDescription?.slice(0, 4_000),
  }
  const text = JSON.stringify(details)
  if (containsCredential(text)) return null
  return {
    id: `estate:${locale}:${estate.slug}`,
    locale,
    title: estate.title,
    url: `/${locale}/${locale === 'de' ? 'objekt' : 'property'}/${estate.slug}`,
    text,
  }
}
