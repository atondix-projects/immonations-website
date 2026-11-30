'use client'

import Image from '@/components/site/managed-image'
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useSwipe } from '@/lib/use-swipe'
import { cn } from '@/lib/utils'
import { AnimatedNumber } from '@/components/site/animated-number'
import {
  SERVICE_BACKDROPS,
  ServiceMedia,
  hasServiceMedia,
} from '@/components/site/home/premium-marketing-media'
import type {
  MarketingService,
  MarketingSystemLabels,
  VisualizationExample,
} from '@/components/site/home/premium-marketing-system'

const pad = (value: number) => String(value + 1).padStart(2, '0')

const ARROW_BUTTON =
  'focus-visible:outline-brand-300 flex size-11 items-center justify-center border border-white/30 bg-black/20 text-white backdrop-blur-sm transition-[border-color,background-color,scale] duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none'

/**
 * Mobile Fassung des Verkaufssystems (unter lg), gebaut wie die Prozess-Strecke: eine
 * Bildbühne mit dem Motiv der Leistung, Pfeilen, Wischgeste und Nummernleiste; darunter
 * Text, Leistungsumfang und Ergebnis. Rundgang und KI-Visualisierung zeigen ihr Medium
 * direkt unter dem Text — auf der Bühne würde die Wischgeste mit dem Medium kollidieren.
 */
export function PremiumMarketingStage({
  services,
  labels,
  tourUrl,
  visualizationExamples,
}: {
  services: MarketingService[]
  labels: MarketingSystemLabels
  tourUrl: string | null
  visualizationExamples: VisualizationExample[]
}) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [direction, setDirection] = useState<1 | -1>(1)
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])
  const railRef = useRef<HTMLDivElement | null>(null)
  const stageRef = useRef<HTMLDivElement | null>(null)
  const total = services.length

  function select(index: number, movement?: 1 | -1) {
    const target = (index + total) % total
    setDirection(movement ?? (target >= activeIndex ? 1 : -1))
    setActiveIndex(target)
  }

  const swipe = useSwipe({
    onPrev: () => select(activeIndex - 1, -1),
    onNext: () => select(activeIndex + 1, 1),
  })

  useEffect(() => {
    const rail = railRef.current
    const tab = tabRefs.current[activeIndex]
    if (!rail || !tab) return
    // Nur die Leiste selbst scrollen (kein Seitensprung): aktiven Tab mittig stellen.
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    rail.scrollTo({
      left: Math.max(0, tab.offsetLeft - (rail.clientWidth - tab.offsetWidth) / 2),
      behavior: reduce ? 'auto' : 'smooth',
    })
  }, [activeIndex])

  const service = services[activeIndex]
  if (!service) return null

  const previous = services[(activeIndex - 1 + total) % total]
  const next = services[(activeIndex + 1) % total]

  /** Weiter/Zurück am Textende: wechseln und die Bühne wieder ins Bild holen. */
  function stepFromFooter(movement: 1 | -1) {
    select(activeIndex + movement, movement)
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    stageRef.current?.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' })
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const keyTargets: Record<string, number> = {
      ArrowRight: index + 1,
      ArrowLeft: index - 1,
      Home: 0,
      End: total - 1,
    }
    const target = keyTargets[event.key]
    if (target === undefined) return
    event.preventDefault()
    const next = (target + total) % total
    select(next, event.key === 'ArrowLeft' || event.key === 'Home' ? -1 : 1)
    requestAnimationFrame(() => tabRefs.current[next]?.focus())
  }

  const progress = labels.stage.progress
    .replace('{current}', String(activeIndex + 1))
    .replace('{total}', String(total))
  const enterFrom = direction === 1 ? 'slide-in-from-right-6' : 'slide-in-from-left-6'

  return (
    <div className="shadow-[0_0_0_1px_rgba(0,0,0,0.08),0_16px_44px_rgba(0,0,0,0.06)]">
      <div
        ref={stageRef}
        data-testid="marketing-stage"
        className="bg-surface-dark relative scroll-mt-24 overflow-hidden text-white"
      >
        <div
          key={service.id}
          className="animate-in fade-in-0 absolute inset-0 duration-500 motion-reduce:animate-none"
          aria-hidden="true"
        >
          <Image
            src={SERVICE_BACKDROPS[service.id]}
            alt=""
            fill
            quality={75}
            sizes="100vw"
            className="object-cover"
          />
        </div>
        <span
          aria-hidden="true"
          className="from-surface-dark via-surface-dark/55 absolute inset-0 bg-gradient-to-t from-[8%] via-[42%] to-transparent"
        />
        <span
          aria-hidden="true"
          className="from-surface-dark/75 absolute inset-x-0 top-0 h-28 bg-gradient-to-b to-transparent"
        />

        <div
          {...swipe.handlers}
          className={cn(
            swipe.className,
            'relative z-10 flex min-h-[420px] flex-col p-5 sm:min-h-[500px] sm:p-8',
          )}
        >
          <div className="flex items-center justify-between gap-4">
            <span className="font-mono text-xs tracking-[0.16em] text-neutral-200 tabular-nums">
              {pad(activeIndex)} / {total}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => select(activeIndex - 1, -1)}
                aria-label={labels.stage.previous}
                className={ARROW_BUTTON}
              >
                <ArrowLeft className="size-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => select(activeIndex + 1, 1)}
                aria-label={labels.stage.next}
                className={ARROW_BUTTON}
              >
                <ArrowRight className="size-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div
            key={service.id}
            className={cn(
              'animate-in fade-in-0 mt-auto pt-16 duration-300 motion-reduce:animate-none',
              enterFrom,
            )}
          >
            <span className="text-brand-300 text-xs font-semibold tracking-[0.15em] uppercase">
              {service.kicker}
            </span>
            <h3
              id="marketing-stage-title"
              className="mt-3 max-w-[18ch] font-serif text-[28px] leading-[1.1] font-semibold tracking-[-0.02em] text-balance break-words hyphens-auto sm:text-4xl"
            >
              {service.title}
            </h3>
          </div>
        </div>

        <div className="relative z-20 border-t border-white/15 bg-black/40 py-3 backdrop-blur-md">
          <div
            ref={railRef}
            role="tablist"
            aria-label={labels.tabList}
            aria-orientation="horizontal"
            className="flex [scrollbar-width:none] items-center gap-2 overflow-x-auto [mask-image:linear-gradient(90deg,transparent_0%,black_6%,black_94%,transparent_100%)] px-6 [&::-webkit-scrollbar]:hidden"
          >
            {services.map((item, index) => {
              const isActive = index === activeIndex

              return (
                <button
                  key={item.id}
                  ref={(node) => {
                    tabRefs.current[index] = node
                  }}
                  id={`marketing-stage-tab-${item.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls="marketing-stage-panel"
                  aria-label={`${pad(index)}: ${item.tab}`}
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => select(index)}
                  onKeyDown={(event) => handleKeyDown(event, index)}
                  className={cn(
                    'flex h-11 shrink-0 items-center overflow-hidden border font-mono text-[11px] whitespace-nowrap transition-[background-color,color,border-color,scale] duration-200 outline-none active:scale-95 motion-reduce:transition-none',
                    'focus-visible:ring-brand-300 focus-visible:ring-2',
                    isActive
                      ? 'max-w-[220px] border-white bg-white px-3.5 text-neutral-950'
                      : 'w-11 justify-center border-white/35 bg-neutral-950/70 text-neutral-300',
                  )}
                >
                  <span className="shrink-0">{pad(index)}</span>
                  {isActive ? (
                    <span className="ml-2.5 truncate font-sans font-semibold">{item.tab}</span>
                  ) : null}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      <div
        id="marketing-stage-panel"
        role="tabpanel"
        aria-labelledby={`marketing-stage-tab-${service.id}`}
        aria-describedby="marketing-stage-title"
        tabIndex={0}
        className="focus-visible:ring-brand-500 bg-white outline-none focus-visible:ring-2 focus-visible:ring-inset"
      >
        <p className="sr-only" aria-live="polite">
          {progress}
        </p>
        <div
          key={service.id}
          className={cn('animate-in fade-in-0 duration-300 motion-reduce:animate-none', enterFrom)}
        >
          <div className="p-5 sm:p-8">
            <p className="text-[16px] leading-[1.7] text-pretty text-neutral-600">{service.text}</p>

            <span className="mt-7 block text-[11px] font-semibold tracking-[0.14em] uppercase">
              {labels.included}
            </span>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2">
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
          </div>

          <div className="bg-surface-dark p-5 text-white sm:p-8">
            {hasServiceMedia(service.id) ? (
              <div className="mb-7">
                <ServiceMedia
                  service={service}
                  labels={labels}
                  tourUrl={tourUrl}
                  visualizationExamples={visualizationExamples}
                  posterSizes="100vw"
                />
              </div>
            ) : null}
            <p className="font-serif text-2xl leading-[1.12] font-semibold tracking-[-0.02em] text-balance">
              {service.highlight}
            </p>
            <div className="mt-6 grid gap-px bg-white/12 sm:grid-cols-3">
              {service.proof.map((item, index) => (
                <div key={item.label} className="bg-surface-dark flex flex-col p-4">
                  <AnimatedNumber
                    value={item.value}
                    delay={index * 0.06}
                    className="text-[15px] leading-snug font-semibold text-pretty text-white"
                  />
                  <span className="pt-2 text-xs leading-snug text-pretty text-neutral-400">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <nav
          aria-label={labels.tabList}
          className="grid grid-cols-2 gap-2 border-t border-neutral-200 bg-white p-3 sm:p-4"
        >
          <button
            type="button"
            onClick={() => stepFromFooter(-1)}
            aria-label={
              previous ? `${labels.stage.previous}: ${previous.tab}` : labels.stage.previous
            }
            className="focus-visible:ring-brand-600 flex min-h-12 min-w-0 items-center gap-2 bg-neutral-100 px-4 text-left text-sm font-semibold text-neutral-900 transition-[scale] duration-150 outline-none focus-visible:ring-2 active:scale-[0.97] motion-reduce:transition-none"
          >
            <ArrowLeft className="size-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{previous?.tab}</span>
          </button>
          <button
            type="button"
            onClick={() => stepFromFooter(1)}
            aria-label={next ? `${labels.stage.next}: ${next.tab}` : labels.stage.next}
            className="bg-surface-dark focus-visible:ring-brand-500 flex min-h-12 min-w-0 items-center justify-end gap-2 px-4 text-right text-sm font-semibold text-white transition-[scale] duration-150 outline-none focus-visible:ring-2 active:scale-[0.97] motion-reduce:transition-none"
          >
            <span className="truncate">{next?.tab}</span>
            <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
          </button>
        </nav>
      </div>
    </div>
  )
}
