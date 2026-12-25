'use client'

import { useState, useSyncExternalStore } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { useTranslations } from 'next-intl'
import Image from 'next/image'
import { getSealConsent, subscribeToConsent } from '@/lib/consent/store'
import { PROVENEXPERT_SEAL } from '@/lib/content/review-portals'
import { cn } from '@/lib/utils'

const serverSnapshot = () => false

/** The original, unmodified seal may only be embedded directly and linked to its profile. */
export function ProvenExpertSeal({ alt, className }: { alt: string; className: string }) {
  const t = useTranslations('CookieConsent')
  const allowed = useSyncExternalStore(subscribeToConsent, getSealConsent, serverSnapshot)
  const [unavailable, setUnavailable] = useState(false)
  if (!allowed || unavailable) {
    return (
      <span
        className={cn(
          'inline-flex max-w-36 flex-col items-center justify-center gap-1 text-center text-sm font-medium',
          className,
        )}
      >
        <span className="inline-flex items-center gap-1">
          ProvenExpert <ArrowUpRight aria-hidden="true" className="size-3.5" />
        </span>
        <span className="text-xs underline underline-offset-4">{t('reviewProfile')}</span>
      </span>
    )
  }
  return (
    <Image
      src={PROVENEXPERT_SEAL.src}
      alt={alt}
      width={PROVENEXPERT_SEAL.width}
      height={PROVENEXPERT_SEAL.height}
      unoptimized
      draggable={false}
      referrerPolicy="no-referrer"
      onError={() => setUnavailable(true)}
      className={className}
    />
  )
}
