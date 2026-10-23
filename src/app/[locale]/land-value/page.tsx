import type { Metadata } from 'next'
import { ArrowUpRight, ExternalLink } from 'lucide-react'
import { hasLocale } from 'next-intl'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { DataProvenance } from '@/components/site/data-provenance'
import { JsonLd } from '@/components/site/json-ld'
import {
  RegionValuesGrid,
  type RegionLandValue,
} from '@/components/site/land-value/region-values-grid'
import { CtaBand } from '@/components/site/templates/cta-band'
import { FaqSection, type FaqItem } from '@/components/site/templates/faq-section'
import { PageHero } from '@/components/site/templates/page-hero'
import { BORIS_BAYERN_URL, getLandValuePageCopy } from '@/content/land-value-page'
import { Link } from '@/i18n/navigation'
import { routing } from '@/i18n/routing'
import { DATA_AS_OF } from '@/lib/content/provenance'
import { breadcrumbList, faqPage } from '@/lib/seo/jsonld'
import { buildMetadata } from '@/lib/seo/metadata'
import { localizePath } from '@/lib/seo/routes'
import { SITE } from '@/lib/seo/site'
import { cn } from '@/lib/utils'

export const dynamic = 'force-static'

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
  const t = await getTranslations({ locale, namespace: 'LandValuePage' })

  return buildMetadata({
    locale,
    path: '/land-value',
    // Kundentitel wörtlich inkl. „| Immonation" — kein zweites Marken-Suffix.
    title: getLandValuePageCopy(locale).metaTitle,
    absoluteTitle: true,
    description: t('metadata.description'),
    localizedPaths: {
      de: localizePath('/land-value', 'de'),
      en: localizePath('/land-value', 'en'),
    },
  })
}

const EYEBROW_LIGHT =
  'text-brand-700 text-[11px] font-semibold tracking-[0.22em] uppercase md:text-xs'
const SECTION_TITLE =
  'mt-4 font-serif text-[2.35rem] leading-[1.04] font-medium tracking-[-0.025em] text-balance break-words hyphens-headline md:text-[3.2rem]'
const CONTAINER = 'mx-auto w-full max-w-[1320px] px-5 sm:px-7 lg:px-12'
const TH = 'bg-brand-800 px-4 py-3 text-sm font-semibold text-white'
const TD = 'border-border border-t px-4 py-3 align-top text-neutral-700'

export default async function LandValuePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  setRequestLocale(locale)

  const t = await getTranslations('LandValuePage')
  const nav = await getTranslations('Nav')
  const valueRows = t.raw('values.rows') as RegionLandValue[]
  const faqItems = t.raw('faq.items') as FaqItem[]
  const pageUrl = `${SITE.url}/${locale}${localizePath('/land-value', locale)}`

  const copy = getLandValuePageCopy(locale)

  return (
    <div className="bg-background">
      <JsonLd
        data={[
          breadcrumbList([
            { name: nav('home'), url: `${SITE.url}/${locale}` },
            { name: t('hero.title'), url: pageUrl },
          ]),
          faqPage(faqItems),
        ]}
      />

      <PageHero eyebrow={t('hero.eyebrow')} title={t('hero.title')} lede={t('hero.lede')} />

      <section className="border-border bg-muted/45 border-y py-18 md:py-24">
        <div className={CONTAINER}>
          <h2 className={cn(SECTION_TITLE, 'mt-0 max-w-[20ch]')}>{copy.find.title}</h2>
          <p className="mt-6 max-w-[68ch] text-[17px] leading-[1.75] text-pretty">
            {copy.find.text}
          </p>
          <div className="border-border bg-background mt-10 overflow-x-auto border">
            <table className="w-full min-w-[36rem] border-collapse text-left text-[15px] leading-[1.6]">
              <thead>
                <tr>
                  <th scope="col" className={TH}>
                    {copy.find.columns.area}
                  </th>
                  <th scope="col" className={TH}>
                    {copy.find.columns.authority}
                  </th>
                  <th scope="col" className={TH}>
                    {copy.find.columns.online}
                  </th>
                </tr>
              </thead>
              <tbody>
                {copy.find.rows.map((row) => (
                  <tr key={row.area} className="even:bg-muted/50">
                    <th
                      scope="row"
                      className="border-border border-t px-4 py-3 align-top font-semibold text-neutral-900"
                    >
                      {row.area}
                    </th>
                    <td className={TD}>{row.authority}</td>
                    <td className={TD}>
                      <a
                        href={BORIS_BAYERN_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-brand-700 inline-flex items-center gap-1.5 font-semibold underline-offset-4 hover:underline"
                      >
                        {copy.find.onlineLabel}
                        <ExternalLink className="size-3.5" aria-hidden="true" />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="py-18 md:py-24">
        <div className={CONTAINER}>
          <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-end lg:gap-16">
            <div>
              <p className={EYEBROW_LIGHT}>{t('values.eyebrow')}</p>
              <h2 className={cn(SECTION_TITLE, 'max-w-[18ch]')}>{t('values.title')}</h2>
            </div>
            <p className="text-muted-foreground max-w-[64ch] text-[16px] leading-[1.75] text-pretty">
              {t('values.intro')}
            </p>
          </div>

          <RegionValuesGrid className="mt-12" rows={valueRows} unit={t('values.unit')} />

          <DataProvenance
            asOf={DATA_AS_OF[locale]}
            source={copy.sourceLabel}
            note={t('values.disclaimer')}
          />
        </div>
      </section>

      <section className="border-border bg-muted/45 border-y py-18 md:py-24">
        <div className={CONTAINER}>
          <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
            <h2 className={cn(SECTION_TITLE, 'mt-0 max-w-[16ch]')}>{copy.difference.title}</h2>
            <ul className="marker:text-brand-600 flex list-disc flex-col gap-4 pl-5 text-[17px] leading-[1.7] text-pretty lg:pt-3">
              {copy.difference.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="py-18 md:py-24">
        <div className={CONTAINER}>
          <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
            <h2 className={cn(SECTION_TITLE, 'mt-0 max-w-[16ch]')}>{copy.example.title}</h2>
            <p className="border-brand-600 bg-muted/45 max-w-[68ch] border-l-2 px-6 py-5 text-[17px] leading-[1.75] text-pretty">
              {copy.example.text}
            </p>
          </div>
        </div>
      </section>

      <section className="border-border border-t py-16 md:py-20">
        <div
          className={cn(CONTAINER, 'grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-end lg:gap-16')}
        >
          <h2 className="max-w-[18ch] font-serif text-[2rem] leading-[1.08] font-medium tracking-[-0.02em] text-balance md:text-[2.6rem]">
            {copy.potential.title}
          </h2>
          <div>
            <p className="max-w-[62ch] text-[17px] leading-[1.75] text-pretty">
              {copy.potential.text}
            </p>
            <ul className="mt-6 flex flex-wrap gap-3">
              {copy.potential.links.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="border-border inline-flex min-h-11 items-center gap-2 border px-5 py-2.5 text-sm font-semibold transition-colors hover:border-neutral-900 active:translate-y-px"
                  >
                    {link.label}
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <FaqSection title={t('faq.title')} items={faqItems} />

      <CtaBand
        title={t('cta.title')}
        text={t('cta.text')}
        primary={{ label: t('cta.primary'), href: '/property-valuation' }}
        secondary={{ label: t('cta.secondary'), href: '/appointment' }}
      />
    </div>
  )
}
