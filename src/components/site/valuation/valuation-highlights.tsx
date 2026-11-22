'use client'

import { ArrowRight, Check } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import { cn } from '@/lib/utils'
import { isNoteKey, type PropertyHighlights } from '@/lib/valuation/highlights'

/**
 * Kasten der Bewertungsstrecke: fünf Balken, die sich mit den Angaben füllen, oben
 * rechts ein Vergleich zum Median der übrigen Atlas-Stadtteile, darunter kurze
 * Aussagen auf Basis fester Fakten (Preisatlas, Zustand, Baujahr) — nie ein Preis.
 *
 * Die Balken sind Schmuck (`aria-hidden`), der Inhalt steht in Text daneben. Bewusst
 * keine Live-Region: Die Liste wächst mit jeder Eingabe, ein Screenreader würde sie
 * sonst immer wieder vorlesen.
 */

const BARS = [1, 2, 3, 4, 5] as const

export function ValuationHighlights({ highlights }: { highlights: PropertyHighlights | null }) {
  const t = useTranslations('ValuationWizard.highlights')
  const locale = useLocale()
  if (!highlights) return null
  const comparisonPercent = highlights.comparison
    ? new Intl.NumberFormat(locale, {
        maximumFractionDigits: 1,
        signDisplay: 'exceptZero',
      }).format(highlights.comparison.differencePercent)
    : null

  return (
    <section
      aria-label={t('title')}
      className="border-border from-brand-50/70 to-neutral-0 border bg-linear-to-b p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <p className="text-muted-foreground text-[11px] font-semibold tracking-[0.14em] uppercase">
          {t('title')}
        </p>
        {highlights.comparison && comparisonPercent !== null && (
          <p className="flex items-center gap-2">
            <span className="bg-brand-700 px-2 py-0.5 text-sm font-semibold text-white tabular-nums">
              {t('comparison.badge', { percent: comparisonPercent })}
            </span>
            <span className="text-brand-800 text-sm font-semibold">
              {t('comparison.label', {
                count: highlights.comparison.districtCount,
                city: highlights.city,
              })}
            </span>
          </p>
        )}
      </div>
      <div className="mt-3 grid grid-cols-5 gap-1.5" aria-hidden="true">
        {BARS.map((bar) => (
          <span
            key={bar}
            className={cn(
              'h-2 rounded-full transition-colors duration-500 motion-reduce:transition-none',
              bar <= highlights.level ? 'bg-brand-600' : 'bg-neutral-200',
            )}
          />
        ))}
      </div>
      <ul className="mt-3 flex flex-col gap-1.5">
        {highlights.keys.map((key) => {
          const note = isNoteKey(key)
          const Icon = note ? ArrowRight : Check
          return (
            <li key={key} className="flex items-start gap-2.5 text-sm leading-relaxed">
              <span className="flex h-[1.4em] w-4 shrink-0 items-center justify-center">
                <Icon
                  className={note ? 'text-muted-foreground size-4' : 'text-success size-4'}
                  aria-hidden="true"
                />
              </span>
              <span className="text-pretty">
                {t(`points.${key}`, { district: highlights.district, city: highlights.city })}
              </span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
