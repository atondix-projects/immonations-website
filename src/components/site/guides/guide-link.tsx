import { ArrowRight } from 'lucide-react'
import { getLocale, getTranslations } from 'next-intl/server'
import { getGuide, type GuideId } from '@/lib/content/cockpit/guides'
import { Link } from '@/i18n/navigation'
import { cn } from '@/lib/utils'

/**
 * Querverweis auf einen Ratgeber aus einer verwandten Seite (Kundenwunsch:
 * „Nürnberg 2026 ↔ Preisatlas", „Sanierungsbedürftig ↔ KI-Visualisierung",
 * „Erfahrungen ↔ Bewertungen"). Die Ratgeber stehen bewusst nicht im Menü —
 * diese Links und die Startseiten-Karten sind ihre Einstiege.
 */
export async function GuideLink({ id, className }: { id: GuideId; className?: string }) {
  const locale = (await getLocale()) === 'en' ? 'en' : 'de'
  const t = await getTranslations('Home.guides')
  const guide = await getGuide(id)

  return (
    <Link
      href={guide.internal}
      className={cn(
        'text-brand-700 hover:text-brand-800 tap-area inline-flex items-center gap-2 text-sm font-semibold transition-colors',
        className,
      )}
    >
      {t('contextLabel', { title: guide.copy[locale].shortTitle })}
      <ArrowRight className="size-4" aria-hidden="true" />
    </Link>
  )
}
