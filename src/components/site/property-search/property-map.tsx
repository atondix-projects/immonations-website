'use client'

// MapLibre's own stylesheet (controls, popups, canvas). A vendor file, loaded only with
// this lazily imported chunk — the map view — rather than on every page via globals.css.
// The one deliberate exception to "no stylesheet outside globals.css"; see
// docs/operations/property-map.md.
import 'maplibre-gl/dist/maplibre-gl.css'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useTranslations } from 'next-intl'
import {
  AttributionControl,
  Map as MapLibreMap,
  Marker,
  NavigationControl,
  Popup,
} from 'maplibre-gl'
import { Info, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  MAP_REGION,
  boundsOf,
  clusterScreenPoints,
  isAbortError,
  pointsForMap,
  shortPrice,
  type MapCluster,
} from '@/lib/property-search/map'
import { isRental, type SearchPlace, type SearchableEstate } from '@/lib/property-search/model'
import {
  PMTILES_SOURCE,
  PinElements,
  mapStyle,
  prefersCooperativeGestures,
  prefersReducedMotion,
  prepareRuntime,
  revealPopup,
  restoreFocus,
} from './map-runtime'

/** Pins closer than this many pixels merge into one bubble. */
const CLUSTER_RADIUS_PX = 44
const FIT_PADDING = 56
/** Pins are ~1 km precise; zooming closer would only suggest an exact address. */
const MAX_ZOOM = 14
const FIT_MAX_ZOOM = 13

type Pin = { readonly cluster: MapCluster; readonly element: HTMLElement }
type Bounds2D = [[number, number], [number, number]]

export function PropertyMap({
  items,
  places,
  cards,
  locale,
  highlightId,
  onShowList,
}: {
  /** The current results, in result order. */
  items: readonly SearchableEstate[]
  /** For the pins' accessible names: place keys to display names. */
  places: readonly SearchPlace[]
  /** Compact server-rendered cards, keyed by listing id. */
  cards: Readonly<Record<string, ReactNode>>
  locale: string
  highlightId?: string
  /** Switches the page to the list view (offered when the map cannot start). */
  onShowList: () => void
}) {
  const t = useTranslations('PropertySearch.map')
  const container = useRef<HTMLDivElement>(null)
  const [map, setMap] = useState<MapLibreMap | null>(null)
  const [failed, setFailed] = useState(false)
  const [zoom, setZoom] = useState(0)
  const [chosen, setChosen] = useState<MapCluster | null>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  /** The pin that opened the popup, so closing it hands focus back. */
  const opener = useRef<HTMLElement | null>(null)
  /** Only a pin activation moves focus into the popup — never a re-render. */
  const focusPopup = useRef(false)
  const markers = useRef(new Map<string, Marker>())

  const points = useMemo(() => pointsForMap(items), [items])
  const byId = useMemo(() => new Map(items.map((item) => [item.id, item])), [items])
  const placeLabels = useMemo(
    () => new Map(places.map((place) => [place.key, place.label])),
    [places],
  )
  const withoutPosition = items.length - points.reduce((sum, point) => sum + point.ids.length, 0)

  // A filter change can take the selected listings out of the results: drop the selection
  // for good, so it does not pop back up when they return.
  const selected = chosen?.ids.every((id) => byId.has(id)) ? chosen : null
  if (chosen && !selected) setChosen(null)

  // Create the map once.
  useEffect(() => {
    const node = container.current
    if (!node) return
    let instance: MapLibreMap
    try {
      prepareRuntime()
      instance = new MapLibreMap({
        container: node,
        style: mapStyle(window.location.origin, locale),
        bounds: [
          [MAP_REGION[0], MAP_REGION[1]],
          [MAP_REGION[2], MAP_REGION[3]],
        ],
        maxBounds: [
          [MAP_REGION[0] - 0.2, MAP_REGION[1] - 0.15],
          [MAP_REGION[2] + 0.2, MAP_REGION[3] + 0.15],
        ],
        minZoom: 8,
        maxZoom: MAX_ZOOM,
        attributionControl: false,
        dragRotate: false,
        pitchWithRotate: false,
        touchPitch: false,
        cooperativeGestures: prefersCooperativeGestures(),
        locale: {
          'Map.Title': t('canvasLabel'),
          'NavigationControl.ZoomIn': t('zoomIn'),
          'NavigationControl.ZoomOut': t('zoomOut'),
          'AttributionControl.ToggleAttribution': t('attribution'),
          'CooperativeGesturesHandler.MobileHelpText': t('gestureHint'),
        },
      })
    } catch (error) {
      // No WebGL, or a blocked worker: the list view still has every listing.
      console.error('Property map could not start', error)
      // A one-off failure of the external library, reported once; not a render loop.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFailed(true)
      return
    }
    let loaded = false
    instance.touchZoomRotate.disableRotation()
    instance.addControl(new NavigationControl({ showCompass: false }), 'top-right')
    // Not `compact`: that folds the OSM credit away on the first drag, at every width.
    instance.addControl(new AttributionControl(), 'bottom-right')
    instance.on('error', (event) => {
      // A cancelled request is not a broken map.
      if (isAbortError(event.error)) return
      console.error('Property map error', event.error)
      // Before the first paint (worker, tiles file or style broken) the map stays blank.
      const sourceId = (event as { sourceId?: string }).sourceId
      if (!loaded || sourceId === PMTILES_SOURCE) setFailed(true)
    })
    instance.on('zoomend', () => setZoom(instance.getZoom()))
    // A click on the map itself closes the popup (pins stop their own clicks).
    instance.on('click', () => setChosen(null))
    instance.once('load', () => {
      loaded = true
      setMap(instance)
      setZoom(instance.getZoom())
    })
    return () => {
      setMap(null)
      instance.remove()
    }
    // The map is created once per mount; locale and labels are fixed for a page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Follow the results: frame every pin, never closer than district level.
  const framing = points.map((point) => point.key).join(';')
  useEffect(() => {
    if (!map) return
    const bounds = boundsOf(points)
    if (!bounds) return
    map.fitBounds(bounds as Bounds2D, {
      padding: FIT_PADDING,
      maxZoom: FIT_MAX_ZOOM,
      animate: !prefersReducedMotion(),
    })
    // `framing` captures which pins exist; `points` gets a new identity on every result
    // change, also when the same pins remain.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, framing])

  const clusters = useMemo(() => {
    if (!map) return []
    const screen = points.map((point) => {
      const { x, y } = map.project([point.lng, point.lat])
      return { ...point, x, y }
    })
    return clusterScreenPoints(screen, CLUSTER_RADIUS_PX)
    // Pixel distances depend on the zoom only; panning and resizing keep them.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, points, zoom])

  const [elements] = useState(() => new PinElements())
  const pins = useMemo<Pin[]>(
    () => clusters.map((cluster) => ({ cluster, element: elements.for(cluster.key) })),
    [clusters, elements],
  )

  // Add, move and remove MapLibre markers to match the pins.
  useEffect(() => {
    if (!map) return
    const live = markers.current
    const keys = new Set(pins.map((pin) => pin.cluster.key))
    for (const [key, marker] of live) {
      if (keys.has(key)) continue
      marker.remove()
      live.delete(key)
      elements.forget(key)
    }
    for (const { cluster, element } of pins) {
      const position: [number, number] = [cluster.lng, cluster.lat]
      const marker = live.get(cluster.key)
      if (marker) marker.setLngLat(position)
      else
        live.set(
          cluster.key,
          new Marker({ element, anchor: 'bottom' }).setLngLat(position).addTo(map),
        )
    }
  }, [map, pins, elements])
  useEffect(() => {
    const live = markers.current
    return () => {
      for (const marker of live.values()) marker.remove()
      live.clear()
    }
  }, [map])

  // Highlighted and open pins sit above their neighbours (each marker is its own layer).
  useEffect(() => {
    for (const { cluster } of pins) {
      const raised =
        (highlightId !== undefined && cluster.ids.includes(highlightId)) ||
        selected?.key === cluster.key
      const element = markers.current.get(cluster.key)?.getElement()
      if (element) element.style.zIndex = raised ? '1' : ''
    }
  }, [pins, highlightId, selected])

  // The popup for a selected pin; its content is a React portal into `popupNode`.
  const popupNode = useMemo(() => (selected ? document.createElement('div') : null), [selected])
  useEffect(() => {
    if (!map || !selected || !popupNode) return
    const popup = new Popup({
      closeButton: false,
      // We close it ourselves (map click, close button, Escape): MapLibre's own handler
      // would also fire for the click that opens a pin.
      closeOnClick: false,
      // Never wider than the map itself (phones), so the card is not clipped.
      maxWidth: `${Math.min(340, map.getContainer().clientWidth - 16)}px`,
      offset: 36,
      // The content is a portal that renders before this effect; we focus it ourselves.
      focusAfterOpen: false,
    })
      .setLngLat([selected.lng, selected.lat])
      .setDOMContent(popupNode)
      .addTo(map)
    revealPopup(map, popup.getElement(), [selected.lng, selected.lat])
    if (focusPopup.current) {
      focusPopup.current = false
      closeRef.current?.focus({ preventScroll: true })
    }
    // Escape closes it wherever focus is — also after opening it with the mouse.
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setChosen(null)
      restoreFocus(opener.current, map)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      popup.remove()
    }
  }, [map, selected, popupNode])

  /** A bubble over several places zooms in; anything else opens the popup. */
  const zoomsIn = (cluster: MapCluster) => cluster.points.length > 1 && zoom < MAX_ZOOM - 0.5

  const open = (cluster: MapCluster, pin: HTMLElement) => {
    if (!map) return
    if (zoomsIn(cluster)) {
      const bounds = boundsOf(cluster.points)
      if (bounds)
        map.fitBounds(bounds as Bounds2D, {
          padding: FIT_PADDING * 2,
          maxZoom: MAX_ZOOM,
          animate: !prefersReducedMotion(),
        })
      // The bubble splits into new pins; keep keyboard users on the map.
      map.getCanvas().focus({ preventScroll: true })
      return
    }
    opener.current = pin
    focusPopup.current = true
    setChosen(cluster)
  }

  const close = () => {
    setChosen(null)
    if (map) restoreFocus(opener.current, map)
  }

  /** Where the pin is, named after its first listing's place. */
  const placeOf = (cluster: MapCluster) => {
    const place = byId.get(cluster.ids[0] ?? '')?.place ?? ''
    return placeLabels.get(place) ?? place
  }

  const pinText = (cluster: MapCluster) => {
    if (cluster.ids.length > 1) return String(cluster.ids.length)
    const item = byId.get(cluster.ids[0] ?? '')
    if (!item?.price) return t('onRequest')
    const full = new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 0,
    }).format(item.price)
    if (isRental(item.marketing)) return t('perMonth', { price: full })
    // "0 T€" would say nothing: small amounts (a parking space) are shown in full.
    if (item.price < 1_000) return full
    const { value, scale } = shortPrice(item.price, locale)
    return t(`price.${scale}`, { value })
  }

  return (
    <div className="border-border relative h-full min-h-80 overflow-hidden border bg-neutral-100">
      <div
        ref={container}
        role="region"
        aria-label={t('label')}
        // Not `absolute`: MapLibre's stylesheet sets `position: relative` on its container.
        className="size-full [&_.maplibregl-popup-content]:rounded-none [&_.maplibregl-popup-content]:p-0 [&_.maplibregl-popup-content]:shadow-lg"
      />

      {pins.map(({ cluster, element }) => {
        const count = cluster.ids.length
        const zooms = zoomsIn(cluster)
        const highlighted = highlightId !== undefined && cluster.ids.includes(highlightId)
        const active = selected?.key === cluster.key
        const text = pinText(cluster)
        return createPortal(
          <button
            type="button"
            onClick={(event) => {
              // React handles this at the marker element, before the map sees the click
              // (which would close the popup this pin is about to open).
              event.stopPropagation()
              open(cluster, event.currentTarget)
            }}
            aria-label={
              count > 1
                ? t('clusterLabel', { count, place: placeOf(cluster) })
                : t('pinLabel', { price: text, place: placeOf(cluster) })
            }
            aria-haspopup={zooms ? undefined : 'dialog'}
            aria-expanded={zooms ? undefined : active}
            className={cn(
              // `before:` widens the touch target without making the pin look bigger.
              'focus-visible:outline-primary relative flex cursor-pointer items-center justify-center border text-[13px] font-semibold whitespace-nowrap tabular-nums shadow-md transition-transform before:absolute before:-inset-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 motion-safe:hover:scale-105',
              count > 1 ? 'size-10 rounded-full' : 'h-8 rounded-full px-3',
              highlighted || active
                ? 'bg-primary border-primary scale-110 text-white'
                : count > 1
                  ? 'bg-foreground border-foreground text-white'
                  : 'border-foreground/30 text-foreground bg-white',
            )}
          >
            {text}
          </button>,
          element,
          cluster.key,
        )
      })}

      {popupNode && selected
        ? createPortal(
            <div
              role="dialog"
              aria-label={t('popupCount', { count: selected.ids.length })}
              className="bg-white"
            >
              <div className="border-border flex items-center justify-between gap-3 border-b py-1 pr-1 pl-3">
                <span className="text-muted-foreground text-xs font-semibold">
                  {t('popupCount', { count: selected.ids.length })}
                </span>
                <button
                  ref={closeRef}
                  type="button"
                  onClick={close}
                  aria-label={t('close')}
                  className="hover:bg-muted focus-visible:outline-primary inline-flex size-11 items-center justify-center focus-visible:outline-2"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              </div>
              <ul className="flex max-h-[min(20rem,45dvh)] flex-col gap-2 overflow-y-auto p-2">
                {selected.ids.map((id) => (
                  <li key={id}>{cards[id]}</li>
                ))}
              </ul>
            </div>,
            popupNode,
          )
        : null}

      <p className="text-muted-foreground pointer-events-none absolute top-2 left-2 inline-flex max-w-[calc(100%-4.5rem)] items-center gap-1.5 bg-white/90 px-2 py-1 text-xs">
        <Info className="size-3.5 shrink-0" aria-hidden="true" />
        {withoutPosition > 0
          ? t('approximateWithMissing', { count: withoutPosition })
          : t('approximate')}
      </p>

      {failed ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-neutral-100 p-6 text-center">
          <p className="text-muted-foreground max-w-sm text-sm">{t('failed')}</p>
          <button
            type="button"
            onClick={onShowList}
            className="border-foreground hover:bg-foreground inline-flex min-h-11 items-center border px-5 text-[15px] font-semibold transition-colors hover:text-white"
          >
            {t('showList')}
          </button>
        </div>
      ) : null}
    </div>
  )
}
