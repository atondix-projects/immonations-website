import { ArrowUpRight } from 'lucide-react'
import { getTranslations } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import { cn } from '@/lib/utils'
import { KleeblattSealLink } from './kleeblatt-seal-link'

/** Wo der Kasten steht; jede Stelle hat ihren eigenen Text (Kundenvorgabe zum Siegel). */
export type KleeblattSealPlacement = 'fuerth' | 'about' | 'engagement'

/**
 * Kasten mit Siegel links und Text rechts: Stadtseite Fürth (unter den Buttons), „Über uns"
 * (unter den Auszeichnungen, mit Link auf `/engagement`) und `/engagement` (im TSV-Block).
 * Vereinsname und -logo erscheinen nur im Siegel selbst, nie im Text.
 */
export async function KleeblattSealBox({
  placement,
  className,
}: {
  placement: KleeblattSealPlacement
  className?: string
}) {
  const t = await getTranslations('KleeblattSeal')
  return (
    <aside
      aria-label={t('title')}
      className={cn(
        'border-border flex flex-col gap-5 border bg-white p-6 sm:flex-row sm:items-center sm:gap-8',
        className,
      )}
    >
      <KleeblattSealLink alt={t('alt')} className="shrink-0 self-start sm:self-center" />
      <div>
        <p className="font-serif text-xl font-semibold text-balance">{t('title')}</p>
        <p className="text-muted-foreground mt-2 max-w-[60ch] text-sm leading-relaxed text-pretty">
          {t(`text.${placement}`)}
        </p>
        {placement === 'about' ? (
          <Link
            href="/engagement"
            className="text-brand-700 mt-1 inline-flex min-h-11 items-center gap-1 text-sm font-semibold underline-offset-4 hover:underline"
          >
            {t('engagementLink')}
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        ) : null}
      </div>
    </aside>
  )
}
