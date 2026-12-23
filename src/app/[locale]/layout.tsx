import { getManagedTree } from '@/lib/content/cockpit/server'
import { ManagedAnchor } from '@/components/site/managed-anchor'
import { ManagedContentProvider } from '@/components/site/managed-content-provider'
import { getManagedState } from '@/lib/content/cockpit/server'
import type { Metadata, Viewport } from 'next'
import { Geist_Mono } from 'next/font/google'
import { NextIntlClientProvider, hasLocale } from 'next-intl'
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { routing } from '@/i18n/routing'
import { getClientMessages } from '@/i18n/client-messages'
import { SITE as SITE_FALLBACK } from '@/lib/seo/site'
import { BRAND_TITLE_TEMPLATE, buildMetadata } from '@/lib/seo/metadata'
import { JsonLd } from '@/components/site/json-ld'
import { organization, website } from '@/lib/seo/jsonld'
import { SiteHeader } from '@/components/site/site-header'
import { MainNavStatic } from '@/components/site/main-nav-static'
import { SiteFooter } from '@/components/site/site-footer'
import { CookieNotice } from '@/components/site/consent/cookie-notice'
import { Analytics } from '@/components/site/analytics'
import { consentPrepaintScript } from '@/lib/consent/store'
import { DesktopCornerDock } from '@/components/site/corner-dock/desktop-corner-dock'
import { MobileDockGate } from '@/components/site/mobile-shell/mobile-dock-gate'
import { SamePageScroll } from '@/components/site/same-page-scroll'
import { ContentPreviewNotice } from '@/components/site/content-preview-notice'
import '../globals.css'

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
  preload: false,
})

// Colours mirror --neutral-0 (light --background) and --surface-dark in globals.css.
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fffdf9' },
    { media: '(prefers-color-scheme: dark)', color: '#202322' },
  ],
}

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
  const t = await getTranslations({ locale, namespace: 'Site' })

  const metadata = buildMetadata({
    locale,
    path: '/',
    title: t('name'),
    titleTemplate: BRAND_TITLE_TEMPLATE,
    description: t('description'),
  })
  // Pages set their own canonical and hreflang, including the home page.
  return { ...metadata, alternates: null }
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const SITE = await getManagedTree('site', 'de', SITE_FALLBACK)

  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  setRequestLocale(locale)
  const messages = getClientMessages(await getMessages({ locale }))
  const { snapshot: managed, preview } = await getManagedState()
  const analyticsOrigin =
    !preview && process.env.ANALYTICS_ENABLED === 'true' ? process.env.ANALYTICS_ORIGIN : undefined
  const clientContent = managed
    ? {
        collections: Object.fromEntries(
          Object.entries(managed.collections).filter(([key]) =>
            ['site', 'media', 'video_media', 'links', 'navigation', 'mobile_navigation'].some(
              (id) => key === id || key.startsWith(`${id}_`),
            ),
          ),
        ),
      }
    : null

  return (
    <html
      lang={locale}
      data-analytics-origin={analyticsOrigin}
      data-scroll-behavior="smooth"
      className={`${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <link
          rel="preload"
          href="/fonts/jost/v1/normal-latin-235d8f8964bf.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/fonts/source-serif-4/v1/normal-latin-8e38e3fbd74d.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <script id="consent-prepaint" dangerouslySetInnerHTML={{ __html: consentPrepaintScript }} />
      </head>
      <body className="bg-background text-foreground flex min-h-full flex-col [&:has([data-mobile-menu])_[data-slot=sheet-overlay]]:backdrop-filter-none">
        <NextIntlClientProvider messages={messages}>
          <ManagedContentProvider snapshot={clientContent} locale={locale}>
            <ContentPreviewNotice locale={locale} />
            <JsonLd data={organization({ site: SITE, locale, url: SITE.url, name: SITE.name })} />
            <JsonLd data={website({ locale, url: SITE.url, name: SITE.name })} />
            <ManagedAnchor
              href="#main-content"
              className="bg-surface-dark fixed top-3 left-3 z-[60] -translate-y-24 px-4 py-3 text-sm font-semibold text-white transition-transform focus:translate-y-0 motion-reduce:transition-none"
            >
              {locale === 'de' ? 'Zum Inhalt springen' : 'Skip to content'}
            </ManagedAnchor>
            {/* Fixed UI must not wait for the long page body to finish parsing. */}
            <CookieNotice />
            {analyticsOrigin && <Analytics />}
            <SamePageScroll />
            <SiteHeader navFallback={<MainNavStatic />} />
            <main
              id="main-content"
              tabIndex={-1}
              className="flex flex-1 flex-col pt-[var(--header-height)]"
            >
              {children}
            </main>
            <SiteFooter />
            <MobileDockGate />
            <DesktopCornerDock />
          </ManagedContentProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
