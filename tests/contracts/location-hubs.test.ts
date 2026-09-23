import { describe, expect, it } from 'vitest'
import { listLocations } from '@/lib/content/locations'
import { DISTRICT_CITY_NAMES } from '@/lib/content/districts'

const locales = ['de', 'en'] as const

describe('location hub copy contract', () => {
  it('covers the same five cities in both locales', () => {
    const cities = Object.keys(DISTRICT_CITY_NAMES).sort()
    for (const locale of locales) {
      expect(
        listLocations(locale)
          .map((location) => location.slug)
          .sort(),
      ).toEqual(cities)
    }
  })

  it('gives every city hand-written sections and FAQs in both locales', () => {
    const de = listLocations('de')
    const en = listLocations('en')
    de.forEach((location, index) => {
      const english = en[index]
      expect(english?.slug).toBe(location.slug)
      expect(location.sections.length).toBeGreaterThanOrEqual(3)
      expect(location.faq.length).toBeGreaterThanOrEqual(3)
      expect(english?.sections).toHaveLength(location.sections.length)
      expect(english?.faq).toHaveLength(location.faq.length)
    })
  })

  it('shares no heading or question between cities, so no template survives', () => {
    for (const locale of locales) {
      const texts = listLocations(locale).flatMap((location) => [
        ...location.sections.map((section) => section.heading),
        ...location.faq.map((item) => item.question),
      ])
      expect(new Set(texts).size).toBe(texts.length)
    }
  })
})
