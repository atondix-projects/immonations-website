'use client'

import { useId, type ReactNode } from 'react'
import { cn } from '@/lib/utils'
import type { Range } from '@/lib/property-search/filter'
import type { OptionFacet } from '@/lib/property-search/facets'
import { labelOf } from './option-labels'

export const FIELD =
  'border-border focus-visible:outline-primary h-11 w-full min-w-0 border bg-white px-3 text-[15px] text-foreground focus-visible:outline-2 focus-visible:outline-offset-[-1px] disabled:cursor-not-allowed disabled:bg-neutral-100 disabled:text-neutral-400'

export const FIELD_LABEL = 'text-foreground mb-2 block text-sm font-semibold'

export function FilterSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="border-border border-t pt-6 first:border-t-0 first:pt-0">
      <legend className="float-left mb-4 w-full font-serif text-lg font-semibold">{title}</legend>
      <div className="clear-left">{children}</div>
    </fieldset>
  )
}

/** A checkbox list. Options that would leave nothing stay visible but disabled. */
export function CheckList({
  options,
  selected,
  labels,
  onToggle,
  columns = 2,
}: {
  options: readonly OptionFacet[]
  selected: readonly string[]
  labels: Readonly<Record<string, string>>
  onToggle: (key: string) => void
  columns?: 1 | 2
}) {
  return (
    <ul className={cn('grid gap-x-6 gap-y-1', columns === 2 && 'sm:grid-cols-2')}>
      {options.map((option) => {
        const checked = selected.includes(option.key)
        const disabled = !checked && option.count === 0
        return (
          <li key={option.key}>
            <label
              className={cn(
                'flex min-h-11 cursor-pointer items-center gap-3 text-[15px]',
                disabled && 'cursor-not-allowed text-neutral-400',
              )}
            >
              <input
                type="checkbox"
                className="accent-primary size-5 shrink-0"
                checked={checked}
                disabled={disabled}
                onChange={() => onToggle(option.key)}
              />
              <span className="min-w-0 flex-1">{labelOf(labels, option.key)}</span>
              <span className="text-muted-foreground text-xs tabular-nums">{option.count}</span>
            </label>
          </li>
        )
      })}
    </ul>
  )
}

/** Toggle buttons for small single- or multi-choice sets (Kaufen/Mieten, Badezimmer 2+). */
export function Segmented({
  options,
  isSelected,
  onSelect,
  label,
}: {
  options: readonly { key: string; label: string; disabled?: boolean }[]
  isSelected: (key: string) => boolean
  onSelect: (key: string) => void
  label: string
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((option) => {
        const active = isSelected(option.key)
        return (
          <button
            key={option.key}
            type="button"
            aria-pressed={active}
            disabled={option.disabled && !active}
            onClick={() => onSelect(option.key)}
            className={cn(
              'border-border focus-visible:outline-primary min-h-11 min-w-12 border px-4 text-sm font-semibold transition-colors focus-visible:outline-2 disabled:cursor-not-allowed disabled:text-neutral-400',
              active
                ? 'bg-foreground border-foreground text-white'
                : 'hover:border-foreground bg-white',
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}

function parseInput(value: string): number | undefined {
  // `type="number"` always reports a dot-decimal string, whatever the visitor's locale.
  const parsed = Number(value)
  return value.trim() && Number.isFinite(parsed) && parsed > 0 ? parsed : undefined
}

export function RangeInputs({
  value,
  onChange,
  unit,
  minLabel,
  maxLabel,
  bounds,
  step,
}: {
  value: Range
  onChange: (next: Range) => void
  unit?: string
  minLabel: string
  maxLabel: string
  bounds?: { min: number; max: number }
  step?: number
}) {
  const id = useId()
  const field = (key: 'min' | 'max', placeholder: string, label: string) => (
    <div className="relative min-w-0 flex-1">
      <label htmlFor={`${id}-${key}`} className="sr-only">
        {label}
      </label>
      <input
        id={`${id}-${key}`}
        type="number"
        inputMode="numeric"
        min={0}
        step={step}
        placeholder={placeholder}
        value={value[key] ?? ''}
        onChange={(event) => onChange({ ...value, [key]: parseInput(event.target.value) })}
        className={cn(FIELD, unit && 'pr-10', '[appearance:textfield]')}
      />
      {unit ? (
        <span className="text-muted-foreground pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm">
          {unit}
        </span>
      ) : null}
    </div>
  )
  return (
    <div className="flex items-center gap-3">
      {field('min', bounds ? String(Math.floor(bounds.min)) : minLabel, minLabel)}
      <span aria-hidden="true" className="text-muted-foreground">
        –
      </span>
      {field('max', bounds ? String(Math.ceil(bounds.max)) : maxLabel, maxLabel)}
    </div>
  )
}
