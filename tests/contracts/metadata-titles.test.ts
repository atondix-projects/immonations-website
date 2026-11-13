import { readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import type { Metadata } from 'next'
import { describe, expect, it } from 'vitest'
import de from '../../messages/de.json'
import en from '../../messages/en.json'
import { getAiPageCopy } from '@/content/ai-page'
import { getAppointmentPageCopy } from '@/content/appointment-page'
import { getLandValuePageCopy } from '@/content/land-value-page'
import { getMagazinePageCopy } from '@/content/magazine-page'
import { getAwardsPageCopy } from '@/content/awards-page'
import { getGroupPageCopy } from '@/content/group-page'
import { getWarningSignsPageCopy } from '@/content/warning-signs-page'
import { getCatalogPage, type CatalogPageId } from '@/content/catalog-pages'
import { listAllPosts } from '@/lib/content/blog'
import { getMarketDataCopy, getMarketOverviewCopy } from '@/lib/content/market-insights'
import { REFERENCE_RECORDS } from '@/lib/content/references'
import { listAllSituationGuides } from '@/lib/content/situations'
import { BRAND_TITLE_TEMPLATE, buildMetadata } from '@/lib/seo/metadata'
import { SITE } from '@/lib/seo/site'

/**
 * Title convention (see `src/lib/seo/metadata.ts`): page titles carry no brand suffix, the
 * layout template appends it once, and a title that already names the brand renders
 * verbatim. Every resolved `<title>` and social title must name the brand exactly once.
 */

const LOCALES = ['de', 'en'] as const
const CATALOG_IDS: readonly CatalogPageId[] = [
  'selling-situations',
  'buyer-search',
  'virtual-tour',
  'ai',
  'warning-signs',
  'appointment',
  'market-data',
  'market',
  'glossary',
  'magazine',
  'sold',
  'reviews',
  'testimonials',
  'awards',
  'engagement',
  'group',
  'partners',
  'directions',
  'video',
  'social',
  'html-sitemap',
  'seo',
]

type TitleCase = {
  source: string
  title: string
  absoluteTitle?: boolean
  /** Erwartete Nennungen von „Immonation" — >1 nur, wenn ein Firmenname sie zusätzlich trägt. */
  brandMentions?: number
}

function brandCount(value: string): number {
  return value.match(new RegExp(SITE.name, 'gi'))?.length ?? 0
}

/** Mirrors Next's resolution of a leaf title against the parent layout's template. */
function resolveDocumentTitle(title: Metadata['title']): string {
  if (typeof title === 'string') return BRAND_TITLE_TEMPLATE.replace('%s', title)
  if (title && typeof title === 'object') {
    if ('absolute' in title && title.absolute) return title.absolute
    if ('default' in title) return title.default
  }
  throw new Error(`Unresolvable title: ${JSON.stringify(title)}`)
}

function collectMessageTitles(node: unknown, trail: string, out: TitleCase[]) {
  if (!node || typeof node !== 'object') return
  for (const [key, value] of Object.entries(node)) {
    const here = `${trail}.${key}`
    if (typeof value === 'string') {
      const isMetaTitle = key === 'metaTitle' || (key === 'title' && /\.metadata$/.test(trail))
      if (isMetaTitle) out.push({ source: here, title: value })
    } else {
      collectMessageTitles(value, here, out)
    }
  }
}

async function collectTitleCases(): Promise<TitleCase[]> {
  const cases: TitleCase[] = []
  collectMessageTitles(de, 'messages/de', cases)
  collectMessageTitles(en, 'messages/en', cases)

  for (const locale of LOCALES) {
    for (const id of CATALOG_IDS) {
      const page = getCatalogPage(id, locale)
      cases.push({ source: `catalog:${id}:${locale}`, title: page.metaTitle ?? page.title })
    }
    cases.push({
      source: `appointment:${locale}`,
      title: getAppointmentPageCopy(locale).metaTitle,
      absoluteTitle: true,
    })
    cases.push({ source: `ai:${locale}`, title: getAiPageCopy(locale).metaTitle })
    cases.push({
      source: `warning-signs:${locale}`,
      title: getWarningSignsPageCopy(locale).metaTitle,
      absoluteTitle: true,
    })
    cases.push({
      source: `land-value:${locale}`,
      title: getLandValuePageCopy(locale).metaTitle,
      absoluteTitle: true,
    })
    cases.push({
      source: `magazine:${locale}`,
      title: getMagazinePageCopy(locale).metaTitle,
      absoluteTitle: true,
    })
    cases.push({
      source: `awards:${locale}`,
      title: getAwardsPageCopy(locale).metaTitle,
      absoluteTitle: true,
    })
    // Kundentitel Seite 17 nennt die Marke und den Firmennamen „Immonation GmbH".
    cases.push({
      source: `group:${locale}`,
      title: getGroupPageCopy(locale).metaTitle,
      absoluteTitle: true,
      brandMentions: 2,
    })
    cases.push({ source: `market-data:${locale}`, title: getMarketDataCopy(locale).metadata.title })
    cases.push({
      source: `market-overview:${locale}`,
      title: getMarketOverviewCopy(locale).metadata.title,
    })
    for (const record of REFERENCE_RECORDS) {
      cases.push({ source: `reference:${record.id}:${locale}`, title: record.title[locale] })
    }
  }
  for (const guide of listAllSituationGuides()) {
    cases.push({ source: `situation:${guide.slug}`, title: guide.title })
  }
  for (const post of await listAllPosts()) {
    cases.push({ source: `blog:${post.locale}/${post.slug}`, title: post.title })
  }
  return cases
}

function metadataFor({ title, absoluteTitle }: TitleCase): Metadata {
  return buildMetadata({ locale: 'de', path: '/', title, description: 'x', absoluteTitle })
}

describe('metadata title contract', () => {
  it('names the brand exactly once in every resolved document and social title', async () => {
    const cases = await collectTitleCases()
    expect(cases.length).toBeGreaterThan(50)

    const offenders = cases.flatMap((entry) => {
      const metadata = metadataFor(entry)
      const rendered = {
        document: resolveDocumentTitle(metadata.title),
        openGraph: String(metadata.openGraph?.title),
        twitter: String(metadata.twitter?.title),
      }
      return Object.entries(rendered)
        .filter(([, value]) => brandCount(value) !== (entry.brandMentions ?? 1))
        .map(([kind, value]) => `${entry.source} (${kind}): ${value}`)
    })
    expect(offenders).toEqual([])
  })

  it('appends the brand once to plain titles and renders brand-naming titles verbatim', () => {
    expect(resolveDocumentTitle(metadataFor({ source: 't', title: 'Bewertungen' }).title)).toBe(
      `Bewertungen · ${SITE.name}`,
    )
    expect(resolveDocumentTitle(metadataFor({ source: 't', title: 'Über Immonation' }).title)).toBe(
      'Über Immonation',
    )
    const clientTitle = { source: 't', title: 'Ratgeber Erbe – Immonation Nürnberg' }
    expect(resolveDocumentTitle(metadataFor({ ...clientTitle, absoluteTitle: true }).title)).toBe(
      clientTitle.title,
    )
  })

  it('keeps the layout template intact for its own brand-only default title', () => {
    const layout = buildMetadata({
      locale: 'de',
      path: '/',
      title: SITE.name,
      titleTemplate: BRAND_TITLE_TEMPLATE,
      description: 'x',
    })
    expect(layout.title).toEqual({ default: SITE.name, template: BRAND_TITLE_TEMPLATE })
    expect(layout.openGraph?.title).toBe(SITE.name)
  })

  it('never hardcodes a brand suffix in title sources', () => {
    const roots = ['src/app', 'src/content', 'src/lib', 'messages']
    // Guide pages carry the client's meta titles verbatim (incl. "| Immonation") and
    // render them via `absoluteTitle`, so the brand still appears exactly once.
    const exemptDirs = [path.normalize('src/content/guides')]
    // Same for the appointment, warning-signs, land-value, magazine, awards and group pages' client meta titles
    // ("| Immonation …").
    const exempt = new Set([
      path.normalize('src/lib/seo/metadata.ts'),
      path.normalize('src/content/appointment-page.ts'),
      path.normalize('src/content/warning-signs-page.ts'),
      path.normalize('src/content/land-value-page.ts'),
      path.normalize('src/content/magazine-page.ts'),
      path.normalize('src/content/awards-page.ts'),
      path.normalize('src/content/group-page.ts'),
    ])
    const suffix = new RegExp(`\\s[|·–—-]\\s*${SITE.name}\\b`)
    const offenders: string[] = []

    const visit = (entry: string) => {
      if (statSync(entry).isDirectory()) {
        for (const child of readdirSync(entry)) visit(path.join(entry, child))
        return
      }
      const normalized = path.normalize(entry)
      if (!/\.(tsx?|json)$/.test(entry) || exempt.has(normalized)) return
      if (exemptDirs.some((dir) => normalized.startsWith(dir))) return
      readFileSync(entry, 'utf8')
        .split('\n')
        .forEach((line, index) => {
          if (/title/i.test(line) && suffix.test(line)) {
            offenders.push(`${entry}:${index + 1}: ${line.trim()}`)
          }
        })
    }
    roots.forEach(visit)
    expect(offenders).toEqual([])
  })
})
