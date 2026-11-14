import { describe, expect, it } from 'vitest'
import {
  BACKDROP_END,
  DOCK_END,
  HOUSE_ACT_END,
  VEIL_OPACITY,
  backdropBlur,
  backdropPose,
  dockPose,
  toBackdropProgress,
  toDockProgress,
  toHouseProgress,
  veilOpacity,
} from '@/components/site/home/hero-scroll-choreography'

describe('hero scroll choreography', () => {
  it('gives the whole unpinned scroll to the house', () => {
    expect(toHouseProgress(0.3, false)).toBe(0.3)
    expect(toHouseProgress(1.4, false)).toBe(1)
  })

  it('never docks the logo when the story is not pinned', () => {
    expect(toDockProgress(0, false)).toBe(1)
    expect(toDockProgress(0.5, false)).toBe(1)
  })

  it('brings the docked logo to the centre before the house starts', () => {
    expect(DOCK_END).toBeGreaterThan(0)
    expect(DOCK_END).toBeLessThan(HOUSE_ACT_END)
    expect(toDockProgress(0, true)).toBe(0)
    expect(toDockProgress(DOCK_END / 2, true)).toBeCloseTo(0.5)
    expect(toDockProgress(DOCK_END, true)).toBe(1)
    expect(toHouseProgress(DOCK_END, true)).toBe(0)
  })

  it('finishes the pinned house before the end of the travel and holds it', () => {
    expect(HOUSE_ACT_END).toBeLessThan(1)
    expect(toHouseProgress((DOCK_END + HOUSE_ACT_END) / 2, true)).toBeCloseTo(0.5)
    expect(toHouseProgress(HOUSE_ACT_END, true)).toBe(1)
    expect(toHouseProgress(1, true)).toBe(1)
  })

  it('darkens the film in two steps: as the logo arrives, then as it becomes the backdrop', () => {
    expect(veilOpacity(0, 0)).toBe(VEIL_OPACITY.docked)
    expect(veilOpacity(1, 0)).toBe(VEIL_OPACITY.centred)
    expect(veilOpacity(1, 1)).toBe(VEIL_OPACITY.backdrop)
    expect(VEIL_OPACITY.docked).toBeLessThan(VEIL_OPACITY.centred)
    expect(VEIL_OPACITY.centred).toBeLessThan(VEIL_OPACITY.backdrop)
    // White text sits on the backdrop: same floor as the mobile scrim (72 % surface-dark).
    expect(VEIL_OPACITY.backdrop).toBeGreaterThanOrEqual(0.72)
    // The film must stay a picture, not a black box.
    expect(VEIL_OPACITY.backdrop).toBeLessThan(0.9)
  })

  it('turns the film into the backdrop while the house starts building', () => {
    expect(BACKDROP_END).toBeGreaterThan(0)
    expect(BACKDROP_END).toBeLessThan(0.5)
    expect(toBackdropProgress(0)).toBe(0)
    expect(toBackdropProgress(BACKDROP_END / 2)).toBeCloseTo(0.5)
    expect(toBackdropProgress(BACKDROP_END)).toBe(1)
    expect(toBackdropProgress(1)).toBe(1)
  })

  it('blurs the backdrop gently and not before it grows', () => {
    expect(backdropBlur(0)).toBe(0)
    expect(backdropBlur(1)).toBeGreaterThan(0)
    // Only a slight softening: the film must stay recognisable behind the text.
    expect(backdropBlur(1)).toBeLessThanOrEqual(3)
  })
})

describe('film backdrop pose', () => {
  // A 1440 × 900 hero with a 528 × 660 panel at (795, 170).
  const layout = {
    hero: { width: 1440, height: 900 },
    stage: { left: 795, top: 170, width: 528, height: 660 },
  }

  it('leaves the film in its panel before the build', () => {
    expect(backdropPose(0, layout)).toEqual({ x: 0, y: 0, scale: 1 })
  })

  it('covers the whole hero once it is the backdrop', () => {
    const { x, y, scale } = backdropPose(1, layout)
    const width = layout.stage.width * scale
    const height = layout.stage.height * scale
    const centreX = layout.stage.left + layout.stage.width / 2 + x
    const centreY = layout.stage.top + layout.stage.height / 2 + y
    expect(centreX - width / 2).toBeLessThanOrEqual(0)
    expect(centreY - height / 2).toBeLessThanOrEqual(0)
    expect(centreX + width / 2).toBeGreaterThanOrEqual(layout.hero.width)
    expect(centreY + height / 2).toBeGreaterThanOrEqual(layout.hero.height)
  })
})

describe('docked logo pose', () => {
  // A 500 × 625 stage with a 400 × 366 house canvas centred in it.
  const layout = {
    stage: { width: 500, height: 625 },
    house: { left: 50, top: 129.5, width: 400, height: 366 },
  }

  it('is the untouched house once docking is complete', () => {
    expect(dockPose(1, layout)).toEqual({ x: 0, y: 0, scale: 1 })
  })

  it('puts the mark into the top-right corner, legibly sized, at the start', () => {
    const pose = dockPose(0, layout)
    expect(pose.x).toBeGreaterThan(0)
    expect(pose.y).toBeLessThan(0)
    expect(pose.scale).toBeGreaterThan(0)
    expect(pose.scale).toBeLessThan(1)
  })

  it('moves monotonically from the corner to the centre', () => {
    const steps = [0, 0.25, 0.5, 0.75, 1].map((t) => dockPose(t, layout))
    for (let index = 1; index < steps.length; index += 1) {
      const previous = steps[index - 1]!
      const current = steps[index]!
      expect(current.x).toBeLessThanOrEqual(previous.x)
      expect(current.y).toBeGreaterThanOrEqual(previous.y)
      expect(current.scale).toBeGreaterThanOrEqual(previous.scale)
    }
  })
})
