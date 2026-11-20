'use client'

import { useTranslations } from 'next-intl'
import { useEffect } from 'react'
import { storeConsentChoice } from '@/lib/consent/store'
import { useConsentChoice, useIsHydrated } from '@/components/site/consent/use-consent'

export function CookieNotice() {
  const t = useTranslations('CookieConsent')
  const choice = useConsentChoice()
  const isHydrated = useIsHydrated()

  useEffect(() => {
    if (isHydrated) document.documentElement.removeAttribute('data-consent-saved')
  }, [isHydrated])

  // The prepaint marker avoids flashing the SSR notice for returning visitors.
  if (choice !== null) return null

  return (
    <aside
      data-cookie-notice
      className="border-border bg-neutral-0 bottom-action-bar fixed right-4 z-40 mb-3 w-[min(390px,calc(100vw-2rem))] border p-5 shadow-[0_20px_55px_-35px_rgba(38,36,34,0.65)] lg:bottom-4 lg:mb-0 [[data-consent-saved]_&]:hidden"
      aria-label={t('label')}
    >
      <p className="font-serif text-xl font-medium">{t('title')}</p>
      <p className="text-muted-foreground mt-2 text-xs leading-relaxed">{t('text')}</p>
      <div className="mt-4 flex gap-2">
        <button
          type="button"
          disabled={!isHydrated}
          onClick={() => storeConsentChoice('all')}
          className="bg-brand-700 hover:bg-brand-800 min-h-11 flex-1 px-4 text-xs font-semibold text-white active:translate-y-px disabled:cursor-wait"
        >
          {t('accept')}
        </button>
        <button
          type="button"
          disabled={!isHydrated}
          onClick={() => storeConsentChoice('necessary')}
          className="border-border min-h-11 flex-1 border px-4 text-xs font-semibold hover:border-neutral-600 disabled:cursor-wait"
        >
          {t('necessary')}
        </button>
      </div>
      <p className="mt-3 text-[10px] leading-relaxed text-neutral-600">{t('note')}</p>
    </aside>
  )
}
