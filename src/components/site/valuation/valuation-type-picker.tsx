'use client'

import { Home } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { cn } from '@/lib/utils'
import { PROPERTY_TYPE_IDS, type PropertyTypeId } from '@/lib/valuation/types'

/** Objektart als Kachelwahl — erste Angabe im Schritt „Objekt“. */
export function ValuationTypePicker({
  value,
  error,
  onChange,
}: {
  value: PropertyTypeId | null
  error: boolean
  onChange: (id: PropertyTypeId) => void
}) {
  const t = useTranslations('ValuationWizard')

  return (
    <fieldset aria-describedby={error ? 'vw-propertyType-error' : undefined}>
      <legend className="text-sm font-semibold">{t('propertyTypeLabel')}</legend>
      {/* Drei Spalten erst ab xl: bei iPad-Querformat schnitte „Mehrfamilienhaus“ sonst ab. */}
      <div className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
        {PROPERTY_TYPE_IDS.map((id) => {
          const selected = value === id

          return (
            <label key={id} className="cursor-pointer">
              <input
                type="radio"
                name="vw-propertyType"
                value={id}
                checked={selected}
                onChange={() => onChange(id)}
                className="peer sr-only"
              />
              <span
                className={cn(
                  'peer-focus-visible:outline-brand-700 flex min-h-12 min-w-0 items-center gap-3 border px-4 py-2 text-sm font-semibold break-words transition-[background-color,border-color,color] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2',
                  selected
                    ? 'border-brand-700 bg-brand-700 text-white'
                    : cn(
                        'bg-neutral-0 text-neutral-900 hover:border-neutral-500',
                        error ? 'border-destructive' : 'border-neutral-200',
                      ),
                )}
              >
                <Home className="size-4 shrink-0" aria-hidden="true" />
                {t(`propertyTypes.${id}`)}
              </span>
            </label>
          )
        })}
      </div>
      {error ? (
        <p
          id="vw-propertyType-error"
          role="alert"
          className="text-destructive mt-3 text-sm font-semibold"
        >
          {t('errors.required')}
        </p>
      ) : null}
    </fieldset>
  )
}
