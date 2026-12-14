'use client'

import { useCallback, useEffect, useId, useRef, useState } from 'react'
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
  uncertaintyScore,
  type TourTriggerState,
} from '@/lib/site-tour/trigger'
import {
  canOfferTour,
  isRetired,
  readOfferRecord,
  readOfferSession,
  recordDismissed,
  recordEvents,
  recordOffer,
  recordSeen,
  writeOfferRecord,
  writeOfferSession,
} from '@/lib/site-tour/offer-policy'
import { pageFormInView } from '@/lib/form-in-view'
import { cn } from '@/lib/utils'
import { TourVideo } from './tour-video'

/** Start of the tab session, so time on the site survives full page loads. */
const SESSION_START_STORAGE_KEY = 'immonation:session-start'
const CHECK_INTERVAL_MS = 2_000

/** No unasked offer can follow (watched, or offered often enough): stop listening. */
function readRetired() {
  return isRetired(readOfferRecord(), Date.now())
}

/** Being on the site keeps the record alive; a long absence has already dropped it. */
function touchRecord() {
  writeOfferRecord(recordSeen(readOfferRecord(), Date.now()))
}

/** Counts towards the next offer of this session, but only while the card is closed. */
function countEvents(count: number) {
  writeOfferSession(recordEvents(readOfferSession(), count))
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

/**
 * Never interrupt someone who is typing, chatting, watching something or filling in a form.
 * A form on screen counts even without focus: between wizard steps the focus sits on the
 * step heading, and the card would open over the next step's choices.
 */
function isVisitorBusy() {
  const active = document.activeElement
  if (active instanceof HTMLElement && active.closest('input, textarea, select, [contenteditable]'))
    return true
  if (pageFormInView()) return true
  return Boolean(document.querySelector('dialog[open]'))
}

/**
 * The unasked offer of the website tour: a card above the corner dock with the intro video.
 * It opens only after some time on the site and signs that the visitor is not finding their
 * way (`lib/site-tour/trigger.ts`), never takes focus, and comes back only as
 * `lib/site-tour/offer-policy.ts` allows — not after the video was started or the card was
 * closed twice. The video always
 * stays on the Immo-KI start screen.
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
  const [retired, setRetired] = useState(readRetired)
  const [sessionStart] = useState(readSessionStart)
  const signals = useRef(INITIAL_TRIGGER_STATE)
  const openRef = useRef(open)
  const lastPathname = useRef<string | null>(null)
  const { scrollY } = useScroll()

  useEffect(() => {
    openRef.current = open
  }, [open])

  useEffect(touchRecord, [])

  /** New signs of searching count as events towards a repeat offer. */
  const updateSignals = useCallback((next: TourTriggerState) => {
    const gained = uncertaintyScore(next) - uncertaintyScore(signals.current)
    signals.current = next
    if (gained > 0 && !openRef.current) countEvents(gained)
  }, [])

  useEffect(() => {
    const changed = lastPathname.current !== null && lastPathname.current !== pathname
    lastPathname.current = pathname
    updateSignals(recordPage(signals.current, pathname))
    if (changed && !openRef.current) countEvents(1)
  }, [pathname, updateSignals])

  /**
   * An open card steps aside when the visitor scrolls back to a form: it sits where the
   * form's fields and submit are, and would take their taps. Not a dismissal — it does not
   * count towards the block. Left open while the visitor is using the card itself.
   */
  const stepAsideForForm = useCallback(() => {
    if (!openRef.current || !pageFormInView()) return
    const card = document.getElementById(cardId)
    if (card?.contains(document.activeElement) || document.querySelector('dialog[open]')) return
    openRef.current = false
    onClose(false)
  }, [cardId, onClose])

  useMotionValueEvent(scrollY, 'change', (latest) => {
    stepAsideForForm()
    if (retired) return
    updateSignals(recordScroll(signals.current, latest, Date.now(), window.innerHeight))
  })

  // Hesitation: no scroll, click or key for `IDLE_MS`.
  useEffect(() => {
    if (retired) return
    let timer = 0
    const restart = () => {
      window.clearTimeout(timer)
      timer = window.setTimeout(() => {
        updateSignals(recordIdle(signals.current, window.innerHeight))
      }, IDLE_MS)
    }
    const events = ['scroll', 'pointerdown', 'keydown'] as const
    events.forEach((name) => window.addEventListener(name, restart, { passive: true }))
    restart()
    return () => {
      window.clearTimeout(timer)
      events.forEach((name) => window.removeEventListener(name, restart))
    }
  }, [retired, updateSignals])

  // Time on the site keeps growing without any event, so the offer is checked on a clock.
  useEffect(() => {
    if (retired) return
    const interval = window.setInterval(() => {
      // Client navigation to a form page brings a form into view without any scroll.
      stepAsideForForm()
      if (document.hidden || isVisitorBusy()) return
      const now = Date.now()
      const record = readOfferRecord()
      // Watching happens elsewhere too (the assistant's start screen), so re-read each tick.
      if (isRetired(record, now)) {
        setRetired(true)
        return
      }
      if (openRef.current) return
      const session = readOfferSession()
      if (!canOfferTour(record, session, now)) return
      // The first offer of a session waits for the trigger; a repeat only for enough events.
      if (session.offeredAt === null && !shouldOfferTour(signals.current, now - sessionStart))
        return
      const next = recordOffer(record, now)
      writeOfferRecord(next.record)
      writeOfferSession(next.session)
      // A second offer needs fresh signs of searching, not the ones that raised the first.
      signals.current = recordPage(INITIAL_TRIGGER_STATE, pathname)
      openRef.current = true
      onOpen()
    }, CHECK_INTERVAL_MS)
    return () => window.clearInterval(interval)
  }, [retired, sessionStart, onOpen, pathname, stepAsideForForm])

  /** ✕ or Escape: counts towards the block (see the offer policy). */
  const dismiss = useCallback(
    (returnFocus: boolean) => {
      const now = Date.now()
      const next = recordDismissed(readOfferRecord(), now)
      writeOfferRecord(next)
      if (isRetired(next, now)) setRetired(true)
      onClose(returnFocus)
    },
    [onClose],
  )

  // Bubble phase: while the video overlay is open it handles Escape first and marks the
  // event as handled, so one Escape closes the overlay and leaves the card in place.
  useEffect(() => {
    if (!open) return

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape' || event.defaultPrevented) return
      const card = document.getElementById(cardId)
      dismiss(Boolean(card?.contains(document.activeElement)))
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [open, cardId, dismiss])

  return (
    // Positioned against the dock, so it sits above the dock button.
    <section
      id={cardId}
      aria-labelledby={titleId}
      inert={!open}
      className={cn(
        'bg-neutral-0 absolute right-0 bottom-full mb-3 w-[min(28rem,calc(100vw-2rem))] border border-neutral-200 p-4 text-neutral-900 shadow-[0_24px_60px_-28px_rgba(38,36,34,0.55)] transition-[opacity,transform,visibility] duration-300 ease-out motion-reduce:transition-none sm:p-5',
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
          onClick={() => dismiss(true)}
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
