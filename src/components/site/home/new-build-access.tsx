import { ArrowRight, Building2, Handshake, KeyRound } from 'lucide-react'
import { getTranslations } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import { CONTAINER, SectionHeader } from './section-shell'

type Tile = { title: string; text: string }

const TILE_ICONS = [KeyRound, Building2, Handshake] as const

/**
 * Neubau-Vertriebszugang (Kundenvorlage Runde 5, Teil B). Bewusst ohne
 * Menüeintrag und ohne Bauträgernamen — die Vorlage erlaubt nur die allgemeine
 * Beschreibung; konkrete Projekte nennt Immonation im persönlichen Gespräch.
 */
export async function NewBuildAccess() {
  const t = await getTranslations('Home.newBuild')
  const tiles = t.raw('tiles') as Tile[]

  return (
    <section id="neubau" className="border-border bg-muted/45 scroll-mt-24 border-y py-16 md:py-24">
      <div className={CONTAINER}>
        <SectionHeader eyebrow={t('eyebrow')} title={t('title')} />

        <p className="-mt-4 max-w-[72ch] text-[17px] leading-[1.75] text-pretty text-neutral-700 md:-mt-8">
          {t('text')}
        </p>

        <ul className="mt-10 grid gap-px bg-neutral-900/10 md:grid-cols-3">
          {tiles.map((tile, index) => {
            const Icon = TILE_ICONS[index] ?? Building2
            return (
              <li key={tile.title} className="bg-background flex flex-col p-7">
                <Icon className="text-brand-700 size-6" strokeWidth={1.6} aria-hidden="true" />
                <h3 className="mt-7 font-serif text-2xl font-semibold">{tile.title}</h3>
                <p className="text-muted-foreground mt-3 text-[15px] leading-[1.65]">{tile.text}</p>
              </li>
            )
          })}
        </ul>

        <div className="mt-10 grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:gap-16">
          <div className="border-brand-600 border-l-2 pl-6">
            <h3 className="font-serif text-2xl font-semibold">{t('jointTitle')}</h3>
            <p className="mt-3 text-[16px] leading-[1.75] text-pretty text-neutral-700">
              {t('jointText')}
            </p>
          </div>
          <div className="flex flex-col justify-center gap-6">
            <p className="text-[16px] leading-[1.7] font-medium text-pretty">{t('closing')}</p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/contact"
                className="focus-visible:ring-brand-500 inline-flex min-h-12 items-center justify-center gap-2 bg-neutral-900 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-neutral-700 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none active:translate-y-px"
              >
                {t('primary')}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link
                href="/appointment"
                className="border-border focus-visible:ring-brand-500 inline-flex min-h-12 items-center justify-center border bg-white px-6 py-3 text-sm font-semibold text-neutral-900 transition-colors hover:border-neutral-900 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
              >
                {t('secondary')}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
