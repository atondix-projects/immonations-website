import { describe, expect, it } from 'vitest'
import {
  INITIAL_TRIGGER_STATE,
  MIN_DWELL_MS,
  recordIdle,
  recordPage,
  recordScroll,
  shouldOfferTour,
  uncertaintyScore,
  type TourTriggerState,
} from '@/lib/site-tour/trigger'

const VIEWPORT = 800

/** Scrolls through `positions`, one sample every three seconds. */
function scrollThrough(state: TourTriggerState, positions: number[], start = 0) {
  return positions.reduce(
    (current, y, index) => recordScroll(current, y, start + index * 3_000, VIEWPORT),
    state,
  )
}

describe('site tour trigger', () => {
  it('stays quiet for a visitor who simply reads down the page', () => {
    const state = scrollThrough(INITIAL_TRIGGER_STATE, [300, 600, 900, 1200, 1500, 1800])
    expect(uncertaintyScore(state)).toBe(0)
    expect(shouldOfferTour(state, MIN_DWELL_MS * 4)).toBe(false)
  })

  it('counts scrolling back up over a passed stretch, ignoring small corrections', () => {
    const jitter = scrollThrough(INITIAL_TRIGGER_STATE, [600, 500, 1100, 1000])
    expect(jitter.reversals).toBe(0)

    const searching = scrollThrough(INITIAL_TRIGGER_STATE, [600, 1200, 700, 1300, 800, 1400, 900])
    // Capped at two: searching back and forth twice is enough, more adds nothing.
    expect(searching.reversals).toBe(3)
    expect(uncertaintyScore(searching)).toBe(2)
  })

  it('flags skimming several screens within a few seconds', () => {
    const state = [0, 1_200, 2_400].reduce(
      (current, y, index) => recordScroll(current, y + 1_200, index * 500, VIEWPORT),
      INITIAL_TRIGGER_STATE,
    )
    expect(state.skimmed).toBe(true)
  })

  it('counts hesitation only after the visitor has scrolled around', () => {
    expect(recordIdle(INITIAL_TRIGGER_STATE, VIEWPORT).hesitated).toBe(false)
    const scrolled = scrollThrough(INITIAL_TRIGGER_STATE, [500, 1000])
    expect(recordIdle(scrolled, VIEWPORT).hesitated).toBe(true)
  })

  it('counts page hopping once three distinct pages were visited', () => {
    const state = ['/de', '/de/bewertung', '/de', '/de/kontakt'].reduce(
      recordPage,
      INITIAL_TRIGGER_STATE,
    )
    expect(state.pages).toHaveLength(3)
    expect(uncertaintyScore(state)).toBe(1)
  })

  it('does not read a navigation back to the top of a page as scrolling up', () => {
    const deep = scrollThrough(recordPage(INITIAL_TRIGGER_STATE, '/de'), [1500, 3000])
    const back = recordScroll(recordPage(deep, '/de'), 0, 10_000, VIEWPORT)
    expect(back.reversals).toBe(0)
  })

  it('needs both enough time on the site and enough uncertainty', () => {
    const uncertain = recordIdle(
      scrollThrough(INITIAL_TRIGGER_STATE, [600, 1200, 400, 1300, 300]),
      VIEWPORT,
    )
    expect(uncertaintyScore(uncertain)).toBe(3)
    expect(shouldOfferTour(uncertain, MIN_DWELL_MS - 1)).toBe(false)
    expect(shouldOfferTour(uncertain, MIN_DWELL_MS)).toBe(true)
  })

  it('offers itself on two different signals, but never on one alone', () => {
    const scrolled = scrollThrough(INITIAL_TRIGGER_STATE, [500, 1000])
    const hesitated = recordIdle(scrolled, VIEWPORT)
    expect(shouldOfferTour(hesitated, MIN_DWELL_MS * 4)).toBe(false)

    const hopped = ['/de', '/de/bewertung', '/de/kontakt'].reduce(recordPage, hesitated)
    expect(uncertaintyScore(hopped)).toBe(2)
    expect(shouldOfferTour(hopped, MIN_DWELL_MS)).toBe(true)
  })
})
