import { getManagedTree } from '@/lib/content/cockpit/server'
import { ManagedAnchor } from '@/components/site/managed-anchor'
import { ArrowRight } from 'lucide-react'
import { getTranslations } from 'next-intl/server'
import { JsonLd } from '@/components/site/json-ld'
import { getPublishedLocalSaleLinks } from '@/components/site/local-sales/local-sale-links'
import { CtaBand } from '@/components/site/templates/cta-band'
import { FaqSection } from '@/components/site/templates/faq-section'
import { PageHero } from '@/components/site/templates/page-hero'
import type { LocalSalePage } from '@/content/local-sales'
import { getGuide, type GuideId, type GuideLocale } from '@/lib/content/cockpit/guides'
import { Link } from '@/i18n/navigation'
import { article, breadcrumbList, faqPage } from '@/lib/seo/jsonld'
import { localizePath } from '@/lib/seo/routes'
import { SITE as SITE_FALLBACK } from '@/lib/seo/site'
import { GuideBlockView } from './guide-blocks'

const CONTAINER = 'mx-auto w-full max-w-[1320px] px-5 sm:px-7 lg:px-12'

const LOCAL_SALES_BY_GUIDE: Partial<Record<GuideId, readonly LocalSalePage['id'][]>> = {
  'documents-checklist': ['apartment-nuernberg', 'house-fuerth'],
  'property-prices-nuremberg-2026': ['apartment-nuernberg'],
  'sales-process': ['apartment-nuernberg', 'house-fuerth'],
  'sell-renovation-property': ['house-fuerth'],
  'sell-rented-apartment': ['apartment-nuernberg'],
  'sell-when-relocating': ['house-erlangen'],
}

function formatDate(iso: string, locale: GuideLocale) {
  return new Intl.DateTimeFormat(locale === 'de' ? 'de-DE' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(`${iso}T12:00:00Z`))
}

/**
 * Gemeinsame Vorlage aller Ratgeber-Seiten: Antwort zuerst (Hero-Lede),
 * dann Frage-Überschriften mit serverseitig gerenderten Listen und Tabellen,
 * FAQ, Querverweise und Abschluss-CTA. JSON-LD: BreadcrumbList, Article, FAQPage.
 */
export async function GuidePage({ id, locale }: { id: GuideId; locale: GuideLocale }) {
  const SITE = await getManagedTree('site', 'de', SITE_FALLBACK)

  const guide = await getGuide(id)
  const copy = guide.copy[locale]
  const t = await getTranslations('GuidePage')
  const pageUrl = `${SITE.url}/${locale}${localizePath(guide.internal, locale)}`
  const localSales = await getPublishedLocalSaleLinks(LOCAL_SALES_BY_GUIDE[id] ?? [], locale)
  const related = [
    ...localSales,
    ...copy.related.filter((link) => !localSales.some(({ href }) => href === link.href)),
  ]

  return (
    <div className="bg-background">
      <JsonLd
        data={[
          breadcrumbList([
            { name: t('breadcrumbHome'), url: `${SITE.url}/${locale}` },
            { name: copy.shortTitle, url: pageUrl },
          ]),
          article({
            locale,
            url: pageUrl,
            title: copy.title,
            description: copy.metaDescription,
            datePublished: guide.updated,
            dateModified: guide.updated,
            authorName: t('author'),
            authorType: 'Organization',
          }),
          faqPage([...copy.faq]),
        ]}
      />

      <PageHero
        eyebrow={t('eyebrow')}
        title={copy.title}
        lede={copy.lede}
        actions={{
          primary: { label: copy.cta.primaryLabel ?? t('ctaPrimary'), href: '/property-valuation' },
          secondary: { label: t('ctaSecondary'), href: '/appointment' },
        }}
      />

      <div className={`${CONTAINER} pb-16 md:pb-24`}>
        <div className="grid gap-12 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-16 xl:gap-24">
          <nav aria-label={t('toc')} className="lg:sticky lg:top-28 lg:self-start">
            <p className="text-brand-700 text-[11px] font-semibold tracking-[0.2em] uppercase">
              {t('toc')}
            </p>
            <ol className="border-border mt-4 flex flex-col border-l">
              {copy.sections.map((section) => (
                <li key={section.id}>
                  <ManagedAnchor
                    href={`#${section.id}`}
                    className="hover:text-brand-700 hover:border-brand-700 -ml-px block border-l border-transparent py-1.5 pl-4 text-sm leading-snug text-neutral-600 transition-colors max-lg:py-3.5"
                  >
                    {section.heading}
                  </ManagedAnchor>
                </li>
              ))}
            </ol>
            <p className="text-muted-foreground mt-6 flex flex-col gap-1 text-xs">
              <span>{t('byline', { author: t('author') })}</span>
              <time dateTime={guide.updated}>
                {t('updated', { date: formatDate(guide.updated, locale) })}
              </time>
            </p>
          </nav>

          <article className="flex max-w-[76ch] min-w-0 flex-col gap-14">
            {copy.sections.map((section) => (
              <section
                key={section.id}
                id={section.id}
                className="flex scroll-mt-28 flex-col gap-5"
              >
                <h2 className="max-sm:hyphens-headline font-serif text-[1.75rem] leading-[1.15] font-medium tracking-[-0.02em] text-balance md:text-[2.1rem]">
                  {section.heading}
                </h2>
                {section.blocks.map((block, index) => (
                  <GuideBlockView
                    key={`${section.id}-${index}`}
                    block={block}
                    locale={locale}
                    priceSourceLabel={t('priceSource')}
                  />
                ))}
              </section>
            ))}

            <aside className="border-border border-t pt-8">
              <p className="text-brand-700 text-[11px] font-semibold tracking-[0.2em] uppercase">
                {t('related')}
              </p>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {related.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className="border-border hover:border-brand-700 group flex h-full items-center justify-between gap-4 border px-4 py-3.5 text-sm font-semibold transition-colors"
                    >
                      {item.label}
                      <ArrowRight
                        className="text-brand-700 size-4 shrink-0 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </aside>
          </article>
        </div>
      </div>

      <FaqSection title={t('faqTitle')} items={[...copy.faq]} />
      <CtaBand
        title={copy.cta.title}
        text={copy.cta.text}
        primary={{ label: copy.cta.primaryLabel ?? t('ctaPrimary'), href: '/property-valuation' }}
        secondary={{ label: t('ctaSecondary'), href: '/appointment' }}
      />
    </div>
  )
}
