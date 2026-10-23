import { ArrowRight, Check } from 'lucide-react'
import { getTranslations } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import { CONTAINER, EYEBROW } from './section-shell'

/**
 * Finanzierungs-Anreißer der Startseite.
 *
 * Kundenwunsch Runde 3: Der Block war mit dem eingebetteten Bauzinsrechner zu
 * groß. Die Rechner von Dr. Klein stehen jetzt nur noch auf `/financing`; hier
 * bleibt ein kompakter Einstieg mit einem Klick dorthin. Nebeneffekt: Die
 * Startseite lädt keinen Drittanbieter-Rechner mehr.
 */
export async function FinancingTeaser() {
  const t = await getTranslations('Home.financing')
  const points = t.raw('points') as string[]

  return (
    <section
      id="finanzierung"
      aria-labelledby="financing-teaser-title"
      className="bg-muted/45 border-border scroll-mt-24 border-y py-12 md:py-16"
    >
      <div
        className={`${CONTAINER} grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] lg:items-center lg:gap-12`}
      >
        <div>
          <p className={EYEBROW}>{t('eyebrow')}</p>
          <h2
            id="financing-teaser-title"
            className="mt-4 font-serif text-[1.85rem] leading-[1.08] font-medium tracking-[-0.02em] text-balance md:text-[2.4rem]"
          >
            {t('title')}
          </h2>
          <p className="text-muted-foreground mt-4 max-w-[52ch] text-[16px] leading-[1.7] text-pretty">
            {t('text')}
          </p>
        </div>
        <ul className="flex flex-col gap-3">
          {points.map((point) => (
            <li key={point} className="flex gap-3 text-[15px] leading-[1.6]">
              <Check className="text-brand-700 mt-1 size-4 shrink-0" aria-hidden="true" />
              {point}
            </li>
          ))}
        </ul>
        <Link
          href="/financing"
          className="focus-visible:ring-brand-500 inline-flex min-h-12 items-center justify-center gap-2 self-start bg-neutral-900 px-7 py-3.5 text-sm font-semibold whitespace-nowrap text-white transition-colors hover:bg-neutral-700 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none active:translate-y-px lg:self-center"
        >
          {t('cta')}
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  )
}
