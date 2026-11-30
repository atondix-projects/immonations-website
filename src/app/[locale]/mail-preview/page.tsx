import { getManagedTree } from '@/lib/content/cockpit/server'
import type { Metadata } from 'next'
import { hasLocale } from 'next-intl'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { headers } from 'next/headers'
import { notFound } from 'next/navigation'
import { Link } from '@/i18n/navigation'
import { routing } from '@/i18n/routing'
import {
  CONFIRMATION_KINDS,
  isConfirmationKind,
  type ConfirmationKind,
  type ConfirmationLocale,
} from '@/lib/leads/confirmation-mail/copy'
import { isMailPreviewEnabled, sampleConfirmationMail } from '@/lib/leads/confirmation-mail/preview'
import { buildMetadata } from '@/lib/seo/metadata'
import { SITE as SITE_FALLBACK } from '@/lib/seo/site'
import { cn } from '@/lib/utils'

export const dynamic = 'force-dynamic'

type Params = Promise<{ locale: string }>
type SearchParams = Promise<Record<string, string | string[] | undefined>>

async function guard(params: Params) {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  const requestHeaders = await headers()
  // Bewusst nur `host`: `x-forwarded-host` kann jeder Client mitschicken.
  if (!isMailPreviewEnabled(requestHeaders.get('host'))) notFound()
  return locale
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const locale = await guard(params)
  const t = await getTranslations({ locale, namespace: 'MailPreview' })
  return buildMetadata({
    locale,
    path: '/mail-preview',
    localizedPaths: { de: '/mail-vorschau', en: '/mail-preview' },
    title: t('metadata.title'),
    description: t('metadata.description'),
    noindex: true,
  })
}

function single(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

export default async function MailPreviewPage({
  params,
  searchParams,
}: {
  params: Params
  searchParams: SearchParams
}) {
  const SITE = await getManagedTree('site', 'de', SITE_FALLBACK)

  const locale = await guard(params)
  setRequestLocale(locale)
  const t = await getTranslations('MailPreview')
  const query = await searchParams
  const rawKind = single(query.kind)
  const rawLang = single(query.lang)
  const kind: ConfirmationKind = isConfirmationKind(rawKind) ? rawKind : 'contact'
  const mailLocale: ConfirmationLocale = rawLang === 'en' || rawLang === 'de' ? rawLang : locale
  const mail = sampleConfirmationMail(kind, mailLocale)

  const pill = (active: boolean) =>
    cn(
      'border-l-2 px-3 py-2 text-sm transition-colors',
      active
        ? 'border-brand-600 bg-brand-50 text-brand-800 font-semibold'
        : 'border-neutral-200 text-neutral-700 hover:border-neutral-400',
    )

  return (
    <section className="bg-muted/45 border-y border-neutral-200 py-14 md:py-20">
      <div className="mx-auto w-full max-w-[1180px] px-5 sm:px-7">
        <p className="text-brand-700 text-[11px] font-semibold tracking-[0.2em] uppercase">
          {t('eyebrow')}
        </p>
        <h1 className="mt-4 font-serif text-[2.4rem] leading-[1.05] font-medium tracking-[-0.03em] text-balance md:text-[3.25rem]">
          {t('title')}
        </h1>
        <p className="text-muted-foreground mt-5 max-w-[62ch] text-lg leading-[1.7]">
          {t('intro')}
        </p>

        <div className="mt-12 grid gap-8 lg:grid-cols-[240px_minmax(0,1fr)]">
          <nav className="grid content-start gap-8" aria-label={t('formsLabel')}>
            <div>
              <p className="mb-2 text-[11px] font-semibold tracking-[0.16em] text-neutral-600 uppercase">
                {t('languageLabel')}
              </p>
              <div className="inline-flex border border-neutral-300">
                {(['de', 'en'] as const).map((lang) => (
                  <Link
                    key={lang}
                    href={{ pathname: '/mail-preview', query: { kind, lang } }}
                    aria-current={lang === mailLocale ? 'true' : undefined}
                    className={cn(
                      'px-4 py-2 text-sm',
                      lang === mailLocale ? 'bg-surface-dark text-white' : 'hover:bg-neutral-100',
                    )}
                  >
                    {t(`languages.${lang}`)}
                  </Link>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-2 text-[11px] font-semibold tracking-[0.16em] text-neutral-600 uppercase">
                {t('formsLabel')}
              </p>
              <ul className="grid gap-0.5 sm:grid-cols-2 lg:grid-cols-1">
                {CONFIRMATION_KINDS.map((entry) => (
                  <li key={entry} className="grid">
                    <Link
                      href={{ pathname: '/mail-preview', query: { kind: entry, lang: mailLocale } }}
                      aria-current={entry === kind ? 'page' : undefined}
                      className={pill(entry === kind)}
                    >
                      {t(`kinds.${entry}`)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </nav>

          <div className="bg-neutral-0 min-w-0 border border-neutral-200">
            <dl className="grid gap-1.5 border-b border-neutral-200 px-5 py-4 text-sm sm:grid-cols-[110px_minmax(0,1fr)]">
              <dt className="text-neutral-600">{t('subject')}</dt>
              <dd className="font-semibold text-neutral-900">{mail.subject}</dd>
              <dt className="text-neutral-600">{t('from')}</dt>
              <dd className="break-words">
                {SITE.legalName} &lt;{SITE.contact.email}&gt;
              </dd>
              <dt className="text-neutral-600">{t('preheader')}</dt>
              <dd className="text-neutral-700 italic">{mail.preheader}</dd>
            </dl>
            <iframe
              title={t('frameTitle')}
              srcDoc={mail.html}
              sandbox=""
              className="block h-[1560px] w-full border-0 sm:h-[1180px]"
            />
            <details className="border-t border-neutral-200 px-5 py-4">
              <summary className="cursor-pointer text-sm font-semibold">{t('plainText')}</summary>
              <pre className="mt-4 overflow-x-auto text-[13px] leading-relaxed whitespace-pre-wrap text-neutral-700">
                {mail.text}
              </pre>
            </details>
          </div>
        </div>
      </div>
    </section>
  )
}
