'use client'

import { createNavigation } from 'next-intl/navigation'
import type { ComponentProps } from 'react'
import { routing } from '@/i18n/routing'
import { useManagedLink } from './managed-content-provider'

const { Link: OriginalLink } = createNavigation(routing)
export const ManagedLocalizedLink: typeof OriginalLink = function ManagedLocalizedLink(
  props: ComponentProps<typeof OriginalLink>,
) {
  const source = typeof props.href === 'string' ? props.href : props.href.pathname
  const href = useManagedLink(source)
  return (
    <OriginalLink
      {...props}
      href={(href && href !== source ? href : props.href) as typeof props.href}
    />
  )
} as typeof OriginalLink
