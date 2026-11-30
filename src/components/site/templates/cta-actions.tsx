import { ManagedAnchor } from '@/components/site/managed-anchor'
import type { ComponentProps } from 'react'
import { Link } from '@/i18n/navigation'
import { cn } from '@/lib/utils'

type LinkHref = ComponentProps<typeof Link>['href']

/**
 * A CTA target: a localized route, or an in-page anchor (`#kontakt`). Anchors render as a
 * plain `<ManagedAnchor>` — a link to the current route would only scroll to the top
 * (see `same-page-scroll.tsx`), so a CTA that leads to a form on the same page uses its id.
 */
export type CtaHref = LinkHref | `#${string}`

export type CtaAction = { label: string; href: CtaHref }

const BASE =
  'focus-visible:outline-brand-700 inline-flex min-h-12 items-center justify-center px-7 py-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 active:translate-y-px'
const PRIMARY = 'bg-brand-600 hover:bg-brand-700 text-white'
const SECONDARY = 'border-brand-700 text-brand-800 hover:bg-brand-100 border'

function CtaLink({ action, className }: { action: CtaAction; className: string }) {
  if (typeof action.href === 'string' && action.href.startsWith('#')) {
    return (
      <ManagedAnchor href={action.href} className={className}>
        {action.label}
      </ManagedAnchor>
    )
  }
  return (
    <Link href={action.href as LinkHref} className={className}>
      {action.label}
    </Link>
  )
}

/**
 * Primary + optional secondary button pair shared by the page hero and the closing band.
 * `primaryFirst` puts the primary on the reading start (left-aligned hero); the closing band
 * is right-aligned and keeps the primary last.
 */
export function CtaActions({
  primary,
  secondary,
  primaryFirst = false,
  className,
}: {
  primary: CtaAction
  secondary?: CtaAction
  primaryFirst?: boolean
  className?: string
}) {
  const primaryLink = <CtaLink action={primary} className={cn(BASE, PRIMARY)} />
  const secondaryLink = secondary ? (
    <CtaLink action={secondary} className={cn(BASE, SECONDARY)} />
  ) : null

  return (
    <div className={cn('flex flex-wrap gap-4', className)}>
      {primaryFirst ? primaryLink : secondaryLink}
      {primaryFirst ? secondaryLink : primaryLink}
    </div>
  )
}
