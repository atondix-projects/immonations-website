'use client'
import { useManagedTree } from '@/components/site/managed-content-provider'

import { ManagedAnchor } from '@/components/site/managed-anchor'

import { Mail, MapPin, Phone } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import { SITE as SITE_FALLBACK } from '@/lib/seo/site'
import { cn } from '@/lib/utils'
import { LocaleSwitcher } from './locale-switcher'

const PHONE_HREF = `tel:${SITE_FALLBACK.contact.phone.replace(/\s/g, '')}`
const ADDRESS = `${SITE_FALLBACK.address.streetAddress} · ${SITE_FALLBACK.address.postalCode} ${SITE_FALLBACK.address.addressLocality}`

/** Call link with the Impressum number — the plain text form for the row below `lg`. */
export function HeaderPhoneLink({
  light,
  iconOnly = false,
  className,
}: {
  light: boolean
  /** Phone header: the icon alone, the number stays in the accessible name. */
  iconOnly?: boolean
  className?: string
}) {
  const SITE = useManagedTree('site', 'de', SITE_FALLBACK)

  const tSite = useTranslations('Site')

  return (
    <ManagedAnchor
      href={PHONE_HREF}
      aria-label={tSite('callLabel', { phone: SITE.contact.phoneDisplay })}
      className={cn(
        'group/phone inline-flex items-center gap-2 font-semibold whitespace-nowrap tabular-nums transition-colors duration-300 motion-reduce:transition-none',
        light ? 'text-white hover:text-white/80' : 'text-foreground hover:text-brand-700',
        className,
      )}
    >
      <Phone
        aria-hidden="true"
        className={cn(
          'shrink-0',
          iconOnly ? 'size-5' : 'size-3.5 max-[359px]:size-5',
          light ? 'text-white/80' : 'text-brand-700',
        )}
      />
      {/* Under 360px the logo leaves no room for the number: the icon alone stays tappable. */}
      <span className={iconOnly ? 'sr-only' : 'max-[359px]:sr-only'}>
        {SITE.contact.phoneDisplay}
      </span>
    </ManagedAnchor>
  )
}

/**
 * Call button of the desktop main row, paired with the valuation CTA (protocol
 * 11.11.2026, point 3: the number belongs next to the CTA, not in the slim top row).
 * Outlined, so the filled CTA stays the one primary action. Shown from `xl`; from 1400px
 * with icon and number, below that only the icon (number in label and tooltip), because
 * the navigation needs the room. Between `lg` and `xl` the top row keeps the number.
 * Heights match the CTA: 40px compact, 44px at the top of the page.
 */
export function HeaderCallButton({
  light,
  compact,
  className,
}: {
  light: boolean
  compact: boolean
  className?: string
}) {
  const SITE = useManagedTree('site', 'de', SITE_FALLBACK)

  const tSite = useTranslations('Site')
  const label = tSite('callLabel', { phone: SITE.contact.phoneDisplay })

  return (
    <ManagedAnchor
      href={PHONE_HREF}
      aria-label={label}
      title={label}
      className={cn(
        'items-center justify-center gap-2 border text-sm font-semibold whitespace-nowrap tabular-nums transition-[color,background-color,border-color,height,padding] duration-300 motion-reduce:transition-none',
        compact ? 'h-10 px-3.5 xl:max-[1399px]:w-10' : 'h-11 px-4 xl:max-[1399px]:w-11',
        'xl:max-[1399px]:px-0',
        light
          ? 'border-white/30 text-white hover:border-white/60 hover:bg-white/10'
          : 'text-foreground hover:border-brand-700 hover:text-brand-700 border-neutral-900/15 bg-white/60',
        className,
      )}
    >
      <Phone
        aria-hidden="true"
        className={cn('size-4 shrink-0', light ? 'text-white/85' : 'text-brand-700')}
      />
      <span className="xl:max-[1399px]:sr-only">{SITE.contact.phoneDisplay}</span>
    </ManagedAnchor>
  )
}

const UTILITY_LINK =
  'inline-flex items-center gap-1.5 whitespace-nowrap transition-colors duration-300 motion-reduce:transition-none'

/**
 * Slim top row of the desktop header (`lg+`): address, mail and language. From `xl` the
 * phone sits in the main row next to the valuation CTA (`HeaderCallButton`), where
 * callers look for it; between `lg` and `xl` the main row has no room, so the number
 * stays up here. Below `lg` the main row carries it as a plain link.
 */
export function HeaderUtilityBar({ light, compact }: { light: boolean; compact: boolean }) {
  const SITE = useManagedTree('site', 'de', SITE_FALLBACK)

  const tSite = useTranslations('Site')
  const muted = light
    ? 'text-white/70 hover:text-white'
    : 'text-muted-foreground hover:text-foreground'

  return (
    <div
      className={cn(
        'hidden border-b text-xs transition-colors duration-300 motion-reduce:transition-none lg:block',
        light ? 'border-white/10' : 'border-neutral-900/[0.06]',
      )}
    >
      {/* Follows the main row's width, so both rows share one left and right edge. */}
      <div
        className={cn(
          'mx-auto flex h-9 w-full items-center justify-between gap-6 px-6 transition-[max-width] duration-300 ease-out motion-reduce:transition-none xl:px-10',
          compact ? 'max-w-[1240px]' : 'max-w-[1320px]',
        )}
      >
        <div className="flex min-w-0 items-center gap-5">
          <Link href="/directions" className={cn(UTILITY_LINK, muted)}>
            <MapPin aria-hidden="true" className="size-3.5 shrink-0" />
            <span>{ADDRESS}</span>
          </Link>
          <ManagedAnchor
            href={`mailto:${SITE.contact.email}`}
            aria-label={tSite('mailLabel', { email: SITE.contact.email })}
            className={cn(UTILITY_LINK, muted)}
          >
            <Mail aria-hidden="true" className="size-3.5 shrink-0" />
            <span>{SITE.contact.email}</span>
          </ManagedAnchor>
        </div>
        <div className="flex items-center gap-4">
          <HeaderPhoneLink light={light} className="text-[0.8125rem] xl:hidden" />
          <span
            aria-hidden="true"
            className={cn('h-4 w-px xl:hidden', light ? 'bg-white/20' : 'bg-border')}
          />
          <LocaleSwitcher light={light} compact />
        </div>
      </div>
    </div>
  )
}
