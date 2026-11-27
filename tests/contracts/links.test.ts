import { describe, expect, it } from 'vitest'
import { externalLinkProps, isExternalHref } from '@/lib/links'
import { BORIS_BAYERN_URL } from '@/content/land-value-page'

describe('isExternalHref', () => {
  it.each([
    ['https://www.boris-bayern.de', true],
    ['http://example.org/x', true],
    ['https://www.immonationgmbh.de/de/kontakt', false],
    ['/de/kontakt', false],
    ['#faq', false],
    ['mailto:info@example.org', false],
    ['tel:+49911', false],
    [undefined, false],
  ])('%s → %s', (href, expected) => {
    expect(isExternalHref(href)).toBe(expected)
  })
})

describe('externalLinkProps', () => {
  it('opens external targets in a new tab', () => {
    expect(externalLinkProps('https://www.boris-bayern.de')).toEqual({
      target: '_blank',
      rel: 'noopener noreferrer',
    })
  })

  it('keeps internal targets in the same tab', () => {
    expect(externalLinkProps('/de/bodenrichtwert')).toEqual({})
  })
})

describe('BORIS Bayern link', () => {
  // www.boris.bayern.de does not resolve; the portal lives on boris-bayern.de.
  it('points at the resolvable portal host', () => {
    expect(new URL(BORIS_BAYERN_URL).hostname).toBe('www.boris-bayern.de')
  })
})
