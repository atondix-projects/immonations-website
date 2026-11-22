import type { Metadata, Viewport } from 'next'
import { Geist_Mono } from 'next/font/google'
import { NextIntlClientProvider, hasLocale } from 'next-intl'
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { routing } from '@/i18n/routing'
import { getClientMessages } from '@/i18n/client-messages'
import { SITE } from '@/lib/seo/site'
import { BRAND_TITLE_TEMPLATE, buildMetadata } from '@/lib/seo/metadata'
import { JsonLd } from '@/components/site/json-ld'
import { organization, website } from '@/lib/seo/jsonld'
import { SiteHeader } from '@/components/site/site-header'
import { MainNavStatic } from '@/components/site/main-nav-static'
import { SiteFooter } from '@/components/site/site-footer'
import { CookieNotice } from '@/components/site/consent/cookie-notice'
import { DesktopCornerDock } from '@/components/site/corner-dock/desktop-corner-dock'
import { ActionBar } from '@/components/site/mobile-shell/action-bar'
import { SamePageScroll } from '@/components/site/same-page-scroll'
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

  return buildMetadata({
    locale,
    path: '/',
    title: t('name'),
    titleTemplate: BRAND_TITLE_TEMPLATE,
    description: t('description'),
  })
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  setRequestLocale(locale)
  const messages = getClientMessages(await getMessages({ locale }))

  return (
    <html
      lang={locale}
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
        <script
          id="consent-prepaint"
          dangerouslySetInnerHTML={{
            __html:
              "try{var c=localStorage.getItem('immonation.consent.v1');if(c==='all'||c==='necessary')document.documentElement.setAttribute('data-consent-saved','')}catch(e){}",
          }}
        />
      </head>
      <body className="bg-background text-foreground flex min-h-full flex-col [&:has([data-mobile-menu])_[data-slot=sheet-overlay]]:backdrop-filter-none">
        <NextIntlClientProvider messages={messages}>
          <JsonLd data={organization({ locale, url: SITE.url, name: SITE.name })} />
          <JsonLd data={website({ locale, url: SITE.url, name: SITE.name })} />
          <a
            href="#main-content"
            className="bg-surface-dark fixed top-3 left-3 z-[60] -translate-y-24 px-4 py-3 text-sm font-semibold text-white transition-transform focus:translate-y-0 motion-reduce:transition-none"
          >
            {locale === 'de' ? 'Zum Inhalt springen' : 'Skip to content'}
          </a>
          {/* Fixed UI must not wait for the long page body to finish parsing. */}
          <CookieNotice />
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
          {/* Keeps the footer's last line clear of the fixed action bar (below lg only). */}
          <div
            aria-hidden
            className="bg-surface-dark h-action-bar pb-safe-bottom box-content lg:hidden"
          />
          <ActionBar />
          <DesktopCornerDock />
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
