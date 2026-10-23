import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  GUIDES,
  HOME_GUIDES,
  getGuide,
  type GuideBlock,
  type GuideId,
  type GuideLocale,
} from '@/content/guides'
import { getNavigation } from '@/content/navigation'
import { PATHNAMES } from '@/i18n/pathnames'
import {
  PUBLISHED_GOOGLE_RATING,
  PUBLISHED_GOOGLE_REVIEW_COUNT,
} from '@/lib/content/google-reviews'
import { getPriceAtlasCoverage, getPriceAtlasGroup } from '@/lib/content/price-atlas'
import { GUIDE_FOR_SITUATION } from '@/content/safe-catalog-pages'
import nextConfig from '../../next.config'
import { listAllSituationGuides } from '@/lib/content/situations'
import { getCatalogPage } from '@/content/catalog-pages'
import {
  CANONICAL_TARGETS,
  MOVED_SITUATIONS,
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

/** Grundlagen-Ratgeber G1–G9 laut `assets/new-plan/PLAN_money-pages-and-guides.md`. */
const CORNERSTONE_BRIEF = {
  'sales-process': { de: '/ablauf-immobilienverkauf', faq: 4 },
  'valuation-methods': { de: '/immobilie-bewerten-verfahren', faq: 4 },
  'agent-commission': { de: '/maklerprovision-bayern', faq: 4 },
  'sell-inherited-property': { de: '/erbimmobilie-verkaufen', faq: 4 },
  'sell-in-divorce': { de: '/immobilie-verkaufen-scheidung', faq: 4 },
  'early-repayment-penalty': { de: '/vorfaelligkeitsentschaedigung', faq: 4 },
  'notary-appointment': { de: '/notartermin-kaufvertrag', faq: 4 },
  'sell-rented-apartment': { de: '/vermietete-wohnung-verkaufen', faq: 4 },
  'purchase-costs': { de: '/kaufnebenkosten-grunderwerbsteuer', faq: 4 },
} as const

/** „Meine Situation"-Seiten 01–08 laut Umsetzungsvorlagen (Oktober 2026). */
const SITUATION_BRIEF = {
  'sell-in-insolvency': { de: '/immobilie-verkaufen-insolvenz', faq: 5 },
  'property-annuity': { de: '/immobilienverrentung-nuernberg', faq: 5 },
  'sell-for-care-home': { de: '/immobilie-verkaufen-pflegeheim', faq: 5 },
  'sell-when-relocating': { de: '/immobilie-verkaufen-umzug', faq: 4 },
  'sell-in-financial-distress': { de: '/immobilie-verkaufen-finanzielle-notlage', faq: 4 },
  'sell-with-power-of-attorney': { de: '/immobilie-verkaufen-mit-vollmacht', faq: 4 },
  'sell-commercial-property': { de: '/gewerbeimmobilie-verkaufen-nuernberg', faq: 4 },
  'sell-vacant-property': { de: '/leerstehende-immobilie-verkaufen', faq: 4 },
} as const

const BRIEF: Record<GuideId, { de: string; faq: number }> = {
  ...CLIENT_BRIEF,
  ...CORNERSTONE_BRIEF,
  ...SITUATION_BRIEF,
}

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
  it('PDF-G-01 publishes the seven client guides on the homepage plus the cornerstone guides', () => {
    expect(HOME_GUIDES.map((guide) => guide.id).sort()).toEqual(Object.keys(CLIENT_BRIEF).sort())
    expect(GUIDES.map((guide) => guide.id).sort()).toEqual(Object.keys(BRIEF).sort())
  })

  it.each(GUIDES)('PDF-G-02 registers $id on the client route and in the sitemap', (guide) => {
    const pathname = PATHNAMES[guide.internal]
    expect(pathname).toMatchObject({ de: BRIEF[guide.id].de })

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
        expect(copy.faq).toHaveLength(BRIEF[guide.id].faq)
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

  it.each([
    ['sanierung', 'sell-renovation-property'],
    ['erbfall', 'sell-inherited-property'],
    ['trennung', 'sell-in-divorce'],
    ['kapitalanlage', 'sell-rented-apartment'],
  ] as const)('PDF-G-11 lets the situation page "%s" defer to the %s guide', (situation, id) => {
    expect(getCanonicalTarget(`situation:${situation}`)).toBe(`/${id}`)
    const indexable = listIndexableRoutes().map((routeRecord) => routeRecord.id)
    expect(indexable).not.toContain(`situation:${situation}`)
    expect(indexable).toContain(`guide:${id}`)
  })

  it('PDF-G-14 sends the situations hub straight to the guide for every deferred page', () => {
    for (const [situation, target] of Object.entries(CANONICAL_TARGETS)) {
      const slug = situation.replace('situation:', '')
      expect(GUIDE_FOR_SITUATION[slug], slug).toBe(target)
    }
    const mapped = new Set(Object.values(GUIDE_FOR_SITUATION))
    expect([...mapped].sort()).toEqual([...new Set(Object.values(CANONICAL_TARGETS))].sort())
  })

  it('PDF-G-12 never links a guide back to a situation page that defers to a guide', () => {
    const moved = MOVED_SITUATIONS.flatMap((entry) => [entry.slugs.de, entry.slugs.en])
    const deferred = ['sanierung', 'renovation', 'erbfall', 'inheritance', 'trennung', 'separation']
      .concat(['kapitalanlage', 'investment-property'], moved)
      .map((slug) => `"slug":"${slug}"`)
    for (const guide of GUIDES) {
      const json = JSON.stringify(guide.copy)
      for (const needle of deferred) expect(json, guide.id).not.toContain(needle)
    }
  })

  it.each(MOVED_SITUATIONS)(
    'PDF-G-16 retires the situation page $slugs.de behind a 301 to $target',
    async ({ slugs, target }) => {
      // Die alte Seite existiert nicht mehr: kein Katalogeintrag, kein Seed, kein Canonical.
      expect(getRouteById(`situation:${slugs.de}`)).toBeUndefined()
      expect(CANONICAL_TARGETS[`situation:${slugs.de}`]).toBeUndefined()
      expect(listAllSituationGuides().map((guide) => guide.slug)).not.toContain(slugs.de)
      expect(listAllSituationGuides().map((guide) => guide.slug)).not.toContain(slugs.en)

      // Beide alten Pfade antworten mit 301 direkt auf den lokalisierten Zielpfad.
      const redirects = (await nextConfig.redirects?.()) ?? []
      const destination = PATHNAMES[target]
      expect(typeof destination).toBe('object')
      const localized = destination as Record<GuideLocale, string>
      expect(redirects).toContainEqual({
        source: `/de${PATHNAMES['/situations/[slug]'].de.replace('[slug]', slugs.de)}`,
        destination: `/de${localized.de}`,
        statusCode: 301,
      })
      expect(redirects).toContainEqual({
        source: `/en${PATHNAMES['/situations/[slug]'].en.replace('[slug]', slugs.en)}`,
        destination: `/en${localized.en}`,
        statusCode: 301,
      })

      // Der Hub verlinkt die neue Seite, nicht die weiterleitende.
      for (const locale of LOCALES) {
        const hrefs = getCatalogPage('selling-situations', locale).sectionHrefs ?? []
        expect(hrefs, locale).toContain(target)
        expect(JSON.stringify(hrefs), locale).not.toContain(`"slug":"${slugs[locale]}"`)
      }

      expect(getRouteById(`guide:${target.slice(1)}`)?.status).toBe('published')
    },
  )

  it('PDF-G-13 resolves every internal guide link to a registered route', () => {
    for (const guide of GUIDES) {
      for (const locale of LOCALES) {
        const copy = guide.copy[locale]
        const hrefs = [
          ...copy.related.map((entry) => entry.href),
          ...copy.sections.flatMap((section) =>
            section.blocks.flatMap((block) => (block.kind === 'link' ? [block.href] : [])),
          ),
        ]
        for (const href of hrefs) {
          const pathname = typeof href === 'string' ? href : href.pathname
          if (typeof pathname === 'string' && pathname.startsWith('http')) continue
          expect(Object.keys(PATHNAMES), `${guide.id} ${locale}`).toContain(pathname)
        }
      }
    }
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
