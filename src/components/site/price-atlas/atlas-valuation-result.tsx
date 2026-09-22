'use client'

import { ArrowRight, Info } from 'lucide-react'
import { useFormatter, useTranslations } from 'next-intl'
import { useRouter } from '@/i18n/navigation'
import { CITY_NAMES, type PriceAtlasEntry } from '@/lib/content/price-atlas'
import { estimateDistrictValue } from '@/lib/valuation/district-estimate'
import { toSeedQuery } from '@/lib/valuation/seed'
import type { AtlasValuationDraft } from './atlas-valuation'

/**
 * Ergebnis der Kurzbewertung: Spanne mit Mittelwert, Einordnung und der
 * Übergabe an die ausführliche Einwertung. Die Angaben reisen als geprüfte
 * Query-Parameter mit, der Wizard fragt dort nur noch, was fehlt.
 */
export function AtlasValuationResult({
  draft,
  entry,
}: {
  draft: AtlasValuationDraft
  entry: PriceAtlasEntry | null
}) {
  const t = useTranslations('PriceAtlasPage.valuation.result')
  const categoryT = useTranslations('PriceAtlasPage.valuation.category')
  const options = useTranslations('ValuationWizard.options')
  const format = useFormatter()
  const router = useRouter()

  const area = Number(draft.area)
  const estimate = entry
    ? estimateDistrictValue(entry, {
        area,
        condition: draft.condition,
        energyClass: draft.energyClass,
      })
    : null

  if (!entry || !estimate || !draft.category) {
    return <p className="text-muted-foreground text-[15px] leading-relaxed">{t('unavailable')}</p>
  }

  const euro = (value: number) =>
    format.number(value, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 })
  const perSqm = (value: number) => t('perSqm', { value: format.number(value) })

  function handOver() {
    if (!entry || !draft.category) return
    router.push({
      pathname: '/property-valuation',
      query: {
        type: draft.category,
        ...toSeedQuery({
          postcode: entry.postalCode,
          city: CITY_NAMES[entry.city],
          livingArea: draft.area,
          plotArea: draft.category === 'house' ? draft.plotArea : undefined,
          constructionYear: draft.constructionYear,
          condition: draft.condition,
          energyClass: draft.energyClass,
        }),
      },
    })
  }

  const cells = [
    { key: 'low', value: estimate.low, sqm: estimate.perSqmLow, emphasis: false },
    { key: 'mid', value: estimate.mid, sqm: estimate.perSqmMid, emphasis: true },
    { key: 'high', value: estimate.high, sqm: estimate.perSqmHigh, emphasis: false },
  ] as const

  return (
    <div>
      <p className="text-muted-foreground text-sm">
        {t('context', {
          district: entry.district,
          city: CITY_NAMES[entry.city],
          category: categoryT(draft.category),
          area: format.number(area),
        })}
      </p>
      <h3 className="mt-2 font-serif text-[1.7rem] leading-tight font-medium tracking-[-0.02em]">
        {t('title')}
      </h3>

      <dl className="mt-6 grid gap-px border border-neutral-900/10 bg-neutral-900/10 sm:grid-cols-[1fr_1.15fr_1fr]">
        {cells.map((cell) => (
          <div
            key={cell.key}
            className={cell.emphasis ? 'bg-brand-50 p-5 md:p-6' : 'bg-neutral-0 p-5 md:p-6'}
          >
            <dt className="text-muted-foreground text-[10.5px] font-semibold tracking-[0.14em] uppercase">
              {t(`labels.${cell.key}`)}
            </dt>
            <dd
              className={
                cell.emphasis
                  ? 'text-brand-800 mt-2 font-serif text-[1.9rem] leading-none font-medium tracking-[-0.025em] tabular-nums'
                  : 'mt-2 font-serif text-[1.5rem] leading-none font-medium tracking-[-0.025em] tabular-nums'
              }
            >
              {euro(cell.value)}
            </dd>
            <dd className="text-muted-foreground mt-2 text-xs tabular-nums">{perSqm(cell.sqm)}</dd>
          </div>
        ))}
      </dl>

      <p className="text-muted-foreground mt-4 text-xs leading-relaxed">
        {draft.energyClass && draft.energyClass !== 'unknown'
          ? t('basisWithEnergy', {
              district: entry.district,
              energyClass: options(`energyClass.${draft.energyClass}`),
            })
          : t('basis', { district: entry.district })}
      </p>

      {!estimate.reliable ? (
        <p className="border-border bg-muted/50 mt-5 flex items-start gap-2 border p-4 text-sm leading-relaxed">
          <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {t('thinData', { district: entry.district })}
        </p>
      ) : null}

      <p className="border-brand-600 text-foreground/85 mt-6 max-w-[80ch] border-l-2 pl-5 text-[14px] leading-[1.7] text-pretty">
        <strong className="text-foreground font-semibold">{t('disclaimerLead')}</strong>{' '}
        {t('disclaimer')}
      </p>

      <div className="border-brand-600 bg-brand-50/60 mt-8 flex flex-col items-start gap-5 border p-6 md:flex-row md:items-center md:justify-between md:p-7">
        <div>
          <h4 className="text-brand-800 font-serif text-xl leading-tight font-medium">
            {t('forwardTitle')}
          </h4>
          <p className="text-muted-foreground mt-2 max-w-[56ch] text-[14px] leading-[1.65]">
            {t('forwardText')}
          </p>
        </div>
        <button
          type="button"
          onClick={handOver}
          className="bg-brand-700 hover:bg-brand-800 inline-flex min-h-12 w-full shrink-0 items-center justify-center gap-2 px-6 text-sm font-semibold text-white transition-colors active:translate-y-px md:w-auto"
        >
          {t('forwardButton')}
          <ArrowRight className="size-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
