import { describe, expect, it } from 'vitest'
import { HOUSE_ACT_END, toHouseProgress } from '@/components/site/home/hero-scroll-choreography'

describe('hero scroll choreography', () => {
  it('gives the whole unpinned scroll to the house', () => {
    expect(toHouseProgress(0.3, false)).toBe(0.3)
    expect(toHouseProgress(1.4, false)).toBe(1)
  })

  it('finishes the pinned house before the end of the travel and holds it', () => {
    expect(HOUSE_ACT_END).toBeLessThan(1)
    expect(toHouseProgress(HOUSE_ACT_END / 2, true)).toBeCloseTo(0.5)
    expect(toHouseProgress(HOUSE_ACT_END, true)).toBe(1)
    expect(toHouseProgress(1, true)).toBe(1)
  })
})
