'use client'

import { Info } from 'lucide-react'
import { useFormatter, useTranslations } from 'next-intl'
import type { ValuationEstimate } from '@/lib/valuation/estimate'
import type { PropertyTypeId } from '@/lib/valuation/types'

/**
 * Ergebnis-Spanne mit Mittelwert und Einordnung — oder, wo der Preisatlas
 * keine Grundlage hat, die ehrliche Begründung, warum es keine Zahl gibt.
 * Die Spanne steht vor dem Kontaktformular und hängt nicht davon ab.
 */
export function ValuationResult({
  estimate,
  propertyType,
  district,
}: {
  estimate: ValuationEstimate
  propertyType: PropertyTypeId | null
  district: string
}) {
  const t = useTranslations('ValuationWizard.result')
  const typeT = useTranslations('ValuationWizard.propertyTypes')
  const format = useFormatter()

  if (estimate.kind === 'unavailable') {
    return (
      <div className="border-brand-600 bg-brand-50/60 border-l-2 p-5 md:p-6">
        <h4 className="text-brand-800 font-serif text-xl leading-tight font-medium">
          {t('unavailableTitle')}
        </h4>
        <p className="text-foreground/85 mt-2 max-w-[64ch] text-[14.5px] leading-[1.65]">
          {t(`unavailable.${estimate.reason}`, { district })}
        </p>
      </div>
    )
  }

  const euro = (value: number) =>
    format.number(value, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 })
  const perSqm = (value: number) => t('perSqm', { value: format.number(value) })

  const cells = [
    { key: 'low', value: estimate.low, sqm: estimate.perSqmLow, emphasis: false },
    { key: 'mid', value: estimate.mid, sqm: estimate.perSqmMid, emphasis: true },
    { key: 'high', value: estimate.high, sqm: estimate.perSqmHigh, emphasis: false },
  ] as const

  return (
    <div>
      <p className="text-muted-foreground text-sm">
        {t('context', {
          district: estimate.district,
          city: estimate.cityName,
          category: propertyType ? typeT(propertyType) : '',
          area: format.number(estimate.area),
        })}
      </p>
      <h4 className="mt-2 font-serif text-[1.6rem] leading-tight font-medium tracking-[-0.02em]">
        {t('title')}
      </h4>

      <dl className="mt-5 grid gap-px border border-neutral-900/10 bg-neutral-900/10 sm:grid-cols-[1fr_1.15fr_1fr]">
        {cells.map((cell) => (
          <div
            key={cell.key}
            className={cell.emphasis ? 'bg-brand-50 p-4 md:p-5' : 'bg-neutral-0 p-4 md:p-5'}
          >
            <dt className="text-muted-foreground text-[10.5px] font-semibold tracking-[0.14em] uppercase">
              {t(`labels.${cell.key}`)}
            </dt>
            <dd
              className={
                cell.emphasis
                  ? 'text-brand-800 mt-2 font-serif text-[1.7rem] leading-none font-medium tracking-[-0.025em] tabular-nums'
                  : 'mt-2 font-serif text-[1.35rem] leading-none font-medium tracking-[-0.025em] tabular-nums'
              }
            >
              {euro(cell.value)}
            </dd>
            <dd className="text-muted-foreground mt-2 text-xs tabular-nums">{perSqm(cell.sqm)}</dd>
          </div>
        ))}
      </dl>

      <p className="text-muted-foreground mt-3 text-xs leading-relaxed">
        {t('basis', { district: estimate.district })}
      </p>

      {!estimate.reliable ? (
        <p className="border-border bg-muted/50 mt-4 flex items-start gap-2 border p-4 text-sm leading-relaxed">
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {t('thinData', { district: estimate.district })}
        </p>
      ) : null}

      <p className="border-brand-600 text-foreground/85 mt-5 border-l-2 pl-4 text-[13.5px] leading-[1.7] text-pretty">
        <strong className="text-foreground font-semibold">{t('disclaimerLead')}</strong>{' '}
        {t('disclaimer')}
      </p>
    </div>
  )
}
