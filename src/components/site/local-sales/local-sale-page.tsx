import { getManagedTree } from '@/lib/content/cockpit/server'
import { ManagedAnchor } from '@/components/site/managed-anchor'
import Image from '@/components/site/managed-image'
import { ArrowRight } from 'lucide-react'
import { getTranslations } from 'next-intl/server'
import { JsonLd } from '@/components/site/json-ld'
import { CtaBand } from '@/components/site/templates/cta-band'
import { FaqSection, type FaqItem } from '@/components/site/templates/faq-section'
import { PageHero } from '@/components/site/templates/page-hero'
import type { LocalSaleLocale, LocalSalePage as LocalSalePageRecord } from '@/content/local-sales'
import { Link } from '@/i18n/navigation'
import {
  buildLocalSaleData,
  type LandValueRow,
  type LocalSaleData,
} from '@/lib/content/local-sales'
import { referenceImage } from '@/lib/content/cockpit/references'
import { DistrictPriceList } from './district-price-list'
import { LocalSaleLinks, LocalSaleTypeLinks } from './local-sale-links'
import { getRouteById } from '@/lib/routing/route-catalog'
import { breadcrumbList, faqPage, service } from '@/lib/seo/jsonld'
import { SITE as SITE_FALLBACK } from '@/lib/seo/site'
import { externalLinkProps } from '@/lib/links'
import { cn } from '@/lib/utils'
import { cardGridColumns, cardGridSpan } from '../templates/card-grid'

const CONTAINER = 'mx-auto w-full max-w-[1320px] px-5 sm:px-7 lg:px-12'
const H2 =
  'font-serif text-[1.75rem] leading-[1.15] font-medium tracking-[-0.02em] text-balance md:text-[2.1rem]'
const TEXT = 'text-[17px] leading-[1.75] text-pretty text-neutral-700'
const LINK =
  'text-brand-700 border-brand-700/30 hover:border-brand-700 tap-area inline-flex w-fit items-center gap-2 border-b pb-1 text-sm font-semibold transition-colors'

/** Wie viele Stadtteile oben und unten in der Preisliste stehen. */
const PRICE_ROWS_EACH_END = 5

const SELLER_GUIDE_SLUG = {
  house: { de: 'haus', en: 'house' },
  apartment: { de: 'wohnung', en: 'apartment' },
  land: { de: 'grundstueck', en: 'land' },
} as const

function formatNumber(value: number, locale: LocalSaleLocale) {
  return new Intl.NumberFormat(locale === 'de' ? 'de-DE' : 'en-GB').format(value)
}

function formatCurrency(value: number, locale: LocalSaleLocale) {
  return new Intl.NumberFormat(locale === 'de' ? 'de-DE' : 'en-GB', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(value)
}

/** Teuerste und günstigste Lagen; `hidden` zählt die Stadtteile dazwischen. */
function priceRows(data: LocalSaleData) {
  const entries = data.atlas.entries
  if (entries.length <= PRICE_ROWS_EACH_END * 2) return { top: entries, bottom: [], hidden: 0 }
  return {
    top: entries.slice(0, PRICE_ROWS_EACH_END),
    bottom: entries.slice(-PRICE_ROWS_EACH_END),
    hidden: entries.length - PRICE_ROWS_EACH_END * 2,
  }
}

export async function LocalSalePage({
  page,
  locale,
}: {
  page: LocalSalePageRecord
  locale: LocalSaleLocale
}) {
  const SITE = await getManagedTree('site', 'de', SITE_FALLBACK)

  const t = await getTranslations('LocalSalePage')
  const tLand = await getTranslations('LandValuePage')
  const data = buildLocalSaleData(page, locale, tLand.raw('values.rows') as LandValueRow[])
  const shownBuyerProfiles = data.buyerProfiles.slice(0, 3)
  const n = (value: number | null) => (value === null ? '' : formatNumber(value, locale))

  const typeKey = `types.${page.type}` as const
  const vars = {
    city: data.cityName,
    type: t(`${typeKey}.name`),
    plural: t(`${typeKey}.plural`),
    your: t(`${typeKey}.your`),
  }
  const title = t(`${typeKey}.title`, { city: data.cityName })
  const priceVars = {
    ...vars,
    low: n(data.atlas.low),
    high: n(data.atlas.high),
    median: n(data.atlas.median),
  }
  const estimate = data.cityEstimate
  const lookup = data.landLookup
  const lookupVars = lookup
    ? {
        ...vars,
        date: new Intl.DateTimeFormat(locale === 'de' ? 'de-DE' : 'en-GB', {
          dateStyle: 'long',
          timeZone: 'UTC',
        }).format(new Date(lookup.asOf)),
      }
    : null
  const estimateVars = estimate
    ? { ...vars, estimate: n(estimate.perSquareMetre), source: estimate.source }
    : null
  const landVars = data.landValue
    ? {
        ...vars,
        min: n(data.landValue.min),
        max: n(data.landValue.max),
        source: data.landValue.source,
      }
    : null

  const answer =
    page.type === 'land'
      ? landVars
        ? t('answerLand', landVars)
        : lookupVars
          ? t('answerZone', lookupVars)
          : t('answerPlain', vars)
      : data.atlas.entries.length
        ? t('answerPrices', priceVars)
        : estimateVars
          ? t('answerEstimate', estimateVars)
          : t('answerPlain', vars)

  const priceQuestion =
    page.type === 'apartment' ? t('faq.price.qApartment', vars) : t('faq.price.q', vars)
  const faq: FaqItem[] = [
    {
      question: priceQuestion,
      answer:
        page.type === 'land'
          ? landVars
            ? t('faq.price.aLand', landVars)
            : lookupVars
              ? t('faq.price.aZone', lookupVars)
              : t('faq.price.aPlain', vars)
          : data.atlas.entries.length
            ? t('faq.price.aPrices', priceVars)
            : estimateVars
              ? t('faq.price.aEstimate', estimateVars)
              : t('faq.price.aPlain', vars),
    },
    ...(data.buyerProfiles.length
      ? [
          {
            question: t('faq.buyers.q', vars),
            answer: t('faq.buyers.a', { ...vars, count: data.buyerProfiles.length }),
          },
        ]
      : []),
    { question: t('faq.cost.q'), answer: t('faq.cost.a') },
    { question: t('faq.discreet.q', vars), answer: t('faq.discreet.a') },
    ...(data.copy?.[locale].faq ?? []),
  ]

  const rows = priceRows(data)
  const url = `${SITE.url}/${locale}/${page.slugs[locale]}`
  const hasCityHub = Boolean(getRouteById(`city:${page.city}`))

  return (
    <div className="bg-background">
      <JsonLd
        data={[
          breadcrumbList([
            { name: t('breadcrumbHome'), url: `${SITE.url}/${locale}` },
            { name: title, url },
          ]),
          service({
            locale,
            url,
            name: title,
            description: answer,
            areaServed: data.cityName,
            serviceType: t('serviceType'),
          }),
          faqPage(faq),
        ]}
      />

      <PageHero
        eyebrow={t('eyebrow', vars)}
        title={title}
        lede={answer}
        actions={{
          primary: { label: t('cta.primary'), href: '/property-valuation' },
          secondary: { label: t('cta.secondary'), href: '/appointment' },
        }}
      />

      <div className={`${CONTAINER} flex flex-col gap-16 pb-16 md:gap-20 md:pb-24`}>
        <section id="preise" className="flex max-w-[82ch] scroll-mt-28 flex-col gap-5">
          <h2 className={H2}>
            {page.type === 'land'
              ? t('prices.titleLand', vars)
              : page.type === 'apartment'
                ? t('prices.titleApartment', vars)
                : t('prices.title', vars)}
          </h2>
          {page.type === 'land' ? (
            <>
              <p className={TEXT}>
                {landVars
                  ? t('prices.landRange', landVars)
                  : lookupVars
                    ? t('prices.landZone', lookupVars)
                    : t('prices.landNoData', vars)}
              </p>
              {landVars ? (
                <p className="text-muted-foreground text-sm">{t('prices.landSource', landVars)}</p>
              ) : lookup ? (
                <p className="text-muted-foreground text-sm">
                  <ManagedAnchor
                    href={lookup.sourceUrl}
                    {...externalLinkProps(lookup.sourceUrl)}
                    className="underline underline-offset-2"
                  >
                    {t('prices.landZoneSource', vars)}
                  </ManagedAnchor>
                </p>
              ) : null}
              <Link href="/land-value" className={LINK}>
                {t('prices.landLink')}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </>
          ) : estimate && estimateVars ? (
            <>
              <p className={TEXT}>{t('prices.estimate', estimateVars)}</p>
              <p className="text-muted-foreground text-sm">
                {t.rich('prices.estimateSource', {
                  source: estimate.source,
                  date: new Intl.DateTimeFormat(locale === 'de' ? 'de-DE' : 'en-GB', {
                    dateStyle: 'long',
                    timeZone: 'UTC',
                  }).format(new Date(estimate.asOf)),
                  link: (chunks) => (
                    <ManagedAnchor
                      href={estimate.sourceUrl}
                      {...externalLinkProps(estimate.sourceUrl)}
                      className="underline underline-offset-2"
                    >
                      {chunks}
                    </ManagedAnchor>
                  ),
                })}
              </p>
            </>
          ) : data.atlas.entries.length ? (
            <>
              <p className={TEXT}>{t('prices.intro', vars)}</p>
              <DistrictPriceList
                top={rows.top}
                bottom={rows.bottom}
                gapLabel={rows.hidden ? t('prices.gap', { count: rows.hidden }) : null}
                scale={{ low: data.atlas.low ?? 0, high: data.atlas.high ?? 0 }}
                labels={{ range: t('prices.range'), median: t('prices.median') }}
                intlLocale={locale === 'de' ? 'de-DE' : 'en-GB'}
                ariaLabel={t('prices.intro', vars)}
              />
              <p className="text-muted-foreground text-sm">
                {t('prices.source', { count: formatNumber(data.atlas.sampleSize, locale) })}
              </p>
              <Link href="/price-atlas" className={LINK}>
                {t('prices.atlasLink')}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </>
          ) : (
            <p className={TEXT}>{t('faq.price.aPlain', vars)}</p>
          )}
        </section>

        {data.copy ? (
          <section id="markt" className="flex max-w-[82ch] scroll-mt-28 flex-col gap-5">
            <h2 className={H2}>{t('local.title', vars)}</h2>
            <p className={TEXT}>{data.copy[locale].localText}</p>
          </section>
        ) : null}

        {data.buyerProfiles.length ? (
          <section id="suchkunden" className="flex scroll-mt-28 flex-col gap-6">
            <div className="flex max-w-[82ch] flex-col gap-4">
              <h2 className={H2}>{t('buyers.title', vars)}</h2>
              <p className={TEXT}>
                {t('buyers.intro', { ...vars, count: data.buyerProfiles.length })}
              </p>
            </div>
            <ul
              className={cn(
                'grid grid-cols-1 gap-px bg-neutral-900/10',
                cardGridColumns(shownBuyerProfiles.length),
              )}
            >
              {shownBuyerProfiles.map((profile, index) => (
                <li
                  key={profile.id}
                  className={cn(
                    'bg-muted/40 flex flex-col gap-2 p-6',
                    cardGridSpan(index, shownBuyerProfiles.length),
                  )}
                >
                  <p className="font-serif text-lg leading-snug font-semibold">
                    {profile.headline[locale]}
                  </p>
                  <p className="text-muted-foreground text-sm">
                    {t('buyers.budget', { amount: formatCurrency(profile.budgetMax, locale) })}
                    {' · '}
                    {profile.districts.map((district) => district.name).join(', ')}
                  </p>
                </li>
              ))}
            </ul>
            <Link href={{ pathname: '/buyer-search', hash: 'stadtteile' }} className={LINK}>
              {t('buyers.link')}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </section>
        ) : null}

        {data.references.items.length || data.soldClips.length ? (
          <section id="verkauft" className="flex scroll-mt-28 flex-col gap-6">
            <div className="flex max-w-[82ch] flex-col gap-4">
              <h2 className={H2}>
                {data.references.nearby ? t('sold.titleNearby') : t('sold.title', vars)}
              </h2>
              {data.references.nearby ? <p className={TEXT}>{t('sold.nearbyNote', vars)}</p> : null}
            </div>
            {data.references.items.length ? (
              <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {data.references.items.slice(0, 3).map((reference) => (
                  <li key={reference.id}>
                    <Link
                      href={{ pathname: '/references/[slug]', params: { slug: reference.id } }}
                      className="group flex flex-col gap-3"
                    >
                      <span className="relative aspect-[4/3] overflow-hidden bg-neutral-100">
                        <Image
                          src={referenceImage(reference.id)}
                          alt={reference.title[locale]}
                          fill
                          sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
                          className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                        />
                      </span>
                      <span className="font-semibold text-neutral-900">
                        {reference.title[locale]}
                      </span>
                      <span className="text-muted-foreground -mt-2 text-sm">
                        {reference.area[locale]}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : null}
            {data.soldClips.length ? (
              <p className="text-muted-foreground text-sm">
                {t('sold.clips', { ...vars, count: data.soldClips.length })}
              </p>
            ) : null}
            <Link href="/references" className={LINK}>
              {t('sold.link')}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </section>
        ) : null}

        <section id="ablauf" className="flex max-w-[82ch] scroll-mt-28 flex-col gap-5">
          <h2 className={H2}>{t('process.title', vars)}</h2>
          <ol className="border-border flex flex-col border-t">
            {(t.raw(page.type === 'land' ? 'process.stepsLand' : 'process.steps') as string[]).map(
              (step, index) => (
                <li key={step} className="border-border flex gap-5 border-b py-4">
                  <span className="text-brand-700 w-7 shrink-0 font-mono text-sm leading-[1.9] tabular-nums">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="text-[17px] leading-[1.65] text-neutral-800">{step}</span>
                </li>
              ),
            )}
          </ol>
          <div className="flex flex-wrap gap-x-8 gap-y-3">
            <Link
              href={{
                pathname: '/sell/[slug]',
                params: { slug: SELLER_GUIDE_SLUG[page.type][locale] },
              }}
              className={LINK}
            >
              {t('process.guideLink', vars)}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link href="/documents-checklist" className={LINK}>
              {t('process.checklistLink')}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            {hasCityHub ? (
              <Link
                href={{ pathname: '/locations/[slug]', params: { slug: page.city } }}
                className={LINK}
              >
                {t('cityHub', vars)}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            ) : null}
          </div>
        </section>
      </div>

      <div className={`${CONTAINER} pb-16 md:pb-20`}>
        <LocalSaleLinks city={page.city} locale={locale} excludeId={page.id} />
        <LocalSaleTypeLinks
          type={page.type}
          locale={locale}
          excludeId={page.id}
          className="mt-10"
        />
      </div>

      <FaqSection title={t('faq.title')} items={faq} />
      <CtaBand
        title={t('cta.title', vars)}
        text={
          page.type === 'land'
            ? t('cta.textLand', vars)
            : estimate
              ? t('cta.textEstimate', vars)
              : t('cta.text', vars)
        }
        primary={{ label: t('cta.primary'), href: '/property-valuation' }}
        secondary={{ label: t('cta.secondary'), href: '/appointment' }}
      />
    </div>
  )
}
