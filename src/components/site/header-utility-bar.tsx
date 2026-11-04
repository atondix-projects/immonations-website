'use client'

import { Mail, MapPin, Phone } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import { SITE } from '@/lib/seo/site'
import { cn } from '@/lib/utils'
import { LocaleSwitcher } from './locale-switcher'

const PHONE_HREF = `tel:${SITE.contact.phone.replace(/\s/g, '')}`
const ADDRESS = `${SITE.address.streetAddress} · ${SITE.address.postalCode} ${SITE.address.addressLocality}`

/** Permanent call CTA with the Impressum number. */
export function HeaderPhoneLink({ light, className }: { light: boolean; className?: string }) {
  const tSite = useTranslations('Site')

  return (
    <a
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
        className={cn('size-3.5 shrink-0', light ? 'text-white/80' : 'text-brand-700')}
      />
      <span>{SITE.contact.phoneDisplay}</span>
    </a>
  )
}

const UTILITY_LINK =
  'inline-flex items-center gap-1.5 whitespace-nowrap transition-colors duration-300 motion-reduce:transition-none'

/**
 * Slim top row of the desktop header (`lg+`): where to find us and how to reach us.
 * It keeps phone and language out of the main row, so logo, navigation and the
 * valuation CTA get the full width. Below `lg` the main row carries the phone itself.
 */
export function HeaderUtilityBar({ light, compact }: { light: boolean; compact: boolean }) {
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
          <a
            href={`mailto:${SITE.contact.email}`}
            aria-label={tSite('mailLabel', { email: SITE.contact.email })}
            className={cn(UTILITY_LINK, muted)}
          >
            <Mail aria-hidden="true" className="size-3.5 shrink-0" />
            <span>{SITE.contact.email}</span>
          </a>
        </div>
        <div className="flex items-center gap-4">
          <HeaderPhoneLink light={light} className="text-[0.8125rem]" />
          <span
            aria-hidden="true"
            className={cn('h-4 w-px', light ? 'bg-white/20' : 'bg-border')}
          />
          <LocaleSwitcher light={light} compact />
        </div>
      </div>
    </div>
  )
}
