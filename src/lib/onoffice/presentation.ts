import type { EstateListing } from './types'

type Translate = (
  key: `types.${ReturnType<typeof estateTitleTypeKey>}` | 'title' | 'roomTitle',
  values?: Record<string, string | number>,
) => string

export function estateDisplayTitle(listing: EstateListing, locale: string, t: Translate) {
  if (locale === 'de') return listing.title.replace(/^IMMONATION!\s*/i, '').trim()
  const type = t(`types.${estateTitleTypeKey(listing)}`)
  if (estateTypeKey(listing.propertyType) === 'apartment' && listing.rooms) {
    return t('roomTitle', {
      rooms: new Intl.NumberFormat(locale).format(listing.rooms),
      type: type.charAt(0).toLowerCase() + type.slice(1),
      location: listing.location,
    })
  }
  return t('title', { type, location: listing.location })
}

/** CRM enum values are identifiers, never user-facing labels. */
export function estateTypeKey(value: string) {
  switch (value.toLowerCase()) {
    case 'haus':
      return 'house'
    case 'wohnung':
      return 'apartment'
    case 'grundstueck':
      return 'land'
    case 'buero_praxen':
      return 'office'
    case 'einzelhandel':
      return 'retail'
    case 'hallen_lager_prod':
      return 'industrial'
    case 'gastgewerbe':
      return 'hospitality'
    case 'zinshaus_renditeobjekt':
      return 'investment'
    case 'parken':
      return 'parking'
    case 'sonstige':
      return 'other'
    default:
      return 'other'
  }
}

/** Specific title categories come only from facts already stated in the CRM. */
export function estateTitleTypeKey(listing: EstateListing) {
  const title = listing.title.toLowerCase()
  if (title.includes('dachgeschosswohnung')) return 'topFloorApartment'
  if (title.includes('terrassenwohnung')) return 'terraceApartment'
  if (title.includes('einfamilienhaus')) return 'detachedHouse'
  if (title.includes('doppelhaushälfte')) return 'semiDetachedHouse'
  if (title.includes('villa')) return 'villa'
  if (title.includes('loft')) return 'loft'
  if (title.includes('baugrundstück')) return 'buildingLand'
  return estateTypeKey(listing.propertyType)
}
