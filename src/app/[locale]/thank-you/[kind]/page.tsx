import type { Metadata } from 'next'
import { ArrowLeft, ArrowRight, Check } from 'lucide-react'
import { hasLocale } from 'next-intl'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { Link } from '@/i18n/navigation'
import { routing } from '@/i18n/routing'
import {
  THANK_YOU_KIND_KEYS,
  THANK_YOU_KINDS,
  thankYouKindFromSlug,
  type ThankYouKind,
} from '@/lib/forms/thank-you-kinds'
import { buildMetadata } from '@/lib/seo/metadata'

export const dynamic = 'force-dynamic'
export const dynamicParams = false

type Params = Promise<{ locale: string; kind: string }>

/** Where each page sends the visitor next: one primary step, one way back. */
const NEXT_STEPS = {
  valuation: { primary: '/contact', secondary: '/property-valuation' },
  'search-request': { primary: '/buy', secondary: '/buyer-search' },
  handbook: { primary: '/sell', secondary: '/downloads' },
  contact: { primary: '/references', secondary: '/' },
  'new-build': { primary: '/buy', secondary: '/contact' },
  career: { primary: '/about', secondary: '/careers' },
} as const satisfies Record<ThankYouKind, { primary: string; secondary: string }>

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    THANK_YOU_KIND_KEYS.map((kind) => ({ locale, kind: THANK_YOU_KINDS[kind][locale] })),
  )
}

async function resolve(params: Params) {
  const { locale, kind: slug } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  const kind = thankYouKindFromSlug(locale, slug)
  if (!kind) notFound()
  return { locale, kind }
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, kind } = await resolve(params)
  const t = await getTranslations({ locale, namespace: `ThankYou.${kind}` })

  return buildMetadata({
    locale,
    path: `/thank-you/${THANK_YOU_KINDS[kind].en}`,
    localizedPaths: {
      de: `/danke/${THANK_YOU_KINDS[kind].de}`,
      en: `/thank-you/${THANK_YOU_KINDS[kind].en}`,
    },
    title: t('metadata.title'),
    description: t('metadata.description'),
    noindex: true,
  })
}

export default async function ThankYouPage({ params }: { params: Params }) {
  const { locale, kind } = await resolve(params)
  setRequestLocale(locale)
  const t = await getTranslations(`ThankYou.${kind}`)
  const steps = NEXT_STEPS[kind]

  return (
    <section
      data-conversion={kind}
      className="bg-muted/45 flex min-h-[72dvh] items-center border-y border-neutral-200 py-20"
    >
      <div className="mx-auto w-full max-w-[880px] px-5 sm:px-7">
        <div className="border-border bg-neutral-0 p-7 sm:p-12 lg:p-16">
          <span className="bg-brand-100 text-brand-800 flex size-12 items-center justify-center rounded-full">
            <Check className="size-5" aria-hidden="true" />
          </span>
          <p className="text-brand-700 mt-8 text-[11px] font-semibold tracking-[0.2em] uppercase">
            {t('eyebrow')}
          </p>
          <h1 className="mt-4 max-w-[16ch] font-serif text-[2.8rem] leading-[1.02] font-medium tracking-[-0.03em] text-balance md:text-[4.25rem]">
            {t('title')}
          </h1>
          <p className="text-muted-foreground mt-6 max-w-[62ch] text-lg leading-[1.75]">
            {t('text')}
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link
              href={steps.primary}
              className="bg-brand-700 hover:bg-brand-800 inline-flex min-h-12 items-center gap-2 px-6 text-sm font-semibold text-white active:translate-y-px"
            >
              {t('primary')}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href={steps.secondary}
              className="border-border inline-flex min-h-12 items-center gap-2 border px-6 text-sm font-semibold hover:border-neutral-600 active:translate-y-px"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              {t('secondary')}
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
