'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import { useTranslations } from 'next-intl'
import { fieldsForStep } from '@/lib/valuation/steps'
import { OTHER_CITY, listAtlasCities, listDistricts } from '@/lib/valuation/location'
import type { AnswerValue, Answers } from '@/lib/valuation/types'
import { textAnswer } from '@/lib/valuation/types'
import type { FieldErrors } from '@/lib/valuation/validation'
import { ValuationField } from './valuation-field'

/**
 * Schritt „Lage“: Stadt und Stadtteil aus dem Preisatlas. „Anderer Ort“
 * öffnet PLZ und Ort als Freitext — die Anfrage geht nie verloren, sie bekommt
 * dann nur keine Online-Spanne.
 */

const SELECT_CLASS =
  'select-chevron border-input bg-neutral-0 focus:border-brand-700 min-h-12 w-full border px-4 pr-11 text-base outline-none disabled:cursor-not-allowed disabled:bg-neutral-50 disabled:text-neutral-500 aria-[invalid=true]:border-destructive'

const CITIES = listAtlasCities()

type Props = {
  answers: Answers
  errors: FieldErrors
  onChange: (fieldId: string, value: AnswerValue) => void
}

export function ValuationLocationStep({ answers, errors, onChange }: Props) {
  const t = useTranslations('ValuationWizard')
  const city = textAnswer(answers, 'atlasCity')
  const isOther = city === OTHER_CITY
  const districts = listDistricts(city)
  const otherFields = fieldsForStep('location', null, answers)
  const citySelect = useRef<HTMLSelectElement>(null)
  const districtSelect = useRef<HTMLSelectElement>(null)

  // Wer bei direktem Aufruf schon vor der Hydration eine Stadt wählt, sieht sie zwar im
  // Feld, React kennt sie aber nicht — beim nächsten Rendern spränge sie zurück.
  useEffect(() => {
    const pickedCity = citySelect.current?.value ?? ''
    if (!pickedCity || pickedCity === city) return
    onChange('atlasCity', pickedCity)
    const pickedDistrict = districtSelect.current?.value ?? ''
    if (listDistricts(pickedCity).includes(pickedDistrict)) onChange('district', pickedDistrict)
    // Nur beim Mount: danach ist das Feld gesteuert.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="grid gap-6 sm:grid-cols-2">
      <SelectField id="vw-atlasCity" label={t('location.city')} error={errors.atlasCity}>
        <select
          ref={citySelect}
          id="vw-atlasCity"
          value={city}
          aria-invalid={errors.atlasCity ? true : undefined}
          aria-describedby={errors.atlasCity ? 'vw-atlasCity-error' : undefined}
          onChange={(event) => {
            onChange('atlasCity', event.target.value)
            onChange('district', '')
          }}
          className={SELECT_CLASS}
        >
          <option value="">{t('location.choose')}</option>
          {CITIES.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
          <option value={OTHER_CITY}>{t('location.otherCity')}</option>
        </select>
      </SelectField>

      {isOther ? null : (
        <SelectField id="vw-district" label={t('location.district')} error={errors.district}>
          <select
            ref={districtSelect}
            id="vw-district"
            value={textAnswer(answers, 'district')}
            disabled={!city}
            aria-invalid={errors.district ? true : undefined}
            aria-describedby={errors.district ? 'vw-district-error' : undefined}
            onChange={(event) => onChange('district', event.target.value)}
            className={SELECT_CLASS}
          >
            <option value="">{city ? t('location.choose') : t('location.chooseCityFirst')}</option>
            {districts.map((district) => (
              <option key={district} value={district}>
                {district}
              </option>
            ))}
          </select>
        </SelectField>
      )}

      {isOther ? (
        <>
          <p className="text-muted-foreground text-sm leading-relaxed sm:col-span-2">
            {t('location.otherNote')}
          </p>
          {otherFields.map((field) => (
            <div key={field.id} className="sm:col-span-1">
              <ValuationField
                field={field}
                value={answers[field.id]}
                error={errors[field.id]}
                onChange={(value) => onChange(field.id, value)}
              />
            </div>
          ))}
        </>
      ) : null}
    </div>
  )
}

function SelectField({
  id,
  label,
  error,
  children,
}: {
  id: string
  label: string
  error?: string
  children: ReactNode
}) {
  const t = useTranslations('ValuationWizard')

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-destructive text-sm font-semibold">
          {t(`errors.${error}`)}
        </p>
      ) : null}
    </div>
  )
}
