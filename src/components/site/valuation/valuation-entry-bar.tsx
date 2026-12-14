import { ArrowRight } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import { cn } from '@/lib/utils'
import { WIZARD_STEP_IDS } from '@/lib/valuation/types'

/**
 * Compact valuation entry for the homepage hero, on dark ground. It asks
 * nothing itself: it names the four steps of the one valuation flow and links
 * to `/bewertung`. Keyed on the bar's own width via a container query, because
 * the hero column — not the viewport — decides the layout.
 */
export function ValuationEntryBar({ className }: { className?: string }) {
  const t = useTranslations('ValuationWizard')
  const homeT = useTranslations('Home.valuation')

  return (
    <div
      data-valuation-entry
      className={cn(
        'reduce-transparency:bg-surface-dark reduce-transparency:backdrop-blur-none @container relative w-full border border-white/15 bg-white/[0.06] p-4 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_28px_70px_-40px_rgba(0,0,0,0.9)] backdrop-blur-xl contrast-more:border-white/60 sm:p-5',
        className,
      )}
    >
      <h2 className="font-serif text-lg leading-snug font-medium sm:text-xl">
        {homeT('entryTitle')}
      </h2>

      <ol className="mt-4 grid grid-cols-2 gap-2 @min-[33rem]:grid-cols-4">
        {WIZARD_STEP_IDS.map((id, index) => (
          <li key={id} className="flex">
            {/* Every tile opens the flow at its start: the wizard only reaches a step once the ones before it are valid. */}
            <Link
              href="/property-valuation"
              className="flex min-h-11 w-full items-center gap-2 border border-white/15 bg-white/[0.05] px-3 text-sm font-semibold transition-colors hover:border-white/35 hover:bg-white/[0.12] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:translate-y-px active:bg-white/[0.16] contrast-more:border-white/60"
            >
              <span
                className="text-brand-200 font-mono text-[11px] tabular-nums"
                aria-hidden="true"
              >
                {String(index + 1).padStart(2, '0')}
              </span>
              {t(`stepNames.${id}`)}
            </Link>
          </li>
        ))}
      </ol>

      <div className="mt-4 flex flex-col-reverse gap-3 @min-[33rem]:flex-row @min-[33rem]:items-center @min-[33rem]:justify-between @min-[33rem]:gap-6">
        <p className="text-[11px] leading-relaxed text-neutral-400">{homeT('localOnly')}</p>
        {/* `data-dock-clear`: the mobile dock steps aside while this sits in its corner. */}
        <Link
          href="/property-valuation"
          data-dock-clear
          className="bg-brand-600 hover:bg-brand-700 inline-flex min-h-11 shrink-0 items-center justify-between gap-3 px-5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:translate-y-px"
        >
          {homeT('submit')}
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  )
}
