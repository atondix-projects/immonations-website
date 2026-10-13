import { createTranslator } from 'next-intl'
import { describe, expect, it } from 'vitest'
import de from '../../messages/de.json'
import en from '../../messages/en.json'
import { estateDisplayTitle, estateTypeKey } from '@/lib/onoffice/presentation'
import type { EstateListing } from '@/lib/onoffice/types'

const listing: EstateListing = {
  id: '7',
  externalId: 'IN-7',
  slug: 'in-7-7',
  title: 'IMMONATION! 3,5-Zimmer Wohnung in Zirndorf',
  location: 'Zirndorf',
  postalCode: '90513',
  propertyType: 'wohnung',
  rooms: 3.5,
  status: 'available',
  description: '',
  images: [],
}

describe('localized live listing presentation', () => {
  it('uses English labels and facts without exposing German CRM enum values', () => {
    const t = createTranslator({ locale: 'en', messages: en, namespace: 'PropertyListing' })
    expect(t(`types.${estateTypeKey('wohnung')}`)).toBe('Apartment')
    expect(t(`types.${estateTypeKey('haus')}`)).toBe('House')
    expect(t(`types.${estateTypeKey('grundstueck')}`)).toBe('Land')
    expect(estateDisplayTitle(listing, 'en', t)).toBe('3.5-room apartment in Zirndorf')
    expect(
      estateDisplayTitle(
        { ...listing, propertyType: 'haus', title: 'IMMONATION! Einfamilienhaus in Zirndorf' },
        'en',
        t,
      ),
    ).toBe('Detached house in Zirndorf')
  })

  it('retains German marketing titles and capitalizes German property types', () => {
    const t = createTranslator({ locale: 'de', messages: de, namespace: 'PropertyListing' })
    expect(t(`types.${estateTypeKey('wohnung')}`)).toBe('Wohnung')
    expect(estateDisplayTitle(listing, 'de', t)).toBe('3,5-Zimmer Wohnung in Zirndorf')
  })

  it('provides a readable fallback for new CRM types and preserves reserved status', () => {
    const t = createTranslator({ locale: 'en', messages: en, namespace: 'PropertyListing' })
    expect(t(`types.${estateTypeKey('new_internal_type')}`)).toBe('Property')
    expect(t('status.reserved')).toBe('Reserved')
    expect(t('reservedText')).not.toMatch(/sold|archive/i)
  })
})
