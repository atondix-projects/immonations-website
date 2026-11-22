import { describe, expect, it } from 'vitest'
import de from '../../messages/de.json'
import en from '../../messages/en.json'
import { AMENITY_FIELDS, AMENITY_KEYS, mapEstateAmenities } from '@/lib/onoffice/amenities'
import { mapOnOfficeEstate } from '@/lib/onoffice/provider'

const emptyParking = { Count: '0', Price: '0.00', MarketingType: '' }

describe('onOffice amenities', () => {
  it('maps the live equipment fields to ordered amenity keys with counts', () => {
    expect(
      mapEstateAmenities({
        gartennutzung: '1',
        terrasse: '1',
        anzahl_terrassen: '2.00',
        balkon: '1',
        anzahl_balkone: '0.00',
        multiParkingLot: {
          carport: emptyParking,
          parkingSpace: { Count: '2', Price: '0.00', MarketingType: 'buy' },
          garage: { Count: '1', Price: '0.00', MarketingType: 'buy' },
          undergroundGarage: { Count: null, Price: null, MarketingType: null },
        },
        unterkellert: 'TEIL',
        kueche: ['ebk', 'offen'],
        anzahl_sep_wc: '1.00',
        fahrstuhl: ['personen'],
        accessibility: ['stepFreeEntrance', 'notSuitable'],
        heizungsart: ['fussboden', 'waermepumpe', 'keineAngabe'],
        befeuerung: ['luftwp', 'gas'],
        internetAccessType: ['fiber', 'ftth'],
        kamin: '1',
        sauna: '0',
        kabel_sat_tv: '1',
      }),
    ).toEqual([
      { key: 'garden' },
      { key: 'terrace', count: 2 },
      { key: 'balcony' },
      { key: 'garage', count: 1 },
      { key: 'parkingSpace', count: 2 },
      { key: 'basementPartial' },
      { key: 'fittedKitchen' },
      { key: 'openKitchen' },
      { key: 'guestToilet', count: 1 },
      { key: 'lift' },
      { key: 'stepFreeEntrance' },
      { key: 'underfloorHeating' },
      { key: 'airWaterHeatPump' },
      { key: 'fireplace' },
      { key: 'fibre' },
      { key: 'cableSatTv' },
    ])
  })

  it('keeps the specific heating label instead of the generic one', () => {
    expect(mapEstateAmenities({ heizungsart: ['zentral', 'zentral_oel'] })).toEqual([
      { key: 'oilCentralHeating' },
    ])
  })

  it('returns nothing for empty or malformed records', () => {
    expect(mapEstateAmenities({})).toEqual([])
    expect(
      mapEstateAmenities({ multiParkingLot: 'x', kueche: 'unknown', unterkellert: 'NEIN' }),
    ).toEqual([])
  })

  it('requests every field it reads and exposes amenities on the listing', () => {
    expect(AMENITY_FIELDS).toEqual(expect.arrayContaining(['multiParkingLot', 'kueche', 'kamin']))
    expect(
      mapOnOfficeEstate({
        id: 7,
        elements: {
          status: '1',
          veroeffentlichen: '1',
          verkauft: '0',
          anzahl_schlafzimmer: '3.00',
          nutzflaeche: '0.00',
          zustand: 'gepflegt',
          jahrLetzteModernisierung: '2019',
          terrasse: '1',
        },
      }),
    ).toMatchObject({
      bedrooms: 3,
      usableArea: undefined,
      condition: 'gepflegt',
      lastModernisationYear: 2019,
      amenities: [{ key: 'terrace' }],
    })
  })

  it.each([
    ['de', de],
    ['en', en],
  ])('has a %s label for every amenity key', (_locale, messages) => {
    const labels = messages.PropertyDetailPage.amenity as Record<string, string>
    expect(AMENITY_KEYS.filter((key) => !labels[key])).toEqual([])
  })
})
