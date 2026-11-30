'use client'
import { ManagedVideo, ManagedSource } from '@/components/site/managed-video'

import { useCallback, useState, useSyncExternalStore, type ReactNode } from 'react'
import dynamic from 'next/dynamic'
import Image from '@/components/site/managed-image'
import { Play } from 'lucide-react'
import { cn } from '@/lib/utils'

/** The modal player is a behaviour layer: it downloads on the first tap, not with the tile. */
const VideoDialogOverlay = dynamic(() =>
  import('./video-dialog-overlay').then((module) => module.VideoDialogOverlay),
)

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

function subscribeToReducedMotion(onChange: () => void) {
  const mediaQuery = window.matchMedia(REDUCED_MOTION_QUERY)
  mediaQuery.addEventListener('change', onChange)
  return () => mediaQuery.removeEventListener('change', onChange)
}

/**
 * Projekteigene Fassung des Magic-UI-Bausteins „Hero Video Dialog"
 * (`@/components/ui/hero-video-dialog`). Die Registry-Variante spielt
 * ausschließlich über ein `<iframe>` ab und taugt damit nicht für die lokalen
 * MP4s dieses Projekts — der Browser-eigene Datei-Viewer im iframe lässt sich
 * weder gestalten noch mit einem Poster versehen. Bewegungsmuster, Aufbau und
 * Bedienlogik bleiben identisch, die Wiedergabe läuft über ein echtes `<ManagedVideo>`.
 *
 * Zwei Zusagen prägen die Umsetzung:
 *
 * 1. **Kein Sprung im Layout.** Die Kachel auf der Seite ist reine Vorschau und
 *    verändert sich beim Abspielen nie. Das Video öffnet im Overlay und läuft
 *    dort über `width`/`height` in seinem echten Seitenverhältnis — ohne
 *    Beschnitt und ohne schwarze Balken.
 * 2. **Kein Sprung in der Farbe.** Vorschaubild und `poster` des Videos sind
 *    dieselbe Datei, sodass beim Öffnen kein schwarzes Bild aufblitzt.
 */

export type VideoDialogLabels = {
  play: string
  close: string
  /** Beschriftung der Transkript-Aufklappung. Fehlt sie, wird kein Transkript angeboten. */
  transcript?: string
}

/**
 * Eine Untertitelspur. `src` verweist auf eine WebVTT-Datei unterhalb von `public/`.
 *
 * Videos mit Ton brauchen Untertitel — ohne sie ist der gesprochene Inhalt für
 * gehörlose und schwerhörige Nutzerinnen und Nutzer nicht zugänglich (WCAG 1.2.2).
 * Die Spuren liegen bewusst als Daten neben dem Video im jeweiligen Registry-Eintrag,
 * damit eine nachgelieferte VTT-Datei ohne Codeänderung wirksam wird.
 */
export type VideoCaptionTrack = {
  /** Pfad zur `.vtt`-Datei, z. B. `/videos/testimonials/viktor-emter.de.vtt`. */
  src: string
  /** BCP-47-Sprachkennung der Spur, z. B. `de`. */
  srcLang: string
  /** Im Untertitelmenü sichtbarer Name der Spur. */
  label: string
  default?: boolean
}

type VideoDialogProps = {
  /** Pfad zur MP4-Datei. */
  src: string
  /** Vorschaubild — zugleich `poster` des Videos, damit die Farbe nicht springt. */
  poster: string
  /** Echte Pixelmaße des Videos. Ohne sie kennt der Browser das Seitenverhältnis
   *  erst nach dem Laden der Metadaten und das Overlay würde nachträglich umbrechen. */
  width: number
  height: number
  /** Beschriftung des Overlays und des Videos für Screenreader. */
  title: string
  /** Text für Browser, die das Format nicht abspielen können. */
  fallback: string
  labels: VideoDialogLabels
  /**
   * Untertitelspuren des Videos. Stummer Bestand (etwa die Verkaufs-Kacheln)
   * bleibt leer; jedes Video mit Ton sollte mindestens eine Spur führen.
   */
  captions?: readonly VideoCaptionTrack[]
  /** Volltext des Gesprochenen, im Overlay aufklappbar unter dem Video. */
  transcript?: ReactNode
  /** Klassen der Auslöser-Kachel — hier setzt die aufrufende Sektion ihr Format. */
  className?: string
  posterSizes?: string
  posterPriority?: boolean
  /** Zusätzliche Klassen für Poster und Vorschau-Video, etwa `object-top`. */
  posterClassName?: string
  /**
   * `image` zeigt das Standbild, `loop` eine stumme Endlosschleife des Videos.
   * Die Schleife nutzt dieselbe Datei und denselben Ausschnitt — der Wechsel ins
   * Overlay bringt damit nur den Ton hinzu.
   */
  preview?: 'image' | 'loop'
  /** Zusätzliche Auszeichnung über der Vorschau, etwa ein Themen-Label. */
  overlay?: ReactNode
  /**
   * `brand` ist der Standard-Abspielmarken-Knopf. `reel` ist die helle
   * Kreisfläche der Social-Reels (weiß, Markendreieck), ohne die restliche
   * Seite umzubauen. `corner` ist eine kleine helle Marke unten links, für
   * Vorschauen mit einem Gesicht in der Bildmitte. `none` lässt Knopf und Verlauf
   * weg — für gestaltete Thumbnails, die ihren Abspielknopf schon im Bild tragen.
   */
  playAppearance?: 'brand' | 'reel' | 'corner' | 'none'
  /** Wird beim Öffnen des Overlays aufgerufen, etwa um „angesehen“ zu vermerken. */
  onOpen?: () => void
}

export function VideoDialog({
  src,
  poster,
  width,
  height,
  title,
  fallback,
  labels,
  captions,
  transcript,
  className,
  posterSizes = '(min-width: 1024px) 50vw, 100vw',
  posterPriority = false,
  posterClassName,
  preview = 'image',
  overlay,
  playAppearance = 'brand',
  onOpen,
}: VideoDialogProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [hasOpened, setHasOpened] = useState(false)
  const prefersReducedMotion = useSyncExternalStore(
    subscribeToReducedMotion,
    () => window.matchMedia(REDUCED_MOTION_QUERY).matches,
    () => false,
  )
  const previewMode = preview === 'loop' && !prefersReducedMotion ? 'loop' : 'image'

  const close = useCallback(() => setIsOpen(false), [])

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setHasOpened(true)
          setIsOpen(true)
          onOpen?.()
        }}
        aria-label={`${labels.play}: ${title}`}
        data-video-dialog={isOpen ? 'open' : 'closed'}
        className={cn(
          'group focus-visible:ring-brand-400 relative block cursor-pointer overflow-hidden bg-black focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset',
          className,
        )}
      >
        {previewMode === 'loop' ? (
          <ManagedVideo
            className={cn('pointer-events-none size-full object-cover', posterClassName)}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            poster={poster}
            aria-hidden="true"
            tabIndex={-1}
          >
            <ManagedSource src={src} type="video/mp4" />
          </ManagedVideo>
        ) : (
          <Image
            src={poster}
            // Dekorativ: Der Button darüber trägt bereits den beschreibenden Namen.
            alt=""
            fill
            priority={posterPriority}
            sizes={posterSizes}
            className={cn(
              'object-cover transition-transform duration-700 ease-out group-hover:scale-[1.025] motion-reduce:transition-none',
              posterClassName,
            )}
          />
        )}

        {playAppearance === 'none' ? null : (
          <>
            {/* Der Verlauf hält den Abspiel-Button auch über hellen Motiven lesbar. */}
            <span
              className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/15"
              aria-hidden="true"
            />
            <span
              className={cn(
                'absolute inset-0 z-20 flex',
                playAppearance === 'corner'
                  ? 'items-end justify-start p-3'
                  : 'items-center justify-center',
              )}
            >
              {playAppearance === 'corner' ? (
                <span className="text-brand-700 flex size-9 items-center justify-center rounded-full bg-white/90 shadow-[0_6px_18px_rgba(0,0,0,0.25)] transition-[background-color,transform] duration-200 group-hover:scale-105 group-hover:bg-white motion-reduce:transition-none">
                  <Play className="ml-0.5 size-3.5 fill-current" aria-hidden="true" />
                </span>
              ) : playAppearance === 'reel' ? (
                <span className="flex size-14 items-center justify-center rounded-full bg-white shadow-[0_10px_28px_rgba(0,0,0,0.28)] transition-transform duration-200 group-hover:scale-105 motion-reduce:transition-none">
                  <Play className="text-brand-600 ml-0.5 size-5 fill-current" aria-hidden="true" />
                </span>
              ) : (
                <span className="border-brand-500 bg-brand-500/25 group-hover:bg-brand-500 flex size-14 items-center justify-center border text-white backdrop-blur-[2px] transition-colors duration-200 group-hover:scale-105 motion-reduce:transition-none">
                  <Play className="size-5 fill-current" aria-hidden="true" />
                </span>
              )}
            </span>
          </>
        )}
        {overlay ? <span className="contents">{overlay}</span> : null}
      </button>

      {hasOpened ? (
        <VideoDialogOverlay
          isOpen={isOpen}
          onClose={close}
          src={src}
          poster={poster}
          width={width}
          height={height}
          title={title}
          fallback={fallback}
          labels={labels}
          captions={captions}
          transcript={transcript}
        />
      ) : null}
    </>
  )
}
