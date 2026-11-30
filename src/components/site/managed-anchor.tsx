'use client'

import type { ComponentProps } from 'react'
import { useManagedLink } from './managed-content-provider'

export function ManagedAnchor(props: ComponentProps<'a'>) {
  const href = useManagedLink(props.href)
  return <a {...props} href={href} />
}
