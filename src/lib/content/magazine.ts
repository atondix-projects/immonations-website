/**
 * REVIER-Ausgaben, neueste zuerst (Protokoll 11.11.2026, Punkt 5): Die erste steht
 * als aktuelle Ausgabe oben, alle zusammen bilden „Das REVIER-Archiv“. Eine neue
 * Ausgabe kommt vorn in die Liste.
 *
 * Seiten liegen als WebP auf einer gemeinsamen Fläche von 1600 × 2245 px, damit das
 * Blätterbuch ein Seitenverhältnis behält (2026-11-29 von 2800 × 3928 verkleinert; das
 * Blätterbuch zeigt höchstens 460 px Breite). REVIER 02 kommt aus `assets/REVIER_02_Web.pdf`
 * (A4, oben und unten je ~17 px beschnitten, siehe public-derivative-map.csv).
 *
 * Das Quartal steht nicht im Heft selbst; es kommt vom Kunden (13.11.2026:
 * REVIER 01 = Q3, REVIER 02 = Q4 2026).
 */

export type MagazinePage = { readonly number: number; readonly src: string }

export type MagazineIssue = {
  readonly id: string
  readonly title: string
  readonly number: string
  readonly quarter: 1 | 2 | 3 | 4
  readonly year: number
  readonly pages: readonly MagazinePage[]
}

function pagesOf(folder: string, count: number): readonly MagazinePage[] {
  return Array.from({ length: count }, (_, index) => ({
    number: index + 1,
    src: `/magazine/${folder}/page-${String(index + 1).padStart(2, '0')}.webp`,
  }))
}

export const MAGAZINE_PAGE_SIZE = { width: 1600, height: 2245 } as const

export const MAGAZINE_ISSUES: readonly [MagazineIssue, ...MagazineIssue[]] = [
  {
    id: 'revier-02',
    title: 'REVIER 02',
    number: '02',
    quarter: 4,
    year: 2026,
    pages: pagesOf('revier-02', 16),
  },
  // Ausgabe 01 behält ihre URLs unter /magazine/revier/.
  {
    id: 'revier-01',
    title: 'REVIER 01',
    number: '01',
    quarter: 3,
    year: 2026,
    pages: pagesOf('revier', 12),
  },
]

export const CURRENT_MAGAZINE_ISSUE = MAGAZINE_ISSUES[0]
