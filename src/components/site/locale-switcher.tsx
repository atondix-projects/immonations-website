'use client'

import { useLocale } from 'next-intl'
import { usePathname, useRouter } from '@/i18n/navigation'
import { routing } from '@/i18n/routing'
import { useTransition } from 'react'
import { getRouteByPath, type CatalogLocale } from '@/lib/routing/route-catalog'
import { cn } from '@/lib/utils'

/** Locale change that follows the translated route identity (shared by all switchers). */
export function useLocaleSwitch() {
  const locale = useLocale()
  const pathname = usePathname()
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  const switchTo = (target: string) => {
    if (target === locale || (target !== 'de' && target !== 'en')) return
    // Session preference only on an explicit language choice. URLs remain authoritative.
    try {
      document.cookie =
        'NEXT_LOCALE=' +
        target +
        '; Path=/; SameSite=Lax' +
        (window.location.protocol === 'https:' ? '; Secure' : '')
    } catch {
      // Changing the URL also works when cookies are disabled.
    }
    const currentLocale = locale as CatalogLocale
    const targetLocale = target as CatalogLocale
    const publicPath =
      window.location.pathname.replace(new RegExp(`^/${currentLocale}(?=/|$)`), '') || '/'
    const catalogRoute = getRouteByPath(currentLocale, publicPath)

    if (catalogRoute) {
      window.location.assign(
        `/${targetLocale}${catalogRoute.paths[targetLocale]}`.replace(/\/$/, ''),
      )
      return
    }

    startTransition(() => {
      router.replace(pathname as Parameters<typeof router.replace>[0], { locale: target })
    })
  }

  return { locale, isPending, switchTo }
}

/** Single-button locale toggle: shows the language you would switch TO. */
export function LocaleSwitcher({
  light = false,
  compact = false,
}: {
  light?: boolean
  /** Slim variant for the header's utility row. */
  compact?: boolean
}) {
  const { locale, isPending, switchTo } = useLocaleSwitch()

  const target = routing.locales.find((loc) => loc !== locale) ?? routing.defaultLocale

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() => switchTo(target)}
      aria-label={target === 'de' ? 'Zu Deutsch wechseln' : 'Switch to English'}
      className={cn(
        'border font-semibold tracking-wider uppercase transition-colors',
        compact ? 'px-2 py-0.5 text-[0.6875rem]' : 'px-2.5 py-1.5 text-xs',
        light
          ? 'border-white/30 text-white hover:border-white hover:bg-white/10'
          : 'border-border text-muted-foreground hover:border-foreground hover:text-foreground',
      )}
    >
      {target}
    </button>
  )
}
