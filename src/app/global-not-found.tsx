import { ManagedPlainImage } from '@/components/site/managed-plain-image'
import type { Metadata } from 'next'
import { ArrowRight } from 'lucide-react'
// Plain next/link on purpose: this page renders outside next-intl, so the typed
// `@/i18n/navigation` Link has no locale context here. Hrefs carry their locale prefix.
import Link from 'next/link'
import de from '../../messages/de.json'
import en from '../../messages/en.json'
import { ImmonationMark } from '@/components/site/brand/immonation-mark'
import { withBrand } from '@/lib/seo/metadata'
import { localizePath } from '@/lib/seo/routes'
import './globals.css'

/**
 * Site-wide 404. The root layout sits under the dynamic `[locale]` segment, so Next.js
 * cannot compose a 404 from it and serves this file for every unmatched URL instead
 * (`experimental.globalNotFound` in `next.config.ts`). It bypasses the layout and
 * next-intl, and the requested locale is unknown here — so it shows both languages,
 * read straight from the message files.
 */
export const metadata: Metadata = {
  title: withBrand(`${de.NotFound.metaTitle} · ${en.NotFound.metaTitle}`),
  robots: { index: false, follow: true },
}

const LOCALES = [
  { locale: 'de', t: de.NotFound },
  { locale: 'en', t: en.NotFound },
] as const

const DESTINATIONS = [
  { href: '/property-valuation', key: 'valuation' },
  { href: '/contact', key: 'contact' },
  { href: '/html-sitemap', key: 'sitemap' },
] as const

export default function GlobalNotFound() {
  return (
    <html lang="de" className="h-full antialiased">
      <body className="bg-muted/45 text-foreground flex min-h-full flex-col">
        <main className="flex flex-1 items-center py-16 sm:py-24">
          <div className="mx-auto w-full max-w-[880px] px-5 sm:px-7">
            <Link href="/de" className="inline-block">
              { }
              <ManagedPlainImage
                src="/brand/immonation-logo.svg"
                alt="Immonation GmbH"
                width={180}
                height={40}
                className="h-10 w-auto"
              />
            </Link>
            <div className="mt-8 flex flex-col gap-6">
              {LOCALES.map(({ locale, t }) => (
                <section
                  key={locale}
                  lang={locale}
                  className="border-border bg-neutral-0 border p-7 sm:p-12"
                >
                  <p className="text-brand-700 flex items-center gap-3 text-[11px] font-semibold tracking-[0.2em] uppercase">
                    <ImmonationMark className="h-5 w-auto" />
                    {t.eyebrow}
                  </p>
                  {locale === 'de' ? (
                    <h1 className="mt-4 max-w-[18ch] font-serif text-[2.4rem] leading-[1.05] font-medium tracking-[-0.03em] text-balance md:text-[3.5rem]">
                      {t.title}
                    </h1>
                  ) : (
                    <h2 className="mt-4 max-w-[18ch] font-serif text-[2rem] leading-[1.05] font-medium tracking-[-0.03em] text-balance md:text-[2.75rem]">
                      {t.title}
                    </h2>
                  )}
                  <p className="text-muted-foreground mt-5 max-w-[62ch] text-lg leading-[1.75]">
                    {t.text}
                  </p>
                  <Link
                    href={`/${locale}`}
                    className="bg-brand-700 hover:bg-brand-800 mt-8 inline-flex min-h-12 items-center gap-2 px-6 text-sm font-semibold text-white active:translate-y-px"
                  >
                    {t.home}
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                  <nav aria-label={t.linksLabel} className="mt-8 border-t border-neutral-200 pt-5">
                    <ul className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:gap-x-8">
                      {DESTINATIONS.map(({ href, key }) => (
                        <li key={key}>
                          <Link
                            href={`/${locale}${localizePath(href, locale)}`}
                            className="text-brand-700 hover:text-brand-800 inline-flex min-h-11 items-center gap-2 text-sm font-semibold underline-offset-4 hover:underline"
                          >
                            {t.links[key]}
                            <ArrowRight className="size-3.5" aria-hidden="true" />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </nav>
                </section>
              ))}
            </div>
          </div>
        </main>
      </body>
    </html>
  )
}
