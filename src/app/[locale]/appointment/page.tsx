import type { Metadata } from 'next'
import { hasLocale } from 'next-intl'
import { notFound } from 'next/navigation'
import { getAppointmentPageCopy } from '@/lib/content/cockpit/copy'
import { routing } from '@/i18n/routing'
import { getCatalogPageData } from '@/lib/content/catalog-page-route'
import {
  createPrototypePage,
  generatePrototypeStaticParams,
} from '@/lib/content/prototype-page-route'
import { isRouteNoindex } from '@/lib/routing/route-catalog'
import { buildMetadata } from '@/lib/seo/metadata'
import { AppointmentContent } from '@/components/site/prototype-page-content'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  const { routeRecord } = await getCatalogPageData('appointment', locale)
  const copy = await getAppointmentPageCopy(locale)

  return buildMetadata({
    locale,
    path: routeRecord.internal,
    localizedPaths: routeRecord.paths,
    // Kundentitel wörtlich inkl. „| Immonation Nürnberg" — kein zweites Marken-Suffix.
    title: copy.metaTitle,
    absoluteTitle: true,
    description: copy.metaDescription,
    noindex: isRouteNoindex(routeRecord),
  })
}

export const generateStaticParams = generatePrototypeStaticParams
export default createPrototypePage(
  'appointment',
  (locale) => <AppointmentContent locale={locale} />,
  false,
)
