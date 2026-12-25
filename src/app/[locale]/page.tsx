import { getManagedOpeningHours } from '@/lib/content/cockpit/office-hours'
import { getManagedTree } from '@/lib/content/cockpit/server'
import type { Metadata } from 'next'
import { hasLocale } from 'next-intl'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { routing } from '@/i18n/routing'
import { SITE as SITE_FALLBACK } from '@/lib/seo/site'
import { buildMetadata, withBrand } from '@/lib/seo/metadata'
import { faqPage, localBusiness } from '@/lib/seo/jsonld'
import { JsonLd } from '@/components/site/json-ld'
import { HOME_INTRO_VIDEO } from '@/lib/content/home-intro-video'
import { videoObjectFor } from '@/lib/content/video-metadata'
import { HomeHeroStory } from '@/components/site/home/home-hero-story'
import {
  formatGoogleCheckedAt,
  formatGoogleRating,
  getGoogleRatingSummary,
} from '@/lib/content/google-reviews'
import { Awards } from '@/components/site/home/awards'
import { TrustProof } from '@/components/site/home/trust-proof'
import { ServicesOverview } from '@/components/site/home/services-overview'
import { PremiumMarketing } from '@/components/site/home/premium-marketing'
import { StagingTeaser } from '@/components/site/home/staging-teaser'
import { SocialMedia } from '@/components/site/home/social-media'
import { FinancingTeaser } from '@/components/site/home/financing-teaser'
import { Reviews } from '@/components/site/home/reviews'
import { CustomerStories } from '@/components/site/home/customer-stories'
import { CompanyGroup } from '@/components/site/home/company-group'
import { GuideTeasers } from '@/components/site/home/guide-teasers'
import { NewBuildAccess } from '@/components/site/home/new-build-access'
import { ContactBooking } from '@/components/site/home/contact-booking'
import { NextStepSwitcher } from '@/components/site/home/next-step-switcher'
import { HomeChapter } from '@/components/site/home/home-chapter'
import { ProcessTimeline, type SalesProcessStep } from '@/components/site/home/process-timeline'
import { CONTAINER, SectionHeader } from '@/components/site/home/section-shell'
import { WhyImmonation } from '@/components/site/home/why-immonation'
import { WarningSigns } from '@/components/site/home/warning-signs'
import { ReferenceGallery } from '@/components/site/references/reference-gallery'
import { HandoverPolaroidWall } from '@/components/site/handover/handover-polaroid-wall'
import { listHandoverPolaroids } from '@/lib/content/handover-polaroids'
import type { ReferenceId } from '@/lib/content/cockpit/references'
import { listLocalizedReferences } from '@/lib/content/cockpit/references'
import { MagazineSection } from '@/components/site/magazine-section'
import {
  CollaborationPaths,
  CompanyOverview,
  CurrentProperties,
  DigitalAssistant,
  HomeFaq,
  MarketDataTeaser,
  OwnerKnowledge,
  PriceAtlasTeaser,
  PropertyTypePaths,
  RegionPreview,
  VerifiedResults,
} from '@/components/site/home/client-wish-sections'
import { selectFaqsForPage, toFaqSectionItems } from '@/lib/content/cockpit/faqs'

const HOME_REFERENCE_IDS = [
  'deining-neubauwohnung',
  'nuernberg-einfamilienhaus',
  'fuerth-versorgungszentrum',
] as const satisfies readonly ReferenceId[]

// ISR, not force-static: the build has no onOffice credentials (they exist only at runtime),
// so a build-time render can never show live listings. Regenerating every five minutes keeps
// the page static for visitors while the property teaser reads onOffice on the server.
export const revalidate = 300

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
  const t = await getTranslations({ locale, namespace: 'Home' })

  // The layout's title template does not reach a page in its own segment, so the home page
  // brands its title itself; og:title and twitter:title reuse the same string.
  return buildMetadata({
    locale,
    path: '/',
    title: withBrand(t('meta.title')),
    absoluteTitle: true,
    description: t('meta.description'),
  })
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const SITE = await getManagedTree('site', 'de', SITE_FALLBACK)

  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  setRequestLocale(locale)

  const t = await getTranslations('Home')
  const referencesT = await getTranslations('ReferencesPage')
  const handoverT = await getTranslations('HandoverPolaroids')
  const processSteps = t.raw('process.steps') as SalesProcessStep[]
  const [referenceItems, google] = await Promise.all([
    listLocalizedReferences(locale),
    getGoogleRatingSummary(),
  ])
  const googleSeal = {
    rating: formatGoogleRating(google.rating, locale),
    count: google.reviewCount,
    asOf: google.live
      ? t('proof.googleLive')
      : t('proof.googleAsOf', { date: formatGoogleCheckedAt(locale) }),
  }
  const references = HOME_REFERENCE_IDS.flatMap((id) => {
    const reference = referenceItems.find((item) => item.id === id)
    return reference ? [reference] : []
  })
  const introVideoLd = videoObjectFor(HOME_INTRO_VIDEO.src, {
    locale,
    name: t('hero.videoTitle'),
    description: t('hero.videoLabel'),
    thumbnail: HOME_INTRO_VIDEO.poster,
  })
  const homeFaqItems = toFaqSectionItems(
    await selectFaqsForPage(locale, 'sell', {
      forceIds: ['valuation-cost-free', 'broker-cost-nuremberg', 'sale-duration', 'discreet-sale'],
      limit: 4,
    }),
  )

  return (
    <>
      <JsonLd
        data={[
          localBusiness({
            site: SITE,
            locale,
            name: SITE.legalName,
            address: { ...SITE.address },
            email: SITE.contact.email,
            openingHours: await getManagedOpeningHours(),
          }),
          faqPage(homeFaqItems),
          ...(introVideoLd ? [introVideoLd] : []),
        ]}
      />

      <HomeChapter id="hero">
        <HomeHeroStory googleSeal={googleSeal} />
      </HomeChapter>

      <HomeChapter id="proof">
        <TrustProof />
      </HomeChapter>

      <HomeChapter id="difference">
        <WhyImmonation />
      </HomeChapter>

      <HomeChapter id="process">
        <ProcessTimeline
          steps={processSteps}
          showDetails
          eyebrow={t('process.eyebrow')}
          title={t('process.title')}
          lede={t('process.lede')}
          link={{ label: t('process.link'), href: '/sell' }}
          labels={{
            previous: t('process.previous'),
            next: t('process.next'),
            tabList: t('process.tabList'),
            selectedStep: t('process.selectedStep'),
            activities: t('process.activities'),
            outcome: t('process.outcome'),
          }}
        />
      </HomeChapter>

      <HomeChapter id="guidance">
        <DigitalAssistant locale={locale} compact teaser />
        <FinancingTeaser />
      </HomeChapter>

      <HomeChapter id="situations">
        <CustomerStories />
      </HomeChapter>

      <HomeChapter id="sales-system">
        <PropertyTypePaths locale={locale} compact />
        <PremiumMarketing showNetworkProof />
        <StagingTeaser />
        <SocialMedia />
        <ServicesOverview compact />
      </HomeChapter>

      <HomeChapter id="market">
        <PriceAtlasTeaser locale={locale} />
        <MarketDataTeaser compact />
      </HomeChapter>

      <HomeChapter id="results">
        <section id="referenzen" className="bg-background scroll-mt-24 py-16 md:py-24">
          <div className={CONTAINER}>
            <SectionHeader
              eyebrow={t('references.eyebrow')}
              title={t('references.title')}
              link={{ label: t('references.link'), href: '/references' }}
            />
            <ReferenceGallery
              items={references}
              compact
              referenceLabel={referencesT('gallery.referenceLabel')}
            />
          </div>
        </section>
        <MagazineSection tone="muted" compact />
        <VerifiedResults compact />
        <HandoverPolaroidWall
          items={listHandoverPolaroids()}
          eyebrow={handoverT('eyebrow')}
          title={handoverT('title')}
          text={handoverT('text')}
          className="bg-muted border-border border-y"
          compact
        />
      </HomeChapter>

      <HomeChapter id="trust">
        <Reviews compact />
        <Awards compact />
        <WarningSigns />
      </HomeChapter>

      <HomeChapter id="local">
        <RegionPreview locale={locale} />
        <CurrentProperties locale={locale} compact />
        <NewBuildAccess />
      </HomeChapter>

      <HomeChapter id="company">
        <OwnerKnowledge>
          <GuideTeasers />
        </OwnerKnowledge>
        <CompanyOverview />
        <CompanyGroup compact />
        <CollaborationPaths compact />
      </HomeChapter>

      <HomeChapter id="faq">
        <HomeFaq locale={locale} />
      </HomeChapter>

      <HomeChapter id="next-step">
        <NextStepSwitcher
          labels={{
            group: t('nextStep.tabList'),
            valuation: t('nextStep.valuation'),
            contact: t('nextStep.contact'),
          }}
          contact={<ContactBooking embedded />}
        />
      </HomeChapter>
    </>
  )
}
