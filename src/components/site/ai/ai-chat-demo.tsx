'use client'

import { useEffect, useRef, useState } from 'react'
import { ArrowUp, RotateCcw } from 'lucide-react'
import { ImmonationMark } from '@/components/site/brand/immonation-mark'
import type { AiPageCopy } from '@/content/ai-page'
import { cn } from '@/lib/utils'

/**
 * Nachgebautes Chatfenster für das Beispielgespräch auf `/ki`. Optik wie das echte
 * Chat-Widget (`chat/chat-widget.tsx`), damit Besucher wiedererkennen, was sie dort
 * erwartet.
 *
 * Ablauf: Sobald das Fenster ins Bild scrollt, erscheinen die Nachrichten
 * nacheinander — die KI „tippt" kurz und schreibt ihre Antwort dann Zeichen für
 * Zeichen. Alle Nachrichten stehen von Anfang an im DOM (unsichtbar, nicht entfernt),
 * so bleibt der Text serverseitig lesbar und das Fenster springt nicht in der Höhe.
 * Ohne JavaScript oder bei `prefers-reduced-motion` steht das Gespräch statisch da.
 */

type Copy = AiPageCopy['dialog']
type Mode = 'static' | 'armed' | 'playing' | 'done'
type Phase = 'pending' | 'typing' | 'streaming' | 'settled'

const CHARS_PER_SECOND = 70
const DELAY = { visitor: 650, aiStart: 250, typing: 1100, afterTurn: 900 } as const

function usePlayback(turns: Copy['turns']) {
  const [mode, setMode] = useState<Mode>('static')
  const [cursor, setCursor] = useState(0)
  const [phase, setPhase] = useState<Phase>('pending')
  const [chars, setChars] = useState(0)

  useEffect(() => {
    if (mode !== 'playing') return
    const turn = turns[cursor]
    if (!turn) return

    if (phase === 'pending') {
      const isAi = turn.speaker === 'ai'
      const timer = window.setTimeout(
        () => setPhase(isAi ? 'typing' : 'settled'),
        isAi ? DELAY.aiStart : DELAY.visitor,
      )
      return () => window.clearTimeout(timer)
    }

    if (phase === 'typing') {
      const timer = window.setTimeout(() => {
        setChars(0)
        setPhase('streaming')
      }, DELAY.typing)
      return () => window.clearTimeout(timer)
    }

    if (phase === 'streaming') {
      const start = performance.now()
      let frame = 0
      const tick = (now: number) => {
        const next = Math.min(
          turn.text.length,
          Math.floor(((now - start) / 1000) * CHARS_PER_SECOND),
        )
        setChars(next)
        if (next < turn.text.length) frame = requestAnimationFrame(tick)
        else setPhase('settled')
      }
      frame = requestAnimationFrame(tick)
      return () => cancelAnimationFrame(frame)
    }

    const timer = window.setTimeout(() => {
      if (cursor + 1 >= turns.length) {
        setMode('done')
        return
      }
      setCursor(cursor + 1)
      setPhase('pending')
    }, DELAY.afterTurn)
    return () => window.clearTimeout(timer)
  }, [mode, cursor, phase, turns])

  const play = () => {
    setCursor(0)
    setChars(0)
    setPhase('pending')
    setMode('playing')
  }

  return { mode, setMode, cursor, phase, chars, play }
}

export function AiChatDemo({ copy }: { copy: Copy }) {
  const rootRef = useRef<HTMLDivElement>(null)
  const { mode, setMode, cursor, phase, chars, play } = usePlayback(copy.turns)

  // Erst nach der Hydration verstecken (sonst sähen Nutzer ohne JS nichts), dann
  // abspielen, sobald das Fenster zu gut einem Drittel sichtbar ist.
  useEffect(() => {
    const root = rootRef.current
    if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const frame = requestAnimationFrame(() => setMode('armed'))
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        observer.disconnect()
        setMode('playing')
      },
      { threshold: 0.35 },
    )
    observer.observe(root)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [setMode])

  const animating = mode === 'armed' || mode === 'playing'

  const stateOf = (index: number): Phase | 'hidden' | 'full' => {
    if (!animating) return 'full'
    if (mode === 'armed' || index > cursor) return 'hidden'
    if (index < cursor) return 'full'
    return phase === 'pending' ? 'hidden' : phase
  }

  return (
    <div ref={rootRef} className="relative">
      {/* Weicher Markenschimmer hinter dem Fenster — rein dekorativ. */}
      <div
        aria-hidden="true"
        className="bg-brand-500/25 animate-panel-drift pointer-events-none absolute -top-16 -right-10 size-80 rounded-full blur-3xl motion-reduce:animate-none"
      />
      <div
        aria-hidden="true"
        className="bg-brand-200/40 pointer-events-none absolute -bottom-12 -left-12 size-64 rounded-full blur-3xl"
      />

      <div className="bg-neutral-0 relative border border-neutral-200 shadow-[0_30px_80px_-30px_rgb(15_40_60/0.35)]">
        <header className="flex items-center gap-3 border-b border-neutral-200 px-5 py-3.5">
          <ImmonationMark className="h-6 shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="text-[15px] leading-snug font-semibold text-neutral-900">
              {copy.window.title}
            </p>
            <p className="flex items-center gap-1.5 text-xs text-neutral-500">
              <span aria-hidden="true" className="relative flex size-1.5">
                <span className="bg-brand-500 absolute inline-flex size-full animate-ping rounded-full opacity-60 motion-reduce:animate-none" />
                <span className="bg-brand-600 relative inline-flex size-1.5 rounded-full" />
              </span>
              {copy.window.status}
            </p>
          </div>
        </header>

        <ol className="flex flex-col gap-6 px-5 py-7 md:px-8 md:py-9">
          {copy.turns.map((turn, index) => (
            <ChatTurn
              key={turn.text}
              turn={turn}
              speaker={copy.speakers[turn.speaker]}
              state={stateOf(index)}
              chars={chars}
            />
          ))}
        </ol>

        <div
          aria-hidden="true"
          className="flex items-center gap-3 border-t border-neutral-200 bg-neutral-50 px-4 py-3"
        >
          <span className="flex-1 truncate text-[15px] text-neutral-400">
            {copy.window.placeholder}
          </span>
          <span className="bg-brand-700 flex size-9 shrink-0 items-center justify-center text-white">
            <ArrowUp className="size-4" />
          </span>
        </div>
      </div>

      <div className="relative mt-4 flex h-11 justify-end">
        <button
          type="button"
          onClick={play}
          className={cn(
            'text-brand-700 hover:text-brand-800 inline-flex min-h-11 items-center gap-2 text-sm font-semibold transition-opacity duration-300 motion-reduce:transition-none',
            mode === 'done' ? 'opacity-100' : 'pointer-events-none opacity-0',
          )}
          tabIndex={mode === 'done' ? 0 : -1}
          aria-hidden={mode !== 'done'}
        >
          <RotateCcw className="size-4" aria-hidden="true" />
          {copy.replay}
        </button>
      </div>
    </div>
  )
}

function ChatTurn({
  turn,
  speaker,
  state,
  chars,
}: {
  turn: Copy['turns'][number]
  speaker: string
  state: Phase | 'hidden' | 'full'
  chars: number
}) {
  const hidden = state === 'hidden'
  const reveal = cn(
    'transition-[opacity,translate] duration-300 ease-out motion-reduce:transition-none',
    hidden ? 'translate-y-2 opacity-0' : 'translate-y-0 opacity-100',
  )

  if (turn.speaker === 'visitor') {
    return (
      <li className={cn('ml-auto max-w-[85%] sm:max-w-[75%]', reveal)}>
        <p className="sr-only">{speaker}</p>
        <p className="bg-neutral-100 px-4 py-3 text-[15px] leading-relaxed text-neutral-900 md:text-base">
          {turn.text}
        </p>
      </li>
    )
  }

  const streaming = state === 'streaming'
  return (
    <li className={cn('max-w-[92%]', reveal)}>
      <p className="mb-2 flex items-center gap-2 text-sm font-medium text-neutral-900">
        <ImmonationMark className="h-5" />
        {speaker}
      </p>
      <div className="relative">
        {state === 'typing' ? (
          <span aria-hidden="true" className="absolute top-2 left-0 flex items-center gap-1.5">
            <span className="animate-chat-dot bg-brand-700 size-1.5 rounded-full" />
            <span className="animate-chat-dot bg-brand-700 size-1.5 rounded-full [animation-delay:150ms]" />
            <span className="animate-chat-dot bg-brand-700 size-1.5 rounded-full [animation-delay:300ms]" />
          </span>
        ) : null}
        <p
          className={cn(
            'text-[15px] leading-[1.7] text-pretty text-neutral-800 md:text-base',
            state === 'typing' && 'opacity-0',
          )}
        >
          {streaming ? (
            <>
              {turn.text.slice(0, chars)}
              <span
                aria-hidden="true"
                className="bg-brand-600 ml-0.5 inline-block h-[1.05em] w-0.5 translate-y-[0.15em] animate-pulse"
              />
              <span className="opacity-0">{turn.text.slice(chars)}</span>
            </>
          ) : (
            turn.text
          )}
        </p>
      </div>
    </li>
  )
}
