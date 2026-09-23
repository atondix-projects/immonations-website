import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import deMessages from '../../messages/de.json'
import enMessages from '../../messages/en.json'
import { GUIDES } from '@/content/guides'
import { getNavigation } from '@/content/navigation'
import { PUBLISHED_GOOGLE_RATING, PUBLISHED_GOOGLE_REVIEW_COUNT } from '@/lib/content/google-rating'

/**
 * Die veröffentlichte Google-Kennzahl stand als 223 und als 230 nebeneinander im Repo
 * (FAQ und Marktberichte gegen Startseite, Ratgeber und `llms`-Dateien). Der Projektinhaber
 * hat am 2026-09-23 die 223 bestätigt; dieser Test hält jede sichtbare Angabe daran fest.
 */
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
    ['public/llms.txt', read('public/llms.txt')],
    ['public/llms-full.txt', read('public/llms-full.txt')],
    ['guides', JSON.stringify(GUIDES)],
    ['navigation', JSON.stringify([getNavigation('de'), getNavigation('en')])],
  ] as const
}

describe('published Google rating', () => {
  it('is the figure the owner confirmed on 2026-09-23', () => {
    expect(PUBLISHED_GOOGLE_RATING).toBe(4.9)
    expect(PUBLISHED_GOOGLE_REVIEW_COUNT).toBe(223)
  })

  it.each(sourceFiles())('names no other review count in %s', (_label, text) => {
    for (const count of countsIn(text)) {
      expect(Number(count)).toBe(PUBLISHED_GOOGLE_REVIEW_COUNT)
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
