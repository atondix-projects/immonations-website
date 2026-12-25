'use client'

import { ChevronDown, X } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import { useParams } from 'next/navigation'
import { useId, useState } from 'react'
import { useLocaleSwitch } from '@/components/site/locale-switcher'
import { ManagedAnchor } from '@/components/site/managed-anchor'
import { useManagedTree } from '@/components/site/managed-content-provider'
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from '@/components/ui/sheet'
import { getMobileNavigation, type MobileNavigationGroup } from '@/content/mobile-navigation'
import type { NavigationHref } from '@/content/navigation'
import { Link, usePathname } from '@/i18n/navigation'
import { routing, type Locale } from '@/i18n/routing'
import { SITE as SITE_FALLBACK } from '@/lib/seo/site'
import { cn } from '@/lib/utils'
import { MENU_FOCUS, MenuItemLink, MenuSection } from './mobile-menu-sections'

const TOP_ROW =
  'flex min-h-13 w-full items-center justify-between gap-3 px-1 py-2 text-left text-xl leading-tight active:bg-muted'
const OFFICE_HREF = { pathname: '/locations/[slug]', params: { slug: 'zirndorf' } } as const

/** Hash links are shortcuts, so only links to the page itself can be current. */
function isCurrent(href: NavigationHref, pathname: string, params: Record<string, unknown>) {
  if (typeof href === 'string') return href === pathname
  if (href.hash || href.pathname !== pathname) return false
  const wanted = (href as { params?: Record<string, unknown> }).params
  return (
    !wanted || Object.entries(wanted).every(([key, value]) => String(params[key]) === String(value))
  )
}

export function MobileMenuSheet({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const locale = useLocale() as Locale
  const t = useTranslations('MobileShell')
  const tNav = useTranslations('Nav')
  const pathname = usePathname()
  const params = useParams()
  const groups = useManagedTree('mobile_navigation', locale, getMobileNavigation(locale))
  const [activeId, setActiveId] = useState<string | null>(null)
  const close = () => onOpenChange(false)
  const current = (href: NavigationHref) => isCurrent(href, pathname, params)

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      onOpenChangeComplete={(isOpen) => {
        if (!isOpen) setActiveId(null)
      }}
    >
      <SheetContent
        data-mobile-menu
        side="right"
        showCloseButton={false}
        className="gap-0 border-0 duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] data-[side=right]:w-11/12 data-[side=right]:data-ending-style:translate-x-full data-[side=right]:data-starting-style:translate-x-full motion-reduce:transition-none"
      >
        <div className="flex h-[68px] shrink-0 items-center justify-end px-5">
          <SheetTitle className="sr-only">{t('menu')}</SheetTitle>
          <SheetDescription className="sr-only">{t('menuDescription')}</SheetDescription>
          <SheetClose
            aria-label={t('close')}
            className={cn('active:bg-muted grid size-11 place-items-center', MENU_FOCUS)}
          >
            <X className="size-6" aria-hidden />
          </SheetClose>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pb-5">
          <nav aria-label={t('menu')}>
            <ul>
              <li>
                <Link
                  href="/"
                  onClick={close}
                  aria-current={current('/') ? 'page' : undefined}
                  className={cn(TOP_ROW, MENU_FOCUS, current('/') && 'text-brand-700')}
                >
                  {tNav('home')}
                </Link>
              </li>
              <li>
                <Link
                  href={OFFICE_HREF}
                  onClick={close}
                  aria-current={current(OFFICE_HREF) ? 'page' : undefined}
                  className={cn(TOP_ROW, MENU_FOCUS, current(OFFICE_HREF) && 'text-brand-700')}
                >
                  {t('office')}
                </Link>
              </li>
              {groups.map((group) => (
                <MobileMenuGroup
                  key={group.id}
                  group={group}
                  expanded={activeId === group.id}
                  onToggle={() => setActiveId(activeId === group.id ? null : group.id)}
                  isCurrent={current}
                  currentLabel={t('currentPage')}
                  onNavigate={close}
                />
              ))}
            </ul>
          </nav>
          <div className="border-border mt-4 border-t pt-2">
            <QuickActions onNavigate={close} />
            <LocaleOptions />
          </div>
        </div>
        <div className="pb-safe-bottom shrink-0" />
      </SheetContent>
    </Sheet>
  )
}

function MobileMenuGroup({
  group,
  expanded,
  onToggle,
  isCurrent,
  currentLabel,
  onNavigate,
}: {
  group: MobileNavigationGroup
  expanded: boolean
  onToggle: () => void
  isCurrent: (href: NavigationHref) => boolean
  currentLabel: string
  onNavigate: () => void
}) {
  const contentId = useId()
  const hasCurrent =
    (group.featured && isCurrent(group.featured.href)) ||
    group.sections.some((section) => section.links.some((item) => isCurrent(item.href)))

  return (
    <li>
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls={contentId}
        onClick={onToggle}
        className={cn(TOP_ROW, MENU_FOCUS, hasCurrent && 'text-brand-700')}
      >
        <span>
          {group.label}
          {hasCurrent ? <span className="sr-only"> ({currentLabel})</span> : null}
        </span>
        <ChevronDown
          aria-hidden
          className={cn(
            'size-4 shrink-0 transition-transform motion-reduce:transition-none',
            expanded && 'rotate-180',
          )}
        />
      </button>
      <div id={contentId} hidden={!expanded}>
        {expanded ? (
          <div className="border-border mb-3 border-l pl-3">
            {group.featured ? (
              <MenuItemLink
                item={group.featured}
                current={isCurrent(group.featured.href)}
                onNavigate={onNavigate}
                featured
              />
            ) : null}
            {group.sections.map((section) => (
              <MenuSection
                key={section.id}
                section={section}
                isCurrent={isCurrent}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        ) : null}
      </div>
    </li>
  )
}

function QuickActions({ onNavigate }: { onNavigate: () => void }) {
  const site = useManagedTree('site', 'de', SITE_FALLBACK)
  const t = useTranslations('MobileShell')
  const actionClass = cn(
    'inline-flex min-h-11 items-center px-1 py-2 text-sm text-muted-foreground hover:text-brand-700',
    MENU_FOCUS,
  )

  return (
    <div className="flex flex-wrap gap-x-3">
      <Link href="/contact" onClick={onNavigate} className={actionClass}>
        {t('quickContact')}
      </Link>
      <Link href="/appointment" onClick={onNavigate} className={actionClass}>
        {t('quickAppointment')}
      </Link>
      <ManagedAnchor
        href={`tel:${site.contact.phone.replace(/\s/g, '')}`}
        aria-label={t('callLabel', { phone: site.contact.phoneDisplay })}
        className={actionClass}
      >
        {t('call')}
      </ManagedAnchor>
    </div>
  )
}

function LocaleOptions() {
  const t = useTranslations('MobileShell')
  const { locale, isPending, switchTo } = useLocaleSwitch()

  return (
    <div role="group" aria-label={t('language')} className="flex gap-1">
      {routing.locales.map((code) => (
        <button
          key={code}
          type="button"
          disabled={isPending}
          aria-pressed={code === locale}
          lang={code}
          onClick={() => switchTo(code)}
          className={cn(
            'min-h-11 min-w-11 text-sm uppercase',
            code === locale
              ? 'text-brand-700 font-semibold underline underline-offset-4'
              : 'text-muted-foreground hover:text-brand-700',
            MENU_FOCUS,
          )}
        >
          {code}
        </button>
      ))}
    </div>
  )
}
