import { describe, expect, it } from 'vitest'
import de from '../../messages/de.json'
import en from '../../messages/en.json'
import { listPriceAtlasGroups } from '@/lib/content/price-atlas'
import {
  HIGHLIGHT_KEYS,
  PRICE_UPLIFT_PERCENT,
  isNoteKey,
  propertyHighlights,
} from '@/lib/valuation/highlights'
import { resolveLocation } from '@/lib/valuation/location'
import type { Answers } from '@/lib/valuation/types'

/**
 * Aussagen der Bewertungsstrecke (13.11.2026): allgemeine Sätze auf Basis fester
 * Fakten — Preisatlas, Zustand, Baujahr —, fünf Balken und eine Pauschalaussage
 * (+5 %). Kein Preis, kein „Marktsignal“.
 */

const apartmentGroup = listPriceAtlasGroups().find(
  (group) => group.city === 'nuernberg' && group.category === 'apartment',
)
// Einträge sind nach Median absteigend sortiert.
const TOP = apartmentGroup?.entries[0]?.district ?? ''
const BOTTOM = apartmentGroup?.entries.at(-1)?.district ?? ''

function highlightsFor(district: string, extra: Answers = {}) {
  const answers: Answers = { atlasCity: 'nuernberg', district, ...extra }
  return propertyHighlights('apartment', resolveLocation(answers), answers)
}

describe('valuation highlights', () => {
  it('stays empty until a statement applies', () => {
    expect(propertyHighlights('apartment', null, {})).toBeNull()
    const other: Answers = { atlasCity: 'other', postcode: '91074', city: 'Herzogenaurach' }
    expect(propertyHighlights('apartment', resolveLocation(other), other)).toBeNull()
  })

  it('places a top-priced district in the upper third of its city', () => {
    expect(apartmentGroup?.entries.length).toBeGreaterThan(3)
    const result = highlightsFor(TOP)
    expect(result?.keys).toEqual(['location-upper'])
    expect(result?.district).toBe(TOP)
    expect(result?.city).toBe('Nürnberg')
  })

  it('gives the cheapest district a positive reading', () => {
    expect(highlightsFor(BOTTOM)?.keys).toEqual(['location-entry'])
  })

  it('adds condition, a young construction year and the buyer-match note in order', () => {
    expect(
      highlightsFor(BOTTOM, {
        condition: 'renovated',
        constructionYear: '2015',
        timing: 'within-3-months',
      })?.keys,
    ).toEqual(['location-entry', 'condition-new', 'year-young', 'timing-soon'])
    expect(highlightsFor(BOTTOM, { condition: 'needs-renovation' })?.keys).toContain(
      'condition-renovation',
    )
  })

  it('makes condition statements outside the atlas, without a location statement', () => {
    const other: Answers = {
      atlasCity: 'other',
      postcode: '91074',
      city: 'Herzogenaurach',
      condition: 'maintained',
    }
    expect(propertyHighlights('house', resolveLocation(other), other)).toEqual({
      district: '',
      city: '',
      level: 3,
      keys: ['condition-maintained'],
    })
  })

  it('fills three to five bars, never fewer, and notes add nothing', () => {
    expect(highlightsFor(BOTTOM)?.level).toBe(3)
    expect(
      highlightsFor(BOTTOM, { condition: 'needs-renovation', timing: 'within-3-months' })?.level,
    ).toBe(3)
    expect(highlightsFor(TOP, { condition: 'maintained' })?.level).toBe(4)
    expect(highlightsFor(TOP, { condition: 'renovated' })?.level).toBe(5)
    expect(highlightsFor(BOTTOM, { condition: 'renovated', constructionYear: '2015' })?.level).toBe(
      5,
    )
  })

  it('shows a flat five percent beside the bars in both locales', () => {
    expect(PRICE_UPLIFT_PERCENT).toBe(5)
    for (const bundle of [de, en]) {
      expect(bundle.ValuationWizard.highlights.uplift.badge).toContain('{percent}')
      expect(bundle.ValuationWizard.highlights.uplift.label.trim()).not.toBe('')
    }
  })

  it('counts the construction year only once it has four digits', () => {
    expect(highlightsFor(BOTTOM, { constructionYear: '201' })?.keys).not.toContain('year-young')
    expect(highlightsFor(BOTTOM, { constructionYear: '2009' })?.keys).not.toContain('year-young')
    expect(highlightsFor(BOTTOM, { constructionYear: '2010' })?.keys).toContain('year-young')
  })

  it('marks the next-step hints as notes, not as statements about the property', () => {
    expect(HIGHLIGHT_KEYS.filter(isNoteKey)).toEqual(['location-personal', 'timing-soon'])
  })

  it('never uses rating language in either locale', () => {
    for (const bundle of [de, en]) {
      const copy = JSON.stringify(bundle.ValuationWizard)
      expect(copy).not.toMatch(/marktsignal|market signal|Stufe \{|Level \{/i)
    }
  })
})
