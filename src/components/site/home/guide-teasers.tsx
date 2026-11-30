import { ArrowRight } from 'lucide-react'
import { getLocale, getTranslations } from 'next-intl/server'
import { HOME_GUIDES } from '@/lib/content/cockpit/guides'
import { Link } from '@/i18n/navigation'

/**
 * Ratgeber-Karten der Startseite (Kundenvorlage „Einbindung der 7 neuen
 * Ratgeber-Seiten"): kein Menüpunkt, stattdessen je Seite eine Karte mit Titel,
 * einem Satz und „Mehr erfahren →". Sitzt im Wissens-Block „Verstehen, bevor
 * Sie verkaufen" und damit — wie im Master-Prototyp — direkt vor „Wer wir sind".
 */
export async function GuideTeasers() {
  const locale = (await getLocale()) === 'en' ? 'en' : 'de'
  const t = await getTranslations('Home.guides')

  return (
    <div id="ratgeber" className="mt-14 scroll-mt-24 md:mt-16">
      <h3 className="font-serif text-[1.75rem] leading-[1.15] font-medium tracking-[-0.02em] text-balance md:text-[2.1rem]">
        {t('title')}
      </h3>
      <ul className="mt-8 grid gap-px bg-neutral-900/10 sm:grid-cols-2 lg:grid-cols-4">
        {HOME_GUIDES.map((guide) => {
          const copy = guide.copy[locale]
          return (
            // Sieben Karten: die erste (Preise Nürnberg) spannt zwei Spalten, damit
            // das Raster auf 2 und 4 Spalten ohne leere Zelle aufgeht.
            <li key={guide.id} className="bg-background sm:first:col-span-2">
              <Link
                href={guide.internal}
                className="group hover:bg-muted/55 flex h-full min-h-44 flex-col p-6 transition-colors"
              >
                <h4 className="font-serif text-xl leading-snug font-semibold text-balance">
                  {copy.shortTitle}
                </h4>
                <p className="text-muted-foreground mt-2 text-sm leading-[1.6]">{copy.teaser}</p>
                <span className="text-brand-700 mt-auto inline-flex items-center gap-2 pt-5 text-sm font-semibold">
                  {t('more')}
                  <ArrowRight
                    className="size-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
