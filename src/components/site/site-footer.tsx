import { getManagedTree } from '@/lib/content/cockpit/server'
import { ManagedAnchor } from '@/components/site/managed-anchor'
import { PrivacySettingsButton } from '@/components/site/consent/privacy-settings-button'
import Image from '@/components/site/managed-image'
import { getLocale, getTranslations } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import { ImmonationMark } from '@/components/site/brand/immonation-mark'
import { PROVENEXPERT_SEAL } from '@/lib/content/review-portals'
import { SITE as SITE_FALLBACK } from '@/lib/seo/site'

const LINK_CLASSES =
  'max-lg:flex max-lg:min-h-11 max-lg:items-center text-[15px] leading-snug text-neutral-400 transition-colors hover:text-white focus-visible:text-white focus-visible:underline focus-visible:outline-none'
const COLUMN_TITLE_CLASSES = 'text-brand-500 mb-1 text-xs font-semibold uppercase tracking-[0.14em]'
/** Zweitrangige Gruppe innerhalb einer Spalte — leiser als die Spaltenüberschrift. */
const SUBGROUP_TITLE_CLASSES =
  'mt-4 mb-0.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-neutral-400'
const SUBGROUP_LINK_CLASSES =
  'max-lg:flex max-lg:min-h-11 max-lg:items-center text-sm leading-snug text-neutral-400 transition-colors hover:text-white focus-visible:text-white focus-visible:underline focus-visible:outline-none'
const BADGE_CLASSES = 'border border-white/15 px-3 py-2 text-[13px] leading-none text-neutral-400'

export async function SiteFooter() {
  const SITE = await getManagedTree('site', 'de', SITE_FALLBACK)

  const t = await getTranslations('Footer')
  const tSite = await getTranslations('Site')
  const tOffice = await getTranslations('ContactPage.office')
  const tDirections = await getTranslations('ContactPage.directions')
  const locale = await getLocale()
  const year = new Date().getFullYear()

  return (
    <footer data-site-footer className="bg-surface-dark relative overflow-hidden pt-18 pb-10">
      {/* Der Fuss ist die einzige Flaeche, die auf jeder Seite steht: das
          angeschnittene CI-Element setzt die Marke dort ein letztes Mal.
          Links angeschnitten, damit es die Linkspalten rechts frei laesst.
          Feste Hoehen statt Prozent: der Fuss stapelt auf Mobil auf ueber 1600px,
          eine prozentuale Hoehe blies das Zeichen dort auf ein Vielfaches der
          Viewportbreite auf. */}
      <ImmonationMark className="pointer-events-none absolute -bottom-16 -left-20 h-[320px] max-w-none opacity-[0.05] md:h-[460px] lg:-bottom-24 lg:-left-10 lg:h-[620px]" />
      <div className="relative mx-auto w-full max-w-[1240px] px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-10 pb-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.1fr] lg:gap-8">
          {/* Marke: Logo, Claim und die belegbaren Vertrauensnachweise. */}
          <div className="flex flex-col items-start gap-5">
            <Image
              src="/brand/immonation-logo-inverse.svg"
              alt={`${tSite('name')} GmbH`}
              width={167}
              height={32}
              className="h-8 w-auto"
            />
            <p className="max-w-[34ch] text-[15px] leading-relaxed text-neutral-400">
              {t('claim')}
            </p>
            <address className="flex flex-col gap-1 text-sm leading-relaxed text-neutral-300 not-italic">
              <span>{SITE.legalName}</span>
              <span>{SITE.address.streetAddress}</span>
              <span>
                {SITE.address.postalCode} {SITE.address.addressLocality}
              </span>
              <Link
                href={{ pathname: '/locations/[slug]', params: { slug: 'zirndorf' } }}
                className="inline-flex min-h-11 items-center self-start underline underline-offset-4 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                {tDirections('localAreaLink')}
              </Link>
              <ManagedAnchor
                href={`tel:${SITE.contact.phone.replace(/\s/g, '')}`}
                className="hover:text-white focus-visible:underline max-lg:flex max-lg:min-h-11 max-lg:items-center"
              >
                {SITE.contact.phoneDisplay}
              </ManagedAnchor>
              <ManagedAnchor
                href={`mailto:${SITE.contact.email}`}
                className="hover:text-white focus-visible:underline max-lg:flex max-lg:min-h-11 max-lg:items-center"
              >
                {SITE.contact.email}
              </ManagedAnchor>
              <ManagedAnchor
                href={SITE.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 underline underline-offset-4 hover:text-white max-lg:flex max-lg:min-h-11 max-lg:items-center"
              >
                {tOffice('routeCta')}
              </ManagedAnchor>
            </address>
            <div className="flex flex-col items-start gap-2.5">
              <span className={BADGE_CLASSES}>{t('badges.immowelt')}</span>
              {/* Führt zum Markenschutz-Abschnitt mit Registernummer und Zertifikat. */}
              <Link
                href={{ pathname: '/about', hash: '#markenschutz' }}
                className={`${BADGE_CLASSES} transition-colors hover:border-white/40 hover:text-white focus-visible:border-white/40 focus-visible:text-white focus-visible:outline-none`}
              >
                {t('badges.trademark')}
              </Link>
            </div>
            <div className="flex flex-col items-start gap-4">
              <Image
                src="/images/reviews/maklersieger-badge.svg"
                alt={t('badges.maklersiegerAlt')}
                width={300}
                height={100}
                unoptimized
                className="h-14 w-auto"
              />
              <Image
                src="/images/reviews/seals/makler-siegel.png"
                alt={t('badges.maklersiegelAlt')}
                width={300}
                height={282}
                className="h-16 w-auto object-contain"
              />
              {/* Live von ProvenExpert, damit das Siegel neue Bewertungen selbst nachzieht. */}
              <ManagedAnchor
                href={PROVENEXPERT_SEAL.href}
                target="_blank"
                rel="noopener noreferrer"
                className="focus-visible:ring-brand-500 focus-visible:ring-2 focus-visible:outline-none"
              >
                <Image
                  src={PROVENEXPERT_SEAL.src}
                  alt={t('badges.provenexpertAlt')}
                  width={PROVENEXPERT_SEAL.width}
                  height={PROVENEXPERT_SEAL.height}
                  unoptimized
                  className="h-28 w-auto"
                />
              </ManagedAnchor>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 max-lg:gap-0">
            <span className={COLUMN_TITLE_CLASSES}>{t('sell.title')}</span>
            <Link href="/sell" className={LINK_CLASSES}>
              {t('sell.sell')}
            </Link>
            <Link href="/property-valuation" className={LINK_CLASSES}>
              {t('sell.valuation')}
            </Link>
            <Link href="/floor-plans" className={LINK_CLASSES}>
              {t('sell.floorPlans')}
            </Link>
            <Link href="/selling-situations" className={LINK_CLASSES}>
              {t('sell.situations')}
            </Link>
            <Link href="/references" className={LINK_CLASSES}>
              {t('sell.references')}
            </Link>
            <Link href="/buyer-search" className={LINK_CLASSES}>
              {t('sell.buyerSearch')}
            </Link>

            <span className={SUBGROUP_TITLE_CLASSES}>{t('sell.byType')}</span>
            <Link
              href={{
                pathname: '/sell/[slug]',
                params: { slug: locale === 'de' ? 'haus' : 'house' },
              }}
              className={SUBGROUP_LINK_CLASSES}
            >
              {t('sell.house')}
            </Link>
            <Link
              href={{
                pathname: '/sell/[slug]',
                params: { slug: locale === 'de' ? 'wohnung' : 'apartment' },
              }}
              className={SUBGROUP_LINK_CLASSES}
            >
              {t('sell.apartment')}
            </Link>
            <Link
              href={{
                pathname: '/sell/[slug]',
                params: { slug: locale === 'de' ? 'grundstueck' : 'land' },
              }}
              className={SUBGROUP_LINK_CLASSES}
            >
              {t('sell.land')}
            </Link>
            <Link
              href={{
                pathname: '/sell/[slug]',
                params: {
                  slug: locale === 'de' ? 'mehrfamilienhaus' : 'apartment-building',
                },
              }}
              className={SUBGROUP_LINK_CLASSES}
            >
              {t('sell.apartmentBuilding')}
            </Link>
          </div>

          <div className="flex flex-col gap-2.5 max-lg:gap-0">
            <span className={COLUMN_TITLE_CLASSES}>{t('buy.title')}</span>
            <Link href="/buy" className={LINK_CLASSES}>
              {t('buy.listings')}
            </Link>
            <Link href="/search-request" className={LINK_CLASSES}>
              {t('buy.searchRequest')}
            </Link>
            <Link href="/virtual-tour" className={LINK_CLASSES}>
              {t('buy.virtualTour')}
            </Link>
            <Link href="/financing" className={LINK_CLASSES}>
              {t('buy.financing')}
            </Link>
            <Link href="/ai" className={LINK_CLASSES}>
              {t('buy.ai')}
            </Link>
            <Link href="/appointment" className={LINK_CLASSES}>
              {t('buy.appointment')}
            </Link>
            <Link href="/downloads" className={LINK_CLASSES}>
              {t('buy.downloads')}
            </Link>
            <Link href="/faq" className={LINK_CLASSES}>
              {t('buy.faq')}
            </Link>
          </div>

          <div className="flex flex-col gap-2.5 max-lg:gap-0">
            <span className={COLUMN_TITLE_CLASSES}>{t('company.title')}</span>
            <Link href="/about" className={LINK_CLASSES}>
              {t('company.about')}
            </Link>
            <Link href="/group" className={LINK_CLASSES}>
              {t('company.group')}
            </Link>
            <Link href="/awards" className={LINK_CLASSES}>
              {t('company.awards')}
            </Link>
            <Link href="/locations" className={LINK_CLASSES}>
              {t('company.locations')}
            </Link>
            <Link href="/reviews" className={LINK_CLASSES}>
              {t('company.reviews')}
            </Link>
            <Link href="/engagement" className={LINK_CLASSES}>
              {t('company.engagement')}
            </Link>
            <Link href="/careers" className={LINK_CLASSES}>
              {t('company.careers')}
            </Link>
            <Link href="/referrers" className={LINK_CLASSES}>
              {t('company.referrers')}
            </Link>
            <Link href="/blog" className={LINK_CLASSES}>
              {t('company.guide')}
            </Link>
            <Link href="/magazine" className={LINK_CLASSES}>
              {t('company.magazine')}
            </Link>
            <Link href="/contact" className={LINK_CLASSES}>
              {t('company.contact')}
            </Link>
            <Link href="/directions" className={LINK_CLASSES}>
              {t('company.directions')}
            </Link>
          </div>
        </div>

        {/* Legal row */}
        <div className="flex flex-wrap items-center justify-between gap-6 border-t border-white/12 pt-8">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="text-sm text-neutral-400">{t('copyright', { year })}</span>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-2 max-lg:gap-y-0">
            <Link
              href="/imprint"
              className="text-sm text-neutral-400 transition-colors hover:text-white max-lg:inline-flex max-lg:min-h-11 max-lg:items-center"
            >
              {t('imprint')}
            </Link>
            <Link
              href="/privacy"
              className="text-sm text-neutral-400 transition-colors hover:text-white max-lg:inline-flex max-lg:min-h-11 max-lg:items-center"
            >
              {t('privacy')}
            </Link>
            <PrivacySettingsButton className="text-sm text-neutral-400 transition-colors hover:text-white focus-visible:underline max-lg:inline-flex max-lg:min-h-11 max-lg:items-center" />
            <Link
              href="/terms"
              className="text-sm text-neutral-400 transition-colors hover:text-white max-lg:inline-flex max-lg:min-h-11 max-lg:items-center"
            >
              {t('terms')}
            </Link>
            <Link
              href="/withdrawal"
              className="text-sm text-neutral-400 transition-colors hover:text-white max-lg:inline-flex max-lg:min-h-11 max-lg:items-center"
            >
              {t('withdrawal')}
            </Link>
            <Link
              href="/html-sitemap"
              className="text-sm text-neutral-400 transition-colors hover:text-white max-lg:inline-flex max-lg:min-h-11 max-lg:items-center"
            >
              {t('sitemap')}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
