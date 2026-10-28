'use client'

import { useEffect, useRef, type KeyboardEvent } from 'react'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

export type ChipSliderItem = {
  id: string
  label: string
  icon?: LucideIcon
  disabled?: boolean
}

type MobileChipSliderProps = {
  items: readonly ChipSliderItem[]
  /** `null` = nothing selected (only meaningful in `pressed` mode). */
  activeId: string | null
  onSelect: (id: string) => void
  label: string
  /**
   * `tabs`: tablist/tab with aria-selected, aria-controls, roving tabindex and arrow keys.
   * `pressed`: plain button group with aria-pressed (filters).
   */
  mode?: 'tabs' | 'pressed'
  /** Pin directly under the site header while the surrounding section is in view. */
  sticky?: boolean
  /** Prefix for the chip ids; must differ from the ids of the desktop buttons. */
  idPrefix: string
  /** `tabs` mode: id of the panel a chip controls. */
  controlsId?: (id: string) => string
  /** Wrapper classes; use negative margins here to bleed to the page edge. */
  className?: string
  /** Scroller padding; has to match the bleed so the edge fade sits in the gutter. */
  scrollerClassName?: string
  activeClassName?: string
}

const MOBILE_QUERY = '(max-width: 1023.98px)'
const REVEAL_GAP = 8

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function readHeaderHeight() {
  const header = document.querySelector('header')
  if (header) return header.getBoundingClientRect().height
  const raw = getComputedStyle(document.documentElement).getPropertyValue('--header-height')
  const value = Number.parseFloat(raw)
  return Number.isFinite(value) ? value : 0
}

/**
 * Selection strip for touch widths. Below `lg` it replaces a tile grid or wrapping chip
 * group with one horizontally scrolling row, optionally sticky under the header so the
 * selection stays reachable while the panel below is read. Render the desktop controls
 * next to it (`hidden lg:*`) from the same data; this component hides itself at `lg`.
 *
 * Stickiness is bounded by the parent: place the component inside the section wrapper,
 * not in its own wrapper, so it releases when the section ends.
 */
export function MobileChipSlider({
  items,
  activeId,
  onSelect,
  label,
  mode = 'tabs',
  sticky = true,
  idPrefix,
  controlsId,
  className,
  scrollerClassName = 'px-5',
  activeClassName = 'border-brand-700 bg-brand-700 text-white',
}: MobileChipSliderProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const scrollerRef = useRef<HTMLDivElement>(null)
  const chipRefs = useRef(new Map<string, HTMLButtonElement>())
  const previousActive = useRef<string | null | undefined>(undefined)
  const isTabs = mode === 'tabs'

  // The mobile header is taller than --header-height and changes height while it
  // condenses on scroll, so the strip follows the live header edge (CSS falls back to
  // the token until this has run).
  useEffect(() => {
    const root = rootRef.current
    const header = document.querySelector('header')
    if (!root || !header || !sticky) return
    const sync = () =>
      root.style.setProperty('--chip-top', `${header.getBoundingClientRect().height}px`)
    sync()
    const observer = new ResizeObserver(sync)
    observer.observe(header)
    return () => observer.disconnect()
  }, [sticky])

  // Centre the active chip inside the strip. scrollTo on the strip only: scrollIntoView
  // would also move the page.
  useEffect(() => {
    const scroller = scrollerRef.current
    const chip = activeId === null ? undefined : chipRefs.current.get(activeId)
    if (!scroller || !chip || scroller.offsetParent === null) return

    const first = previousActive.current === undefined
    const left = chip.offsetLeft - (scroller.clientWidth - chip.offsetWidth) / 2
    scroller.scrollTo({
      left: Math.max(0, left),
      behavior: first || prefersReducedMotion() ? 'instant' : 'smooth',
    })
  }, [activeId])

  // After a change, bring the panel's top back under the sticky strip if it scrolled away.
  useEffect(() => {
    const previous = previousActive.current
    previousActive.current = activeId
    if (previous === undefined || previous === activeId) return
    if (!sticky || !isTabs || activeId === null || !controlsId) return

    const root = rootRef.current
    const panel = document.getElementById(controlsId(activeId))
    if (!root || !panel || !window.matchMedia(MOBILE_QUERY).matches) return

    const offset = readHeaderHeight() + root.offsetHeight + REVEAL_GAP
    const top = panel.getBoundingClientRect().top
    if (top >= offset) return

    window.scrollTo({
      top: window.scrollY + top - offset,
      behavior: prefersReducedMotion() ? 'instant' : 'smooth',
    })
  }, [activeId, sticky, isTabs, controlsId])

  function focusChip(id: string) {
    requestAnimationFrame(() => chipRefs.current.get(id)?.focus())
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (!isTabs) return
    const last = items.length - 1
    const nextIndex =
      event.key === 'ArrowRight' || event.key === 'ArrowDown'
        ? index === last
          ? 0
          : index + 1
        : event.key === 'ArrowLeft' || event.key === 'ArrowUp'
          ? index === 0
            ? last
            : index - 1
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? last
              : undefined
    const next = nextIndex === undefined ? undefined : items[nextIndex]
    if (!next) return
    event.preventDefault()
    onSelect(next.id)
    focusChip(next.id)
  }

  return (
    <div
      ref={rootRef}
      className={cn(
        'lg:hidden',
        sticky &&
          'bg-background/92 border-border reduce-transparency:bg-background reduce-transparency:backdrop-blur-none sticky top-[var(--chip-top,var(--header-height))] z-30 border-b backdrop-blur-md',
        className,
      )}
    >
      <div
        ref={scrollerRef}
        role={isTabs ? 'tablist' : 'group'}
        aria-orientation={isTabs ? 'horizontal' : undefined}
        aria-label={label}
        className={cn(
          'relative flex snap-x snap-proximity scrollbar-none gap-2 overflow-x-auto overscroll-x-contain py-2.5',
          '[mask-image:linear-gradient(to_right,transparent,#000_1.25rem,#000_calc(100%-1.25rem),transparent)]',
          scrollerClassName,
        )}
      >
        {items.map((item, index) => {
          const selected = item.id === activeId
          const Icon = item.icon

          return (
            <button
              key={item.id}
              ref={(node) => {
                if (node) chipRefs.current.set(item.id, node)
                else chipRefs.current.delete(item.id)
              }}
              id={isTabs ? `${idPrefix}-${item.id}` : undefined}
              type="button"
              role={isTabs ? 'tab' : undefined}
              aria-selected={isTabs ? selected : undefined}
              aria-pressed={isTabs ? undefined : selected}
              aria-controls={isTabs && controlsId ? controlsId(item.id) : undefined}
              tabIndex={isTabs ? (selected ? 0 : -1) : undefined}
              disabled={item.disabled}
              onClick={() => onSelect(item.id)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={cn(
                'inline-flex min-h-11 min-w-11 shrink-0 snap-center items-center justify-center gap-2 rounded-full border px-4 text-sm font-semibold whitespace-nowrap',
                'transition-[background-color,color,border-color,scale] duration-150 ease-out outline-none active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100',
                'focus-visible:ring-brand-600 focus-visible:ring-2 focus-visible:ring-offset-1',
                item.disabled && 'cursor-not-allowed border-neutral-200 bg-white text-neutral-300',
                !item.disabled &&
                  (selected ? activeClassName : 'border-neutral-200 bg-white text-neutral-900'),
              )}
            >
              {Icon ? (
                <Icon
                  className={cn('size-4', selected ? 'text-brand-300' : 'text-neutral-500')}
                  strokeWidth={1.7}
                  aria-hidden="true"
                />
              ) : null}
              <span>{item.label}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
