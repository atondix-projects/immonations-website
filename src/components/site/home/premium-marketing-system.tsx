'use client'

import dynamic from 'next/dynamic'
import Image from 'next/image'
import { useRef, useState, type KeyboardEvent } from 'react'
import {
  BadgeCheck,
  Camera,
  ChevronRight,
  ClipboardList,
  FileText,
  Megaphone,
  PanelsTopLeft,
  Route,
  ScanLine,
  SearchCheck,
  WandSparkles,
  type LucideIcon,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import type { MarketingSheetLabels } from '@/components/site/home/premium-marketing-sheet'
import { AnimatedNumber } from '@/components/site/animated-number'
import { TourEmbed, type TourEmbedLabels } from '@/components/site/home/tour-embed'
import {
  VideoDialog,
  type VideoCaptionTrack,
  type VideoDialogLabels,
} from '@/components/site/video-dialog'

export type MarketingServiceId =
  | 'system'
  | 'valuation'
  | 'intake'
  | 'floorplans'
  | 'media'
  | 'tour'
  | 'visualisation'
  | 'listing'
  | 'visibility'
  | 'qualification'

export type MarketingService = {
  id: MarketingServiceId
  tab: string
  kicker: string
  title: string
  text: string
  highlight: string
  bullets: string[]
  result: string
  proof: Array<{ value: string; label: string }>
}

export type VisualizationExample = {
  id: 'apartment' | 'property'
  tab: string
  title: string
  description: string
}

type MarketingSystemLabels = {
  tabList: string
  included: string
  result: string
  sheet: MarketingSheetLabels
  videoLabel: string
  videoFallback: string
  aiVisualization: string
  visualizationExamplesLabel: string
  tour: TourEmbedLabels
  video: VideoDialogLabels
}

/** Alle Beispielvideos liegen in 1280 × 720 vor. */
const VISUALIZATION_VIDEO_SIZE = { width: 1280, height: 720 } as const

const VISUALIZATION_MEDIA: Record<VisualizationExample['id'], { src: string; poster: string }> = {
  apartment: {
    src: '/videos/ai-visualizations/apartment-nuremberg.mp4',
    poster: '/videos/ai-visualizations/apartment-nuremberg-poster.webp',
  },
  property: {
    src: '/videos/ai-visualizations/property-schwabach.mp4',
    poster: '/videos/ai-visualizations/property-schwabach-poster.webp',
  },
}

/**
 * Das Präsentationsvideo; das Poster ist der erste Frame der Datei. Web-Transkodierung
 * auf 1280×720 (2026-11-20, 25 → 5 MB). Die Tonspur ist reine Instrumentalmusik ohne
 * Sprache, deshalb gibt es keine Untertitelspur.
 */
const PRESENTATION_MEDIA = {
  src: '/immonation-presentation-video.mp4',
  poster: '/videos/immonation-presentation-poster.webp',
  width: 1280,
  height: 720,
  captions: undefined as readonly VideoCaptionTrack[] | undefined,
} as const

const PremiumMarketingSheet = dynamic(() =>
  import('@/components/site/home/premium-marketing-sheet').then(
    (module) => module.PremiumMarketingSheet,
  ),
)
const preloadSheet = () => void import('@/components/site/home/premium-marketing-sheet')

/** Erster Satz als einzeilige Vorschau in der mobilen Liste. */
const teaser = (text: string) => text.split(/(?<=[.!?])\s/)[0] ?? text

const SERVICE_ICONS: Record<MarketingServiceId, LucideIcon> = {
  system: Route,
  valuation: SearchCheck,
  intake: ClipboardList,
  floorplans: PanelsTopLeft,
  media: Camera,
  tour: ScanLine,
  visualisation: WandSparkles,
  listing: FileText,
  visibility: Megaphone,
  qualification: BadgeCheck,
}

/**
 * Kachel-Hintergrund je Leistung: ein zum Thema passendes Motiv. Wie in der
 * Prozess-Strecke sind das lizenzfreie Stockfotos (Unsplash) — die vereinbarte
 * Ausnahme von „nur echte Immonation-Bilder"; Quelle, Fotograf und Lizenz stehen in
 * `docs/source-material/stock-images.md`. Bewusst andere Motive als `STEP_IMAGES` in
 * `process-timeline.tsx`, sonst laufen auf der Startseite dieselben Fotos doppelt.
 * Das Bild liegt hinter einem Scrim und traegt keine Information. Sichtbar bleibt nur
 * das Band im oberen Kacheldrittel — die Dateien sind deshalb quadratisch und so
 * beschnitten, dass das Motiv dort sitzt.
 */
const SERVICE_BACKDROPS: Record<MarketingServiceId, string> = {
  system: '/images/stock/marketing/system.webp',
  valuation: '/images/stock/marketing/valuation.webp',
  intake: '/images/stock/marketing/intake.webp',
  floorplans: '/images/stock/marketing/floorplans.webp',
  media: '/images/stock/marketing/media.webp',
  tour: '/images/stock/marketing/tour.webp',
  visualisation: '/images/stock/marketing/visualisation.webp',
  listing: '/images/stock/marketing/listing.webp',
  visibility: '/images/stock/marketing/visibility.webp',
  qualification: '/images/stock/marketing/qualification.webp',
}

function ServiceBlueprint({
  service,
  index,
  labels,
  tourUrl,
  visualizationExamples,
  isActive,
  compact = false,
}: {
  service: MarketingService
  index: number
  labels: MarketingSystemLabels
  tourUrl: string | null
  visualizationExamples: VisualizationExample[]
  isActive: boolean
  compact?: boolean
}) {
  const Icon = SERVICE_ICONS[service.id]
  const serviceNumber = String(index + 1).padStart(2, '0')
  const isTour = service.id === 'tour'

  return (
    <div
      className={cn(
        'bg-surface-dark relative flex flex-col overflow-hidden p-7 text-white sm:p-9 lg:p-11',
        compact ? 'min-h-0' : 'min-h-[420px]',
      )}
    >
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {/* Nur die offene Kachel traegt ihr Bild. Alle zehn Panels stehen im DOM, die
            inaktiven auf `hidden` — dort greift `loading="lazy"` nicht, weil ein
            `display:none`-Element nie in den Viewport schneidet: Das Motiv startete
            erst beim Tabwechsel und die Kachel blieb kurz leer. So laedt jeweils genau
            ein Bild, und zwar sofort beim Aktivieren. */}
        {isActive ? (
          <Image
            src={SERVICE_BACKDROPS[service.id]}
            alt=""
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="scale-105 object-cover opacity-60 saturate-[0.7]"
          />
        ) : null}
        {/* Zwei Scrims lassen nur ein Sichtband in der Kachelmitte offen: unten traegt
            die Flaeche Headline und Kennzahlen, oben den Zaehler `01 / 10`, der sonst
            gegen einen hellen Himmel anlaufen wuerde. */}
        <span className="from-surface-dark via-surface-dark/78 absolute inset-0 bg-gradient-to-t from-[32%] via-[54%] to-transparent" />
        <span className="from-surface-dark/80 absolute inset-x-0 top-0 h-1/4 bg-gradient-to-b to-transparent" />
      </div>

      {service.id === 'visualisation' && isActive ? (
        <VisualizationShowcase examples={visualizationExamples} labels={labels} />
      ) : isTour && tourUrl ? (
        <TourEmbed url={tourUrl} labels={labels.tour} />
      ) : isTour ? (
        <div className="relative z-10 overflow-hidden outline -outline-offset-1 outline-white/10">
          <VideoDialog
            src={PRESENTATION_MEDIA.src}
            poster={PRESENTATION_MEDIA.poster}
            width={PRESENTATION_MEDIA.width}
            height={PRESENTATION_MEDIA.height}
            captions={PRESENTATION_MEDIA.captions}
            title={labels.videoLabel}
            fallback={labels.videoFallback}
            labels={labels.video}
            className="aspect-video w-full"
            posterSizes="(min-width: 1024px) 48vw, 100vw"
          />
        </div>
      ) : (
        <div className="relative z-10 flex items-start justify-between">
          <div className="border-brand-500/55 bg-brand-500/12 flex size-16 items-center justify-center border">
            <Icon className="text-brand-300 size-7" strokeWidth={1.5} aria-hidden="true" />
          </div>
          <div className="text-right font-mono text-xs tracking-[0.16em] text-neutral-500 uppercase">
            <span className="block text-neutral-300">Immonation</span>
            <span className="mt-1 block tabular-nums">{serviceNumber} / 10</span>
          </div>
        </div>
      )}

      {/* `pt-10` hält den Abstand auch dort, wo `mt-auto` durch hohe Medien (Video, Rundgang) auf 0 fällt. */}
      <div className="relative z-10 mt-auto pt-10">
        <p className="max-w-[22ch] font-serif text-3xl leading-[1.08] font-semibold tracking-[-0.02em] text-balance sm:text-4xl">
          {service.highlight}
        </p>
        <div className="mt-8 grid gap-px bg-white/12 sm:grid-cols-3">
          {service.proof.map((item, index) => (
            <div key={item.label} className="bg-surface-dark flex flex-col p-4 sm:min-h-24">
              <AnimatedNumber
                value={item.value}
                delay={index * 0.06}
                className="text-[15px] leading-snug font-semibold text-pretty text-white"
              />
              {/* Ab `sm` hält `mt-auto` die Labels auf einer Grundlinie, auch wenn ein Wert umbricht. */}
              <span className="pt-3 text-xs leading-snug text-pretty text-neutral-400 sm:mt-auto">
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function VisualizationShowcase({
  examples,
  labels,
}: {
  examples: VisualizationExample[]
  labels: MarketingSystemLabels
}) {
  const [activeId, setActiveId] = useState<VisualizationExample['id']>(
    examples[0]?.id ?? 'apartment',
  )
  const activeExample = examples.find((example) => example.id === activeId) ?? examples[0]

  if (!activeExample) return null

  const media = VISUALIZATION_MEDIA[activeExample.id]

  return (
    <div className="relative z-10">
      <div className="relative overflow-hidden outline -outline-offset-1 outline-white/10">
        {/* Die Kachel behält die stumme Endlosschleife; das Overlay legt nur den
            Ton und die volle Auflösung darauf — Ausschnitt und Farbe bleiben gleich. */}
        <VideoDialog
          key={activeExample.id}
          src={media.src}
          poster={media.poster}
          width={VISUALIZATION_VIDEO_SIZE.width}
          height={VISUALIZATION_VIDEO_SIZE.height}
          title={`${labels.aiVisualization}: ${activeExample.title}`}
          fallback={labels.videoFallback}
          labels={labels.video}
          preview="loop"
          className="aspect-video w-full"
          overlay={
            <span className="bg-brand-600 pointer-events-none absolute top-3 left-3 px-3 py-1.5 text-[10px] font-semibold tracking-[0.14em] text-white uppercase shadow-sm">
              {labels.aiVisualization}
            </span>
          }
        />
      </div>

      <div
        role="group"
        aria-label={labels.visualizationExamplesLabel}
        className="mt-2 grid grid-cols-2 gap-2"
      >
        {examples.map((example) => {
          const isSelected = example.id === activeExample.id

          return (
            <button
              key={example.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setActiveId(example.id)}
              className={cn(
                'min-h-11 px-3 py-2 text-left text-xs font-semibold transition-[background-color,color,box-shadow,scale] duration-150 outline-none active:scale-[0.97] motion-reduce:transition-none',
                'focus-visible:ring-brand-300 focus-visible:ring-2',
                isSelected
                  ? 'bg-white text-neutral-950'
                  : 'bg-white/[0.06] text-neutral-300 outline -outline-offset-1 outline-white/12 hover:bg-white/10 hover:text-white',
              )}
            >
              {example.tab}
            </button>
          )
        })}
      </div>

      <div className="mt-6">
        <p className="font-serif text-xl leading-tight font-semibold text-white">
          {activeExample.title}
        </p>
        <p className="mt-2 max-w-[52ch] text-sm leading-relaxed text-pretty text-neutral-400">
          {activeExample.description}
        </p>
      </div>
    </div>
  )
}

export function PremiumMarketingSystem({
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
  const [activeId, setActiveId] = useState<MarketingServiceId>(services[0]?.id ?? 'system')
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])
  const rowRefs = useRef<Array<HTMLButtonElement | null>>([])
  const [sheetIndex, setSheetIndex] = useState(0)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [sheetLoaded, setSheetLoaded] = useState(false)
  const activeIndex = Math.max(
    0,
    services.findIndex((service) => service.id === activeId),
  )

  if (services.length === 0) return null

  function openSheet(index: number) {
    setSheetIndex(index)
    setSheetLoaded(true)
    setSheetOpen(true)
  }

  function activateAndFocus(index: number) {
    const nextService = services[index]
    if (!nextService) return

    setActiveId(nextService.id)
    requestAnimationFrame(() => tabRefs.current[index]?.focus())
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let nextIndex: number | undefined

    if (event.key === 'ArrowRight') {
      nextIndex = (index + 1) % services.length
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (index - 1 + services.length) % services.length
    } else if (event.key === 'Home') {
      nextIndex = 0
    } else if (event.key === 'End') {
      nextIndex = services.length - 1
    }

    if (nextIndex === undefined) return
    event.preventDefault()
    activateAndFocus(nextIndex)
  }

  return (
    <div>
      {/* Unter lg: Index aller zehn Schritte; Detail oeffnet im Bottom-Sheet. Die
          Panels darunter bleiben im DOM (SSR/SEO), nur ab lg sichtbar. */}
      <ol
        aria-label={labels.tabList}
        className="divide-y divide-neutral-200 bg-white shadow-[0_0_0_1px_rgba(0,0,0,0.08)] lg:hidden"
      >
        {services.map((service, index) => {
          const Icon = SERVICE_ICONS[service.id]

          return (
            <li key={service.id}>
              <button
                ref={(node) => {
                  rowRefs.current[index] = node
                }}
                type="button"
                aria-haspopup="dialog"
                aria-expanded={sheetOpen && sheetIndex === index}
                onPointerDown={preloadSheet}
                onClick={() => openSheet(index)}
                className="focus-visible:ring-brand-600 flex min-h-[60px] w-full items-center gap-3 px-4 py-2.5 text-left transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-inset active:bg-neutral-100 motion-reduce:transition-none"
              >
                <span className="w-6 shrink-0 font-mono text-xs text-neutral-500 tabular-nums">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <Icon
                  className="text-brand-600 size-5 shrink-0"
                  strokeWidth={1.6}
                  aria-hidden="true"
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] leading-tight font-semibold text-neutral-950">
                    {service.tab}
                  </span>
                  <span className="mt-0.5 block truncate text-[13px] leading-snug text-neutral-500">
                    {teaser(service.text)}
                  </span>
                </span>
                <ChevronRight className="size-4 shrink-0 text-neutral-400" aria-hidden="true" />
              </button>
            </li>
          )
        })}
      </ol>
      {sheetLoaded ? (
        <PremiumMarketingSheet
          open={sheetOpen}
          onOpenChange={setSheetOpen}
          services={services}
          index={sheetIndex}
          onIndexChange={setSheetIndex}
          labels={labels.sheet}
          getFinalFocus={() => rowRefs.current[sheetIndex] ?? null}
          renderBlueprint={(service, index) => (
            <ServiceBlueprint
              service={service}
              index={index}
              labels={labels}
              tourUrl={tourUrl}
              visualizationExamples={visualizationExamples}
              isActive
              compact
            />
          )}
        />
      ) : null}
      <div
        role="tablist"
        aria-orientation="horizontal"
        aria-label={labels.tabList}
        className="hidden gap-1 bg-neutral-100 p-2 lg:grid lg:grid-cols-5 xl:grid-cols-10"
      >
        {services.map((service, index) => {
          const Icon = SERVICE_ICONS[service.id]
          const isActive = service.id === activeId

          return (
            <button
              key={service.id}
              ref={(node) => {
                tabRefs.current[index] = node
              }}
              id={`marketing-tab-${service.id}`}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`marketing-panel-${service.id}`}
              tabIndex={isActive ? 0 : -1}
              onClick={() => setActiveId(service.id)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={cn(
                'group flex min-h-[84px] flex-col items-center justify-center gap-2 px-2 py-3 text-center text-xs font-medium text-pretty shadow-[0_0_0_1px_rgba(0,0,0,0.055)] transition-[background-color,color,scale,box-shadow] duration-150 ease-out outline-none active:scale-[0.96] motion-reduce:transition-none',
                'focus-visible:shadow-[0_0_0_2px_var(--color-brand-500)]',
                isActive
                  ? 'bg-surface-dark text-white shadow-[0_0_0_1px_rgba(0,0,0,0.24),0_5px_14px_rgba(0,0,0,0.13)]'
                  : 'bg-white text-neutral-600 hover:bg-neutral-50 hover:text-neutral-950',
              )}
            >
              <Icon
                className={cn(
                  'size-5 transition-[color,scale] duration-150 ease-out group-hover:scale-105 motion-reduce:transition-none',
                  isActive ? 'text-brand-300' : 'text-neutral-500',
                )}
                strokeWidth={1.6}
                aria-hidden="true"
              />
              <span>{service.tab}</span>
            </button>
          )
        })}
      </div>

      <div className="mt-6 hidden shadow-[0_0_0_1px_rgba(0,0,0,0.08),0_2px_4px_rgba(0,0,0,0.04),0_16px_44px_rgba(0,0,0,0.05)] lg:block">
        {services.map((service, index) => {
          const isActive = index === activeIndex

          return (
            <div
              key={service.id}
              id={`marketing-panel-${service.id}`}
              role="tabpanel"
              aria-labelledby={`marketing-tab-${service.id}`}
              tabIndex={0}
              hidden={!isActive}
              className="focus-visible:ring-brand-500 bg-white outline-none focus-visible:ring-2 focus-visible:ring-inset lg:grid lg:grid-cols-[1.02fr_0.98fr]"
            >
              <div className="flex flex-col p-7 sm:p-9 lg:p-11">
                <span className="text-brand-600 text-xs font-semibold tracking-[0.15em] uppercase">
                  {service.kicker}
                </span>
                <h3 className="mt-4 max-w-[18ch] font-serif text-3xl leading-[1.1] font-semibold tracking-[-0.02em] text-balance sm:text-[38px]">
                  {service.title}
                </h3>
                <p className="mt-5 max-w-[62ch] text-[16px] leading-[1.7] text-pretty text-neutral-600">
                  {service.text}
                </p>

                <div className="mt-8">
                  <span className="text-[11px] font-semibold tracking-[0.14em] uppercase">
                    {labels.included}
                  </span>
                  <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                    {service.bullets.map((bullet) => (
                      <li
                        key={bullet}
                        className="flex items-start gap-3 text-sm leading-relaxed text-pretty"
                      >
                        <span
                          className="mt-2 size-1.5 shrink-0 bg-neutral-400"
                          aria-hidden="true"
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* `mt-auto` legt den Vorteils-Block auf dieselbe Grundlinie wie die Kennzahlen rechts,
                    `pt-9` sichert den Mindestabstand, wenn die Spalte bereits gefüllt ist. */}
                <div className="mt-auto pt-9">
                  <div className="border-brand-600 border-l-2 bg-neutral-50 px-5 py-4">
                    <span className="text-brand-600 text-[11px] font-semibold tracking-[0.14em] uppercase">
                      {labels.result}
                    </span>
                    <p className="mt-2 text-sm leading-relaxed text-pretty text-neutral-700">
                      {service.result}
                    </p>
                  </div>
                </div>
              </div>

              <ServiceBlueprint
                service={service}
                index={index}
                labels={labels}
                tourUrl={tourUrl}
                visualizationExamples={visualizationExamples}
                isActive={isActive}
              />
            </div>
          )
        })}
      </div>
    </div>
  )
}
