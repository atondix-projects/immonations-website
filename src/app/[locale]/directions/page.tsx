import { getManagedOpeningHours, getManagedOfficeRows } from '@/lib/content/cockpit/office-hours'
import { COPY } from '@/content/managed-inline/directions'
import { getManagedTree } from '@/lib/content/cockpit/server'
import { ManagedAnchor } from '@/components/site/managed-anchor'
import type { Metadata } from 'next'
import { Bike, Bus, Car, Clock, MapPin, Phone, Route } from 'lucide-react'
import { hasLocale } from 'next-intl'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { JsonLd } from '@/components/site/json-ld'
import { CtaBand } from '@/components/site/templates/cta-band'
import { FaqSection } from '@/components/site/templates/faq-section'
import { PageHero } from '@/components/site/templates/page-hero'
import { Link } from '@/i18n/navigation'
import { routing } from '@/i18n/routing'
import { breadcrumbList, faqPage, localBusiness } from '@/lib/seo/jsonld'
import { buildMetadata } from '@/lib/seo/metadata'
import { SITE as SITE_FALLBACK } from '@/lib/seo/site'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  const copy = await getManagedTree('inline_directions', locale, COPY[locale])
  return buildMetadata({
    locale,
    path: '/directions',
    localizedPaths: { de: '/anfahrt', en: '/directions' },
    title: copy.title,
    description: copy.lede,
  })
}

export default async function DirectionsPage({ params }: { params: Promise<{ locale: string }> }) {
  const SITE = await getManagedTree('site', 'de', SITE_FALLBACK)
  const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${SITE.address.streetAddress}, ${SITE.address.postalCode} ${SITE.address.addressLocality}`)}`

  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  setRequestLocale(locale)
  const t = await getTranslations({ locale, namespace: 'ContactPage.directions' })
  const copy = await getManagedTree('inline_directions', locale, COPY[locale])
  const hourRows = await getManagedOfficeRows(locale, [
    { days: copy.weekdays, time: '09:00–18:00' },
    { days: copy.saturday, time: '10:30–14:00' },
  ])
  const url = `${SITE.url}/${locale}${locale === 'de' ? '/anfahrt' : '/directions'}`
  const icons = [Car, Bus, Bike, Route]
  return (
    <div className="bg-background">
      <JsonLd
        data={[
          breadcrumbList([
            { name: copy.home, url: `${SITE.url}/${locale}` },
            { name: copy.title, url },
          ]),
          localBusiness({
            site: SITE,
            locale,
            name: SITE.legalName,
            address: { ...SITE.address, addressCountry: 'DE' },
            telephone: SITE.contact.phone,
            email: SITE.contact.email,
            openingHours: await getManagedOpeningHours(),
          }),
          faqPage([...copy.faq]),
        ]}
      />
      <PageHero
        eyebrow={copy.eyebrow}
        title={copy.title}
        lede={copy.lede}
        actions={{ primary: { label: copy.cta, href: '/contact' } }}
      />
      <section className="border-border bg-muted border-y py-14 md:py-20">
        <div className="mx-auto w-full max-w-[1080px] px-6 lg:px-10">
          <p className="max-w-[72ch] text-lg leading-[1.75] text-pretty">{copy.intro}</p>
          <div className="mt-10 grid gap-px bg-neutral-300 md:grid-cols-2">
            <div className="bg-background p-7">
              <MapPin className="text-brand-700 size-5" aria-hidden="true" />
              <h2 className="mt-5 font-serif text-2xl font-semibold">{copy.address}</h2>
              <address className="mt-3 leading-7 not-italic">
                {SITE.legalName}
                <br />
                {SITE.address.streetAddress}
                <br />
                {SITE.address.postalCode} {SITE.address.addressLocality}
              </address>
              <ManagedAnchor
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-brand-700 mt-6 inline-flex min-h-11 items-center font-semibold"
              >
                {copy.route}
              </ManagedAnchor>
              <p>
                <Link
                  href={{ pathname: '/locations/[slug]', params: { slug: 'zirndorf' } }}
                  className="text-brand-700 inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
                >
                  {t('localAreaLink')}
                </Link>
              </p>
            </div>
            <div className="bg-background p-7">
              <Clock className="text-brand-700 size-5" aria-hidden="true" />
              <h2 className="mt-5 font-serif text-2xl font-semibold">{copy.hours}</h2>
              <dl className="mt-3 space-y-2">
                {hourRows.map((row) => (
                  <div key={row.days} className="flex justify-between gap-6">
                    <dt>{row.days}</dt>
                    <dd className="tabular-nums">{row.time}</dd>
                  </div>
                ))}
              </dl>
              <p className="text-muted-foreground mt-4 text-sm leading-relaxed">
                {copy.appointment}
              </p>
              <ManagedAnchor
                href={`tel:${SITE.contact.phone.replaceAll(' ', '')}`}
                className="text-brand-700 mt-5 inline-flex min-h-11 items-center gap-2 font-semibold"
              >
                <Phone className="size-4" aria-hidden="true" />
                {copy.call}
              </ManagedAnchor>
            </div>
          </div>
        </div>
      </section>
      <section className="py-16 md:py-24">
        <div className="mx-auto w-full max-w-[1080px] px-6 lg:px-10">
          <h2 className="font-serif text-3xl font-semibold tracking-[-0.02em] md:text-4xl">
            {copy.travelTitle}
          </h2>
          <div className="divide-border mt-8 divide-y border-y">
            {copy.travel.map(([title, text], index) => {
              const Icon = icons[index] ?? Route
              return (
                <article
                  key={title}
                  className="grid gap-4 py-7 md:grid-cols-[48px_0.6fr_1.4fr] md:items-start"
                >
                  <Icon className="text-brand-700 size-5" aria-hidden="true" />
                  <h3 className="font-semibold">{title}</h3>
                  <p className="text-muted-foreground max-w-[68ch] leading-7">{text}</p>
                </article>
              )
            })}
          </div>
        </div>
      </section>
      <FaqSection title="FAQ" items={[...copy.faq]} />
      <CtaBand
        title={copy.ctaTitle}
        text={copy.ctaText}
        primary={{ label: copy.cta, href: '/contact' }}
      />
    </div>
  )
}
