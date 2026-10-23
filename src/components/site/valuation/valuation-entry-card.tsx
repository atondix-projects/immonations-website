import { ArrowRight } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import { cn } from '@/lib/utils'
import { WIZARD_STEP_IDS } from '@/lib/valuation/types'

/**
 * Einstiegskarte zur Bewertung (Startseite, Kaufen-Hero). Sie fragt nichts
 * ab, sondern verlinkt nur auf die eine Strecke unter `/bewertung` und nennt
 * deren Schritte — die Liste kommt aus dem Schema und kann nicht veralten.
 */

type ValuationEntryCardProps = {
  className?: string
  variant?: 'light' | 'glass'
}

export function ValuationEntryCard({ className, variant = 'light' }: ValuationEntryCardProps) {
  const t = useTranslations('ValuationWizard')
  const homeT = useTranslations('Home.valuation')
  const isGlass = variant === 'glass'

  return (
    <div
      data-valuation-entry
      className={cn(
        'relative flex w-full flex-col overflow-hidden border p-5 sm:p-6',
        isGlass
          ? 'reduce-transparency:bg-surface-dark reduce-transparency:backdrop-blur-none border-white/20 bg-[rgba(24,31,31,0.72)] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_32px_80px_-36px_rgba(0,0,0,0.9)] backdrop-blur-xl contrast-more:border-white/60'
          : 'bg-neutral-0 border-border text-neutral-900 shadow-[0_28px_70px_-42px_rgba(0,0,0,0.65)]',
        className,
      )}
    >
      <div className={cn('border-b pb-4', isGlass ? 'border-white/15' : 'border-neutral-200')}>
        <p
          className={cn(
            'text-[10px] font-semibold tracking-[0.2em] uppercase',
            isGlass ? 'text-brand-200' : 'text-brand-700',
          )}
        >
          {homeT('prototypeLabel')}
        </p>
        <h2 className="mt-2 max-w-[20ch] font-serif text-2xl leading-tight font-medium">
          {homeT('entryTitle')}
        </h2>
      </div>

      <ol className="mt-5 grid gap-2">
        {WIZARD_STEP_IDS.map((id, index) => (
          <li
            key={id}
            className={cn(
              'flex min-h-11 items-center gap-3 border px-3 text-sm font-semibold',
              isGlass ? 'border-white/15 bg-white/[0.06]' : 'border-neutral-200 bg-white',
            )}
          >
            <span
              className={cn(
                'font-mono text-xs tabular-nums',
                isGlass ? 'text-brand-200' : 'text-brand-700',
              )}
              aria-hidden="true"
            >
              {String(index + 1).padStart(2, '0')}
            </span>
            {t(`stepNames.${id}`)}
          </li>
        ))}
      </ol>

      <Link
        href="/property-valuation"
        className={cn(
          'mt-5 inline-flex min-h-12 w-full items-center justify-between gap-3 px-5 text-sm font-semibold text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:translate-y-px',
          isGlass ? 'bg-brand-500 hover:bg-brand-400' : 'bg-brand-700 hover:bg-brand-800',
        )}
      >
        {homeT('submit')}
        <ArrowRight className="size-4" aria-hidden="true" />
      </Link>

      <p
        className={cn(
          'mt-3 text-xs leading-relaxed',
          isGlass ? 'text-neutral-300' : 'text-neutral-500',
        )}
      >
        {homeT('localOnly')}
      </p>
    </div>
  )
}
