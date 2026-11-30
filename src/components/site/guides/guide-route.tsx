import type { Metadata } from 'next'
import { hasLocale } from 'next-intl'
import { setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { getGuide, type GuideId } from '@/lib/content/cockpit/guides'
import { routing } from '@/i18n/routing'
import { buildMetadata } from '@/lib/seo/metadata'
import { localizePath } from '@/lib/seo/routes'
import { GuidePage } from './guide-page'

export function generateGuideStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

type GuideRouteProps = { params: Promise<{ locale: string }> }

export function createGuideMetadata(id: GuideId) {
  return async function generateMetadata({ params }: GuideRouteProps): Promise<Metadata> {
    const { locale } = await params
    if (!hasLocale(routing.locales, locale)) notFound()
    const guide = await getGuide(id)
    const copy = guide.copy[locale]

    return buildMetadata({
      locale,
      path: guide.internal,
      // Meta-Titel aus der Kundenvorlage tragen die Marke bereits selbst.
      title: copy.metaTitle,
      absoluteTitle: true,
      description: copy.metaDescription,
      localizedPaths: {
        de: localizePath(guide.internal, 'de'),
        en: localizePath(guide.internal, 'en'),
      },
    })
  }
}

export function createGuidePage(id: GuideId) {
  return async function GuideRoute({ params }: GuideRouteProps) {
    const { locale } = await params
    if (!hasLocale(routing.locales, locale)) notFound()
    setRequestLocale(locale)

    return <GuidePage id={id} locale={locale} />
  }
}
