'use client'

import { ArrowLeft, ArrowRight, X } from 'lucide-react'
import { useRef, useState, type ReactNode } from 'react'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { useSwipe } from '@/lib/use-swipe'
import { cn } from '@/lib/utils'
import type { MarketingService } from '@/components/site/home/premium-marketing-system'

export type MarketingSheetLabels = {
  included: string
  result: string
  close: string
  previous: string
  next: string
  /** Template with `{current}` and `{total}`, e.g. "Schritt {current} von {total}". */
  progress: string
}

const pad = (value: number) => String(value + 1).padStart(2, '0')

/**
 * Bottom sheet with the detail of one Verkaufssystem step (below lg only). It is
 * loaded on the first row tap, so the SSR panels stay the single source of the
 * indexed text and this file adds no weight to the initial bundle.
 */
export function PremiumMarketingSheet({
  open,
  onOpenChange,
  services,
  index,
  onIndexChange,
  labels,
  renderBlueprint,
  getFinalFocus,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  services: MarketingService[]
  index: number
  onIndexChange: (index: number) => void
  labels: MarketingSheetLabels
  renderBlueprint: (service: MarketingService, index: number) => ReactNode
  getFinalFocus: () => HTMLElement | null
}) {
  const [direction, setDirection] = useState<'next' | 'prev'>('next')
  const bodyRef = useRef<HTMLDivElement>(null)
  const total = services.length
  const service = services[index]
  const previous = services[index - 1]
  const next = services[index + 1]

  function go(delta: 1 | -1) {
    const target = index + delta
    if (target < 0 || target >= total) return
    setDirection(delta === 1 ? 'next' : 'prev')
    onIndexChange(target)
    bodyRef.current?.scrollTo({ top: 0, behavior: 'instant' })
  }

  const swipe = useSwipe({ onPrev: () => go(-1), onNext: () => go(1) })

  if (!service) return null

  const progress = labels.progress
    .replace('{current}', String(index + 1))
    .replace('{total}', String(total))

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        showCloseButton={false}
        finalFocus={getFinalFocus}
        className="max-h-[90dvh] gap-0 rounded-t-3xl border-t p-0 duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] data-[side=bottom]:data-ending-style:translate-y-full data-[side=bottom]:data-starting-style:translate-y-full motion-reduce:data-[side=bottom]:data-ending-style:translate-y-0 motion-reduce:data-[side=bottom]:data-starting-style:translate-y-0"
      >
        <div
          aria-hidden
          className="mx-auto mt-2.5 h-1.5 w-10 shrink-0 rounded-full bg-neutral-300"
        />
        <div className="shrink-0 px-5 pt-2 pb-3">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-semibold tracking-[0.14em] text-neutral-500 tabular-nums">
              {pad(index)} / {total}
            </span>
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              aria-label={labels.close}
              className="focus-visible:ring-brand-700 -mr-3 grid size-11 place-items-center text-neutral-700 focus-visible:ring-2 focus-visible:outline-none active:scale-95"
            >
              <X className="size-5" aria-hidden />
            </button>
          </div>
          <div className="mt-1 flex gap-1" aria-hidden>
            {services.map((item, itemIndex) => (
              <span
                key={item.id}
                className={cn(
                  'h-1 flex-1 rounded-full transition-colors duration-200 motion-reduce:transition-none',
                  itemIndex === index ? 'bg-brand-600' : 'bg-neutral-200',
                )}
              />
            ))}
          </div>
        </div>

        <div
          ref={bodyRef}
          {...swipe.handlers}
          className={cn(
            'border-border min-h-0 flex-1 overflow-y-auto overscroll-contain border-t',
            swipe.className,
          )}
        >
          <div
            key={service.id}
            className={cn(
              'animate-in fade-in-0 px-5 py-6 duration-200 motion-reduce:animate-none',
              direction === 'next' ? 'slide-in-from-right-6' : 'slide-in-from-left-6',
            )}
          >
            <span className="text-brand-600 text-xs font-semibold tracking-[0.15em] uppercase">
              {service.kicker}
            </span>
            <SheetTitle className="mt-3 font-serif text-[28px] leading-[1.12] font-semibold tracking-[-0.02em] text-balance">
              {service.title}
            </SheetTitle>
            <SheetDescription className="sr-only">{progress}</SheetDescription>
            <p className="mt-4 text-[16px] leading-[1.7] text-pretty text-neutral-600">
              {service.text}
            </p>

            <span className="mt-7 block text-[11px] font-semibold tracking-[0.14em] uppercase">
              {labels.included}
            </span>
            <ul className="mt-3 grid gap-3">
              {service.bullets.map((bullet) => (
                <li
                  key={bullet}
                  className="flex items-start gap-3 text-sm leading-relaxed text-pretty"
                >
                  <span className="mt-2 size-1.5 shrink-0 bg-neutral-400" aria-hidden="true" />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>

            <div className="border-brand-600 mt-7 border-l-2 bg-neutral-50 px-5 py-4">
              <span className="text-brand-600 text-[11px] font-semibold tracking-[0.14em] uppercase">
                {labels.result}
              </span>
              <p className="mt-2 text-sm leading-relaxed text-pretty text-neutral-700">
                {service.result}
              </p>
            </div>

            <div className="-mx-5 mt-7">{renderBlueprint(service, index)}</div>
          </div>
        </div>

        <div className="border-border pb-safe-bottom grid shrink-0 grid-cols-2 gap-2 border-t px-5 pt-3 pb-3">
          <button
            type="button"
            disabled={!previous}
            onClick={() => go(-1)}
            aria-label={previous ? `${labels.previous}: ${previous.tab}` : labels.previous}
            className="focus-visible:ring-brand-700 flex min-h-12 min-w-0 items-center gap-2 bg-neutral-100 px-4 text-left text-sm font-semibold text-neutral-900 transition-[scale,opacity] duration-150 focus-visible:ring-2 focus-visible:outline-none active:scale-[0.97] disabled:opacity-30 motion-reduce:transition-none"
          >
            <ArrowLeft className="size-4 shrink-0" aria-hidden />
            <span className="truncate">{previous?.tab ?? ''}</span>
          </button>
          <button
            type="button"
            disabled={!next}
            onClick={() => go(1)}
            aria-label={next ? `${labels.next}: ${next.tab}` : labels.next}
            className="bg-surface-dark focus-visible:ring-brand-500 flex min-h-12 min-w-0 items-center justify-end gap-2 px-4 text-right text-sm font-semibold text-white transition-[scale,opacity] duration-150 focus-visible:ring-2 focus-visible:outline-none active:scale-[0.97] disabled:opacity-30 motion-reduce:transition-none"
          >
            <span className="truncate">{next?.tab ?? ''}</span>
            <ArrowRight className="size-4 shrink-0" aria-hidden />
          </button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
