import { describe, expect, it } from 'vitest'
import { getPriceAtlasGroup } from '@/lib/content/price-atlas'
import { estimateDistrictValue } from '@/lib/valuation/district-estimate'
import { estimateValue } from '@/lib/valuation/estimate'
import { OTHER_CITY, listDistricts, resolveLocation } from '@/lib/valuation/location'
import { readSeed } from '@/lib/valuation/seed'
import type { Answers } from '@/lib/valuation/types'

/**
 * Vertragstest für die Ergebnis-Spanne der Bewertungsstrecke (Datenbasis
 * Preisatlas) und die Vorbelegung aus den Atlaszeilen.
 */

function entryFor(district: string) {
  const entry = getPriceAtlasGroup('nuernberg', 'apartment').entries.find(
    (item) => item.district === district,
  )
  if (!entry) throw new Error(`missing atlas entry ${district}`)
  return entry
}

const APARTMENT: Answers = {
  atlasCity: 'nuernberg',
  district: 'St. Johannis',
  livingArea: '80',
  condition: 'maintained',
}

describe('district estimate', () => {
  it('centres the range on the district median', () => {
    const entry = entryFor('St. Johannis')
    const estimate = estimateDistrictValue(entry, { area: 80, condition: 'maintained' })
    if (!estimate) throw new Error('expected an estimate')

    expect(estimate.perSqmMid).toBe(entry.median)
    expect(estimate.mid).toBe(Math.round((entry.median * 80) / 1000) * 1000)
    expect(estimate.low).toBeLessThan(estimate.mid)
    expect(estimate.high).toBeGreaterThan(estimate.mid)
  })

  it('moves with the stated condition', () => {
    const entry = entryFor('Thon')
    const poor = estimateDistrictValue(entry, { area: 90, condition: 'needs-renovation' })
    const good = estimateDistrictValue(entry, { area: 90, condition: 'renovated' })
    const neutral = estimateDistrictValue(entry, { area: 90 })
    if (!poor || !good || !neutral) throw new Error('expected estimates')

    expect(good.mid).toBeGreaterThan(neutral.mid)
    expect(poor.mid).toBeLessThan(neutral.mid)
    expect(neutral.perSqmMid).toBe(entry.median)
  })

  it('refuses a missing or non-positive area', () => {
    const entry = entryFor('Thon')
    expect(estimateDistrictValue(entry, { area: 0 })).toBeNull()
    expect(estimateDistrictValue(entry, { area: Number.NaN })).toBeNull()
  })
})

describe('valuation result range', () => {
  it('derives the range from the chosen district of the price atlas', () => {
    const estimate = estimateValue('apartment', resolveLocation(APARTMENT), APARTMENT)
    expect(estimate.kind).toBe('range')
    if (estimate.kind !== 'range') return

    expect(estimate.district).toBe('St. Johannis')
    expect(estimate.cityName).toBe('Nürnberg')
    expect(estimate.perSqmMid).toBe(entryFor('St. Johannis').median)
    expect(estimate.high).toBeGreaterThan(estimate.low)
  })

  it('reports unavailability instead of inventing a figure', () => {
    for (const type of ['land', 'apartment-building', 'commerce'] as const) {
      expect(estimateValue(type, resolveLocation(APARTMENT), APARTMENT)).toEqual({
        kind: 'unavailable',
        reason: 'unsupported-type',
      })
    }

    const other = { ...APARTMENT, atlasCity: OTHER_CITY, postcode: '91522', city: 'Ansbach' }
    expect(estimateValue('apartment', resolveLocation(other), other)).toEqual({
      kind: 'unavailable',
      reason: 'other-location',
    })

    const noArea = { ...APARTMENT, livingArea: '' }
    expect(estimateValue('apartment', resolveLocation(noArea), noArea)).toEqual({
      kind: 'unavailable',
      reason: 'missing-area',
    })
  })

  it('says so when the district has no figures for the chosen type', () => {
    // Heute führt der Atlas jeden Stadtteil für beide Objektarten. Die Lage
    // wird deshalb konstruiert, damit der Fall trotzdem abgesichert bleibt.
    const location = {
      kind: 'atlas',
      city: 'nuernberg',
      cityName: 'Nürnberg',
      district: 'Ohne Werte',
      postcode: '90000',
    } as const
    expect(estimateValue('house', location, APARTMENT)).toEqual({
      kind: 'unavailable',
      reason: 'no-district-data',
    })
  })
})

describe('location resolution', () => {
  it('takes postcode and town of an atlas district from the atlas data', () => {
    expect(resolveLocation(APARTMENT)).toEqual({
      kind: 'atlas',
      city: 'nuernberg',
      cityName: 'Nürnberg',
      district: 'St. Johannis',
      postcode: entryFor('St. Johannis').postalCode,
    })
  })

  it('rejects districts that do not belong to the city', () => {
    expect(resolveLocation({ atlasCity: 'fuerth', district: 'St. Johannis' })).toBeNull()
    expect(resolveLocation({ atlasCity: 'nowhere', district: 'St. Johannis' })).toBeNull()
  })
})

describe('seed from a price atlas row', () => {
  it('keeps only validated values', () => {
    const params = new URLSearchParams({
      city: 'nuernberg',
      district: 'St. Johannis',
      type: 'apartment',
      firstName: 'injected',
    })
    expect(readSeed(params)).toEqual({
      propertyType: 'apartment',
      answers: { atlasCity: 'nuernberg', district: 'St. Johannis' },
    })
  })

  it('drops unknown cities, foreign districts and unknown types', () => {
    expect(readSeed(new URLSearchParams({ city: 'berlin', type: 'castle' }))).toEqual({
      propertyType: null,
      answers: {},
    })
    expect(
      readSeed(new URLSearchParams({ city: 'fuerth', district: 'St. Johannis' })).answers,
    ).toEqual({ atlasCity: 'fuerth' })
    expect(readSeed(null)).toEqual({ propertyType: null, answers: {} })
  })

  it('covers every district the atlas lists', () => {
    for (const district of listDistricts('erlangen')) {
      const seed = readSeed(new URLSearchParams({ city: 'erlangen', district }))
      expect(seed.answers.district).toBe(district)
    }
  })
})
