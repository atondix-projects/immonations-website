import { describe, expect, it } from 'vitest'
import { MOBILE_FALLBACK_SECTION_ID, getMobileNavigation } from '@/content/mobile-navigation'
import { getNavigation } from '@/content/navigation'
import { routing } from '@/i18n/routing'

describe('mobile navigation contract', () => {
  it.each(routing.locales)('places every visible %s link in exactly one mobile slot', (locale) => {
    const desktop = getNavigation(locale)
    const mobile = getMobileNavigation(locale)
    expect(mobile.map((group) => group.id)).toEqual(desktop.map((group) => group.id))

    for (const group of desktop) {
      const mobileGroup = mobile.find((entry) => entry.id === group.id)
      const shown = [
        mobileGroup?.featured?.id,
        ...(mobileGroup?.sections.flatMap((section) => section.links.map((link) => link.id)) ?? []),
      ]
      const visible = group.links.filter((link) => !link.hiddenFromList).map((link) => link.id)

      // Nothing visible on desktop goes missing, and nothing shows twice.
      for (const id of visible) expect(shown, `${group.id}/${id}`).toContain(id)
      expect(new Set(shown).size).toBe(shown.length)
      // The featured card is the desktop highlight.
      expect(mobileGroup?.featured?.id).toBe(group.highlightId)
      // No link relies on the runtime safety net — each one is assigned on purpose.
      expect(
        mobileGroup?.sections.map((section) => section.id),
        `${group.id} has unassigned links`,
      ).not.toContain(MOBILE_FALLBACK_SECTION_ID)
    }
  })

  it.each(routing.locales)('keeps %s sections short and fully labelled', (locale) => {
    for (const group of getMobileNavigation(locale)) {
      expect(group.summary.length).toBeGreaterThan(0)
      for (const section of group.sections) {
        expect(section.links.length).toBeLessThanOrEqual(5)
        // Only a group with a single section may skip the heading.
        if (group.sections.length > 1) expect(section.label).toBeTruthy()
      }
    }
  })

  it('uses short tile labels for property types in both locales', () => {
    const tiles = (locale: 'de' | 'en') =>
      getMobileNavigation(locale)
        .flatMap((group) => group.sections)
        .filter((section) => section.layout === 'tiles')
        .flatMap((section) => section.links.map((link) => link.shortLabel))
    expect(tiles('de')).toEqual(['Haus', 'Wohnung', 'Grundstück', 'Mehrfamilienhaus'])
    expect(tiles('en')).toEqual(['House', 'Apartment', 'Land', 'Apartment building'])
  })
})
