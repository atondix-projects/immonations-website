'use client'

import { ArrowRight, ChevronRight } from 'lucide-react'
import { useId } from 'react'
import type { NavigationHref } from '@/content/navigation'
import type { MobileNavigationItem, MobileNavigationSection } from '@/content/mobile-navigation'
import { Link } from '@/i18n/navigation'
import { cn } from '@/lib/utils'
import { NAVIGATION_ICONS } from '../navigation-icons'

export const MENU_FOCUS =
  'focus-visible:ring-brand-700 focus-visible:ring-2 focus-visible:ring-inset focus-visible:outline-none'

export type IsCurrent = (href: NavigationHref) => boolean

type ItemProps = {
  item: MobileNavigationItem
  current: boolean
  currentLabel: string
  onNavigate: () => void
}

function CurrentDot() {
  return <span aria-hidden className="bg-brand-700 size-2 shrink-0 rounded-full" />
}

/** The group's lead destination, mirroring the desktop menu's "Fokus" card. */
export function FeaturedLink({ item, current, currentLabel, onNavigate }: ItemProps) {
  const Icon = NAVIGATION_ICONS[item.icon]
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={current ? 'page' : undefined}
      data-menu-featured
      className={cn(
        'border-brand-100 bg-brand-50/70 active:bg-brand-50 flex items-center gap-3.5 rounded-2xl border p-4 transition-colors',
        MENU_FOCUS,
      )}
    >
      <span className="text-brand-700 grid size-11 shrink-0 place-items-center rounded-xl bg-white">
        <Icon className="size-5" aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-base leading-tight font-semibold text-neutral-900">
          {item.label}
          {current ? <span className="sr-only"> ({currentLabel})</span> : null}
        </span>
        <span className="mt-1 block text-[13px] leading-snug text-neutral-700">
          {item.description}
        </span>
      </span>
      {current ? <CurrentDot /> : null}
      <ArrowRight className="text-brand-700 size-5 shrink-0" aria-hidden />
    </Link>
  )
}

function ListRow({ item, current, currentLabel, onNavigate }: ItemProps) {
  const Icon = NAVIGATION_ICONS[item.icon]
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={current ? 'page' : undefined}
      className={cn(
        'active:bg-muted flex min-h-12 items-center gap-3 px-4 py-2.5 text-[15px] transition-colors',
        current ? 'text-brand-700 font-semibold' : 'text-foreground font-medium',
        MENU_FOCUS,
      )}
    >
      <Icon className="text-brand-700 size-[18px] shrink-0" aria-hidden />
      <span className="min-w-0 flex-1 leading-snug">
        {item.label}
        {current ? <span className="sr-only"> ({currentLabel})</span> : null}
      </span>
      {current ? <CurrentDot /> : null}
      <ChevronRight className="size-4 shrink-0 text-neutral-300" aria-hidden />
    </Link>
  )
}

/** Half-width tile; the section heading carries the verb, so the tile shows the short label. */
function Tile({ item, current, currentLabel, onNavigate }: ItemProps) {
  const Icon = NAVIGATION_ICONS[item.icon]
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={current ? 'page' : undefined}
      aria-label={current ? `${item.label} (${currentLabel})` : item.label}
      className={cn(
        'bg-card active:bg-muted flex min-h-[4.5rem] flex-col justify-between gap-2 rounded-2xl border p-3 transition-colors',
        current ? 'border-brand-700 text-brand-700' : 'border-border/70 text-foreground',
        MENU_FOCUS,
      )}
    >
      <Icon className="text-brand-700 size-5" aria-hidden />
      <span className="text-[15px] leading-tight font-semibold">{item.shortLabel}</span>
    </Link>
  )
}

export function MenuSection({
  section,
  isCurrent,
  currentLabel,
  onNavigate,
}: {
  section: MobileNavigationSection
  isCurrent: IsCurrent
  currentLabel: string
  onNavigate: () => void
}) {
  const headingId = useId()
  const tiles = section.layout === 'tiles'
  const items = section.links.map((item) => {
    const props = { item, current: isCurrent(item.href), currentLabel, onNavigate }
    return <li key={item.id}>{tiles ? <Tile {...props} /> : <ListRow {...props} />}</li>
  })

  return (
    <section
      aria-labelledby={section.label ? headingId : undefined}
      data-menu-section={section.id}
      className="mt-5"
    >
      {section.label ? (
        <h3
          id={headingId}
          className="text-muted-foreground mb-2 px-1 text-xs font-semibold tracking-wider uppercase"
        >
          {section.label}
        </h3>
      ) : null}
      {tiles ? (
        <ul className="grid grid-cols-2 gap-2">{items}</ul>
      ) : (
        <ul className="border-border/70 bg-card divide-border/70 divide-y overflow-hidden rounded-2xl border">
          {items}
        </ul>
      )}
    </section>
  )
}
