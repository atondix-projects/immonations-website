'use client'
import { ManagedVideo, ManagedSource } from '@/components/site/managed-video'

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useTranslations } from 'next-intl'
import type { VideoCaptionTrack, VideoDialogLabels } from './video-dialog'

function VideoTranscript({
  label,
  transcript,
  track,
}: {
  label: string
  transcript?: ReactNode
  track?: VideoCaptionTrack
}) {
  const t = useTranslations('VideoDialog')
  const [requested, setRequested] = useState(false)
  const [paragraphs, setParagraphs] = useState<string[] | 'failed' | null>(null)

  useEffect(() => {
    if (!requested || transcript || !track) return

    const controller = new AbortController()
    const readTranscript = async () => {
      try {
        const response = await fetch(track.src, {
          mode: 'same-origin',
          signal: controller.signal,
        })
        if (!response.ok) throw new Error('Caption track could not be loaded')

        const vtt = await response.text()
        const cues = vtt.split(/\r?\n(?:[ \t]*\r?\n)+/).flatMap((block) => {
          const lines = block.split(/\r?\n/)
          if (/^(?:WEBVTT|NOTE|STYLE|REGION)\b/.test(lines[0]?.trim() ?? '')) return []
          const timing = lines.findIndex((line) =>
            /^\s*(?:\d+:)?\d{2}:\d{2}\.\d{3}\s+-->\s+/.test(line),
          )
          if (timing < 0) return []

          const cue = new VTTCue(0, 1, lines.slice(timing + 1).join('\n'))
          const text = cue.getCueAsHTML().textContent?.trim()
          return text ? [text] : []
        })
        if (!cues.length) throw new Error('Caption track has no cues')
        if (!controller.signal.aborted) setParagraphs(cues)
      } catch {
        if (!controller.signal.aborted) setParagraphs('failed')
      }
    }
    void readTranscript()
    return () => controller.abort()
  }, [requested, track, transcript])

  return (
    <details
      className="mt-3 max-h-[24dvh] w-full max-w-[68ch] overflow-y-auto bg-white/10 text-left text-sm leading-[1.7] text-white"
      onToggle={(event) => {
        if (event.currentTarget.open) setRequested(true)
      }}
    >
      <summary className="focus-visible:ring-brand-400 cursor-pointer px-4 py-3 font-semibold focus-visible:ring-2 focus-visible:outline-none">
        {label}
      </summary>
      <div className="px-4 pb-4 text-white/85">
        {transcript ??
          (Array.isArray(paragraphs) ? (
            <div lang={track?.srcLang} className="space-y-2">
              {paragraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
          ) : (
            <p role="status">
              {t(paragraphs === 'failed' ? 'transcriptUnavailable' : 'transcriptLoading')}
            </p>
          ))}
      </div>
    </details>
  )
}

/**
 * Behaviour half of `VideoDialog`: the modal player. Loaded with `next/dynamic` on the first
 * tap, so pages that merely show video tiles never ship `<dialog>` handling or `motion`.
 */
export function VideoDialogOverlay({
  isOpen,
  onClose,
  src,
  poster,
  width,
  height,
  title,
  fallback,
  labels,
  captions,
  transcript,
}: {
  isOpen: boolean
  onClose: () => void
  src: string
  poster: string
  width: number
  height: number
  title: string
  fallback: string
  labels: VideoDialogLabels
  captions?: readonly VideoCaptionTrack[]
  transcript?: ReactNode
}) {
  const t = useTranslations('VideoDialog')
  const dialogRef = useRef<HTMLDialogElement>(null)
  const shouldReduceMotion = useReducedMotion()
  const close = useCallback(() => onClose(), [onClose])
  const transcriptTrack = captions?.find((track) => track.srcLang === 'de') ?? captions?.[0]

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog || !isOpen || dialog.open) return
    dialog.showModal()
  }, [isOpen])

  // Das `close`-Event blubbert nicht, weshalb Reacts synthetisches `onClose` hier
  // nicht greift. Ohne nativen Listener bliebe der State nach einem vom Browser
  // ausgelösten Schließen auf „offen“ stehen.
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    dialog.addEventListener('close', close)
    return () => dialog.removeEventListener('close', close)
  }, [close])

  // Liegt der Fokus in den nativen Videosteuerelementen, verschluckt Chrome die
  // Escape-Taste, bevor der Dialog sein `cancel`-Event bekommt. Der Griff in die
  // Capture-Phase stellt sicher, dass Escape das Overlay zuverlässig schließt —
  // außer im Vollbild, wo die Taste zuerst dieses beenden muss.
  useEffect(() => {
    if (!isOpen) return

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape' || document.fullscreenElement) return

      event.preventDefault()
      close()
    }

    document.addEventListener('keydown', handleKeyDown, true)
    return () => document.removeEventListener('keydown', handleKeyDown, true)
  }, [isOpen, close])

  // Verhindert Scrollen der Seite hinter dem Overlay. Die Breite der wegfallenden
  // Scrollleiste wird als Innenabstand ersetzt — sonst würde die Seite hinter dem
  // Overlay um genau diesen Betrag breiter springen.
  useEffect(() => {
    if (!isOpen) return

    const { body, documentElement } = document
    const scrollbarWidth = window.innerWidth - documentElement.clientWidth
    const previousOverflow = body.style.overflow
    const previousPaddingRight = body.style.paddingRight

    body.style.overflow = 'hidden'
    if (scrollbarWidth > 0) {
      body.style.paddingRight = `${scrollbarWidth}px`
    }

    return () => {
      body.style.overflow = previousOverflow
      body.style.paddingRight = previousPaddingRight
    }
  }, [isOpen])

  const enterAnimation = shouldReduceMotion
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        initial: { scale: 0.94, opacity: 0 },
        animate: { scale: 1, opacity: 1 },
        exit: { scale: 0.94, opacity: 0 },
      }

  return (
    <dialog
      ref={dialogRef}
      aria-label={title}
      onCancel={(event) => {
        // Escape würde das Overlay sofort ausblenden und die Abblende
        // überspringen; der State übernimmt das Schließen.
        event.preventDefault()
        close()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) close()
      }}
      className="m-0 h-dvh max-h-none w-screen max-w-none items-center justify-center bg-transparent p-4 text-white backdrop:bg-black/85 open:flex sm:p-8"
    >
      <AnimatePresence onExitComplete={() => dialogRef.current?.close()}>
        {isOpen ? (
          <motion.div
            {...enterAnimation}
            transition={
              shouldReduceMotion
                ? { duration: 0.12 }
                : // Critically damped: a tap carries no momentum, so no overshoot.
                  { type: 'spring', bounce: 0, duration: 0.35 }
            }
            className="group/player relative flex max-h-full max-w-full flex-col items-center justify-center"
          >
            <ManagedVideo
              className="block h-auto max-h-[82dvh] w-auto max-w-full bg-black object-contain group-has-[details[open]]/player:max-h-[62dvh]"
              controls
              autoPlay
              playsInline
              preload="none"
              poster={poster}
              width={width}
              height={height}
              aria-label={title}
            >
              <ManagedSource src={src} type="video/mp4" />
              {captions?.map((track) => (
                <track
                  key={`${track.srcLang}-${track.src}`}
                  kind="captions"
                  src={track.src}
                  srcLang={track.srcLang}
                  label={track.label}
                  default={track.default}
                />
              ))}
              {fallback}
            </ManagedVideo>

            {transcriptTrack || (transcript && labels.transcript) ? (
              <VideoTranscript
                key={transcriptTrack?.src}
                label={labels.transcript ?? t('transcript')}
                transcript={transcript}
                track={transcriptTrack}
              />
            ) : null}

            <button
              type="button"
              onClick={close}
              aria-label={labels.close}
              className="focus-visible:ring-brand-400 absolute -top-13 right-0 flex size-11 items-center justify-center bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:ring-2 focus-visible:outline-none motion-reduce:transition-none sm:-top-14"
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </dialog>
  )
}
