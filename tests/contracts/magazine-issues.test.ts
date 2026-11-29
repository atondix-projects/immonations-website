import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import de from '../../messages/de.json'
import en from '../../messages/en.json'
import { CURRENT_MAGAZINE_ISSUE, MAGAZINE_ISSUES, MAGAZINE_PAGE_SIZE } from '@/lib/content/magazine'

/**
 * REVIER-Ausgaben (Protokoll 11.11.2026, Punkt 5): aktuelle Ausgabe vorn, Archiv
 * dahinter, jede Seite als WebP auf derselben Fläche — sonst verzieht das Blätterbuch.
 */

/** Breite und Höhe aus dem RIFF-Kopf einer WebP-Datei (VP8, VP8L oder VP8X). */
function webpSize(file: Buffer): { width: number; height: number } {
  const chunk = file.toString('ascii', 12, 16)
  if (chunk === 'VP8X') {
    return { width: 1 + file.readUIntLE(24, 3), height: 1 + file.readUIntLE(27, 3) }
  }
  if (chunk === 'VP8L') {
    const bits = file.readUInt32LE(21)
    return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 }
  }
  return { width: file.readUInt16LE(26) & 0x3fff, height: file.readUInt16LE(28) & 0x3fff }
}

describe('REVIER issues', () => {
  it('lists the newest issue first and keeps ids unique', () => {
    expect(CURRENT_MAGAZINE_ISSUE.id).toBe('revier-02')
    const numbers = MAGAZINE_ISSUES.map((issue) => Number(issue.number))
    expect(numbers).toEqual([...numbers].sort((a, b) => b - a))
    expect(new Set(MAGAZINE_ISSUES.map((issue) => issue.id)).size).toBe(MAGAZINE_ISSUES.length)
  })

  it('dates REVIER 01 to Q3 and REVIER 02 to Q4 2026', () => {
    expect(MAGAZINE_ISSUES.map((issue) => [issue.id, issue.quarter, issue.year])).toEqual([
      ['revier-02', 4, 2026],
      ['revier-01', 3, 2026],
    ])
  })

  it('keeps REVIER 01 at its existing URLs', () => {
    const first = MAGAZINE_ISSUES.find((issue) => issue.id === 'revier-01')
    expect(first?.pages[0]?.src).toBe('/magazine/revier/page-01.webp')
    expect(first?.pages).toHaveLength(12)
  })

  it('ships every page on the shared 1600 × 2245 canvas', () => {
    for (const issue of MAGAZINE_ISSUES) {
      for (const page of issue.pages) {
        const file = readFileSync(path.join(process.cwd(), 'public', page.src))
        expect(file.toString('ascii', 8, 12), page.src).toBe('WEBP')
        expect(webpSize(file), page.src).toEqual(MAGAZINE_PAGE_SIZE)
      }
    }
  })

  it('labels the shelf in both locales', () => {
    for (const bundle of [de, en]) {
      const shelf = bundle.Magazine.shelf
      expect(shelf.issue).toContain('{number}')
      expect(shelf.issue).toContain('{quarter}')
      expect(shelf.issue).toContain('{year}')
      expect(shelf.open).toContain('{title}')
      expect(bundle.Magazine.reader.pageAlt).toContain('{title}')
      expect(bundle.Magazine.reader.pageAlt).toContain('{page}')
      for (const value of Object.values(shelf)) expect(value.trim()).not.toBe('')
    }
  })
})
