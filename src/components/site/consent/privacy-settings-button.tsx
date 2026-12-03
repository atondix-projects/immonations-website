'use client'

import { useTranslations } from 'next-intl'

export function PrivacySettingsButton({ className }: { className?: string }) {
  const t = useTranslations('CookieConsent')
  return (
    <button
      type="button"
      className={className}
      onClick={(event) =>
        window.dispatchEvent(
          new CustomEvent('immonation:privacy-settings', { detail: event.currentTarget }),
        )
      }
    >
      {t('settings')}
    </button>
  )
}
