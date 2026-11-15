'use client'

import { useState } from 'react'
import { AlertCircle, LockKeyhole, Send } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import { Link, useRouter } from '@/i18n/navigation'
import { thankYouHref } from '@/lib/forms/thank-you-kinds'
import { useSpamGuard } from '@/lib/forms/use-spam-guard'
import { collectLeadSource } from '@/lib/leads/lead-source'

const SITUATION_KEYS = ['planning', 'preparing', 'informing'] as const

export function HandbookRequestForm() {
  const t = useTranslations('HandbookRequest')
  const locale = useLocale()
  const router = useRouter()
  const spamGuard = useSpamGuard()
  const [status, setStatus] = useState<'idle' | 'submitting' | 'error'>('idle')

  function resetStatus() {
    if (status === 'error') setStatus('idle')
  }

  return (
    <form
      className="border-border bg-background border p-6 shadow-sm sm:p-8"
      onChange={resetStatus}
      onFocus={spamGuard.prime}
      onSubmit={async (event) => {
        event.preventDefault()
        if (status === 'submitting') return
        setStatus('submitting')
        const fields = new FormData(event.currentTarget)
        const altcha = await spamGuard.token()
        const response = await fetch('/api/handbook', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({
            locale,
            name: fields.get('name'),
            email: fields.get('email'),
            situation: fields.get('situation'),
            privacy: fields.get('consent') === 'yes',
            website: fields.get('website'),
            altcha,
            source: collectLeadSource(),
          }),
        }).catch(() => null)
        if (response?.ok) {
          router.push(thankYouHref('handbook', locale))
        } else {
          setStatus('error')
        }
      }}
    >
      <div className="flex items-center gap-3">
        <LockKeyhole className="text-primary size-5" aria-hidden="true" />
        <p className="text-primary text-[11px] font-semibold tracking-[0.16em] uppercase">
          {t('eyebrow')}
        </p>
      </div>
      <h2 className="mt-4 font-serif text-3xl leading-[1.12] font-semibold tracking-[-0.02em]">
        {t('title')}
      </h2>
      <p className="text-muted-foreground mt-3 text-sm leading-relaxed">{t('text')}</p>

      <div className="mt-7 grid grid-cols-1 gap-5">
        <label className="flex flex-col gap-2 text-sm font-semibold" htmlFor="handbook-name">
          {t('name')}
          <input
            id="handbook-name"
            name="name"
            required
            minLength={2}
            autoComplete="name"
            className="border-input focus:border-brand-700 focus:ring-brand-500/20 min-h-12 border bg-white px-4 text-base outline-none focus:ring-[3px]"
          />
        </label>
        <label className="flex flex-col gap-2 text-sm font-semibold" htmlFor="handbook-email">
          {t('email')}
          <input
            id="handbook-email"
            name="email"
            required
            type="email"
            autoComplete="email"
            className="border-input focus:border-brand-700 focus:ring-brand-500/20 min-h-12 border bg-white px-4 text-base outline-none focus:ring-[3px]"
          />
        </label>
        <label className="flex flex-col gap-2 text-sm font-semibold" htmlFor="handbook-situation">
          {t('situation')}
          <select
            id="handbook-situation"
            name="situation"
            required
            defaultValue=""
            className="border-input focus:border-brand-700 focus:ring-brand-500/20 min-h-12 border bg-white px-4 text-base outline-none focus:ring-[3px]"
          >
            <option value="" disabled>
              {t('situationPlaceholder')}
            </option>
            {SITUATION_KEYS.map((key) => (
              <option key={key} value={key}>
                {t(`situations.${key}`)}
              </option>
            ))}
          </select>
        </label>
      </div>

      <input
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />

      <label
        className="text-muted-foreground mt-6 flex items-start gap-3 text-xs leading-relaxed"
        htmlFor="handbook-consent"
      >
        <input
          id="handbook-consent"
          name="consent"
          value="yes"
          required
          type="checkbox"
          className="border-input text-primary focus:ring-brand-500 mt-0.5 size-4 shrink-0"
        />
        <span>
          {t.rich('consent', {
            link: (chunks) => (
              <Link
                href="/privacy"
                className="text-primary font-semibold underline underline-offset-2"
              >
                {chunks}
              </Link>
            ),
          })}
        </span>
      </label>

      <button
        type="submit"
        disabled={status === 'submitting'}
        className="bg-primary text-primary-foreground hover:bg-brand-700 mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 px-6 text-sm font-semibold transition-colors active:translate-y-px disabled:cursor-wait disabled:opacity-70"
      >
        <Send className="size-4" aria-hidden="true" />
        {status === 'submitting' ? t('submitting') : t('submit')}
      </button>
      {status === 'error' ? (
        <p
          className="text-destructive mt-5 flex items-start gap-2 text-sm font-semibold"
          role="alert"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {t('error')}
        </p>
      ) : null}
    </form>
  )
}
