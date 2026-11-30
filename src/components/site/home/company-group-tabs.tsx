'use client'

import Image from '@/components/site/managed-image'
import { useId, useState, type KeyboardEvent } from 'react'
import { motion, useReducedMotion, type Transition } from 'motion/react'
import { cn } from '@/lib/utils'
import { MobileChipSlider } from '@/components/site/mobile-chip-slider'
import { COMPANY_LOGOS, type CompanyId } from './company-logos'
import { EYEBROW } from './section-shell'

/**
 * Organigramm der Startseite als Reiter: Holding oben, die zwei Beteiligungen darunter.
 * Jedes Logo ist ein Reiter, das Panel darunter zeigt, was die Gesellschaft tut. Alle
 * drei Panels stehen im Server-HTML (`hidden` statt Unmount), damit Crawler sie lesen.
 *
 * Animation: Karten und Verbindungslinien bauen sich beim ersten Sichtkontakt auf; der
 * Pfad von der Holding zur gewählten Tochter leuchtet in Markenblau nach.
 */

export type CompanyItem = { id: CompanyId; name: string; role: string; text: string; alt: string }

const ORDER: CompanyId[] = ['capital-holding', 'immonation', 'in-beteiligung']
const LINE = 'bg-brand-600/25'
const LINE_ACTIVE = 'bg-brand-600'
const EASE = [0.22, 1, 0.36, 1] as const

function LogoTab({
  item,
  index,
  selected,
  tabId,
  panelId,
  onSelect,
  onKeyDown,
}: {
  item: CompanyItem
  index: number
  selected: boolean
  tabId: string
  panelId: string
  onSelect: () => void
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void
}) {
  const logo = COMPANY_LOGOS[item.id]

  return (
    <button
      id={tabId}
      type="button"
      role="tab"
      aria-selected={selected}
      aria-controls={panelId}
      tabIndex={selected ? 0 : -1}
      onClick={onSelect}
      onKeyDown={onKeyDown}
      className={cn(
        'group border-border flex w-full flex-col border bg-white text-left outline-none',
        'transition-[transform,box-shadow,border-color] duration-300 ease-out motion-reduce:transition-none',
        'focus-visible:ring-brand-500 focus-visible:ring-2 focus-visible:ring-offset-2',
        selected
          ? 'border-brand-600/60 -translate-y-1 shadow-[0_18px_40px_-24px_rgba(16,60,90,0.45)]'
          : 'hover:border-brand-600/40 hover:-translate-y-0.5',
      )}
    >
      <span className="flex h-36 items-center justify-center px-8 md:h-40">
        <span
          className={cn(
            'relative block w-full transition-[transform,opacity] duration-500 ease-out motion-reduce:transition-none',
            logo.boxClassName,
            selected ? 'scale-[1.04] opacity-100' : 'opacity-60 group-hover:opacity-90',
          )}
        >
          <Image
            src={logo.src}
            alt={item.alt}
            fill
            sizes="(min-width: 768px) 360px, 80vw"
            className="object-contain"
          />
        </span>
      </span>
      <span className="border-border flex items-baseline justify-between gap-3 border-t px-6 py-4">
        <span className={EYEBROW}>{item.role}</span>
        <span
          aria-hidden="true"
          className={cn(
            'font-serif text-sm tabular-nums transition-colors',
            selected ? 'text-brand-700' : 'text-neutral-400',
          )}
        >
          {String(index + 1).padStart(2, '0')}
        </span>
      </span>
    </button>
  )
}

export function CompanyGroupTabs({ items, label }: { items: CompanyItem[]; label: string }) {
  const baseId = useId()
  const reduceMotion = useReducedMotion() ?? false
  // Vorausgewählt ist die Immonation GmbH — der Ansprechpartner für Eigentümer.
  const [activeId, setActiveId] = useState<CompanyId>('immonation')

  const companies = ORDER.flatMap((id) => items.filter((item) => item.id === id))
  const holding = companies.find((item) => item.id === 'capital-holding')
  const subsidiaries = companies.filter((item) => item.id !== 'capital-holding')
  const activeIndex = subsidiaries.findIndex((item) => item.id === activeId)

  const tabId = (id: CompanyId) => `${baseId}-tab-${id}`
  const panelId = (id: string) => `${baseId}-panel-${id}`

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = companies.length - 1
    const nextIndex =
      event.key === 'ArrowRight' || event.key === 'ArrowDown'
        ? (index + 1) % companies.length
        : event.key === 'ArrowLeft' || event.key === 'ArrowUp'
          ? (index - 1 + companies.length) % companies.length
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? last
              : undefined

    if (nextIndex === undefined) return
    const next = companies[nextIndex]
    if (!next) return
    event.preventDefault()
    setActiveId(next.id)
    document.getElementById(tabId(next.id))?.focus()
  }

  const reveal = (delay: number) =>
    reduceMotion
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.3 },
          transition: { duration: 0.6, delay, ease: EASE } satisfies Transition,
        }

  const draw = (axis: 'x' | 'y', delay: number) =>
    reduceMotion
      ? {}
      : {
          initial: axis === 'x' ? { scaleX: 0 } : { scaleY: 0 },
          whileInView: axis === 'x' ? { scaleX: 1 } : { scaleY: 1 },
          viewport: { once: true, amount: 0.5 },
          transition: { duration: 0.45, delay, ease: EASE } satisfies Transition,
        }

  // Critically damped: the indicator follows tab changes and retargets when interrupted.
  const glow: Transition = reduceMotion
    ? { duration: 0 }
    : { type: 'spring', bounce: 0, duration: 0.4 }

  function tabProps(item: CompanyItem) {
    const index = companies.indexOf(item)
    return {
      item,
      index,
      selected: activeId === item.id,
      tabId: tabId(item.id),
      panelId: panelId(item.id),
      onSelect: () => setActiveId(item.id),
      onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => handleKeyDown(event, index),
    }
  }

  return (
    <div className="mt-12 md:mt-14">
      {/* Unter lg: ein sticky Chip-Streifen statt dreier gestapelter Logo-Karten. */}
      <MobileChipSlider
        items={companies.map((item) => ({ id: item.id, label: item.name }))}
        activeId={activeId}
        onSelect={(id) => setActiveId(id as CompanyId)}
        label={label}
        idPrefix={`${baseId}-chip`}
        controlsId={panelId}
        className="bg-muted/92 -mx-5 sm:-mx-7"
        scrollerClassName="px-5 sm:px-7"
      />
      <div
        role="tablist"
        aria-label={label}
        aria-orientation="horizontal"
        className="hidden lg:block"
      >
        {holding ? (
          <motion.div {...reveal(0)} className="mx-auto max-w-sm">
            <LogoTab {...tabProps(holding)} />
          </motion.div>
        ) : null}

        {/* Stamm: Holding → Querbalken. Leuchtet, sobald eine Tochter gewählt ist. */}
        <motion.div
          {...draw('y', 0.25)}
          aria-hidden="true"
          className={cn('relative mx-auto h-10 w-px origin-top', LINE)}
        >
          <motion.span
            className={cn('absolute inset-0 origin-top', LINE_ACTIVE)}
            animate={{ scaleY: activeIndex >= 0 ? 1 : 0 }}
            initial={false}
            transition={glow}
          />
        </motion.div>

        <div className="relative mx-auto max-w-4xl">
          <motion.div
            {...draw('x', 0.55)}
            aria-hidden="true"
            className={cn(
              'absolute top-0 right-[calc(25%-0.625rem)] left-[calc(25%-0.625rem)] hidden h-px md:block',
              LINE,
            )}
          >
            {/* Halber Balken zur gewählten Seite, wächst von der Mitte aus. */}
            <motion.span
              className={cn(
                'absolute top-0 h-px w-1/2',
                LINE_ACTIVE,
                activeIndex === 0 ? 'right-1/2 origin-right' : 'left-1/2 origin-left',
              )}
              animate={{ scaleX: activeIndex >= 0 ? 1 : 0 }}
              initial={false}
              transition={{ ...glow, delay: reduceMotion ? 0 : 0.1 }}
            />
          </motion.div>
          <div className="grid gap-6 md:grid-cols-2 md:gap-10">
            {subsidiaries.map((item, index) => (
              <div key={item.id} className="flex flex-col">
                <motion.div
                  {...draw('y', 0.85)}
                  aria-hidden="true"
                  className={cn('relative mx-auto hidden h-8 w-px origin-top md:block', LINE)}
                >
                  <motion.span
                    className={cn('absolute inset-0 origin-top', LINE_ACTIVE)}
                    animate={{ scaleY: activeIndex === index ? 1 : 0 }}
                    initial={false}
                    transition={{ ...glow, delay: reduceMotion ? 0 : 0.2 }}
                  />
                </motion.div>
                <motion.div {...reveal(0.9 + index * 0.12)}>
                  <LogoTab {...tabProps(item)} />
                </motion.div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <motion.div
        {...reveal(1.1)}
        className="border-border relative mx-auto mt-10 max-w-4xl overflow-hidden border bg-white"
      >
        {companies.map((item, index) => (
          <div
            key={item.id}
            id={panelId(item.id)}
            role="tabpanel"
            aria-labelledby={tabId(item.id)}
            hidden={activeId !== item.id}
            className="animate-in fade-in-0 slide-in-from-bottom-3 grid gap-5 p-7 duration-500 motion-reduce:animate-none md:grid-cols-[auto_1fr] md:gap-9 md:p-9"
          >
            <span
              aria-hidden="true"
              className="text-brand-600/25 font-serif text-6xl leading-none font-semibold tracking-[-0.025em] tabular-nums md:text-7xl"
            >
              {String(index + 1).padStart(2, '0')}
            </span>
            <div>
              <span className={EYEBROW}>{item.role}</span>
              <h4 className="mt-2 font-serif text-2xl leading-tight font-semibold text-balance">
                {item.name}
              </h4>
              <p className="mt-4 max-w-[68ch] text-[16px] leading-[1.75] text-pretty text-neutral-600">
                {item.text}
              </p>
            </div>
          </div>
        ))}
      </motion.div>
    </div>
  )
}
