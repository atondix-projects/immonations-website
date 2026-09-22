import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { GUIDES, getGuide, type GuideBlock, type GuideLocale } from '@/content/guides'
import { getNavigation } from '@/content/navigation'
import { PATHNAMES } from '@/i18n/pathnames'
import {
  PUBLISHED_GOOGLE_RATING,
  PUBLISHED_GOOGLE_REVIEW_COUNT,
} from '@/lib/content/google-reviews'
import { getPriceAtlasCoverage, getPriceAtlasGroup } from '@/lib/content/price-atlas'
import {
  getCanonicalTarget,
  getRouteById,
  isRouteNoindex,
  listIndexableRoutes,
} from '@/lib/routing/route-catalog'

const LOCALES: readonly GuideLocale[] = ['de', 'en']

/** Routen und FAQ-Anzahl laut Kundenvorlage „Immonation_7_SEO_Seiten_Andreas.pdf". */
const CLIENT_BRIEF = {
  'speculation-tax': { de: '/spekulationssteuer-immobilie', faq: 5 },
  'sell-without-agent': { de: '/immobilie-verkaufen-ohne-makler', faq: 5 },
  'property-prices-nuremberg-2026': { de: '/immobilienpreise-nuernberg-2026', faq: 4 },
  'energy-certificate': { de: '/energieausweis-pflicht-kosten', faq: 5 },
  'documents-checklist': { de: '/immobilie-verkaufen-checkliste-unterlagen', faq: 4 },
  'sell-renovation-property': { de: '/sanierungsbeduerftige-immobilie-verkaufen', faq: 4 },
  'immonation-experiences': { de: '/immonation-erfahrungen', faq: 4 },
} as const

function textOf(block: GuideBlock): string {
  switch (block.kind) {
    case 'paragraph':
      return block.text
    case 'list':
    case 'steps':
      return block.items.join(' ')
    default:
      return ''
  }
}

describe('guide pages (PDF-G)', () => {
  it('PDF-G-01 publishes exactly the seven guides from the client brief', () => {
    expect(GUIDES.map((guide) => guide.id).sort()).toEqual(Object.keys(CLIENT_BRIEF).sort())
  })

  it.each(GUIDES)('PDF-G-02 registers $id on the client route and in the sitemap', (guide) => {
    const pathname = PATHNAMES[guide.internal]
    expect(pathname).toMatchObject({ de: CLIENT_BRIEF[guide.id].de })

    const record = getRouteById(`guide:${guide.id}`)
    expect(record?.status).toBe('published')
    expect(record && isRouteNoindex(record)).toBe(false)
  })

  it('PDF-G-03 keeps every guide out of the main navigation', () => {
    const internals = new Set<string>(GUIDES.map((guide) => guide.internal))
    for (const locale of LOCALES) {
      const hrefs = getNavigation(locale).flatMap((group) =>
        group.links.map((link) => String(link.href)),
      )
      expect(hrefs.filter((href) => internals.has(href))).toEqual([])
    }
  })

  it.each(GUIDES)(
    'PDF-G-04 gives $id its own meta data and full FAQ in both languages',
    (guide) => {
      for (const locale of LOCALES) {
        const copy = guide.copy[locale]
        // Brand exactly once: as the client's "| Immonation" suffix, or at the start.
        expect(copy.metaTitle.match(/Immonation/g)).toHaveLength(1)
        expect(copy.metaDescription.length).toBeGreaterThan(80)
        expect(copy.faq).toHaveLength(CLIENT_BRIEF[guide.id].faq)
      }
    },
  )

  it.each(GUIDES)('PDF-G-05 keeps $id structurally identical in DE and EN', (guide) => {
    const shape = (locale: GuideLocale) =>
      guide.copy[locale].sections.map((section) => ({
        id: section.id,
        blocks: section.blocks.map((block) => block.kind),
      }))

    expect(shape('en')).toEqual(shape('de'))
    const ids = shape('de').map((section) => section.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('PDF-G-06 quotes the Nuremberg range and coverage straight from the price atlas', () => {
    const group = getPriceAtlasGroup('nuernberg', 'apartment')
    const extremes = [...group.entries.slice(0, 2), ...group.entries.slice(-2)]
    expect(extremes.map((entry) => entry.district)).toEqual([
      'Erlenstegen',
      'St. Johannis',
      'Werderau',
      'Rangierbahnhof',
    ])

    const guide = getGuide('property-prices-nuremberg-2026')
    const text = guide.copy.de.sections.flatMap((section) => section.blocks.map(textOf)).join(' ')
    const format = (value: number) => new Intl.NumberFormat('de-DE').format(value)
    expect(text).toContain(`${format(group.scale?.low ?? 0)} und ${format(group.scale?.high ?? 0)}`)

    const coverage = getPriceAtlasCoverage()
    const extract = guide.copy.de.sections
      .flatMap((section) => section.blocks)
      .find((block) => block.kind === 'price-extract')
    expect(extract && 'note' in extract ? extract.note : '').toContain(
      `alle ${coverage.districts} Stadtteile aus fünf Städten`,
    )
    expect(coverage.cities).toBe(5)
  })

  it('PDF-G-07 keeps the Erfahrungen figures in sync with the published Google fallback', () => {
    const guide = getGuide('immonation-experiences')
    const rating = PUBLISHED_GOOGLE_RATING.toFixed(1)
    const german = JSON.stringify(guide.copy.de)
    const english = JSON.stringify(guide.copy.en)

    expect(german).toContain(
      `${rating.replace('.', ',')} von 5 aus ${PUBLISHED_GOOGLE_REVIEW_COUNT}`,
    )
    expect(english).toContain(`${rating} out of 5 from ${PUBLISHED_GOOGLE_REVIEW_COUNT}`)
  })

  it('PDF-G-11 lets the thin "Sanierung" situation page defer to the renovation guide', () => {
    expect(getCanonicalTarget('situation:sanierung')).toBe('/sell-renovation-property')
    const indexable = listIndexableRoutes().map((routeRecord) => routeRecord.id)
    expect(indexable).not.toContain('situation:sanierung')
    expect(indexable).toContain('guide:sell-renovation-property')
  })

  it('PDF-G-08 lists every guide in llms.txt and llms-full.txt', () => {
    const llms = readFileSync(join(process.cwd(), 'public/llms.txt'), 'utf-8')
    const llmsFull = readFileSync(join(process.cwd(), 'public/llms-full.txt'), 'utf-8')
    for (const guide of GUIDES) {
      const paths = PATHNAMES[guide.internal]
      expect(llms).toContain(`/de${paths.de}`)
      expect(llms).toContain(`/en${paths.en}`)
      expect(llmsFull).toContain(`/de${paths.de}`)
    }
  })
})
