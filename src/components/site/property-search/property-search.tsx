'use client'

import { useCallback, useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react'
import { useTranslations } from 'next-intl'
import { useSearchParams } from 'next/navigation'
import dynamic from 'next/dynamic'
import {
  ArrowUpRight,
  LayoutGrid,
  Map as MapIcon,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from 'lucide-react'
import { Link } from '@/i18n/navigation'
import { Sheet, SheetTrigger } from '@/components/ui/sheet'
import { cn } from '@/lib/utils'
import { RADIUS_KM, SORT_KEYS, type SortKey } from '@/lib/property-search/catalogue'
import { buildFacets } from '@/lib/property-search/facets'
import {
  EMPTY_FILTER,
  countActiveFilters,
  parseEstateFilter,
  searchEstates,
  serializeEstateFilter,
  type EstateFilter,
} from '@/lib/property-search/filter'
import type { SearchPlace, SearchableEstate } from '@/lib/property-search/model'
import { ActiveFilterChips, useFilterChips } from './active-filter-chips'
import { FIELD, FIELD_LABEL } from './filter-controls'
import { FilterPanel } from './filter-panel'
import { labelOf, type OptionLabels } from './option-labels'

const MULTIPLE = '__multiple'

// MapLibre needs `window` and WebGL, and weighs ~320 kB gzip (plus its ~160 kB worker):
// load it only for the map view.
const PropertyMap = dynamic(() => import('./property-map').then((module) => module.PropertyMap), {
  ssr: false,
  loading: () => <div className="border-border h-full min-h-80 border bg-neutral-100" />,
})

/**
 * Filter state that lives in the address bar: every change is written back with
 * `replaceState` (bookmark, share, reload, Back from an exposé), and a real navigation to
 * another query — which keeps this component mounted — is adopted.
 */
function useUrlFilter(initialFilter: EstateFilter) {
  const searchParams = useSearchParams()
  // The router may restore a payload rendered for an older URL (Back from an exposé), so the
  // address bar — not the server prop — is the source of truth once the page is live.
  // `toString()`, not `.size`: Safari < 17 has no `URLSearchParams.size`.
  const [filter, setFilter] = useState(() =>
    searchParams.toString() ? parseEstateFilter(searchParams) : initialFilter,
  )
  // Queries we wrote ourselves whose echo through `useSearchParams` is still due.
  const pending = useRef<string[]>([])
  const first = useRef(true)

  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    const query = serializeEstateFilter(filter).toString()
    pending.current = [...pending.current, query]
    const url = `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`
    // `null` lets the App Router keep its own history state; it then reports the new query
    // through `useSearchParams`, so Back from an exposé restores this search.
    window.history.replaceState(null, '', url)
  }, [filter])

  const urlQuery = serializeEstateFilter(parseEstateFilter(searchParams)).toString()
  const seen = useRef(urlQuery)
  useEffect(() => {
    if (urlQuery === seen.current) return
    seen.current = urlQuery
    const echo = pending.current.indexOf(urlQuery)
    if (echo !== -1) {
      // Our own write arriving (possibly late while the visitor keeps typing): not news.
      pending.current = pending.current.slice(echo + 1)
      return
    }
    pending.current = []
    setFilter(parseEstateFilter(new URLSearchParams(urlQuery)))
  }, [urlQuery])

  return [filter, setFilter] as const
}

export function PropertySearch({
  items,
  places,
  cards,
  mapCards,
  initialFilter,
  labels,
  locale,
}: {
  items: readonly SearchableEstate[]
  places: readonly SearchPlace[]
  /** Server-rendered listing cards, keyed by listing id. */
  cards: Readonly<Record<string, ReactNode>>
  /** The same listings as compact cards, for the list beside the map and its popups. */
  mapCards: Readonly<Record<string, ReactNode>>
  initialFilter: EstateFilter
  labels: OptionLabels
  locale: string
}) {
  const t = useTranslations('PropertySearch.ui')
  const id = useId()
  const [filter, setFilter] = useUrlFilter(initialFilter)
  const resultsRef = useRef<HTMLParagraphElement>(null)
  const [hovered, setHovered] = useState<string>()
  /** For controls that remove themselves (chips, reset): keep keyboard focus on the page. */
  const changeAndRefocus = useCallback(
    (next: EstateFilter) => {
      setFilter(next)
      // The result line is always rendered, so focus can move before the chip unmounts.
      resultsRef.current?.focus()
    },
    [setFilter],
  )

  const results = useMemo(() => searchEstates(items, filter, places), [items, filter, places])
  const facets = useMemo(() => buildFacets(items, filter, places), [items, filter, places])
  const chips = useFilterChips(filter, labels, places, locale)
  const activeCount = countActiveFilters(filter)
  const cleared = { ...EMPTY_FILTER, sort: filter.sort, view: filter.view }
  // Inside the open sheet focus must stay put; on the page the reset button disappears.
  const resetInPanel = () => setFilter(cleared)
  const reset = () => changeAndRefocus(cleared)
  const typeValue =
    filter.type.length === 0 ? '' : filter.type.length === 1 ? filter.type[0] : MULTIPLE

  return (
    <div className="flex flex-col gap-8">
      <Sheet>
        <form
          role="search"
          aria-label={t('searchLabel')}
          noValidate
          onSubmit={(event) => event.preventDefault()}
          className="border-border grid grid-cols-2 items-end gap-x-3 gap-y-4 border bg-white p-4 sm:gap-x-4 sm:p-5 lg:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))_auto] lg:items-end"
        >
          <div className="col-span-2 lg:col-span-1">
            <label htmlFor={`${id}-q`} className={FIELD_LABEL}>
              {t('searchLabel')}
            </label>
            <div className="relative">
              <Search
                className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                id={`${id}-q`}
                type="search"
                autoComplete="off"
                maxLength={80}
                placeholder={t('searchPlaceholder')}
                value={filter.q ?? ''}
                onChange={(event) => setFilter({ ...filter, q: event.target.value || undefined })}
                className={cn(FIELD, 'pl-9')}
              />
            </div>
          </div>

          {facets.radius ? (
            <div>
              <label htmlFor={`${id}-radius`} className={FIELD_LABEL}>
                {t('radius')}
              </label>
              <select
                id={`${id}-radius`}
                disabled={!filter.place}
                title={filter.place ? undefined : t('radiusHint')}
                value={filter.radius ?? ''}
                onChange={(event) =>
                  setFilter({ ...filter, radius: Number(event.target.value) || undefined })
                }
                className={cn(FIELD, 'select-chevron pr-10')}
              >
                <option value="">{filter.place ? t('radiusOnly') : t('radiusHint')}</option>
                {RADIUS_KM.map((km) => (
                  <option key={km} value={km}>
                    {t('radiusKm', { km })}
                  </option>
                ))}
              </select>
            </div>
          ) : null}

          {facets.type.length ? (
            <div>
              <label htmlFor={`${id}-type`} className={FIELD_LABEL}>
                {t('type')}
              </label>
              <select
                id={`${id}-type`}
                value={typeValue}
                onChange={(event) =>
                  setFilter({ ...filter, type: event.target.value ? [event.target.value] : [] })
                }
                className={cn(FIELD, 'select-chevron pr-10')}
              >
                <option value="">{t('any')}</option>
                {typeValue === MULTIPLE ? (
                  <option value={MULTIPLE} disabled>
                    {filter.type.map((key) => labelOf(labels.type, key)).join(', ')}
                  </option>
                ) : null}
                {facets.type.map((option) => (
                  <option key={option.key} value={option.key}>
                    {labelOf(labels.type, option.key)} {t('count', { count: option.count })}
                  </option>
                ))}
              </select>
            </div>
          ) : null}

          {facets.price ? (
            <div>
              <label htmlFor={`${id}-price`} className={FIELD_LABEL}>
                {t('priceMax')}
              </label>
              <div className="relative">
                <input
                  id={`${id}-price`}
                  type="number"
                  inputMode="numeric"
                  min={0}
                  step={facets.priceIsRent ? 50 : 10_000}
                  placeholder={t('priceAny')}
                  value={filter.price.max ?? ''}
                  onChange={(event) => {
                    const max = Number(event.target.value)
                    setFilter({
                      ...filter,
                      price: { ...filter.price, max: max > 0 ? max : undefined },
                    })
                  }}
                  className={cn(FIELD, '[appearance:textfield] pr-9')}
                />
                <span className="text-muted-foreground pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm">
                  €
                </span>
              </div>
            </div>
          ) : null}

          <SheetTrigger
            render={
              <button
                type="button"
                aria-label={t('filtersOpen', { count: activeCount })}
                className="border-foreground hover:bg-foreground focus-visible:outline-primary inline-flex h-11 items-center justify-center gap-2 border px-5 text-[15px] font-semibold transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2"
              />
            }
          >
            <SlidersHorizontal className="size-4" aria-hidden="true" />
            {t('filters')}
            {activeCount ? (
              <span className="bg-primary inline-flex min-w-6 items-center justify-center rounded-full px-1.5 text-xs text-white tabular-nums">
                {activeCount}
              </span>
            ) : null}
          </SheetTrigger>
        </form>

        <FilterPanel
          filter={filter}
          facets={facets}
          labels={labels}
          resultCount={results.length}
          onChange={setFilter}
          onReset={resetInPanel}
        />
      </Sheet>

      {facets.places.length ? (
        <div className="flex flex-col gap-3">
          <span className={FIELD_LABEL}>{t('places')}</span>
          <ul className="-mx-6 flex [scrollbar-width:none] gap-2 overflow-x-auto px-6 pb-1 md:mx-0 md:flex-wrap md:overflow-visible md:px-0 md:pb-0">
            {facets.places.map((place) => {
              const active = filter.place === place.key
              return (
                <li key={place.key} className="shrink-0">
                  <button
                    type="button"
                    aria-pressed={active}
                    disabled={!active && place.matches === 0}
                    onClick={() =>
                      setFilter({
                        ...filter,
                        place: active ? undefined : place.key,
                        radius: active ? undefined : filter.radius,
                      })
                    }
                    className={cn(
                      'focus-visible:outline-primary inline-flex min-h-10 items-center gap-1.5 rounded-full border px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:border-neutral-200 disabled:text-neutral-400',
                      active
                        ? 'bg-foreground border-foreground text-white'
                        : 'border-foreground/70 hover:border-foreground bg-white',
                    )}
                  >
                    {place.label}
                    <span
                      className={cn(
                        'tabular-nums',
                        active ? 'text-white/70' : 'text-muted-foreground',
                      )}
                    >
                      {t('count', { count: place.matches })}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      ) : null}

      <div className="border-border flex flex-col gap-4 border-b pb-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p
            ref={resultsRef}
            tabIndex={-1}
            aria-live="polite"
            className="text-muted-foreground text-sm font-medium outline-none"
          >
            {t('results', { count: results.length })}
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <div role="group" aria-label={t('view.label')} className="border-border flex border">
              {(['list', 'map'] as const).map((view) => {
                const Icon = view === 'map' ? MapIcon : LayoutGrid
                const active = filter.view === view
                return (
                  <button
                    key={view}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFilter({ ...filter, view })}
                    className={cn(
                      'focus-visible:outline-primary inline-flex min-h-10 items-center gap-2 px-4 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2',
                      active ? 'bg-foreground text-white' : 'hover:bg-muted bg-white',
                    )}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                    {t(`view.${view}`)}
                  </button>
                )
              })}
            </div>
            {activeCount ? (
              <button
                type="button"
                onClick={reset}
                className="hover:text-primary inline-flex min-h-11 items-center gap-2 text-sm font-semibold"
              >
                <RotateCcw className="size-4" aria-hidden="true" />
                {t('reset')}
              </button>
            ) : null}
            <label className="flex items-center gap-3 text-sm font-semibold">
              {t('sort')}
              <select
                value={filter.sort}
                onChange={(event) => setFilter({ ...filter, sort: event.target.value as SortKey })}
                className={cn(FIELD, 'select-chevron w-auto pr-10 font-normal')}
              >
                {SORT_KEYS.map((key) => (
                  <option key={key} value={key}>
                    {t(`sortOptions.${key}`)}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
        <ActiveFilterChips chips={chips} onChange={changeAndRefocus} />
      </div>

      {results.length && filter.view === 'map' ? (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
          <ul
            data-estate-results
            // Below `lg` the list follows the map, so every listing — also one without a
            // map position — stays reachable without the map.
            className="flex flex-col gap-3 lg:max-h-[calc(100dvh-9rem)] lg:overflow-y-auto lg:pr-1"
          >
            {results.map((item) => (
              <li
                key={item.id}
                className="min-w-0"
                onPointerEnter={() => setHovered(item.id)}
                onPointerLeave={() => setHovered(undefined)}
                onFocus={() => setHovered(item.id)}
                onBlur={() => setHovered(undefined)}
              >
                {mapCards[item.id]}
              </li>
            ))}
          </ul>
          <div className="order-first h-[70dvh] lg:sticky lg:top-28 lg:order-none lg:h-[calc(100dvh-9rem)]">
            <PropertyMap
              items={results}
              places={places}
              cards={mapCards}
              locale={locale}
              // A hovered card that a filter change removed fires no `pointerleave`.
              highlightId={
                hovered && results.some((item) => item.id === hovered) ? hovered : undefined
              }
              onShowList={() => setFilter({ ...filter, view: 'list' })}
            />
          </div>
        </div>
      ) : results.length ? (
        <ul data-estate-results className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {results.map((item) => (
            <li key={item.id} className="min-w-0">
              {cards[item.id]}
            </li>
          ))}
        </ul>
      ) : (
        <div data-estate-state="no-match" className="border-border bg-muted/45 border p-7 md:p-10">
          <Search className="text-brand-700 size-6" aria-hidden="true" />
          <h3 className="mt-5 font-serif text-3xl font-medium tracking-[-0.02em]">
            {t('emptyTitle')}
          </h3>
          <p className="text-muted-foreground mt-3 max-w-[64ch] leading-relaxed">
            {t('emptyText')}
          </p>
          <div className="mt-6 flex flex-wrap gap-4">
            <button
              type="button"
              onClick={reset}
              className="border-foreground hover:bg-foreground inline-flex min-h-11 items-center gap-2 border px-5 text-[15px] font-semibold transition-colors hover:text-white"
            >
              <RotateCcw className="size-4" aria-hidden="true" />
              {t('reset')}
            </button>
            <Link
              href="/search-request"
              className="bg-primary hover:bg-primary/90 inline-flex min-h-11 items-center gap-2 px-5 text-[15px] font-semibold text-white transition-colors"
            >
              {t('searchRequest')}
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
