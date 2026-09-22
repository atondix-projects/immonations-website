import { describe, expect, it } from 'vitest'
import { getPriceAtlasGroup } from '@/lib/content/price-atlas'
import { estimateDistrictValue } from '@/lib/valuation/district-estimate'
import { readSeedAnswers, toSeedQuery } from '@/lib/valuation/seed'

/**
 * Vertragstest für die Kurzbewertung im Preisatlas und die Übergabe ihrer
 * Angaben an den Bewertungs-Wizard.
 */

function entryFor(district: string) {
  const entry = getPriceAtlasGroup('nuernberg', 'apartment').entries.find(
    (item) => item.district === district,
  )
  if (!entry) throw new Error(`missing atlas entry ${district}`)
  return entry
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

  it('never returns a point value', () => {
    const estimate = estimateDistrictValue(entryFor('Gostenhof'), { area: 15 })
    if (!estimate) throw new Error('expected an estimate')
    expect(estimate.high).toBeGreaterThan(estimate.low)
  })

  it('moves with condition and energy class, and ignores unknown values', () => {
    const entry = entryFor('Thon')
    const poor = estimateDistrictValue(entry, {
      area: 90,
      condition: 'needs-renovation',
      energyClass: 'h',
    })
    const good = estimateDistrictValue(entry, {
      area: 90,
      condition: 'renovated',
      energyClass: 'a',
    })
    const neutral = estimateDistrictValue(entry, { area: 90, energyClass: 'unknown' })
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

describe('wizard seed', () => {
  it('keeps only validated values', () => {
    const params = new URLSearchParams({
      postcode: '90419',
      city: 'Nürnberg',
      livingArea: '85',
      plotArea: 'abc',
      constructionYear: '1994',
      condition: 'renovated',
      energyClass: 'z',
      firstName: 'injected',
    })

    expect(readSeedAnswers(params)).toEqual({
      postcode: '90419',
      city: 'Nürnberg',
      livingArea: '85',
      constructionYear: '1994',
      condition: 'renovated',
    })
  })

  it('rejects malformed postcodes and out-of-range numbers', () => {
    const params = new URLSearchParams({
      postcode: '9041',
      livingArea: '5',
      constructionYear: '3000',
    })
    expect(readSeedAnswers(params)).toEqual({})
    expect(readSeedAnswers(null)).toEqual({})
  })

  it('round-trips a hand-over query', () => {
    const query = toSeedQuery({
      postcode: '90513',
      city: 'Zirndorf',
      livingArea: '140',
      plotArea: '420',
      constructionYear: '',
      condition: 'maintained',
      energyClass: undefined,
    })

    expect(query).toEqual({
      postcode: '90513',
      city: 'Zirndorf',
      livingArea: '140',
      plotArea: '420',
      condition: 'maintained',
    })
    expect(readSeedAnswers(new URLSearchParams(query))).toEqual(query)
  })
})
