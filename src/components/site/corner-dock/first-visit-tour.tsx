'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { useMotionValueEvent, useScroll } from 'motion/react'
import { useTranslations } from 'next-intl'
import { usePathname } from '@/i18n/navigation'
import { ImmonationMark } from '@/components/site/brand/immonation-mark'
import {
  IDLE_MS,
  INITIAL_TRIGGER_STATE,
  recordIdle,
  recordPage,
  recordScroll,
  shouldOfferTour,
} from '@/lib/site-tour/trigger'
import { cn } from '@/lib/utils'
import { TourVideo } from './tour-video'

/** Once per visitor, ever: afterwards the tour lives on the Immo-KI start screen. */
const OFFERED_STORAGE_KEY = 'immonation:site-tour-offered'
/** Start of the tab session, so time on the site survives full page loads. */
const SESSION_START_STORAGE_KEY = 'immonation:session-start'
const CHECK_INTERVAL_MS = 2_000

function readOffered() {
  try {
    return window.localStorage.getItem(OFFERED_STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

function markOffered() {
  try {
    window.localStorage.setItem(OFFERED_STORAGE_KEY, '1')
  } catch {
    // Storage blocked (private mode, site data off): the card may offer itself again.
  }
}

function readSessionStart() {
  const now = Date.now()
  try {
    const stored = Number(window.sessionStorage.getItem(SESSION_START_STORAGE_KEY))
    if (Number.isFinite(stored) && stored > 0 && stored <= now) return stored
    window.sessionStorage.setItem(SESSION_START_STORAGE_KEY, String(now))
  } catch {
    // Without storage the clock starts with this page.
  }
  return now
}

/** Never interrupt someone who is typing, chatting or watching something. */
function isVisitorBusy() {
  const active = document.activeElement
  if (active instanceof HTMLElement && active.closest('input, textarea, select, [contenteditable]'))
    return true
  return Boolean(document.querySelector('dialog[open]'))
}

/**
 * The one unasked offer of the website tour: a card above the corner dock with the intro
 * video. It opens at most once per visitor — only after some time on the site and signs that
 * the visitor is not finding their way (`lib/site-tour/trigger.ts`) — and never takes focus.
 * From then on the video is part of the Immo-KI start screen.
 */
export function FirstVisitTour({
  open,
  onOpen,
  onClose,
}: {
  open: boolean
  onOpen: () => void
  /** `returnFocus`: the card held focus, so the dock button should take it back. */
  onClose: (returnFocus: boolean) => void
}) {
  const t = useTranslations('SiteTour')
  const pathname = usePathname()
  const cardId = useId()
  const titleId = useId()
  // `CornerDock` mounts only after hydration, so storage can be read during the first render.
  const [offered, setOffered] = useState(readOffered)
  const [sessionStart] = useState(readSessionStart)
  const signals = useRef(INITIAL_TRIGGER_STATE)
  const { scrollY } = useScroll()

  useEffect(() => {
    signals.current = recordPage(signals.current, pathname)
  }, [pathname])

  useMotionValueEvent(scrollY, 'change', (latest) => {
    if (offered) return
    signals.current = recordScroll(signals.current, latest, Date.now(), window.innerHeight)
  })

  // Hesitation: no scroll, click or key for `IDLE_MS`.
  useEffect(() => {
    if (offered) return
    let timer = 0
    const restart = () => {
      window.clearTimeout(timer)
      timer = window.setTimeout(() => {
        signals.current = recordIdle(signals.current, window.innerHeight)
      }, IDLE_MS)
    }
    const events = ['scroll', 'pointerdown', 'keydown'] as const
    events.forEach((name) => window.addEventListener(name, restart, { passive: true }))
    restart()
    return () => {
      window.clearTimeout(timer)
      events.forEach((name) => window.removeEventListener(name, restart))
    }
  }, [offered])

  // Time on the site keeps growing without any event, so the offer is checked on a clock.
  useEffect(() => {
    if (offered) return
    const interval = window.setInterval(() => {
      if (document.hidden || isVisitorBusy()) return
      if (!shouldOfferTour(signals.current, Date.now() - sessionStart)) return
      markOffered()
      setOffered(true)
      onOpen()
    }, CHECK_INTERVAL_MS)
    return () => window.clearInterval(interval)
  }, [offered, sessionStart, onOpen])

  // Bubble phase: while the video overlay is open it handles Escape first and marks the
  // event as handled, so one Escape closes the overlay and leaves the card in place.
  useEffect(() => {
    if (!open) return

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape' || event.defaultPrevented) return
      const card = document.getElementById(cardId)
      onClose(Boolean(card?.contains(document.activeElement)))
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [open, cardId, onClose])

  return (
    // Positioned against the dock, so it sits above the dock button.
    <section
      id={cardId}
      aria-labelledby={titleId}
      inert={!open}
      className={cn(
        'bg-neutral-0 absolute right-0 bottom-full mb-3 w-[min(20rem,calc(100vw-2rem))] border border-neutral-200 p-4 text-neutral-900 shadow-[0_24px_60px_-28px_rgba(38,36,34,0.55)] transition-[opacity,transform,visibility] duration-300 ease-out motion-reduce:transition-none sm:p-5',
        open ? 'visible translate-y-0 opacity-100' : 'invisible translate-y-2 opacity-0',
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 pt-1">
          <ImmonationMark className="h-5 shrink-0" />
          <p className="text-brand-700 text-[11px] font-semibold tracking-[0.16em] uppercase">
            {t('eyebrow')}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onClose(true)}
          aria-label={t('close')}
          className="focus-visible:ring-brand-700 -mt-2 -mr-2 grid size-10 shrink-0 place-items-center text-neutral-500 transition-colors hover:text-neutral-900 focus-visible:ring-2 focus-visible:outline-none motion-reduce:transition-none"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>
      <h2 id={titleId} className="mt-2 font-serif text-xl leading-snug font-medium text-balance">
        {t('title')}
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-neutral-700">{t('text')}</p>
      <TourVideo className="mt-4" />
      <p className="mt-3 text-xs leading-relaxed text-neutral-500">{t('later')}</p>
    </section>
  )
}
