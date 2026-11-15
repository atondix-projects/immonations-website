'use client'

import {
  Building2,
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  Home,
  Key,
  LibraryBig,
  Mail,
  Phone,
  X,
  type LucideIcon,
} from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import { useParams } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { useLocaleSwitch } from '@/components/site/locale-switcher'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { getMobileNavigation, type MobileNavigationGroup } from '@/content/mobile-navigation'
import type { NavigationHref } from '@/content/navigation'
import { Link, usePathname } from '@/i18n/navigation'
import { routing, type Locale } from '@/i18n/routing'
import { SITE } from '@/lib/seo/site'
import { useDragDismiss } from '@/lib/use-drag-dismiss'
import { useSwipe } from '@/lib/use-swipe'
import { cn } from '@/lib/utils'
import { FeaturedLink, MENU_FOCUS as FOCUS, MenuSection } from './mobile-menu-sections'

const GROUP_ICONS: Record<string, LucideIcon> = {
  sell: Home,
  buy: Key,
  knowledge: LibraryBig,
  company: Building2,
}

const PANEL =
  'absolute inset-0 flex flex-col overflow-y-auto overscroll-contain px-5 transition-[transform,translate,opacity] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:duration-150'

/** True when a nav link points at the visitor's page (hash links are shortcuts, never "current"). */
function isCurrent(href: NavigationHref, pathname: string, params: Record<string, unknown>) {
  if (typeof href === 'string') return href === pathname
  if (href.hash || href.pathname !== pathname) return false
  const wanted = (href as { params?: Record<string, unknown> }).params
  return (
    !wanted || Object.entries(wanted).every(([key, value]) => String(params[key]) === String(value))
  )
}

const isScrolled = (panel: HTMLElement | null) => (panel?.scrollTop ?? 0) > 4

/** Every destination a group shows on mobile: its featured card plus all section links. */
const groupLinks = (group: MobileNavigationGroup) => [
  ...(group.featured ? [group.featured] : []),
  ...group.sections.flatMap((section) => section.links),
]

/**
 * Bottom sheet with a two-level, app-style navigation stack. Level 1 lists the four groups with
 * a one-line preview; level 2 opens one group as a featured card plus short labelled sections
 * (see `src/content/mobile-navigation.ts`), so no group reads as one long undifferentiated list.
 */
export function MobileMenuSheet({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const locale = useLocale() as Locale
  const t = useTranslations('MobileShell')
  const pathname = usePathname()
  const params = useParams() as Record<string, unknown>
  const groups = getMobileNavigation(locale)
  const [activeId, setActiveId] = useState<string | null>(null)
  // A hairline under the title row once the visible level has scrolled beneath it.
  const [scrolled, setScrolled] = useState(false)
  const rowRefs = useRef<Record<string, HTMLButtonElement | null>>({})
  const backRef = useRef<HTMLButtonElement | null>(null)
  const listRef = useRef<HTMLDivElement | null>(null)
  const detailRef = useRef<HTMLDivElement | null>(null)
  const lastOpened = useRef<string | null>(null)
  const active = groups.find((group) => group.id === activeId) ?? null
  const close = () => onOpenChange(false)
  const current = (href: NavigationHref) => isCurrent(href, pathname, params)

  const push = (id: string) => {
    lastOpened.current = id
    // The level-2 panel is reused across groups; start each one at the top.
    if (detailRef.current) detailRef.current.scrollTop = 0
    setScrolled(false)
    setActiveId(id)
  }
  const back = () => {
    setScrolled(isScrolled(listRef.current))
    setActiveId(null)
  }

  // Focus follows the visible level so keyboard and screen-reader users never sit in the hidden one.
  useEffect(() => {
    if (activeId) backRef.current?.focus({ preventScroll: true })
    else if (lastOpened.current) rowRefs.current[lastOpened.current]?.focus({ preventScroll: true })
  }, [activeId])

  const swipe = useSwipe({ onPrev: back, onNext: () => undefined })
  const drag = useDragDismiss({ sheetSelector: '[data-slot="sheet-content"]', onDismiss: close })
  const resetDrag = drag.reset

  // Reopened mid-close, the sheet node is reused: clear the offset a dismissing drag left on it.
  useEffect(() => {
    if (open) resetDrag()
  }, [open, resetDrag])

  return (
    <Sheet
      open={open}
      onOpenChange={(next, details) => {
        // Escape pops one level before it closes the sheet.
        if (!next && activeId && details.reason === 'escape-key') {
          details.cancel()
          back()
          return
        }
        onOpenChange(next)
      }}
      onOpenChangeComplete={(isOpen) => {
        if (!isOpen) {
          lastOpened.current = null
          setScrolled(false)
          setActiveId(null)
        }
      }}
    >
      <SheetContent
        data-mobile-menu
        side="bottom"
        showCloseButton={false}
        className="max-h-[85dvh] gap-0 rounded-t-3xl border-t p-0 duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] data-[side=bottom]:data-ending-style:translate-y-full data-[side=bottom]:data-starting-style:translate-y-full motion-reduce:data-[side=bottom]:data-ending-style:translate-y-0 motion-reduce:data-[side=bottom]:data-starting-style:translate-y-0"
      >
        {/* Grab zone: handle and title row pull the sheet down to close it. */}
        <div
          data-menu-grab
          {...drag.handlers}
          className={cn(
            'shrink-0 border-b transition-colors duration-200',
            scrolled ? 'border-border/70' : 'border-transparent',
            drag.className,
          )}
        >
          <div aria-hidden className="mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-neutral-300" />
          <div className="relative flex h-14 items-center pr-2 pl-5">
            {active ? (
              <button
                ref={backRef}
                type="button"
                onClick={back}
                aria-label={t('back')}
                className={cn(
                  'text-brand-700 -ml-3 flex h-11 items-center gap-0.5 pr-3 pl-1 text-base font-medium active:opacity-60',
                  FOCUS,
                )}
              >
                <ChevronLeft className="size-6" aria-hidden />
                {t('menu')}
              </button>
            ) : null}
            <SheetTitle className={cn('flex-1 text-lg font-semibold', active && 'sr-only')}>
              {t('menu')}
            </SheetTitle>
            {active ? (
              <p
                aria-hidden
                className="pointer-events-none absolute inset-x-24 truncate text-center text-base font-semibold"
              >
                {active.label}
              </p>
            ) : null}
            <SheetDescription className="sr-only">{t('menuDescription')}</SheetDescription>
            <button
              type="button"
              onClick={close}
              aria-label={t('close')}
              className={cn(
                'ml-auto grid size-11 shrink-0 place-items-center text-neutral-700 active:scale-95',
                FOCUS,
              )}
            >
              <X className="size-5" aria-hidden />
            </button>
          </div>
        </div>
        <nav
          aria-label={t('menu')}
          className="relative min-h-[min(31rem,64dvh)] flex-1 overflow-hidden"
        >
          {/* Level 1 */}
          <div
            ref={listRef}
            inert={active ? true : undefined}
            onScroll={(event) => setScrolled(isScrolled(event.currentTarget))}
            className={cn(
              PANEL,
              'pt-1',
              active && '-translate-x-[18%] opacity-0 motion-reduce:translate-x-0',
            )}
          >
            <ul className="border-border/70 bg-card divide-border/70 divide-y overflow-hidden rounded-2xl border">
              {groups.map((group) => {
                const Icon = GROUP_ICONS[group.id] ?? Home
                const hasCurrent = groupLinks(group).some((item) => current(item.href))
                return (
                  <li key={group.id}>
                    <button
                      ref={(node) => {
                        rowRefs.current[group.id] = node
                      }}
                      type="button"
                      data-group={group.id}
                      onClick={() => push(group.id)}
                      className={cn(
                        'active:bg-muted flex min-h-16 w-full items-center gap-3.5 px-4 text-left transition-colors',
                        FOCUS,
                      )}
                    >
                      <span className="text-brand-700 grid size-10 shrink-0 place-items-center rounded-xl bg-neutral-100">
                        <Icon className="size-5" aria-hidden />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-base leading-tight font-semibold">
                          {group.label}
                        </span>
                        <span className="text-muted-foreground mt-0.5 block text-[13px] leading-tight">
                          {group.summary}
                        </span>
                      </span>
                      {hasCurrent ? (
                        <>
                          <span
                            data-current-dot
                            aria-hidden
                            className="bg-brand-700 size-2 shrink-0 rounded-full"
                          />
                          <span className="sr-only">{t('currentPage')}</span>
                        </>
                      ) : null}
                      <ChevronRight className="size-5 shrink-0 text-neutral-400" aria-hidden />
                    </button>
                  </li>
                )
              })}
            </ul>
            {/* Shortcuts and language sit at the sheet's foot, clear of the navigation. */}
            <div className="mt-auto pt-4">
              <QuickActions onNavigate={close} />
              <LocaleSegment />
            </div>
          </div>

          {/* Level 2 */}
          <div
            ref={detailRef}
            inert={active ? undefined : true}
            onScroll={(event) => setScrolled(isScrolled(event.currentTarget))}
            onPointerDown={swipe.handlers.onPointerDown}
            onPointerUp={swipe.handlers.onPointerUp}
            onPointerCancel={swipe.handlers.onPointerCancel}
            onClickCapture={swipe.handlers.onClickCapture}
            className={cn(
              PANEL,
              swipe.className,
              'bg-popover',
              active
                ? 'translate-x-0 opacity-100'
                : 'translate-x-full motion-reduce:translate-x-0 motion-reduce:opacity-0',
            )}
          >
            {active ? (
              <div className="pt-1 pb-3">
                {active.featured ? (
                  <FeaturedLink
                    item={active.featured}
                    current={current(active.featured.href)}
                    currentLabel={t('currentPage')}
                    onNavigate={close}
                  />
                ) : null}
                {active.sections.map((section) => (
                  <MenuSection
                    key={section.id}
                    section={section}
                    isCurrent={current}
                    currentLabel={t('currentPage')}
                    onNavigate={close}
                  />
                ))}
              </div>
            ) : null}
          </div>
        </nav>
        <div className="pb-safe-bottom shrink-0 pb-3" />
      </SheetContent>
    </Sheet>
  )
}

function QuickActions({ onNavigate }: { onNavigate: () => void }) {
  const t = useTranslations('MobileShell')
  const tile =
    'border-border/70 bg-card active:bg-muted flex min-h-16 flex-col items-center justify-center gap-1 rounded-2xl border px-1 text-[13px] font-medium transition-colors'
  return (
    <div className="grid grid-cols-3 gap-2.5">
      <Link href="/contact" onClick={onNavigate} className={cn(tile, FOCUS)}>
        <Mail className="text-brand-700 size-5" aria-hidden />
        {t('quickContact')}
      </Link>
      <Link href="/appointment" onClick={onNavigate} className={cn(tile, FOCUS)}>
        <CalendarCheck className="text-brand-700 size-5" aria-hidden />
        {t('quickAppointment')}
      </Link>
      <a
        href={`tel:${SITE.contact.phone.replace(/\s/g, '')}`}
        aria-label={t('callLabel', { phone: SITE.contact.phoneDisplay })}
        className={cn(tile, FOCUS)}
      >
        <Phone className="text-brand-700 size-5" aria-hidden />
        {t('call')}
      </a>
    </div>
  )
}

/** DE / EN segmented control. */
function LocaleSegment() {
  const t = useTranslations('MobileShell')
  const { locale, isPending, switchTo } = useLocaleSwitch()
  return (
    <div
      role="group"
      aria-label={t('language')}
      className="mt-4 mb-3 grid grid-cols-2 gap-1 rounded-xl bg-neutral-100 p-1"
    >
      {routing.locales.map((code) => (
        <button
          key={code}
          type="button"
          disabled={isPending}
          aria-pressed={code === locale}
          lang={code}
          onClick={() => switchTo(code)}
          className={cn(
            'min-h-11 rounded-lg text-sm font-semibold tracking-wider uppercase transition-colors',
            code === locale
              ? 'text-foreground bg-white shadow-sm'
              : 'text-muted-foreground active:bg-white/60',
            FOCUS,
          )}
        >
          {code}
        </button>
      ))}
    </div>
  )
}
