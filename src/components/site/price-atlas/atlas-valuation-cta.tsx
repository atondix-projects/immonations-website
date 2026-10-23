import { ArrowRight } from 'lucide-react'
import { getTranslations } from 'next-intl/server'
import { Link } from '@/i18n/navigation'

/**
 * Übergang vom Preisatlas zur Bewertung.
 *
 * Der Atlas rechnet selbst nichts mehr: die eine Bewertungsstrecke liegt auf
 * `/bewertung` und nutzt genau diese Stadtteilwerte als Datenbasis. Die
 * Herleitung bleibt hier als Fließtext stehen — Antworttext für Such- und
 * Antwortmaschinen (CLAUDE.md §8).
 */
export async function AtlasValuationCta() {
  const t = await getTranslations('PriceAtlasPage.valuation')

  return (
    <section aria-labelledby="atlas-valuation-title" className="bg-neutral-900 text-white">
      <div className="flex flex-col items-start justify-between gap-7 p-7 md:flex-row md:items-center md:p-10">
        <div>
          <p className="text-brand-300 text-[11px] font-semibold tracking-[0.22em] uppercase">
            {t('eyebrow')}
          </p>
          <h2
            id="atlas-valuation-title"
            className="mt-3 max-w-[22ch] font-serif text-[1.9rem] leading-[1.08] font-medium tracking-[-0.025em] text-balance md:text-[2.4rem]"
          >
            {t('title')}
          </h2>
          <p className="mt-3 max-w-[54ch] text-[15px] leading-[1.7] text-neutral-300">
            {t('lede')} <span className="text-brand-300 font-semibold">{t('ledeFree')}</span>
          </p>
          <p className="mt-3 max-w-[64ch] text-[13px] leading-[1.65] text-neutral-400">
            {t('method')}
          </p>
        </div>
        <Link
          href="/property-valuation"
          className="bg-brand-600 hover:bg-brand-500 inline-flex min-h-12 w-full shrink-0 items-center justify-center gap-2 px-7 text-sm font-semibold text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:translate-y-px md:w-auto"
        >
          {t('open')}
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  )
}
