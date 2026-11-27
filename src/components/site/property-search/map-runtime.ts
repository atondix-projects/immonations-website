import {
  addProtocol,
  getVersion,
  setWorkerUrl,
  type Map as MapLibreMap,
  type StyleSpecification,
} from 'maplibre-gl'
import { Protocol } from 'pmtiles'
import { layers, namedFlavor } from '@protomaps/basemaps'
import { MAP_ASSETS, isAbortError } from '@/lib/property-search/map'

/**
 * Browser-only helpers for `property-map.tsx`. Imported only by that lazily loaded
 * component, so MapLibre never lands in the page's main bundle.
 */

let runtimeReady = false

/** Once per page: the self-hosted worker and the `pmtiles://` protocol. */
export function prepareRuntime() {
  if (runtimeReady) return
  // `scripts/copy-map-worker.mjs` (run by `pnpm build`) puts this exact version there.
  setWorkerUrl(`${window.location.origin}/maps/maplibre-gl-worker-${getVersion()}.mjs`)
  addProtocol('pmtiles', new Protocol().tile)
  window.addEventListener('unhandledrejection', ignoreCancelledTileRequest)
  runtimeReady = true
}

/**
 * MapLibre cancels tile requests it no longer needs (the first fit, zooming, leaving the map),
 * and a cancelled `pmtiles://` request leaves one rejected promise nobody handles. That is
 * expected behaviour, not a failure, so it is kept out of the console. Every other rejection
 * still surfaces.
 */
function ignoreCancelledTileRequest(event: PromiseRejectionEvent) {
  if (isAbortError(event.reason)) event.preventDefault()
}

export const PMTILES_SOURCE = 'protomaps'

export function mapStyle(origin: string, locale: string): StyleSpecification {
  return {
    version: 8,
    glyphs: `${origin}${MAP_ASSETS.glyphs}`,
    sprite: `${origin}${MAP_ASSETS.sprite}`,
    sources: {
      [PMTILES_SOURCE]: {
        type: 'vector',
        url: `pmtiles://${origin}${MAP_ASSETS.tiles}`,
        attribution:
          '<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a> · <a href="https://protomaps.com" target="_blank" rel="noopener">Protomaps</a>',
      },
    },
    layers: layers(PMTILES_SOURCE, namedFlavor(MAP_ASSETS.flavor), { lang: locale }),
  }
}

export function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** Touch devices: one finger scrolls the page, two move the map. */
export function prefersCooperativeGestures() {
  return window.matchMedia('(pointer: coarse)').matches
}

/**
 * When the popup does not fit, moves the pin to the horizontal middle of the lower map
 * half: the popup then opens above it, whole, and the pin stays in view.
 */
export function revealPopup(map: MapLibreMap, popup: HTMLElement, at: [number, number]) {
  const margin = 8
  const box = popup.getBoundingClientRect()
  const frame = map.getContainer().getBoundingClientRect()
  const fits =
    box.left >= frame.left + margin &&
    box.right <= frame.right - margin &&
    box.top >= frame.top + margin &&
    box.bottom <= frame.bottom - margin
  if (!fits) map.panTo(at, { offset: [0, frame.height / 4], animate: !prefersReducedMotion() })
}

/** Back to the pin that opened the popup — or, if re-clustering replaced it, the map. */
export function restoreFocus(target: HTMLElement | null, map: MapLibreMap) {
  if (target?.isConnected) target.focus({ preventScroll: true })
  else map.getCanvas().focus({ preventScroll: true })
}

/**
 * One DOM element per pin key, kept while the key survives: React portals the pin button
 * into it, so a re-render (typing, zooming) does not remount a focused pin.
 */
export class PinElements {
  readonly #elements = new Map<string, HTMLElement>()

  for(key: string): HTMLElement {
    const existing = this.#elements.get(key)
    if (existing) return existing
    const element = document.createElement('div')
    this.#elements.set(key, element)
    return element
  }

  forget(key: string) {
    this.#elements.delete(key)
  }
}
