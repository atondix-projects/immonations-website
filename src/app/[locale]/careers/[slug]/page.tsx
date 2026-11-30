import { getManagedTree } from '@/lib/content/cockpit/server'
import { ManagedAnchor } from '@/components/site/managed-anchor'
import type { Metadata } from 'next'
import { ArrowLeft, Briefcase, MapPin } from 'lucide-react'
import { hasLocale } from 'next-intl'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { Link } from '@/i18n/navigation'
import { routing } from '@/i18n/routing'
import {
  buildJobDescriptionHtml,
  getJobBySlug,
  isJobOpen,
  JOBS,
  type JobCopy,
} from '@/lib/content/jobs'
import { breadcrumbList, jobPosting } from '@/lib/seo/jsonld'
import { buildMetadata } from '@/lib/seo/metadata'
import { localizePath } from '@/lib/seo/routes'
import { SITE as SITE_FALLBACK } from '@/lib/seo/site'
import { JsonLd } from '@/components/site/json-ld'
import { PageHero } from '@/components/site/templates/page-hero'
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
export const dynamicParams = false

type Params = Promise<{ locale: string; slug: string }>

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    JOBS.map((record) => ({ locale, slug: record.slugs[locale] })),
  )
}

function jobPath(locale: (typeof routing.locales)[number], slug: string) {
  return localizePath('/careers/[slug]', locale).replace('[slug]', slug)
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, slug } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  const record = getJobBySlug(locale, slug)
  if (!record) notFound()
  const t = await getTranslations({ locale, namespace: 'CareersPage' })
  const copy = t.raw(`jobs.${record.id}`) as JobCopy

  return buildMetadata({
    locale,
    path: `/careers/${slug}`,
    title: copy.metaTitle,
    description: copy.metaDescription,
    noindex: !isJobOpen(record),
    localizedPaths: {
      de: jobPath('de', record.slugs.de),
      en: jobPath('en', record.slugs.en),
    },
  })
}

export default async function JobPage({ params }: { params: Params }) {
  const SITE = await getManagedTree('site', 'de', SITE_FALLBACK)

  const { locale, slug } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  setRequestLocale(locale)
  const record = getJobBySlug(locale, slug)
  if (!record) notFound()

  const t = await getTranslations('CareersPage')
  const nav = await getTranslations('Nav')
  const copy = t.raw(`jobs.${record.id}`) as JobCopy
  const open = isJobOpen(record)
  const form = await getTranslations('ApplicationForm')
  const positions = positionOptions(
    (id) => (t.raw(`jobs.${id}`) as JobCopy).title,
    form('initiative'),
  )
  const url = `${SITE.url}/${locale}${jobPath(locale, slug)}`
  const sectionLabels = {
    tasks: record.kind === 'apprenticeship' ? t('detail.learn') : t('detail.tasks'),
    profile: t('detail.profile'),
    offer: t('detail.offer'),
  }
  const others = JOBS.filter((other) => other.id !== record.id && isJobOpen(other))
    .slice(0, 3)
    .map((other) => {
      const otherCopy = t.raw(`jobs.${other.id}`) as JobCopy
      return {
        record: other,
        locale,
        title: otherCopy.title,
        area: otherCopy.area,
        teaser: otherCopy.teaser,
      }
    })

  return (
    <article className="bg-background">
      <JsonLd
        data={[
          breadcrumbList([
            { name: nav('home'), url: `${SITE.url}/${locale}` },
            {
              name: t('detail.hub'),
              url: `${SITE.url}/${locale}${localizePath('/careers', locale)}`,
            },
            { name: copy.title, url },
          ]),
          ...(open
            ? [
                jobPosting({
                  url,
                  title: copy.title,
                  description: buildJobDescriptionHtml(copy, sectionLabels),
                  datePosted: record.datePosted,
                  validThrough: record.validThrough,
                  employmentType: record.employmentType,
                }),
              ]
            : []),
        ]}
      />

      <PageHero eyebrow={copy.area} title={copy.heading} lede={copy.intro} />

      <section className="border-border bg-muted/45 border-y py-8">
        <div className={`${CONTAINER} flex flex-wrap items-center justify-between gap-6`}>
          <dl className="flex flex-wrap gap-x-10 gap-y-4 text-[15px]">
            <div>
              <dt className="text-muted-foreground flex items-center gap-3 text-xs font-semibold tracking-[0.12em] uppercase">
                <Briefcase className="text-primary size-5 shrink-0" aria-hidden="true" />
                {t('detail.employment')}
              </dt>
              <dd className="mt-1 pl-8 font-medium">{copy.employment}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground flex items-center gap-3 text-xs font-semibold tracking-[0.12em] uppercase">
                <MapPin className="text-primary size-5 shrink-0" aria-hidden="true" />
                {t('detail.location')}
              </dt>
              <dd className="mt-1 pl-8 font-medium">{t('detail.locationValue')}</dd>
            </div>
          </dl>
          {open ? (
            <ManagedAnchor
              href="#bewerbung"
              className="bg-primary hover:bg-primary/90 inline-flex min-h-11 items-center justify-center px-6 py-3 text-sm font-semibold text-white transition-colors active:translate-y-px"
            >
              {t('apply.title')}
            </ManagedAnchor>
          ) : null}
        </div>
      </section>

      {open ? null : (
        <div className={`${CONTAINER} pt-10`}>
          <p
            role="status"
            className="border-brand-700 bg-brand-100 border-l-4 px-5 py-4 font-medium"
          >
            {t('detail.filledNotice')}
          </p>
        </div>
      )}

      <section className="py-14 md:py-20">
        <div className={`${CONTAINER} grid gap-12 lg:grid-cols-3 lg:gap-10`}>
          {(
            [
              [sectionLabels.tasks, copy.tasks],
              [sectionLabels.profile, copy.profile],
              [sectionLabels.offer, copy.offer],
            ] as const
          ).map(([heading, items]) => (
            <div key={heading}>
              <h2 className="border-foreground border-b pb-3 font-serif text-2xl font-medium">
                {heading}
              </h2>
              <ul className="mt-5 flex flex-col gap-3.5">
                {items.map((item) => (
                  <li key={item} className="flex gap-3 leading-[1.6] text-pretty">
                    <span
                      className="bg-primary mt-[0.6em] size-1.5 shrink-0 rounded-full"
                      aria-hidden="true"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className={`${CONTAINER} mt-12`}>
          <p className="max-w-[60ch] font-serif text-[1.6rem] leading-[1.25] text-balance">
            {copy.closing}
          </p>
        </div>
      </section>

      {open ? (
        <ApplyPanel labels={t.raw('apply') as ApplyLabels}>
          <ApplicationForm
            positions={positions}
            defaultPosition={record.id}
            defaultWorkload={record.kind === 'apprenticeship' ? 'apprenticeship' : undefined}
          />
        </ApplyPanel>
      ) : null}

      <div className="border-border border-b">
        <CommonBenefits
          title={t('detail.commonTitle')}
          items={(t.raw('common.items') as CommonItem[]).filter(
            (item) => record.kind === 'employment' || !item.employmentOnly,
          )}
        />
      </div>

      {others.length > 0 ? (
        <section className="py-16 md:py-24">
          <div className={CONTAINER}>
            <SectionHeader
              title={t('detail.others')}
              link={{ label: t('detail.back'), href: '/careers' }}
            />
            <JobTiles
              jobs={others}
              linkLabel={t('openings.link')}
              filledLabel={t('openings.filled')}
            />
          </div>
        </section>
      ) : null}

      <div className={`${CONTAINER} pb-16`}>
        <Link
          href="/careers"
          className="text-brand-700 inline-flex min-h-11 items-center gap-2 text-sm font-semibold"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          {t('detail.back')}
        </Link>
      </div>
    </article>
  )
}
