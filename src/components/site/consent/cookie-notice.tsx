'use client'

import { useTranslations } from 'next-intl'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import {
  getServerStatisticsConsent,
  getStatisticsConsent,
  storeConsentChoice,
  subscribeToConsent,
} from '@/lib/consent/store'
import { useConsentChoice, useIsHydrated } from '@/components/site/consent/use-consent'

// Until hydration the buttons cannot act yet: show it, so an early tap is not a silent no-op.
const primary =
  'bg-brand-700 hover:bg-brand-800 min-h-11 flex-1 px-3 text-sm font-semibold text-white disabled:cursor-wait disabled:opacity-60'
const secondary =
  'border-border min-h-11 flex-1 border px-3 text-sm font-semibold hover:bg-neutral-50 disabled:cursor-wait disabled:opacity-60'

export function CookieNotice() {
  const t = useTranslations('CookieConsent')
  const media = useConsentChoice()
  const statistics = useSyncExternalStore(
    subscribeToConsent,
    getStatisticsConsent,
    getServerStatisticsConsent,
  )
  const isHydrated = useIsHydrated()
  const [settings, setSettings] = useState<{ media: boolean; statistics: boolean } | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const opener = useRef<HTMLElement | null>(null)
  const settingsOpen = settings !== null

  useEffect(() => {
    if (isHydrated) document.documentElement.removeAttribute('data-consent-saved')
  }, [isHydrated])

  useEffect(() => {
    function open(event: Event) {
      opener.current = (event as CustomEvent<HTMLElement>).detail
      setSettings({ media: media === 'all', statistics: statistics === true })
    }
    window.addEventListener('immonation:privacy-settings', open)
    return () => window.removeEventListener('immonation:privacy-settings', open)
  }, [media, statistics])

  useEffect(() => {
    if (settingsOpen) heading.current?.focus()
  }, [settingsOpen])

  if (statistics !== null && !settings) return null

  function closeSettings() {
    setSettings(null)
    opener.current?.focus()
    opener.current = null
  }

  return (
    <aside
      data-cookie-notice
      className="border-border bg-neutral-0 mb-safe-bottom fixed right-3 bottom-3 z-40 max-h-[85dvh] w-[min(390px,calc(100vw-1.5rem))] overflow-auto overscroll-contain border p-4 shadow-[0_20px_55px_-35px_rgba(38,36,34,0.65)] sm:right-4 sm:bottom-4 sm:w-[min(390px,calc(100vw-2rem))] sm:p-5 lg:mb-0 [[data-consent-saved]_&]:hidden"
      aria-label={t('label')}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && settings) closeSettings()
      }}
    >
      <h2
        ref={heading}
        tabIndex={-1}
        className="text-foreground font-serif text-lg leading-tight sm:text-xl"
      >
        {settings ? t('settings') : t('title')}
      </h2>
      <p className="text-muted-foreground mt-2 text-sm leading-normal sm:mt-3 sm:leading-relaxed">
        {t('text')}
      </p>
      {settings ? (
        <div className="mt-4 space-y-3">
          <label className="flex items-start gap-3 text-sm">
            <input
              aria-describedby="privacy-statistics-help"
              type="checkbox"
              className="accent-brand-700 mt-0.5 size-4"
              checked={settings.statistics}
              onChange={(event) => setSettings({ ...settings, statistics: event.target.checked })}
            />
            <span>
              <span className="block font-semibold">{t('statistics')}</span>
              <span id="privacy-statistics-help" className="text-muted-foreground">
                {t('statisticsHelp')}
              </span>
            </span>
          </label>
          <label className="flex items-start gap-3 text-sm">
            <input
              aria-describedby="privacy-media-help"
              type="checkbox"
              className="accent-brand-700 mt-0.5 size-4"
              checked={settings.media}
              onChange={(event) => setSettings({ ...settings, media: event.target.checked })}
            />
            <span>
              <span className="block font-semibold">{t('media')}</span>
              <span id="privacy-media-help" className="text-muted-foreground">
                {t('mediaHelp')}
              </span>
            </span>
          </label>
          <div className="flex gap-2">
            <button
              type="button"
              className={primary}
              onClick={() => {
                storeConsentChoice(settings.media ? 'all' : 'necessary', settings.statistics)
                closeSettings()
              }}
            >
              {t('save')}
            </button>
            <button type="button" className={secondary} onClick={closeSettings}>
              {t('cancel')}
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="mt-3 flex gap-2 sm:mt-4">
            <button
              type="button"
              disabled={!isHydrated}
              className={secondary}
              onClick={() => storeConsentChoice('all', true)}
            >
              {t('accept')}
            </button>
            <button
              type="button"
              disabled={!isHydrated}
              className={secondary}
              onClick={() => storeConsentChoice('necessary', false)}
            >
              {t('necessary')}
            </button>
          </div>
          <button
            type="button"
            disabled={!isHydrated}
            className="mt-1 min-h-11 text-sm font-semibold underline underline-offset-4 disabled:cursor-wait disabled:opacity-60"
            onClick={(event) => {
              opener.current = event.currentTarget
              setSettings({ media: media === 'all', statistics: false })
            }}
          >
            {t('settings')}
          </button>
        </>
      )}
      <p className="text-muted-foreground mt-1 text-xs leading-snug sm:mt-2 sm:leading-relaxed">
        {t('note')}
      </p>
    </aside>
  )
}
