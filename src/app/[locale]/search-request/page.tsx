import { getManagedTree } from '@/lib/content/cockpit/server'
import type { Metadata } from 'next'
import { ArrowUpRight } from 'lucide-react'
import { hasLocale } from 'next-intl'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { JsonLd } from '@/components/site/json-ld'
import { SearchRequestForm } from '@/components/site/search-request/search-request-form'
import { CtaBand } from '@/components/site/templates/cta-band'
import { FaqSection } from '@/components/site/templates/faq-section'
import { PageHero } from '@/components/site/templates/page-hero'
import { Link } from '@/i18n/navigation'
import { routing } from '@/i18n/routing'
import { selectFaqsForPage, toFaqSectionItems } from '@/lib/content/cockpit/faqs'
import { breadcrumbList, faqPage } from '@/lib/seo/jsonld'
import { buildMetadata } from '@/lib/seo/metadata'
import { localizePath } from '@/lib/seo/routes'
import { SITE as SITE_FALLBACK } from '@/lib/seo/site'

export const dynamic = 'force-dynamic'

type SearchStep = {
  title: string
  text: string
}

const CONTAINER = 'mx-auto w-full max-w-[1320px] px-5 sm:px-7 lg:px-12'
const EYEBROW = 'text-brand-700 text-[11px] font-semibold tracking-[0.22em] uppercase md:text-xs'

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

  const t = await getTranslations({ locale, namespace: 'SearchRequestPage' })

  return buildMetadata({
    locale,
    path: '/search-request',
    title: t('metadata.title'),
    description: t('metadata.description'),
    localizedPaths: { de: '/suchauftrag', en: '/search-request' },
  })
}

export default async function SearchRequestPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const SITE = await getManagedTree('site', 'de', SITE_FALLBACK)

  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  setRequestLocale(locale)

  const t = await getTranslations('SearchRequestPage')
  const nav = await getTranslations('Nav')
  const steps = t.raw('steps.items') as SearchStep[]
  const faqItems = toFaqSectionItems(await selectFaqsForPage(locale, 'buy'))
  const buyUrl = `${SITE.url}/${locale}${localizePath('/buy', locale)}`
  const pageUrl = `${SITE.url}/${locale}${localizePath('/search-request', locale)}`

  return (
    <div className="bg-background">
      <JsonLd
        data={[
          breadcrumbList([
            { name: nav('home'), url: `${SITE.url}/${locale}` },
            { name: nav('buy'), url: buyUrl },
            { name: t('breadcrumb'), url: pageUrl },
          ]),
          faqPage(faqItems),
        ]}
      />

      <PageHero eyebrow={t('eyebrow')} title={t('title')} lede={t('lede')} />

      <section className="bg-muted/45 py-18 md:py-24">
        <div className={`${CONTAINER} grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16`}>
          <SearchRequestForm />
          <div className="lg:pt-4">
            <p className={EYEBROW}>{t('steps.eyebrow')}</p>
            <h2 className="hyphens-headline mt-4 max-w-[16ch] font-serif text-[2.1rem] leading-[1.06] font-medium tracking-[-0.025em] text-balance break-words md:text-[2.6rem]">
              {t('steps.title')}
            </h2>
            <p className="text-muted-foreground mt-5 max-w-[58ch] text-[17px] leading-[1.7] text-pretty">
              {t('answer')}
            </p>
            <ol className="divide-border border-border mt-10 grid divide-y border-t">
              {steps.map((step, index) => (
                <li
                  key={step.title}
                  className="grid gap-3 py-6 md:grid-cols-[3rem_minmax(0,1fr)] md:gap-6"
                >
                  <span className="text-brand-700 font-mono text-xs tabular-nums">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <h3 className="text-lg leading-snug font-semibold">{step.title}</h3>
                    <p className="text-muted-foreground mt-2 max-w-[58ch] text-[15px] leading-[1.7] text-pretty">
                      {step.text}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/buy"
                className="border-border inline-flex min-h-11 items-center gap-2 border px-5 py-2.5 text-sm font-semibold transition-colors hover:border-neutral-900 active:translate-y-px"
              >
                {t('links.properties')}
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
              <Link
                href="/financing"
                className="border-border inline-flex min-h-11 items-center gap-2 border px-5 py-2.5 text-sm font-semibold transition-colors hover:border-neutral-900 active:translate-y-px"
              >
                {t('links.financing')}
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <FaqSection title={t('faqTitle')} items={faqItems} />

      <CtaBand
        title={t('cta.title')}
        text={t('cta.text')}
        primary={{ label: t('cta.primary'), href: '/buy' }}
        secondary={{ label: t('cta.secondary'), href: '/contact' }}
      />
    </div>
  )
}
