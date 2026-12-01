import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import deMessages from '../../messages/de.json'
import enMessages from '../../messages/en.json'
import { GUIDES } from '@/content/guides'
import { getNavigation } from '@/content/navigation'
import {
  formatGoogleCheckedAt,
  PUBLISHED_GOOGLE_RATING,
  PUBLISHED_GOOGLE_REVIEW_COUNT,
} from '@/lib/content/google-rating'

const COUNT_PATTERNS = [
  /(\d{3})\s*Google-Bewertungen/g,
  /(\d{3})\s*Google reviews/g,
  /(\d{3})\s*Google-Rezensionen/g,
  /aus\s*(\d{3})\s*Bewertungen/g,
  /from\s*(\d{3})\s*reviews/g,
  /aus\s*(\d{3})\s*Google/g,
  /out of\s*(\d{3})/g,
]

function countsIn(text: string) {
  return COUNT_PATTERNS.flatMap((pattern) => [...text.matchAll(pattern)].map((match) => match[1]))
}

function sourceFiles() {
  const read = (path: string) => readFileSync(join(process.cwd(), path), 'utf-8')
  return [
    ['messages/de.json', JSON.stringify(deMessages)],
    ['messages/en.json', JSON.stringify(enMessages)],
    ['src/content/faqs/entries.ts', read('src/content/faqs/entries.ts')],
    ['src/lib/content/market-insights.ts', read('src/lib/content/market-insights.ts')],
    ['src/content/awards-page.ts', read('src/content/awards-page.ts')],
    ['src/content/warning-signs-page.ts', read('src/content/warning-signs-page.ts')],
    ['German review article', read('content/blog/de/echte-bewertungen-immobilienmakler.mdx')],
    ['English review article', read('content/blog/en/real-google-reviews-real-estate-agents.mdx')],
    ['public/llms.txt', read('public/llms.txt')],
    ['public/llms-full.txt', read('public/llms-full.txt')],
    ['guides', JSON.stringify(GUIDES)],
    ['navigation', JSON.stringify([getNavigation('de'), getNavigation('en')])],
  ] as const
}

describe('published Google rating', () => {
  it('matches the public profile checked on 2026-12-01', () => {
    expect(PUBLISHED_GOOGLE_RATING).toBe(4.9)
    expect(PUBLISHED_GOOGLE_REVIEW_COUNT).toBe(245)
    expect(formatGoogleCheckedAt('de')).toBe('Dezember 2026')
    expect(formatGoogleCheckedAt('en')).toBe('December 2026')
  })

  it.each(sourceFiles())('names no other review count in %s', (_label, text) => {
    for (const count of countsIn(text)) {
      expect(Number(count)).toBe(PUBLISHED_GOOGLE_REVIEW_COUNT)
    }
  })

  it('keeps the live surfaces on placeholders rather than typed figures', () => {
    // Diese vier Flächen rendern `getGoogleRatingSummary()`; stünde die Zahl im Text,
    // bliebe sie stehen, sobald die Google-API echte Werte liefert.
    for (const messages of [deMessages, enMessages]) {
      const proof = messages.Home.proof.items[0]!
      const about = messages.AboutPage.companyProfile.stats[2]!
      const portal = messages.Home.reviews.portals[0]!
      expect(proof.value).toContain('{rating}')
      expect(proof.label).toContain('{count}')
      expect(proof.label).toContain('{asOf}')
      expect(about.value).toContain('{rating}')
      expect(about.label).toContain('{count}')
      expect(portal.rating).toContain('{rating}')
      expect(portal.basis).toContain('{count}')
      expect(messages.ReviewsPage.metadata.description).toContain('{rating}')
    }
  })

  it('states the rating itself consistently', () => {
    const german = PUBLISHED_GOOGLE_RATING.toFixed(1).replace('.', ',')
    const english = PUBLISHED_GOOGLE_RATING.toFixed(1)
    for (const [label, text] of sourceFiles()) {
      for (const match of text.matchAll(/([0-9],[0-9]) von 5/g)) {
        expect(match[1], label).toBe(german)
      }
      for (const match of text.matchAll(/([0-9]\.[0-9]) out of 5/g)) {
        expect(match[1], label).toBe(english)
      }
    }
  })
})
