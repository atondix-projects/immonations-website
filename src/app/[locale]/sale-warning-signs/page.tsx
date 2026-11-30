import type { Metadata } from 'next'
import { hasLocale } from 'next-intl'
import { notFound } from 'next/navigation'
import { getWarningSignsPageCopy } from '@/lib/content/cockpit/copy'
import { routing } from '@/i18n/routing'
import { getCatalogPageData } from '@/lib/content/catalog-page-route'
import {
  createPrototypePage,
  generatePrototypeStaticParams,
} from '@/lib/content/prototype-page-route'
import { isRouteNoindex } from '@/lib/routing/route-catalog'
import { buildMetadata } from '@/lib/seo/metadata'
import { WarningSignsContent } from '@/components/site/prototype-page-content'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  const { content, routeRecord } = await getCatalogPageData('warning-signs', locale)

  return buildMetadata({
    locale,
    path: routeRecord.internal,
    localizedPaths: routeRecord.paths,
    // Kundentitel wörtlich inkl. „| Immonation" — kein zweites Marken-Suffix.
    title: (await getWarningSignsPageCopy(locale)).metaTitle,
    absoluteTitle: true,
    description: content.description,
    noindex: isRouteNoindex(routeRecord),
  })
}

export const generateStaticParams = generatePrototypeStaticParams
export default createPrototypePage(
  'warning-signs',
  (locale) => <WarningSignsContent locale={locale} />,
  false,
)
