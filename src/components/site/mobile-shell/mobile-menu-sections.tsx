'use client'

import { useId } from 'react'
import type { NavigationHref } from '@/content/navigation'
import type { MobileNavigationItem, MobileNavigationSection } from '@/content/mobile-navigation'
import { Link } from '@/i18n/navigation'
import { cn } from '@/lib/utils'

export const MENU_FOCUS =
  'focus-visible:ring-brand-700 focus-visible:ring-2 focus-visible:ring-inset focus-visible:outline-none'

export function MenuItemLink({
  item,
  current,
  onNavigate,
  featured = false,
}: {
  item: MobileNavigationItem
  current: boolean
  onNavigate: () => void
  featured?: boolean
}) {
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={current ? 'page' : undefined}
      className={cn(
        'active:bg-muted flex min-h-11 items-center px-2 py-2 text-base leading-snug',
        featured && 'font-medium',
        (featured || current) && 'text-brand-700',
        current && 'underline underline-offset-4',
        MENU_FOCUS,
      )}
    >
      {item.label}
    </Link>
  )
}

export function MenuSection({
  section,
  isCurrent,
  onNavigate,
}: {
  section: MobileNavigationSection
  isCurrent: (href: NavigationHref) => boolean
  onNavigate: () => void
}) {
  const headingId = useId()

  return (
    <section aria-labelledby={section.label ? headingId : undefined}>
      {section.label ? (
        <h3 id={headingId} className="text-muted-foreground mt-3 px-2 text-sm font-medium">
          {section.label}
        </h3>
      ) : null}
      <ul>
        {section.links.map((item) => (
          <li key={item.id}>
            <MenuItemLink item={item} current={isCurrent(item.href)} onNavigate={onNavigate} />
          </li>
        ))}
      </ul>
    </section>
  )
}
