'use client'

import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, Check } from 'lucide-react'
import { useTranslations } from 'next-intl'
import type {
  PriceAtlasCategory,
  PriceAtlasCityId,
  PriceAtlasEntry,
  PriceAtlasGroup,
} from '@/lib/content/price-atlas'
import { cn } from '@/lib/utils'
import { optionsOf } from '@/lib/valuation/options'
import { AtlasValuationResult } from './atlas-valuation-result'
import { useAtlasValuation } from './atlas-valuation-context'
import { ATLAS_VALUATION_ID } from './atlas-valuation-id'

/**
 * Kurzbewertung unter dem Preisatlas.
 *
 * Vier Schritte ohne Kontaktdaten: Lage -> Objekt -> Details -> Ergebnis.
 * Rechengrundlage ist derselbe Datensatz wie der Atlas darüber. Die
 * ausführliche Einwertung übernimmt danach der Wizard auf `/bewertung`.
 */

const STEPS = ['location', 'property', 'details', 'result'] as const

const MIN_AREA = 15
const MAX_AREA = 2000

export type AtlasValuationDraft = {
  city: PriceAtlasCityId | ''
  district: string
  category: PriceAtlasCategory | ''
  area: string
  plotArea: string
  constructionYear: string
  condition: string
  energyClass: string
}

const EMPTY_DRAFT: AtlasValuationDraft = {
  city: '',
  district: '',
  category: '',
  area: '',
  plotArea: '',
  constructionYear: '',
  condition: '',
  energyClass: '',
}

const INPUT_CLASS =
  'border-input bg-neutral-0 focus:border-brand-700 min-h-12 w-full border px-4 text-base outline-none disabled:cursor-not-allowed disabled:bg-neutral-50 disabled:text-neutral-500 aria-[invalid=true]:border-destructive'

const PRIMARY_BUTTON =
  'bg-brand-700 hover:bg-brand-800 inline-flex min-h-12 items-center gap-2 px-6 text-sm font-semibold text-white transition-colors active:translate-y-px disabled:cursor-not-allowed disabled:opacity-45'

const SECONDARY_BUTTON =
  'inline-flex min-h-12 items-center gap-2 px-2 text-sm font-semibold text-neutral-700 underline underline-offset-4'

function digitsOnly(value: string, maxLength: number): string {
  return value.replace(/\D/g, '').slice(0, maxLength)
}

export function AtlasValuation({ groups }: { groups: readonly PriceAtlasGroup[] }) {
  const t = useTranslations('PriceAtlasPage.valuation')
  const options = useTranslations('ValuationWizard.options')
  const baseId = useId()
  const bridge = useAtlasValuation()
  const stepHeadingRef = useRef<HTMLParagraphElement>(null)

  const [open, setOpen] = useState(false)
  const [step, setStep] = useState(0)
  const [draft, setDraft] = useState<AtlasValuationDraft>(EMPTY_DRAFT)
  const [areaError, setAreaError] = useState(false)

  const cities = useMemo(() => {
    const seen = new Map<PriceAtlasCityId, string>()
    for (const group of groups) seen.set(group.city, group.cityName)
    return [...seen.entries()].map(([id, name]) => ({ id, name }))
  }, [groups])

  const districts = useMemo(() => {
    if (!draft.city) return []
    const names = groups
      .filter((group) => group.city === draft.city)
      .flatMap((group) => group.entries.map((entry) => entry.district))
    return [...new Set(names)].sort((a, b) => a.localeCompare(b, 'de'))
  }, [groups, draft.city])

  const entry: PriceAtlasEntry | null = useMemo(() => {
    const group = groups.find(
      (item) => item.city === draft.city && item.category === draft.category,
    )
    return group?.entries.find((item) => item.district === draft.district) ?? null
  }, [groups, draft.city, draft.category, draft.district])

  // Aufruf aus einer Atlaszeile: Lage und Objektart stehen fest, weiter bei den
  // Details. State wird während des Renderns angepasst (kein Effekt), das
  // Scrollen übernimmt der Provider im Klick-Handler.
  const request = bridge?.request ?? null
  const [handledNonce, setHandledNonce] = useState(0)
  if (request && request.nonce !== handledNonce) {
    setHandledNonce(request.nonce)
    setDraft((current) => ({
      ...current,
      city: request.city,
      district: request.district,
      category: request.category,
    }))
    setOpen(true)
    setStep(2)
    setAreaError(false)
  }

  // Fokus beim Schrittwechsel auf die Schrittüberschrift — nicht beim ersten Rendern.
  const hasInteracted = useRef(false)
  useEffect(() => {
    if (!hasInteracted.current) {
      hasInteracted.current = true
      return
    }
    if (open) stepHeadingRef.current?.focus({ preventScroll: true })
  }, [step, open])

  const update = (patch: Partial<AtlasValuationDraft>) =>
    setDraft((current) => ({ ...current, ...patch }))

  const stepId = STEPS[step] ?? 'location'
  const canContinue =
    stepId === 'location'
      ? Boolean(draft.city && draft.district)
      : stepId === 'property'
        ? Boolean(draft.category)
        : true

  function next() {
    if (stepId === 'details') {
      const area = Number(draft.area)
      if (!Number.isFinite(area) || area < MIN_AREA || area > MAX_AREA) {
        setAreaError(true)
        document.getElementById(`${baseId}-area`)?.focus()
        return
      }
    }
    setAreaError(false)
    setStep((current) => Math.min(current + 1, STEPS.length - 1))
  }

  const fieldId = (name: string) => `${baseId}-${name}`

  return (
    <section id={ATLAS_VALUATION_ID} aria-labelledby={fieldId('title')} className="scroll-mt-28">
      <div className="bg-neutral-900 text-white">
        <div className="flex flex-col items-start justify-between gap-7 p-7 md:flex-row md:items-center md:p-10">
          <div>
            <p className="text-brand-300 text-[11px] font-semibold tracking-[0.22em] uppercase">
              {t('eyebrow')}
            </p>
            <h2
              id={fieldId('title')}
              className="mt-3 max-w-[22ch] font-serif text-[1.9rem] leading-[1.08] font-medium tracking-[-0.025em] text-balance md:text-[2.4rem]"
            >
              {t('title')}
            </h2>
            <p className="mt-3 max-w-[54ch] text-[15px] leading-[1.7] text-neutral-300">
              {t('lede')} <span className="text-brand-300 font-semibold">{t('ledeFree')}</span>
            </p>
            {/* Immer im DOM, auch bei geschlossenem Panel: die Herleitung ist
                Antworttext für Such- und Antwortmaschinen (CLAUDE.md §8). */}
            <p className="mt-3 max-w-[64ch] text-[13px] leading-[1.65] text-neutral-400">
              {t('method')}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setOpen((current) => !current)
              if (!open) setStep(0)
            }}
            aria-expanded={open}
            aria-controls={fieldId('panel')}
            className="bg-brand-600 hover:bg-brand-500 inline-flex min-h-12 w-full shrink-0 items-center justify-center gap-2 px-7 text-sm font-semibold text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:translate-y-px md:w-auto"
          >
            {open ? t('close') : t('open')}
            {open ? null : <ArrowRight className="size-4" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {open ? (
        <div
          id={fieldId('panel')}
          className="border-border bg-neutral-0 border border-t-0 p-5 sm:p-7 md:p-10"
        >
          <ol
            className="flex flex-wrap items-center gap-x-3 gap-y-2"
            aria-label={t('progressLabel')}
          >
            {STEPS.map((id, index) => {
              const done = index < step
              const active = index === step
              return (
                <li
                  key={id}
                  aria-current={active ? 'step' : undefined}
                  className={cn(
                    'flex items-center gap-2 text-[12.5px] font-semibold',
                    active || done ? 'text-foreground' : 'text-muted-foreground',
                  )}
                >
                  <span
                    className={cn(
                      'grid size-6 place-items-center text-[11px] tabular-nums',
                      active && 'bg-brand-700 text-white',
                      done && 'bg-brand-500 text-white',
                      !active && !done && 'bg-neutral-100 text-neutral-600',
                    )}
                    aria-hidden="true"
                  >
                    {done ? <Check className="size-3.5" strokeWidth={2.5} /> : index + 1}
                  </span>
                  {t(`steps.${id}`)}
                  {index < STEPS.length - 1 ? (
                    <span className="bg-border ml-1 hidden h-px w-5 sm:block" aria-hidden="true" />
                  ) : null}
                </li>
              )
            })}
          </ol>

          <p ref={stepHeadingRef} tabIndex={-1} className="sr-only" aria-live="polite">
            {t('stepAnnouncement', {
              current: step + 1,
              total: STEPS.length,
              step: t(`steps.${stepId}`),
            })}
          </p>

          <div className="mt-8 max-w-[720px]">
            {stepId === 'location' ? (
              <div className="grid gap-5 sm:grid-cols-2">
                <SelectField id={fieldId('city')} label={t('fields.city')}>
                  <select
                    id={fieldId('city')}
                    value={draft.city}
                    onChange={(event) =>
                      update({ city: event.target.value as PriceAtlasCityId, district: '' })
                    }
                    className={INPUT_CLASS}
                  >
                    <option value="">{t('choose')}</option>
                    {cities.map((city) => (
                      <option key={city.id} value={city.id}>
                        {city.name}
                      </option>
                    ))}
                  </select>
                </SelectField>
                <SelectField id={fieldId('district')} label={t('fields.district')}>
                  <select
                    id={fieldId('district')}
                    value={draft.district}
                    disabled={!draft.city}
                    onChange={(event) => update({ district: event.target.value })}
                    className={INPUT_CLASS}
                  >
                    <option value="">{draft.city ? t('choose') : t('chooseCityFirst')}</option>
                    {districts.map((district) => (
                      <option key={district} value={district}>
                        {district}
                      </option>
                    ))}
                  </select>
                </SelectField>
              </div>
            ) : null}

            {stepId === 'property' ? (
              <fieldset>
                <legend className="text-sm font-semibold">{t('fields.category')}</legend>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {(['apartment', 'house'] as const).map((value) => (
                    <label key={value} className="cursor-pointer">
                      <input
                        type="radio"
                        name={fieldId('category')}
                        value={value}
                        checked={draft.category === value}
                        onChange={() => update({ category: value })}
                        className="peer sr-only"
                      />
                      <span
                        className={cn(
                          'peer-focus-visible:outline-brand-700 flex min-h-12 items-center justify-center border px-4 py-2 text-sm font-semibold transition-[background-color,border-color,color] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2',
                          draft.category === value
                            ? 'border-brand-700 bg-brand-700 text-white'
                            : 'bg-neutral-0 border-neutral-200 text-neutral-900 hover:border-neutral-500',
                        )}
                      >
                        {t(`category.${value}`)}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
            ) : null}

            {stepId === 'details' ? (
              <div className="grid gap-5 sm:grid-cols-2">
                <NumberField
                  id={fieldId('area')}
                  label={t('fields.area')}
                  unit={t('units.sqm')}
                  placeholder={t('placeholders.area')}
                  value={draft.area}
                  onChange={(value) => {
                    update({ area: digitsOnly(value, 4) })
                    setAreaError(false)
                  }}
                  error={areaError ? t('errors.area', { min: MIN_AREA, max: MAX_AREA }) : null}
                />
                {draft.category === 'house' ? (
                  <NumberField
                    id={fieldId('plot')}
                    label={t('fields.plotArea')}
                    optional={t('optional')}
                    unit={t('units.sqm')}
                    placeholder={t('placeholders.plotArea')}
                    value={draft.plotArea}
                    onChange={(value) => update({ plotArea: digitsOnly(value, 6) })}
                  />
                ) : null}
                <NumberField
                  id={fieldId('year')}
                  label={t('fields.constructionYear')}
                  optional={t('optional')}
                  placeholder={t('placeholders.constructionYear')}
                  value={draft.constructionYear}
                  onChange={(value) => update({ constructionYear: digitsOnly(value, 4) })}
                />
                <SelectField
                  id={fieldId('condition')}
                  label={t('fields.condition')}
                  optional={t('optional')}
                >
                  <select
                    id={fieldId('condition')}
                    value={draft.condition}
                    onChange={(event) => update({ condition: event.target.value })}
                    className={INPUT_CLASS}
                  >
                    <option value="">{t('choose')}</option>
                    {optionsOf('condition').map((value) => (
                      <option key={value} value={value}>
                        {options(`condition.${value}`)}
                      </option>
                    ))}
                  </select>
                </SelectField>
                <SelectField
                  id={fieldId('energy')}
                  label={t('fields.energyClass')}
                  optional={t('optional')}
                  hint={t('hints.energyClass')}
                >
                  <select
                    id={fieldId('energy')}
                    value={draft.energyClass}
                    onChange={(event) => update({ energyClass: event.target.value })}
                    className={INPUT_CLASS}
                  >
                    <option value="">{t('choose')}</option>
                    {optionsOf('energyClass').map((value) => (
                      <option key={value} value={value}>
                        {options(`energyClass.${value}`)}
                      </option>
                    ))}
                  </select>
                </SelectField>
              </div>
            ) : null}
          </div>

          {stepId === 'result' ? (
            <div className="mt-8">
              <AtlasValuationResult draft={draft} entry={entry} />
            </div>
          ) : null}

          <div className="mt-9 flex flex-wrap items-center justify-between gap-3 border-t border-neutral-200 pt-5">
            {step > 0 ? (
              <button type="button" onClick={() => setStep(step - 1)} className={SECONDARY_BUTTON}>
                <ArrowLeft className="size-4" aria-hidden="true" />
                {stepId === 'result' ? t('edit') : t('back')}
              </button>
            ) : (
              <span />
            )}
            {stepId !== 'result' ? (
              <button
                type="button"
                onClick={next}
                disabled={!canContinue}
                className={PRIMARY_BUTTON}
              >
                {stepId === 'details' ? t('showResult') : t('next')}
                <ArrowRight className="size-4" aria-hidden="true" />
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
    </section>
  )
}

function FieldLabel({ id, label, optional }: { id: string; label: string; optional?: string }) {
  return (
    <label htmlFor={id} className="text-sm font-semibold">
      {label}
      {optional ? (
        <span className="text-muted-foreground ml-2 text-xs font-normal">{optional}</span>
      ) : null}
    </label>
  )
}

function SelectField({
  id,
  label,
  optional,
  hint,
  children,
}: {
  id: string
  label: string
  optional?: string
  hint?: string
  children: ReactNode
}) {
  return (
    <div className="flex flex-col gap-2">
      <FieldLabel id={id} label={label} optional={optional} />
      {children}
      {hint ? <p className="text-muted-foreground text-xs leading-relaxed">{hint}</p> : null}
    </div>
  )
}

function NumberField({
  id,
  label,
  optional,
  unit,
  placeholder,
  value,
  onChange,
  error = null,
}: {
  id: string
  label: string
  optional?: string
  unit?: string
  placeholder: string
  value: string
  onChange: (value: string) => void
  error?: string | null
}) {
  const errorId = `${id}-error`
  return (
    <div className="flex flex-col gap-2">
      <FieldLabel id={id} label={label} optional={optional} />
      <span className="relative block">
        <input
          id={id}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          value={value}
          placeholder={placeholder}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          onChange={(event) => onChange(event.target.value)}
          className={cn(INPUT_CLASS, unit && 'pr-14')}
        />
        {unit ? (
          <span
            className="text-muted-foreground pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-sm"
            aria-hidden="true"
          >
            {unit}
          </span>
        ) : null}
      </span>
      {error ? (
        <p id={errorId} role="alert" className="text-destructive text-sm font-semibold">
          {error}
        </p>
      ) : null}
    </div>
  )
}
