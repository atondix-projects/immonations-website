'use client'

import { useState } from 'react'
import {
  BadgeCheck,
  Camera,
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
import { TourEmbed } from '@/components/site/home/tour-embed'
import { VideoDialog, type VideoCaptionTrack } from '@/components/site/video-dialog'
import type {
  MarketingService,
  MarketingServiceId,
  MarketingSystemLabels,
  VisualizationExample,
} from '@/components/site/home/premium-marketing-system'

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
 * Das Präsentationsvideo ist dieselbe Aufnahme wie die Schwabach-Visualisierung (Quelle
 * `assets/KI Visualisierungen/…/Schwabach Wolkersdorf`), deshalb teilen beide eine Datei
 * und der Browser lädt sie nur einmal. Das Poster ist der erste Frame. Die Quelle hat eine
 * stumme Tonspur ohne Sprache, deshalb gibt es keine Untertitelspur.
 */
const PRESENTATION_MEDIA = {
  src: VISUALIZATION_MEDIA.property.src,
  poster: '/videos/immonation-presentation-poster.webp',
  width: 1280,
  height: 720,
  captions: undefined as readonly VideoCaptionTrack[] | undefined,
} as const

export const SERVICE_ICONS: Record<MarketingServiceId, LucideIcon> = {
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
 * Motiv je Leistung. Wie in der Prozess-Strecke sind das lizenzfreie Stockfotos
 * (Unsplash) — die vereinbarte Ausnahme von „nur echte Immonation-Bilder"; Quelle,
 * Fotograf und Lizenz stehen in `docs/source-material/stock-images.md`. Bewusst andere
 * Motive als `STEP_IMAGES` in `process-timeline.tsx`, sonst laufen auf der Startseite
 * dieselben Fotos doppelt. Das Bild liegt hinter einem Scrim und traegt keine
 * Information. Die Dateien sind quadratisch, damit sie auf der Desktop-Kachel und auf
 * der mobilen Bühne gleichermaßen tragen.
 */
export const SERVICE_BACKDROPS: Record<MarketingServiceId, string> = {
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

/** Leistungen mit eigenem Medium (Video, Rundgang); alle anderen zeigen nur ihr Motiv. */
export function hasServiceMedia(id: MarketingServiceId) {
  return id === 'tour' || id === 'visualisation'
}

/**
 * Das Medium einer Leistung — Rundgang, Präsentationsvideo oder KI-Visualisierung —
 * oder `null`, wenn die Leistung keins hat. Desktop-Kachel und mobile Bühne teilen es.
 */
export function ServiceMedia({
  service,
  labels,
  tourUrl,
  visualizationExamples,
  posterSizes,
}: {
  service: MarketingService
  labels: MarketingSystemLabels
  tourUrl: string | null
  visualizationExamples: VisualizationExample[]
  posterSizes: string
}) {
  if (service.id === 'visualisation') {
    return <VisualizationShowcase examples={visualizationExamples} labels={labels} />
  }

  if (service.id !== 'tour') return null

  if (tourUrl) return <TourEmbed url={tourUrl} labels={labels.tour} />

  return (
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
        posterSizes={posterSizes}
      />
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
