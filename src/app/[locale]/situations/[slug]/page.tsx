import { getManagedTree } from '@/lib/content/cockpit/server'
import type { Metadata } from 'next'
import { hasLocale } from 'next-intl'
import { setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { JsonLd } from '@/components/site/json-ld'
import { CatalogPage } from '@/components/site/templates/catalog-page'
import { routing } from '@/i18n/routing'
import { getSituationGuide, listAllSituationGuides } from '@/lib/content/cockpit/situations'
import { GuideLink } from '@/components/site/guides/guide-link'
import { GUIDES } from '@/lib/content/cockpit/guides'
import { getCanonicalTarget, getRouteById } from '@/lib/routing/route-catalog'
import { localizePath } from '@/lib/seo/routes'
import { breadcrumbList, faqPage, service } from '@/lib/seo/jsonld'
import { buildMetadata } from '@/lib/seo/metadata'
import { SITE as SITE_FALLBACK } from '@/lib/seo/site'

export function generateStaticParams() {
  return listAllSituationGuides().map((guide) => ({ locale: guide.locale, slug: guide.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}): Promise<Metadata> {
  const { locale, slug } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  const guide = await getSituationGuide(locale, slug)
  if (!guide) notFound()
  const routeRecord = getRouteById(`situation:${guide.translationKey}`)
  if (!routeRecord) notFound()
  const canonicalTarget = getCanonicalTarget(routeRecord.id)
  return buildMetadata({
    locale,
    path: routeRecord.internal,
    localizedPaths: routeRecord.paths,
    canonicalPaths: canonicalTarget
      ? { de: localizePath(canonicalTarget, 'de'), en: localizePath(canonicalTarget, 'en') }
      : undefined,
    title: guide.title,
    description: guide.description,
  })
}

export default async function SituationPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}) {
  const SITE = await getManagedTree('site', 'de', SITE_FALLBACK)

  const { locale, slug } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  setRequestLocale(locale)
  const guide = await getSituationGuide(locale, slug)
  if (!guide) notFound()
  const routeRecord = getRouteById(`situation:${guide.translationKey}`)
  if (!routeRecord) notFound()
  const url = `${SITE.url}/${locale}${routeRecord.paths[locale]}`
  const isGerman = locale === 'de'
  // Verweist diese Seite auf einen stärkeren Ratgeber, steht der Link direkt unter der Antwort.
  const canonicalTarget = getCanonicalTarget(routeRecord.id)
  const targetGuide = GUIDES.find((entry) => entry.internal === canonicalTarget)

  return (
    <>
      <JsonLd
        data={[
          breadcrumbList([
            { name: isGerman ? 'Start' : 'Home', url: `${SITE.url}/${locale}` },
            { name: guide.title, url },
          ]),
          // Verweist die Seite auf einen Ratgeber, trägt nur dieser das Service-Schema.
          ...(canonicalTarget
            ? []
            : [
                service({
                  locale,
                  url,
                  name: guide.title,
                  description: guide.description,
                  areaServed: 'Metropolregion Nürnberg',
                }),
              ]),
          faqPage(guide.faq),
        ]}
      />
      <CatalogPage
        eyebrow={isGerman ? 'Verkaufsanlass' : 'Selling situation'}
        title={guide.title}
        lede={guide.lede}
        answer={
          isGerman
            ? 'Immonation verbindet eine neutrale Wertbasis mit einem Ablauf, der zur persönlichen, rechtlichen und zeitlichen Situation passt.'
            : 'Immonation combines a neutral valuation with a process suited to the personal, legal, and timing context.'
        }
        sections={guide.factors.map((title) => ({
          title,
          text: isGerman
            ? 'Dieser Schritt wird vor dem Vermarktungsstart konkret geklärt und mit allen Beteiligten nachvollziehbar dokumentiert.'
            : 'This step is clarified before marketing and documented transparently for everyone involved.',
        }))}
        faq={guide.faq}
        preview={
          targetGuide ? (
            <div className="mx-auto w-full max-w-[1240px] px-6 pt-10 lg:px-10">
              <GuideLink id={targetGuide.id} />
            </div>
          ) : undefined
        }
        cta={{
          title: isGerman
            ? 'Ihre Situation vertraulich besprechen'
            : 'Discuss your situation confidentially',
          text: isGerman
            ? 'Kostenlos, diskret und ohne Verkaufsdruck.'
            : 'Free, discreet, and without sales pressure.',
          label: isGerman ? 'Bewertung starten' : 'Start valuation',
          href: '/property-valuation',
        }}
      />
    </>
  )
}
