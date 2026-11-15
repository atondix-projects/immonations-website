/**
 * Whether the website tour may offer itself (again). `trigger.ts` decides *when* in a visit
 * the moment is right; this decides whether this visitor should be asked at all:
 *
 * - **First offer of a tab session**: whenever the trigger fires.
 * - **Again in the same session**: after `REOFFER_AFTER_EVENTS` new events since the last
 *   offer — page changes or fresh signs of not finding the way, in any mix. Events while
 *   the card is open do not count.
 * - **Blocked**: once the video was started (from the card or the assistant overview), or
 *   the card was closed explicitly (✕ or Escape) `MAX_DISMISSALS` times. No unasked offer
 *   while blocked — they know where to find it.
 * - **Reset**: a visitor who has not been on the site for `ABSENCE_RESET_MS` counts as new,
 *   which also lifts the block.
 *
 * Pure functions over plain records; the storage helpers below wrap them for the browser.
 */

const DAY_MS = 24 * 60 * 60 * 1000

export const ABSENCE_RESET_MS = 30 * DAY_MS
export const REOFFER_AFTER_EVENTS = 3
export const MAX_DISMISSALS = 2

export type TourOfferRecord = {
  /** Unasked offers so far, and when the last one appeared. */
  offers: number
  lastOfferedAt: number
  /** Started the tour video anywhere. */
  watchedAt: number | null
  /** Explicit closes (✕ or Escape), and when the last one happened. */
  dismissals: number
  dismissedAt: number | null
  /** Last time the visitor was on the site at all. */
  lastSeenAt: number
}

/** The current tab session: the last offer and what happened since. */
export type TourOfferSession = {
  offeredAt: number | null
  eventsSinceOffer: number
}

export const EMPTY_SESSION: TourOfferSession = { offeredAt: null, eventsSinceOffer: 0 }

function lastTouched(record: TourOfferRecord) {
  return Math.max(
    record.lastSeenAt,
    record.lastOfferedAt,
    record.watchedAt ?? 0,
    record.dismissedAt ?? 0,
  )
}

/** Drops the record of a visitor who stayed away long enough, so they count as new. */
export function liveRecord(record: TourOfferRecord | null, now: number): TourOfferRecord | null {
  if (!record || now - lastTouched(record) > ABSENCE_RESET_MS) return null
  return record
}

/** Watched, or turned down often enough: no unasked offer until the absence reset. */
export function isRetired(record: TourOfferRecord | null, now: number): boolean {
  const live = liveRecord(record, now)
  return Boolean(live && (live.watchedAt !== null || live.dismissals >= MAX_DISMISSALS))
}

export function canOfferTour(
  record: TourOfferRecord | null,
  session: TourOfferSession,
  now: number,
): boolean {
  if (isRetired(record, now)) return false
  if (session.offeredAt === null) return true
  return session.eventsSinceOffer >= REOFFER_AFTER_EVENTS
}

/** A page change or a fresh sign of searching since the last offer. */
export function recordEvents(session: TourOfferSession, count = 1): TourOfferSession {
  if (session.offeredAt === null || count <= 0) return session
  return { ...session, eventsSinceOffer: session.eventsSinceOffer + count }
}

function baseRecord(record: TourOfferRecord | null, now: number): TourOfferRecord {
  return (
    liveRecord(record, now) ?? {
      offers: 0,
      lastOfferedAt: 0,
      watchedAt: null,
      dismissals: 0,
      dismissedAt: null,
      lastSeenAt: now,
    }
  )
}

export function recordOffer(
  record: TourOfferRecord | null,
  now: number,
): { record: TourOfferRecord; session: TourOfferSession } {
  const base = baseRecord(record, now)
  return {
    record: { ...base, offers: base.offers + 1, lastOfferedAt: now, lastSeenAt: now },
    session: { offeredAt: now, eventsSinceOffer: 0 },
  }
}

export function recordWatched(record: TourOfferRecord | null, now: number): TourOfferRecord {
  return { ...baseRecord(record, now), watchedAt: now, lastSeenAt: now }
}

export function recordDismissed(record: TourOfferRecord | null, now: number): TourOfferRecord {
  const base = baseRecord(record, now)
  return { ...base, dismissals: base.dismissals + 1, dismissedAt: now, lastSeenAt: now }
}

/** The visitor is on the site; keeps an existing record alive. Creates none. */
export function recordSeen(record: TourOfferRecord | null, now: number): TourOfferRecord | null {
  const live = liveRecord(record, now)
  return live && { ...live, lastSeenAt: now }
}

/* Browser storage. Every access is guarded: with storage blocked (private mode, site data
   off) the tour simply behaves as for a new visitor. */

const RECORD_KEY = 'immonation:site-tour'
/** Pre-policy flag ("offered once, ever"); dropped — such a visitor is treated as new. */
const LEGACY_KEY = 'immonation:site-tour-offered'
const SESSION_KEY = 'immonation:site-tour-session'

const isStamp = (field: unknown) => field === null || typeof field === 'number'

/** Accepts the current shape and the earlier one (no dismissal count, no last-seen time). */
function parseRecord(value: unknown): TourOfferRecord | null {
  if (!value || typeof value !== 'object') return null
  const raw = value as Record<string, unknown>
  if (
    typeof raw.offers !== 'number' ||
    typeof raw.lastOfferedAt !== 'number' ||
    !isStamp(raw.watchedAt) ||
    !isStamp(raw.dismissedAt)
  ) {
    return null
  }
  const watchedAt = raw.watchedAt as number | null
  const dismissedAt = raw.dismissedAt as number | null
  const dismissals =
    typeof raw.dismissals === 'number' ? raw.dismissals : dismissedAt !== null ? 1 : 0
  const lastSeenAt =
    typeof raw.lastSeenAt === 'number'
      ? raw.lastSeenAt
      : Math.max(raw.lastOfferedAt, watchedAt ?? 0, dismissedAt ?? 0)
  return {
    offers: raw.offers,
    lastOfferedAt: raw.lastOfferedAt,
    watchedAt,
    dismissals,
    dismissedAt,
    lastSeenAt,
  }
}

export function readOfferRecord(): TourOfferRecord | null {
  try {
    window.localStorage.removeItem(LEGACY_KEY)
    const raw = window.localStorage.getItem(RECORD_KEY)
    return raw ? parseRecord(JSON.parse(raw)) : null
  } catch {
    // Unreadable storage or a malformed value: start fresh.
  }
  return null
}

export function writeOfferRecord(record: TourOfferRecord | null) {
  try {
    if (record) window.localStorage.setItem(RECORD_KEY, JSON.stringify(record))
    else window.localStorage.removeItem(RECORD_KEY)
  } catch {
    // Storage blocked: the tour may offer itself again next time.
  }
}

export function readOfferSession(): TourOfferSession {
  try {
    const parsed: unknown = JSON.parse(window.sessionStorage.getItem(SESSION_KEY) ?? 'null')
    if (parsed && typeof parsed === 'object') {
      const session = parsed as Record<string, unknown>
      if (
        (session.offeredAt === null || typeof session.offeredAt === 'number') &&
        typeof session.eventsSinceOffer === 'number'
      ) {
        return { offeredAt: session.offeredAt, eventsSinceOffer: session.eventsSinceOffer }
      }
    }
  } catch {
    // Fall through to an empty session.
  }
  return EMPTY_SESSION
}

export function writeOfferSession(session: TourOfferSession) {
  try {
    window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(session))
  } catch {
    // Without storage the session is only as long as this page.
  }
}

/** Starting the tour anywhere counts: called by the video tile itself. */
export function markTourWatched() {
  writeOfferRecord(recordWatched(readOfferRecord(), Date.now()))
}
