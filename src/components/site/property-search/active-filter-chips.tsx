'use client'

import { X } from 'lucide-react'
import { useTranslations } from 'next-intl'
import type { EstateFilter, Range } from '@/lib/property-search/filter'
import type { SearchPlace } from '@/lib/property-search/model'
import { labelOf, type OptionLabels } from './option-labels'

type Chip = { readonly id: string; readonly label: string; readonly next: EstateFilter }

const LIST_LABELS = {
  marketing: 'marketing',
  usage: 'usage',
  type: 'type',
  subtype: 'subtype',
  condition: 'condition',
  features: 'feature',
  media: 'media',
} as const satisfies Partial<Record<keyof EstateFilter, keyof OptionLabels>>

export function useFilterChips(
  filter: EstateFilter,
  labels: OptionLabels,
  places: readonly SearchPlace[],
  locale: string,
): Chip[] {
  const t = useTranslations('PropertySearch.ui')
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 })
  const euro = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  })

  const rangeText = (range: Range, format: (value: number) => string) => {
    if (range.min !== undefined && range.max !== undefined)
      return t('rangeBetween', { min: format(range.min), max: format(range.max) })
    if (range.min !== undefined) return t('rangeFrom', { value: format(range.min) })
    return t('rangeTo', { value: format(range.max ?? 0) })
  }

  const chips: Chip[] = []
  if (filter.q)
    chips.push({
      id: 'q',
      label: t('queryChip', { q: filter.q }),
      next: { ...filter, q: undefined },
    })
  if (filter.place) {
    const place = places.find((entry) => entry.key === filter.place)?.label ?? filter.place
    chips.push({
      id: 'place',
      label: filter.radius ? t('radiusChip', { place, km: filter.radius }) : place,
      next: { ...filter, place: undefined, radius: undefined },
    })
  }
  for (const [key, group] of Object.entries(LIST_LABELS) as [
    keyof typeof LIST_LABELS,
    keyof OptionLabels,
  ][]) {
    for (const value of filter[key]) {
      chips.push({
        id: `${key}:${value}`,
        label: labelOf(labels[group], value),
        next: { ...filter, [key]: filter[key].filter((entry: string) => entry !== value) },
      })
    }
  }
  for (const value of filter.energy) {
    chips.push({
      id: `energy:${value}`,
      label: `${t('sections.energy')} ${value}`,
      next: { ...filter, energy: filter.energy.filter((entry) => entry !== value) },
    })
  }
  const ranges = [
    ['price', (value: number) => euro.format(value)],
    ['area', (value: number) => `${number.format(value)} m²`],
    ['plot', (value: number) => `${number.format(value)} m²`],
    ['rooms', (value: number) => number.format(value)],
    ['year', (value: number) => String(value)],
  ] as const
  for (const [key, format] of ranges) {
    const range = filter[key]
    if (range.min === undefined && range.max === undefined) continue
    chips.push({
      id: key,
      label: t('rangeChip', { label: t(`sections.${key}`), value: rangeText(range, format) }),
      next: { ...filter, [key]: {} },
    })
  }
  if (filter.bathroomsMin)
    chips.push({
      id: 'bathrooms',
      label: `${t('sections.bathrooms')} ${t('bathroomsMin', { count: filter.bathroomsMin })}`,
      next: { ...filter, bathroomsMin: undefined },
    })
  if (filter.commissionFree)
    chips.push({
      id: 'commission',
      label: t('commissionFree'),
      next: { ...filter, commissionFree: false },
    })
  if (filter.hideReserved)
    chips.push({
      id: 'reserved',
      label: t('reservedHidden'),
      next: { ...filter, hideReserved: false },
    })
  return chips
}

export function ActiveFilterChips({
  chips,
  onChange,
}: {
  chips: readonly Chip[]
  onChange: (next: EstateFilter) => void
}) {
  const t = useTranslations('PropertySearch.ui')
  if (chips.length === 0) return null
  return (
    <ul aria-label={t('activeFilters')} className="flex flex-wrap gap-2">
      {chips.map((chip) => (
        <li key={chip.id}>
          <button
            type="button"
            onClick={() => onChange(chip.next)}
            aria-label={t('removeFilter', { label: chip.label })}
            className="border-foreground hover:bg-foreground focus-visible:outline-primary inline-flex min-h-9 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            {chip.label}
            <X className="size-3.5" aria-hidden="true" />
          </button>
        </li>
      ))}
    </ul>
  )
}
