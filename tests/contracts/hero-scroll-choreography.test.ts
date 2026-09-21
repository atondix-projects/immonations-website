import { describe, expect, it } from 'vitest'
import {
  HOUSE_ACT_END,
  VIDEO_ACT,
  computeFrame,
  interpolateVideoBox,
  toHouseProgress,
  toVideoProgress,
} from '@/components/site/home/hero-scroll-choreography'

describe('hero scroll choreography', () => {
  it('gives the whole unpinned scroll to the house and never grows the video', () => {
    expect(toHouseProgress(0.3, false)).toBe(0.3)
    expect(toVideoProgress(1, false)).toBe(0)
  })

  it('finishes the house before the video starts to grow', () => {
    expect(HOUSE_ACT_END).toBeLessThan(VIDEO_ACT[0])
    expect(toHouseProgress(HOUSE_ACT_END, true)).toBe(1)
    expect(toVideoProgress(VIDEO_ACT[0], true)).toBe(0)
    expect(toVideoProgress(VIDEO_ACT[1], true)).toBe(1)
    expect(toVideoProgress(1, true)).toBe(1)
  })

  it('fits a centred 16:9 frame below the header', () => {
    const frame = computeFrame(1440, 900, 68)
    const height = (frame.width * 9) / 16

    expect(frame.left * 2 + frame.width).toBeCloseTo(1440)
    expect(frame.top).toBeGreaterThanOrEqual(68)
    expect(frame.top + height).toBeLessThanOrEqual(900)
    expect(frame.width).toBeLessThanOrEqual(1080)
  })

  it('moves the tile from its slot into the frame', () => {
    const geometry = {
      pinned: true,
      slot: { left: 1084, top: 688, width: 256 },
      frame: computeFrame(1440, 900, 68),
    }

    expect(interpolateVideoBox(geometry, 0)).toEqual({ x: 0, y: 0, width: 256 })
    const end = interpolateVideoBox(geometry, 1)
    expect(geometry.slot.left + end.x).toBeCloseTo(geometry.frame.left)
    expect(geometry.slot.top + end.y).toBeCloseTo(geometry.frame.top)
    expect(end.width).toBeCloseTo(geometry.frame.width)
  })
})
