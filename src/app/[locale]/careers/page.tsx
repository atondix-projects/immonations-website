import { getManagedTree } from '@/lib/content/cockpit/server'
import type { Metadata } from 'next'
import { hasLocale } from 'next-intl'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { ArrowUpRight } from 'lucide-react'
import { routing } from '@/i18n/routing'
import { Link } from '@/i18n/navigation'
import { buildMetadata } from '@/lib/seo/metadata'
import { localizePath } from '@/lib/seo/routes'
import { JsonLd } from '@/components/site/json-ld'
import { breadcrumbList } from '@/lib/seo/jsonld'
import { SITE as SITE_FALLBACK } from '@/lib/seo/site'
import { JOBS, type JobCopy } from '@/lib/content/jobs'
import { PageHero } from '@/components/site/templates/page-hero'
import { CtaBand } from '@/components/site/templates/cta-band'
import { CONTAINER, SectionHeader } from '@/components/site/home/section-shell'
import {
  ApplyPanel,
  CommonBenefits,
  JobTiles,
  positionOptions,
  type ApplyLabels,
  type CommonItem,
} from '@/components/site/careers/career-blocks'
import { ApplicationForm } from '@/components/site/careers/application-form'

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
  const t = await getTranslations({ locale, namespace: 'CareersPage' })

  return buildMetadata({
    locale,
    path: '/careers',
    title: t('metadata.title'),
    description: t('metadata.description'),
    localizedPaths: {
      de: localizePath('/careers', 'de'),
      en: localizePath('/careers', 'en'),
    },
  })
}

export default async function CareersPage({ params }: { params: Promise<{ locale: string }> }) {
  const SITE = await getManagedTree('site', 'de', SITE_FALLBACK)

  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  setRequestLocale(locale)

  const t = await getTranslations('CareersPage')
  const nav = await getTranslations('Nav')
  const commonItems = t.raw('common.items') as CommonItem[]
  const applyLabels = t.raw('apply') as ApplyLabels
  const form = await getTranslations('ApplicationForm')
  const positions = positionOptions(
    (id) => (t.raw(`jobs.${id}`) as JobCopy).title,
    form('initiative'),
  )
  const jobs = JOBS.map((record) => {
    const copy = t.raw(`jobs.${record.id}`) as JobCopy
    return { record, locale, title: copy.title, area: copy.area, teaser: copy.teaser }
  })

  return (
    <>
      <JsonLd
        data={breadcrumbList([
          { name: nav('home'), url: `${SITE.url}/${locale}` },
          { name: t('eyebrow'), url: `${SITE.url}/${locale}${localizePath('/careers', locale)}` },
        ])}
      />
      <PageHero
        eyebrow={t('eyebrow')}
        title={t('title')}
        lede={t('lede')}
        actions={{ primary: { label: t('cta.primaryLabel'), href: '/contact' } }}
      />

      <section className="border-border bg-muted/45 border-y py-10">
        <div className={CONTAINER}>
          <p className="max-w-[78ch] text-[17px] leading-[1.7] text-pretty">{t('answer')}</p>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className={CONTAINER}>
          <SectionHeader eyebrow={t('openings.eyebrow')} title={t('openings.title')} />
          <p className="text-muted-foreground -mt-6 mb-10 max-w-[62ch] leading-[1.7] md:-mt-10">
            {t('openings.text')}
          </p>
          <JobTiles jobs={jobs} linkLabel={t('openings.link')} filledLabel={t('openings.filled')} />
        </div>
      </section>

      <div className="border-border border-t">
        <CommonBenefits
          eyebrow={t('common.eyebrow')}
          title={t('common.title')}
          items={commonItems}
        />
      </div>

      <ApplyPanel labels={applyLabels}>
        <ApplicationForm positions={positions} defaultPosition="initiative" />
      </ApplyPanel>

      <section className="py-16 md:py-20">
        <div className={CONTAINER}>
          <Link
            href="/partners"
            className="group border-border hover:bg-muted/50 grid gap-6 border p-7 transition-colors md:grid-cols-[1fr_auto] md:items-end md:p-9"
          >
            <div>
              <p className="text-brand-700 text-[12px] font-semibold tracking-[0.16em] uppercase">
                {t('agentTrack.eyebrow')}
              </p>
              <h2 className="mt-3 max-w-[24ch] font-serif text-3xl font-medium tracking-[-0.02em] text-balance">
                {t('agentTrack.title')}
              </h2>
              <p className="text-muted-foreground mt-4 max-w-[62ch] leading-[1.65] text-pretty">
                {t('agentTrack.text')}
              </p>
            </div>
            <span className="text-brand-700 inline-flex min-h-11 items-center gap-2 text-sm font-semibold">
              {t('agentTrack.link')}
              <ArrowUpRight
                className="size-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
                aria-hidden="true"
              />
            </span>
          </Link>
        </div>
      </section>

      <CtaBand
        title={t('cta.title')}
        text={t('cta.text')}
        primary={{ label: t('cta.primaryLabel'), href: '/contact' }}
      />
    </>
  )
}
