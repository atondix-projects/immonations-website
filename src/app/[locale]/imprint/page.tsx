import type { Metadata } from 'next'
import { hasLocale } from 'next-intl'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { routing } from '@/i18n/routing'
import { getRouteById, isRouteNoindex } from '@/lib/routing/route-catalog'
import { buildMetadata } from '@/lib/seo/metadata'
import { LegalPage } from '@/components/site/templates/legal-page'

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
  const route = getRouteById('imprint')
  if (!route) notFound()
  const t = await getTranslations({ locale, namespace: 'LegalImprint' })

  return buildMetadata({
    locale,
    path: route.internal,
    title: t('metadata.title'),
    description: t('metadata.description'),
    localizedPaths: route.paths,
    noindex: isRouteNoindex(route, locale),
    followLinks: true,
  })
}

export default async function ImprintPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  setRequestLocale(locale)

  return <LegalPage locale={locale} namespace="LegalImprint" internalPath="/imprint" />
}
