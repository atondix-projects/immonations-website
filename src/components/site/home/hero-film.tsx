'use client'
import { ManagedVideo, ManagedSource } from '@/components/site/managed-video'

import Image from '@/components/site/managed-image'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { cn } from '@/lib/utils'
import { prefersLessData } from '@/lib/media/prefers-less-data'

const POSTER_SRC = '/videos/home/hero-film-poster.webp'
/** The poster sits under a 3 px blur, so q50 is indistinguishable and ~25 % lighter (LCP). */
const POSTER_QUALITY = 50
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

function subscribeToPageLoad(notify: () => void) {
  if (document.readyState === 'complete') return () => {}
  window.addEventListener('load', notify, { once: true })
  return () => window.removeEventListener('load', notify)
}

const isPageLoaded = () => document.readyState === 'complete'

/** Save-Data is a per-session setting: read once, no change event worth following. */
const subscribeToNothing = () => () => {}

/**
 * Autoplay can be refused (Low Power Mode, browser policy). That is not an error state:
 * the poster simply stays.
 */
function play(video: HTMLVideoElement) {
  video.play().catch(() => undefined)
}

/**
 * The moving picture. Mounted only while the film may run, so its fade-in starts fresh with
 * every video element.
 */
function FilmVideo() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [revealed, setRevealed] = useState(false)

  // Start loading and playing on screen. Without preload, a film that mounts after the
  // visitor scrolls away stays on the poster. Off screen the film pauses.
  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return
        if (entry.isIntersecting) play(video)
        else video.pause()
      },
      { threshold: VISIBLE_THRESHOLD },
    )
    observer.observe(video)
    return () => observer.disconnect()
  }, [])

  // Fade in once playback has started and a frame has actually been presented: the poster
  // hands over to moving picture without a flash of empty video, a refused autoplay never
  // swaps the poster for a frozen first frame, and the poster stays the page's largest paint.
  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    let frameRequest: number | null = null
    const reveal = () => setRevealed(true)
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
    }
  }, [])

  return (
    <ManagedVideo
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
      preload="none"
      disablePictureInPicture
      disableRemotePlayback
    >
      {FILM_SOURCES.map(({ src, type }) => (
        <ManagedSource key={type} src={src} type={type} />
      ))}
    </ManagedVideo>
  )
}

/**
 * Silent, softly blurred background film of the homepage hero. The poster is
 * server-rendered and is the only thing that loads with the page; the video is mounted a
 * moment after the window `load` event and fades in over the poster once it plays. With
 * reduced motion or Save-Data the still is all there is.
 *
 * The picture layer reaches a few px past the container on every side, so the blur's soft
 * edge never shows; the container clips it.
 *
 * `data-hero-film` reports the outcome: `pending` until the start delay has passed, then
 * `film` or `still`.
 */
export function HeroFilm({
  reduceMotion,
  sizes,
  className,
  scrimClassName,
}: {
  reduceMotion: boolean
  sizes: string
  className?: string
  /** Darkening above poster and film; the caller knows what has to stay readable on top. */
  scrimClassName?: string
}) {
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

  return (
    <div
      className={cn('overflow-hidden', className)}
      data-hero-film={armed ? outcome : 'pending'}
      aria-hidden="true"
    >
      <div className="absolute -inset-4 blur-[3px]">
        <Image
          src={POSTER_SRC}
          alt=""
          fill
          preload
          sizes={sizes}
          quality={POSTER_QUALITY}
          className={FOCUS_CLASS}
        />
        {showFilm ? <FilmVideo /> : null}
      </div>
      <div className={cn('pointer-events-none absolute inset-0', scrimClassName)} />
    </div>
  )
}
