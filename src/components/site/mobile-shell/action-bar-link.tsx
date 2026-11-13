'use client'

import type { ComponentProps, ReactNode } from 'react'
import { Link, usePathname } from '@/i18n/navigation'
import { SLOT_CLASS } from './slot'

/** A slot link that reports the current page through aria-current. Works without JS (SSR). */
export function ActionBarLink({
  href,
  exact = false,
  children,
}: {
  href: ComponentProps<typeof Link>['href'] & string
  /** `/` must match exactly; deeper sections match by prefix. */
  exact?: boolean
  children: ReactNode
}) {
  const pathname = usePathname()
  const current = exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`)

  return (
    <Link
      href={href}
      prefetch={false}
      aria-current={current ? 'page' : undefined}
      className={SLOT_CLASS}
    >
      {children}
    </Link>
  )
}
