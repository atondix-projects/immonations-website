import { COPY } from '@/content/managed-inline/glossary'
import { getManagedTree } from '@/lib/content/cockpit/server'
import type { Metadata } from 'next'
import { hasLocale } from 'next-intl'
import { setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { GlossaryFilter } from '@/components/site/glossary/glossary-filter'
import { JsonLd } from '@/components/site/json-ld'
import { CtaBand } from '@/components/site/templates/cta-band'
import { PageHero } from '@/components/site/templates/page-hero'
import { routing } from '@/i18n/routing'
import { listGlossaryEntries } from '@/lib/content/glossary'
import { getRouteById } from '@/lib/routing/route-catalog'
import { breadcrumbList, definedTermSet } from '@/lib/seo/jsonld'
import { buildMetadata } from '@/lib/seo/metadata'
import { SITE as SITE_FALLBACK } from '@/lib/seo/site'

export const dynamic = 'force-dynamic'
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  const copy = await getManagedTree('inline_glossary', locale, COPY[locale])
  return buildMetadata({
    locale,
    path: '/glossary',
    localizedPaths: { de: '/lexikon', en: '/glossary' },
    title: copy.title,
    description: copy.description,
  })
}

export default async function GlossaryPage({ params }: { params: Promise<{ locale: string }> }) {
  const SITE = await getManagedTree('site', 'de', SITE_FALLBACK)

  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  setRequestLocale(locale)
  const copy = await getManagedTree('inline_glossary', locale, COPY[locale])
  const entries = listGlossaryEntries(locale)
  const route = getRouteById('glossary')
  if (!route) notFound()
  const pageUrl = `${SITE.url}/${locale}${route.paths[locale]}`
  return (
    <div className="bg-background">
      <JsonLd
        data={[
          breadcrumbList([
            { name: copy.home, url: `${SITE.url}/${locale}` },
            { name: copy.title, url: pageUrl },
          ]),
          definedTermSet({
            locale,
            url: pageUrl,
            name: copy.title,
            description: copy.description,
            terms: entries.map(({ term, definition }) => ({ name: term, description: definition })),
          }),
        ]}
      />
      <PageHero
        eyebrow={copy.eyebrow}
        title={copy.title}
        lede={copy.lede}
        actions={{ primary: { label: copy.ctaLabel, href: '/property-valuation' } }}
      />
      <GlossaryFilter
        entries={entries}
        allLabel={copy.all}
        filterLabel={copy.filter}
        filterHint={copy.filterHint}
        countSingular={copy.countSingular}
        countPlural={copy.countPlural}
      />
      <CtaBand
        title={copy.ctaTitle}
        text={copy.ctaText}
        primary={{ label: copy.ctaLabel, href: '/property-valuation' }}
      />
    </div>
  )
}
