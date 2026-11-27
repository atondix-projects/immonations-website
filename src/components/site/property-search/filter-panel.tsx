'use client'

import { X } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import {
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import type { SearchFacets } from '@/lib/property-search/facets'
import type { EstateFilter } from '@/lib/property-search/filter'
import { CheckList, FilterSection, RangeInputs, Segmented } from './filter-controls'
import { labelOf, type OptionLabels } from './option-labels'

type ListKey =
  'marketing' | 'usage' | 'type' | 'subtype' | 'condition' | 'energy' | 'features' | 'media'

function toggle(values: readonly string[], key: string) {
  return values.includes(key) ? values.filter((value) => value !== key) : [...values, key]
}

export function FilterPanel({
  filter,
  facets,
  labels,
  resultCount,
  onChange,
  onReset,
}: {
  filter: EstateFilter
  facets: SearchFacets
  labels: OptionLabels
  resultCount: number
  onChange: (next: EstateFilter) => void
  onReset: () => void
}) {
  const t = useTranslations('PropertySearch.ui')
  const toggleIn = (key: ListKey) => (value: string) =>
    onChange({ ...filter, [key]: toggle(filter[key], value) })
  const rangeProps = { minLabel: t('min'), maxLabel: t('max') }
  const showMore = facets.commissionFree !== undefined || facets.hideReserved !== undefined

  return (
    <SheetContent
      side="right"
      className="w-full gap-0 data-[side=right]:sm:max-w-lg"
      showCloseButton={false}
    >
      {/* Own close button: the registry one is labelled "Close" in every locale. */}
      <SheetClose
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            className="absolute top-3 right-3"
            aria-label={t('close')}
          />
        }
      >
        <X aria-hidden="true" />
      </SheetClose>
      <SheetHeader className="border-border border-b px-6 py-5">
        <SheetTitle className="font-serif text-2xl font-semibold">{t('panelTitle')}</SheetTitle>
        <SheetDescription>{t('panelDescription')}</SheetDescription>
      </SheetHeader>

      <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6">
        {facets.marketing.length ? (
          <FilterSection title={t('sections.marketing')}>
            <Segmented
              label={t('sections.marketing')}
              options={facets.marketing.map((option) => ({
                key: option.key,
                label: labelOf(labels.marketing, option.key),
                disabled: option.count === 0,
              }))}
              isSelected={(key) => filter.marketing.includes(key)}
              onSelect={toggleIn('marketing')}
            />
          </FilterSection>
        ) : null}

        {facets.usage.length ? (
          <FilterSection title={t('sections.usage')}>
            <CheckList
              options={facets.usage}
              selected={filter.usage}
              labels={labels.usage}
              onToggle={toggleIn('usage')}
            />
          </FilterSection>
        ) : null}

        {facets.type.length ? (
          <FilterSection title={t('sections.type')}>
            <CheckList
              options={facets.type}
              selected={filter.type}
              labels={labels.type}
              onToggle={toggleIn('type')}
            />
          </FilterSection>
        ) : null}

        {facets.subtype.length ? (
          <FilterSection title={t('sections.subtype')}>
            <CheckList
              options={facets.subtype}
              selected={filter.subtype}
              labels={labels.subtype}
              onToggle={toggleIn('subtype')}
            />
          </FilterSection>
        ) : null}

        {facets.price ? (
          <FilterSection title={t('sections.price')}>
            <RangeInputs
              {...rangeProps}
              unit="€"
              step={facets.priceIsRent ? 50 : 10_000}
              bounds={facets.price}
              value={filter.price}
              onChange={(price) => onChange({ ...filter, price })}
            />
          </FilterSection>
        ) : null}

        {facets.area ? (
          <FilterSection title={t('sections.area')}>
            <RangeInputs
              {...rangeProps}
              unit="m²"
              bounds={facets.area}
              value={filter.area}
              onChange={(area) => onChange({ ...filter, area })}
            />
          </FilterSection>
        ) : null}

        {facets.plot ? (
          <FilterSection title={t('sections.plot')}>
            <RangeInputs
              {...rangeProps}
              unit="m²"
              bounds={facets.plot}
              value={filter.plot}
              onChange={(plot) => onChange({ ...filter, plot })}
            />
          </FilterSection>
        ) : null}

        {facets.rooms ? (
          <FilterSection title={t('sections.rooms')}>
            <RangeInputs
              {...rangeProps}
              step={0.5}
              bounds={facets.rooms}
              value={filter.rooms}
              onChange={(rooms) => onChange({ ...filter, rooms })}
            />
          </FilterSection>
        ) : null}

        {facets.bathrooms.length ? (
          <FilterSection title={t('sections.bathrooms')}>
            <Segmented
              label={t('sections.bathrooms')}
              options={[
                { key: 'any', label: t('any') },
                ...facets.bathrooms.map((option) => ({
                  key: option.key,
                  label: t('bathroomsMin', { count: Number(option.key) }),
                  disabled: option.count === 0,
                })),
              ]}
              isSelected={(key) =>
                key === 'any' ? !filter.bathroomsMin : String(filter.bathroomsMin) === key
              }
              onSelect={(key) =>
                onChange({ ...filter, bathroomsMin: key === 'any' ? undefined : Number(key) })
              }
            />
          </FilterSection>
        ) : null}

        {facets.year ? (
          <FilterSection title={t('sections.year')}>
            <RangeInputs
              {...rangeProps}
              bounds={facets.year}
              value={filter.year}
              onChange={(year) => onChange({ ...filter, year })}
            />
          </FilterSection>
        ) : null}

        {facets.condition.length ? (
          <FilterSection title={t('sections.condition')}>
            <CheckList
              options={facets.condition}
              selected={filter.condition}
              labels={labels.condition}
              onToggle={toggleIn('condition')}
            />
          </FilterSection>
        ) : null}

        {facets.features.length ? (
          <FilterSection title={t('sections.features')}>
            <CheckList
              options={facets.features}
              selected={filter.features}
              labels={labels.feature}
              onToggle={toggleIn('features')}
            />
          </FilterSection>
        ) : null}

        {facets.energy.length ? (
          <FilterSection title={t('sections.energy')}>
            <Segmented
              label={t('sections.energy')}
              options={facets.energy.map((option) => ({
                key: option.key,
                label: option.key,
                disabled: option.count === 0,
              }))}
              isSelected={(key) => filter.energy.includes(key)}
              onSelect={toggleIn('energy')}
            />
          </FilterSection>
        ) : null}

        {facets.media.length ? (
          <FilterSection title={t('sections.media')}>
            <CheckList
              options={facets.media}
              selected={filter.media}
              labels={labels.media}
              onToggle={toggleIn('media')}
              columns={1}
            />
          </FilterSection>
        ) : null}

        {showMore ? (
          <FilterSection title={t('sections.more')}>
            <div className="flex flex-col">
              {facets.commissionFree !== undefined ? (
                <label className="flex min-h-11 cursor-pointer items-center gap-3 text-[15px]">
                  <input
                    type="checkbox"
                    className="accent-primary size-5"
                    checked={filter.commissionFree}
                    onChange={() => onChange({ ...filter, commissionFree: !filter.commissionFree })}
                  />
                  {t('commissionFree')}
                </label>
              ) : null}
              {facets.hideReserved !== undefined ? (
                <label className="flex min-h-11 cursor-pointer items-center gap-3 text-[15px]">
                  <input
                    type="checkbox"
                    className="accent-primary size-5"
                    checked={filter.hideReserved}
                    onChange={() => onChange({ ...filter, hideReserved: !filter.hideReserved })}
                  />
                  {t('hideReserved')}
                </label>
              ) : null}
            </div>
          </FilterSection>
        ) : null}
      </div>

      <SheetFooter className="border-border flex-row items-center justify-between gap-3 border-t px-6 py-4">
        {/* The page behind a modal is hidden from assistive tech, so announce here. */}
        <span aria-live="polite" className="sr-only">
          {t('results', { count: resultCount })}
        </span>
        <Button type="button" variant="ghost" onClick={onReset}>
          {t('reset')}
        </Button>
        <SheetClose
          render={
            <button
              type="button"
              className="bg-primary hover:bg-primary/90 focus-visible:outline-primary inline-flex min-h-11 items-center px-6 text-[15px] font-semibold text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
            />
          }
        >
          {t('showResults', { count: resultCount })}
        </SheetClose>
      </SheetFooter>
    </SheetContent>
  )
}
