import { HOUSE_VIEWBOX, MARK_SIZE, stage } from './hero-house-geometry'

/**
 * Scroll choreography of the pinned homepage hero, in three acts:
 *
 * 1. Dock: the CI mark waits small in the film panel's top-right corner, so the film reads
 *    first. Scrolling glides it to the centre at full size while a veil dims the film.
 * 2. House: the mark folds into the house (`HeroHouse`).
 * 3. Hold: a short rest on the finished house before the page moves on.
 *
 * Unpinned (narrow or short screens, reduced motion) there is no dock: the mark starts
 * centred and the whole scroll progress belongs to the house. The intro video does not
 * live in the hero — it opens from the site-tour button in the corner.
 */

/** Share of the pinned scroll travel in which the mark travels from the corner. */
export const DOCK_END = 0.25
/** Share of the pinned scroll travel by which the house is finished; the rest is a hold. */
export const HOUSE_ACT_END = 0.85

/**
 * Share of the house build (house progress 0–1) in which the film leaves its panel and
 * becomes the blurred, darkened backdrop of the whole hero.
 */
export const BACKDROP_END = 0.35

/**
 * Darkening of the film. Docked, the film is the picture; centred, the house is; as the
 * backdrop, white text sits on it — 72 % is the floor the mobile hero scrim uses. It never
 * goes black, so the film stays a picture and its pause control still means something.
 */
export const VEIL_OPACITY = { docked: 0.08, centred: 0.45, backdrop: 0.74 } as const

/** Blur of the film as the backdrop, in px: a slight softening — the film stays a film. */
const BACKDROP_BLUR = 2
/** Overscan of the backdrop, so the blur's soft edge never shows inside the hero. */
const BACKDROP_OVERSCAN = 1.06

/** Distance of the docked mark from the panel's top and right edges, in px. */
const DOCK_INSET = 20
/** Width of the docked mark, in px — about 63 px tall, far above the 20 px floor. */
const DOCKED_MARK_WIDTH = 56

/**
 * The docked pose scales round the mark's top-right corner, so that corner is the point
 * that travels; as a share of the house canvas (see `HeroHouse`).
 */
export const DOCK_ORIGIN = {
  x: (MARK_SIZE.width - HOUSE_VIEWBOX.x) / HOUSE_VIEWBOX.width,
  y: -HOUSE_VIEWBOX.y / HOUSE_VIEWBOX.height,
} as const

const clamp01 = (value: number) => Math.min(Math.max(value, 0), 1)
const lerp = (from: number, to: number, t: number) => from + (to - from) * t

export function toDockProgress(progress: number, pinned: boolean) {
  return pinned ? clamp01(progress / DOCK_END) : 1
}

export function toHouseProgress(progress: number, pinned: boolean) {
  return pinned ? clamp01((progress - DOCK_END) / (HOUSE_ACT_END - DOCK_END)) : clamp01(progress)
}

export function toBackdropProgress(houseProgress: number) {
  return clamp01(houseProgress / BACKDROP_END)
}

export function veilOpacity(dock: number, backdrop: number) {
  const centred = lerp(VEIL_OPACITY.docked, VEIL_OPACITY.centred, stage(dock, [0, 1]))
  return lerp(centred, VEIL_OPACITY.backdrop, stage(backdrop, [0, 1]))
}

export function backdropBlur(backdrop: number) {
  return BACKDROP_BLUR * stage(backdrop, [0, 1])
}

/** Untransformed layout of the film panel inside the hero, in px. */
export type BackdropLayout = {
  readonly hero: Box
  readonly stage: Box & { readonly left: number; readonly top: number }
}

/**
 * Transform of the film layer (origin: its centre) at backdrop progress 0–1: uniform
 * scale and translation from the panel to a cover of the whole hero.
 */
export function backdropPose(backdrop: number, { hero, stage: panel }: BackdropLayout): DockPose {
  const t = stage(backdrop, [0, 1])
  const cover =
    Math.max(hero.width / Math.max(panel.width, 1), hero.height / Math.max(panel.height, 1)) *
    BACKDROP_OVERSCAN
  return {
    x: lerp(0, hero.width / 2 - (panel.left + panel.width / 2), t),
    y: lerp(0, hero.height / 2 - (panel.top + panel.height / 2), t),
    scale: lerp(1, cover, t),
  }
}

type Box = { readonly width: number; readonly height: number }

/** Untransformed layout of the house canvas inside the film panel, in px. */
export type DockLayout = {
  readonly stage: Box
  readonly house: Box & { readonly left: number; readonly top: number }
}

export type DockPose = { readonly x: number; readonly y: number; readonly scale: number }

/**
 * Transform of the house canvas at dock progress 0–1 (origin `DOCK_ORIGIN`): uniform scale
 * and translation only, as the brand rules ask of the mark. 0 is the corner, 1 is the
 * canvas exactly where the layout puts it.
 */
export function dockPose(dock: number, { stage: panel, house }: DockLayout): DockPose {
  const t = stage(dock, [0, 1])
  const markWidth = house.width * (MARK_SIZE.width / HOUSE_VIEWBOX.width)
  const originX = house.left + house.width * DOCK_ORIGIN.x
  const originY = house.top + house.height * DOCK_ORIGIN.y
  const docked = {
    x: panel.width - DOCK_INSET - originX,
    y: DOCK_INSET - originY,
    scale: Math.min(DOCKED_MARK_WIDTH / Math.max(markWidth, 1), 1),
  }
  return {
    x: lerp(docked.x, 0, t),
    y: lerp(docked.y, 0, t),
    scale: lerp(docked.scale, 1, t),
  }
}
