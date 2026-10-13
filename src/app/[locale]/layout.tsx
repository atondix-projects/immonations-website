import type { Metadata } from 'next'
import { Jost, Source_Serif_4, Geist_Mono } from 'next/font/google'
import { NextIntlClientProvider, hasLocale } from 'next-intl'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { routing } from '@/i18n/routing'
import { SITE } from '@/lib/seo/site'
import { BRAND_TITLE_TEMPLATE, buildMetadata } from '@/lib/seo/metadata'
import { JsonLd } from '@/components/site/json-ld'
import { organization, website } from '@/lib/seo/jsonld'
import { SiteHeader } from '@/components/site/site-header'
import { SiteFooter } from '@/components/site/site-footer'
import { CookieNotice } from '@/components/site/consent/cookie-notice'
import { ScrollToTop } from '@/components/site/scroll-to-top'
import { ChatWidget } from '@/components/site/chat/chat-widget'
import '../globals.css'

const jost = Jost({
  variable: '--font-sans',
  subsets: ['latin'],
  style: ['normal', 'italic'],
})

const sourceSerif = Source_Serif_4({
  variable: '--font-serif',
  subsets: ['latin'],
  style: ['normal', 'italic'],
  axes: ['opsz'],
})

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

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

  return (
    <html
      lang={locale}
      data-scroll-behavior="smooth"
      className={`${jost.variable} ${sourceSerif.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="bg-background text-foreground flex min-h-full flex-col">
        <NextIntlClientProvider>
          <JsonLd data={organization({ locale, url: SITE.url, name: SITE.name })} />
          <JsonLd data={website({ locale, url: SITE.url, name: SITE.name })} />
          <a
            href="#main-content"
            className="bg-surface-dark fixed top-3 left-3 z-[60] -translate-y-24 px-4 py-3 text-sm font-semibold text-white transition-transform focus:translate-y-0"
          >
            {locale === 'de' ? 'Zum Inhalt springen' : 'Skip to content'}
          </a>
          <SiteHeader />
          <main id="main-content" className="flex flex-1 flex-col pt-[var(--header-height)]">
            {children}
          </main>
          <SiteFooter />
          <CookieNotice />
          <ScrollToTop />
          <ChatWidget key={locale} />
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
