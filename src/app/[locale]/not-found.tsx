import type { Metadata } from 'next'
import { ArrowRight } from 'lucide-react'
import { getTranslations } from 'next-intl/server'
import { ImmonationMark } from '@/components/site/brand/immonation-mark'
import { Link } from '@/i18n/navigation'
import { routing } from '@/i18n/routing'

/** Where a lost visitor most likely wanted to go: the two conversion paths, then orientation. */
const DESTINATIONS = [
  { href: '/property-valuation', key: 'valuation' },
  { href: '/contact', key: 'contact' },
  { href: '/html-sitemap', key: 'sitemap' },
] as const

export async function generateMetadata(): Promise<Metadata> {
  // Metadata here cannot see the request locale (getLocale() falls back to `de`), so the
  // title names both languages — the same title the global 404 uses.
  const [de, en] = await Promise.all(
    routing.locales.map((locale) => getTranslations({ locale, namespace: 'NotFound' })),
  )
  return {
    title: `${de?.('metaTitle')} · ${en?.('metaTitle')}`,
    robots: { index: false, follow: true },
  }
}

/**
 * Localized 404 inside the site shell. Next.js renders it for every `notFound()` below
 * `[locale]` and adds `noindex` itself; the locale comes from the layout's request locale.
 */
export default async function LocaleNotFound() {
  const t = await getTranslations('NotFound')

  return (
    <section className="bg-muted/45 flex min-h-[72dvh] items-center border-y border-neutral-200 py-20">
      <div className="mx-auto w-full max-w-[880px] px-5 sm:px-7">
        <div className="border-border bg-neutral-0 p-7 sm:p-12 lg:p-16">
          <p className="text-brand-700 flex items-center gap-3 text-[11px] font-semibold tracking-[0.2em] uppercase">
            <ImmonationMark className="h-5 w-auto" />
            {t('eyebrow')}
          </p>
          <h1 className="mt-4 max-w-[18ch] font-serif text-[2.8rem] leading-[1.02] font-medium tracking-[-0.03em] text-balance md:text-[4.25rem]">
            {t('title')}
          </h1>
          <p className="text-muted-foreground mt-6 max-w-[62ch] text-lg leading-[1.75]">
            {t('text')}
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link
              href="/"
              className="bg-brand-700 hover:bg-brand-800 inline-flex min-h-12 items-center gap-2 px-6 text-sm font-semibold text-white active:translate-y-px"
            >
              {t('home')}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <nav aria-label={t('linksLabel')} className="mt-10 border-t border-neutral-200 pt-6">
            <ul className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-x-8">
              {DESTINATIONS.map(({ href, key }) => (
                <li key={key}>
                  <Link
                    href={href}
                    className="text-brand-700 hover:text-brand-800 inline-flex min-h-11 items-center gap-2 text-sm font-semibold underline-offset-4 hover:underline"
                  >
                    {t(`links.${key}`)}
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </section>
  )
}
