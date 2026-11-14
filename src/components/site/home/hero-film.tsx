'use client'

import Image from 'next/image'
import { Pause, Play } from 'lucide-react'
import { motion, type MotionStyle, type MotionValue } from 'motion/react'
import { useEffect, useRef, useState, useSyncExternalStore, type RefObject } from 'react'
import { cn } from '@/lib/utils'

const POSTER_SRC = '/videos/home/hero-film-poster.webp'
const FILM_SOURCES = [
  { src: '/videos/home/hero-film.webm', type: 'video/webm' },
  { src: '/videos/home/hero-film.mp4', type: 'video/mp4' },
] as const
/** In every shot the house sits a little above the middle of the portrait frame. */
const FOCUS_CLASS = 'object-cover object-[50%_45%]'
/** Share of the film that has to be on screen before it plays. */
const VISIBLE_THRESHOLD = 0.05
/**
 * Pause between the window `load` event and the first video request. Hydration, the
 * consent notice and late images settle in that window; the 2.5 MB film must not compete
 * with them for bandwidth or main-thread time.
 */
const FILM_START_DELAY_MS = 1500

type SaveDataNavigator = Navigator & { connection?: { saveData?: boolean } }

function subscribeToPageLoad(notify: () => void) {
  if (document.readyState === 'complete') return () => {}
  window.addEventListener('load', notify, { once: true })
  return () => window.removeEventListener('load', notify)
}

const isPageLoaded = () => document.readyState === 'complete'

/** Save-Data is a per-session setting: read once, no change event worth following. */
const subscribeToNothing = () => () => {}

function prefersLessData() {
  const { connection } = navigator as SaveDataNavigator
  return (
    connection?.saveData === true || window.matchMedia('(prefers-reduced-data: reduce)').matches
  )
}

/**
 * Autoplay can be refused (Low Power Mode, browser policy). That is not an error state:
 * the poster stays, and the play control starts the film from a user gesture instead.
 */
function play(video: HTMLVideoElement) {
  video.play().catch(() => undefined)
}

type FilmLabels = { pause: string; play: string }

/**
 * The moving picture. Mounted only while the film may run, so its fade-in starts fresh with
 * every video element; playback state is reported up, where the pause control reads it.
 */
function FilmVideo({
  videoRef,
  pausedByVisitorRef,
  revealed,
  onReveal,
  onPlayingChange,
}: {
  videoRef: RefObject<HTMLVideoElement | null>
  pausedByVisitorRef: RefObject<boolean>
  revealed: boolean
  onReveal: (revealed: boolean) => void
  onPlayingChange: (playing: boolean) => void
}) {
  // Playback follows visibility: it starts when the film is on screen (no autoplay
  // attribute, so a film that mounts off screen never starts decoding) and stops off
  // screen, where the loop costs battery for nothing. A pause by the visitor wins.
  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return
        if (!entry.isIntersecting) video.pause()
        else if (!pausedByVisitorRef.current) play(video)
      },
      { threshold: VISIBLE_THRESHOLD },
    )
    observer.observe(video)
    return () => observer.disconnect()
  }, [videoRef, pausedByVisitorRef])

  // Fade in once playback has started and a frame has actually been presented: the poster
  // hands over to moving picture without a flash of empty video, a refused autoplay never
  // swaps the poster for a frozen first frame, and the poster stays the page's largest paint.
  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    let frameRequest: number | null = null
    const reveal = () => onReveal(true)
    const onFirstPlaying = () => {
      if (typeof video.requestVideoFrameCallback === 'function') {
        frameRequest = video.requestVideoFrameCallback(reveal)
      } else {
        reveal()
      }
    }
    video.addEventListener('playing', onFirstPlaying, { once: true })
    return () => {
      video.removeEventListener('playing', onFirstPlaying)
      if (frameRequest !== null) video.cancelVideoFrameCallback(frameRequest)
      onReveal(false)
      onPlayingChange(false)
    }
  }, [videoRef, onReveal, onPlayingChange])

  return (
    <video
      ref={videoRef}
      className={cn(
        'absolute inset-0 size-full transition-opacity duration-700 ease-out',
        FOCUS_CLASS,
        revealed ? 'opacity-100' : 'opacity-0',
      )}
      aria-hidden="true"
      tabIndex={-1}
      muted
      loop
      playsInline
      preload="metadata"
      disablePictureInPicture
      disableRemotePlayback
      onPlaying={() => onPlayingChange(true)}
      onPause={() => onPlayingChange(false)}
    >
      {FILM_SOURCES.map(({ src, type }) => (
        <source key={type} src={src} type={type} />
      ))}
    </video>
  )
}

/**
 * Silent background film of the homepage hero. The poster is server-rendered and is the
 * only thing that loads with the page; the video is mounted a moment after the window
 * `load` event and fades in over the poster once it plays. With reduced motion or
 * Save-Data the still is all there is. The visible control pauses the loop (WCAG 2.2.2).
 *
 * Poster, film, scrim and veil form one layer that the caller may move, scale and blur
 * (`layerStyle`); the pause control stays outside it, sharp and where it was.
 *
 * `data-hero-film` reports the outcome: `pending` until the start delay has passed, then
 * `film` or `still`.
 */
export function HeroFilm({
  reduceMotion,
  labels,
  sizes,
  className,
  scrimClassName,
  controlClassName,
  layerStyle,
  veil,
}: {
  reduceMotion: boolean
  labels: FilmLabels
  sizes: string
  className?: string
  /** Darkening above poster and film; the caller knows what has to stay readable on top. */
  scrimClassName?: string
  /** Where the pause control sits: a corner the surrounding layout keeps free. */
  controlClassName?: string
  /** Transform and filter of the picture layer. */
  layerStyle?: MotionStyle
  /** Opacity of a dark veil over the picture from lg, driven by the caller. */
  veil?: MotionValue<number>
}) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const pausedByVisitorRef = useRef(false)
  const [playing, setPlaying] = useState(false)
  const [revealed, setRevealed] = useState(false)
  const pageLoaded = useSyncExternalStore(subscribeToPageLoad, isPageLoaded, () => false)
  const lessData = useSyncExternalStore(subscribeToNothing, prefersLessData, () => false)
  const [armed, setArmed] = useState(false)

  const showFilm = armed && !reduceMotion && !lessData
  const outcome = showFilm ? 'film' : 'still'

  useEffect(() => {
    if (!pageLoaded) return
    const timer = window.setTimeout(() => setArmed(true), FILM_START_DELAY_MS)
    return () => window.clearTimeout(timer)
  }, [pageLoaded])

  const togglePlayback = () => {
    const video = videoRef.current
    if (!video) return
    pausedByVisitorRef.current = !video.paused
    if (video.paused) play(video)
    else video.pause()
  }

  const controlLabel = playing ? labels.pause : labels.play

  return (
    <div className={className} data-hero-film={armed ? outcome : 'pending'}>
      <motion.div className="absolute inset-0 overflow-hidden" style={layerStyle}>
        <Image src={POSTER_SRC} alt="" fill preload sizes={sizes} className={FOCUS_CLASS} />
        {showFilm ? (
          <FilmVideo
            videoRef={videoRef}
            pausedByVisitorRef={pausedByVisitorRef}
            revealed={revealed}
            onReveal={setRevealed}
            onPlayingChange={setPlaying}
          />
        ) : null}
        <div
          className={cn('pointer-events-none absolute inset-0', scrimClassName)}
          aria-hidden="true"
        />
        {veil ? (
          <motion.div
            className="bg-surface-dark pointer-events-none absolute inset-0 hidden lg:block"
            style={{ opacity: veil }}
            aria-hidden="true"
          />
        ) : null}
      </motion.div>
      {showFilm ? (
        <button
          type="button"
          onClick={togglePlayback}
          aria-label={controlLabel}
          title={controlLabel}
          className={cn(
            'absolute z-20 grid size-11 place-items-center border border-white/30 bg-black/60 text-white backdrop-blur-sm transition-colors hover:bg-black/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white',
            controlClassName,
          )}
          data-hero-film-toggle
        >
          {playing ? (
            <Pause className="size-4" aria-hidden="true" />
          ) : (
            <Play className="size-4" aria-hidden="true" />
          )}
        </button>
      ) : null}
    </div>
  )
}
