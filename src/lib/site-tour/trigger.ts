/**
 * When the website tour may first offer itself unasked in a tab session (repeats follow
 * `offer-policy.ts`). The card opens on its own only once two things hold:
 *
 * 1. **Time** — the visitor has spent `MIN_DWELL_MS` on the site (across pages of the tab
 *    session), so a first-second bounce never sees it.
 * 2. **Uncertainty** — the visitor shows signs of not finding their way: two points, from
 *    one kind of signal repeated (scrolling back up twice) or two different kinds:
 *    - scrolling back up over a stretch already passed (looking for something again)
 *    - skimming: covering several screens in a few seconds without stopping
 *    - hesitating: sitting still after having scrolled around
 *    - hopping between pages
 *
 * Pure functions over a plain state object, so the rules are testable without a browser.
 */

export const MIN_DWELL_MS = 15_000
export const UNCERTAINTY_THRESHOLD = 2

/** Scrolling back up counts once the upward run covers this share of a viewport. */
const REVERSAL_VIEWPORT_SHARE = 0.5
const MAX_REVERSAL_POINTS = 2
/** Skimming: this many viewports within `SKIM_WINDOW_MS`. */
const SKIM_VIEWPORTS = 3
const SKIM_WINDOW_MS = 4_000
/** Hesitation: no scroll, click or key for this long after the visitor scrolled around. */
export const IDLE_MS = 10_000
const MIN_SCROLL_BEFORE_IDLE_VIEWPORTS = 1
/** Hopping: this many distinct pages in one tab session. */
const PAGE_HOP_COUNT = 3

export type TourTriggerState = {
  /** Last scroll position and the turning point the current run started from. */
  lastY: number
  runStartY: number
  direction: 0 | 1 | -1
  /** Upward runs long enough to count, and whether the current run already counted. */
  reversals: number
  runCounted: boolean
  /** Scroll samples inside the skim window: time and absolute distance. */
  recent: readonly { t: number; distance: number }[]
  skimmed: boolean
  totalScrolled: number
  hesitated: boolean
  pages: readonly string[]
}

export const INITIAL_TRIGGER_STATE: TourTriggerState = {
  lastY: 0,
  runStartY: 0,
  direction: 0,
  reversals: 0,
  runCounted: false,
  recent: [],
  skimmed: false,
  totalScrolled: 0,
  hesitated: false,
  pages: [],
}

export function recordScroll(
  state: TourTriggerState,
  y: number,
  time: number,
  viewport: number,
): TourTriggerState {
  const delta = y - state.lastY
  if (delta === 0) return state

  const direction = delta > 0 ? 1 : -1
  const turned = direction !== state.direction
  const runStartY = turned ? state.lastY : state.runStartY
  const runCounted = turned ? false : state.runCounted
  const countsNow =
    direction === -1 && !runCounted && runStartY - y >= viewport * REVERSAL_VIEWPORT_SHARE

  const recent = [...state.recent, { t: time, distance: Math.abs(delta) }].filter(
    (sample) => time - sample.t <= SKIM_WINDOW_MS,
  )
  const recentDistance = recent.reduce((sum, sample) => sum + sample.distance, 0)

  return {
    ...state,
    lastY: y,
    runStartY,
    direction,
    reversals: countsNow ? state.reversals + 1 : state.reversals,
    runCounted: runCounted || countsNow,
    recent,
    skimmed: state.skimmed || recentDistance >= viewport * SKIM_VIEWPORTS,
    totalScrolled: state.totalScrolled + Math.abs(delta),
  }
}

/** Called after `IDLE_MS` without scroll, click or key. */
export function recordIdle(state: TourTriggerState, viewport: number): TourTriggerState {
  if (state.hesitated || state.totalScrolled < viewport * MIN_SCROLL_BEFORE_IDLE_VIEWPORTS) {
    return state
  }
  return { ...state, hesitated: true }
}

export function recordPage(state: TourTriggerState, pathname: string): TourTriggerState {
  // Every navigation starts fresh scroll runs at the top — otherwise the jump from the
  // old page's position to 0 would read as scrolling back up.
  return {
    ...state,
    pages: state.pages.includes(pathname) ? state.pages : [...state.pages, pathname],
    lastY: 0,
    runStartY: 0,
    direction: 0,
    runCounted: false,
    recent: [],
  }
}

export function uncertaintyScore(state: TourTriggerState): number {
  return (
    Math.min(state.reversals, MAX_REVERSAL_POINTS) +
    (state.skimmed ? 1 : 0) +
    (state.hesitated ? 1 : 0) +
    (state.pages.length >= PAGE_HOP_COUNT ? 1 : 0)
  )
}

export function shouldOfferTour(state: TourTriggerState, dwellMs: number): boolean {
  return dwellMs >= MIN_DWELL_MS && uncertaintyScore(state) >= UNCERTAINTY_THRESHOLD
}
