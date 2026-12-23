import { getManagedTree } from '@/lib/content/cockpit/server'
import type { Metadata } from 'next'
import { hasLocale } from 'next-intl'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { FounderAdvice } from '@/components/site/founder/founder-advice'
import { FounderHero } from '@/components/site/founder/founder-hero'
import { FounderJourney } from '@/components/site/founder/founder-journey'
import {
  FounderInvestor,
  FounderNetworkAndEngagement,
  FounderRoleAndTeam,
} from '@/components/site/founder/founder-profile-sections'
import { FounderVideo } from '@/components/site/founder/founder-video'
import { CONTAINER, SECTION_LINK, SectionHeader } from '@/components/site/home/section-shell'
import { JsonLd } from '@/components/site/json-ld'
import { CtaBand } from '@/components/site/templates/cta-band'
import { FaqSection, type FaqItem } from '@/components/site/templates/faq-section'
import { Link } from '@/i18n/navigation'
import { routing } from '@/i18n/routing'
import { FOUNDER } from '@/lib/content/founder'
import { formatGoogleRating, getGoogleRatingSummary } from '@/lib/content/google-reviews'
import { HOME_INTRO_VIDEO } from '@/lib/content/home-intro-video'
import { videoObjectFor } from '@/lib/content/video-metadata'
import {
  breadcrumbList,
  faqPage,
  FOUNDER_PERSON_ID,
  FOUNDER_PROFILE_URL,
  person,
  profilePage,
} from '@/lib/seo/jsonld'
import { buildMetadata } from '@/lib/seo/metadata'
import { localizePath } from '@/lib/seo/routes'
import { SITE as SITE_FALLBACK } from '@/lib/seo/site'

export const dynamic = 'force-dynamic'

const PATH = '/about/erman-karabacak'

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const SITE = await getManagedTree('site', 'de', SITE_FALLBACK)

  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  const t = await getTranslations({ locale, namespace: 'FounderPage' })

  return buildMetadata({
    locale,
    path: PATH,
    // Kundenvorlage: „… | Immonation" — die Marke hängt hier das Layout-Template an.
    title: t('metadata.title'),
    description: t('metadata.description'),
    image: `${SITE.url}${FOUNDER.socialImage}`,
    localizedPaths: { de: localizePath(PATH, 'de'), en: localizePath(PATH, 'en') },
  })
}

/**
 * Gründerseite Erman Karabacak (Kundenvorlage 2026-10-22). Die Praxis-Story „Aus reinem
 * Boden wurde ein Zuhause" ist auf Wunsch entfallen (Ort und Anzahl lagen nicht vor),
 * daher zehn statt der elf H2 aus der SEO-Vorgabe.
 * JSON-LD: ProfilePage → Person, BreadcrumbList, FAQPage, VideoObject.
 */
export default async function FounderPage({ params }: { params: Promise<{ locale: string }> }) {
  const SITE = await getManagedTree('site', 'de', SITE_FALLBACK)

  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  setRequestLocale(locale)

  const t = await getTranslations('FounderPage')
  const nav = await getTranslations('Nav')
  const heroT = await getTranslations('Home.hero')
  const faqItems = t.raw('faq.items') as FaqItem[]
  const googleRating = await getGoogleRatingSummary()
  const rating = formatGoogleRating(googleRating.rating, locale)

  const pageUrl = `${SITE.url}/${locale}${localizePath(PATH, locale)}`
  const videoLd = videoObjectFor(HOME_INTRO_VIDEO.src, {
    locale,
    name: heroT('videoTitle'),
    description: t('video.text'),
    thumbnail: HOME_INTRO_VIDEO.poster,
  })

  return (
    <div className="bg-background">
      <JsonLd
        data={[
          profilePage({
            locale,
            url: pageUrl,
            name: t('metadata.title'),
            personId: FOUNDER_PERSON_ID,
          }),
          person({
            locale,
            url: FOUNDER_PROFILE_URL,
            id: FOUNDER_PERSON_ID,
            name: t('hero.name'),
            givenName: FOUNDER.givenName,
            familyName: FOUNDER.familyName,
            jobTitle: t('schema.jobTitle'),
            description: t('schema.description'),
            knowsAbout: t.raw('schema.knowsAbout') as string[],
            image: `${SITE.url}${FOUNDER.portrait.src}`,
            sameAs: FOUNDER.linkedinUrl ? [FOUNDER.linkedinUrl] : undefined,
          }),
          breadcrumbList([
            { name: nav('home'), url: `${SITE.url}/${locale}` },
            { name: nav('about'), url: `${SITE.url}/${locale}${localizePath('/about', locale)}` },
            { name: t('breadcrumb'), url: pageUrl },
          ]),
          faqPage(faqItems),
          ...(videoLd ? [videoLd] : []),
        ]}
      />

      <FounderHero />

      <section
        id="video"
        className="border-border bg-muted/45 scroll-mt-24 border-b py-18 md:py-24"
      >
        <div
          className={`${CONTAINER} grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-center lg:gap-16`}
        >
          <div className="min-w-0">
            <SectionHeader eyebrow={t('video.eyebrow')} title={t('video.title')} />
            <p className="-mt-4 max-w-[58ch] text-[17px] leading-[1.7] text-neutral-700 md:-mt-8">
              {t('video.text')}
            </p>
            <div className="mt-8 flex flex-wrap gap-x-8 gap-y-4">
              <Link href="/property-valuation" className={SECTION_LINK}>
                {t('video.valuation')}
              </Link>
              <Link href="/price-atlas" className={SECTION_LINK}>
                {t('video.priceAtlas')}
              </Link>
            </div>
          </div>
          <FounderVideo />
        </div>
      </section>

      <FounderJourney />
      <FounderAdvice />
      <FounderInvestor />
      <FounderRoleAndTeam rating={rating} count={googleRating.reviewCount} />
      <FounderNetworkAndEngagement />

      <CtaBand
        title={t('cta.title')}
        text={t('cta.text')}
        primary={{ label: t('cta.primary'), href: '/appointment' }}
        secondary={{ label: t('cta.secondary'), href: '/property-valuation' }}
      />
      <FaqSection title={t('faq.title')} items={faqItems} />
    </div>
  )
}
