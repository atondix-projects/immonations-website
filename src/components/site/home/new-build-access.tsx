import Image from '@/components/site/managed-image'
import { ArrowRight, Building2, ChevronDown, Handshake, KeyRound } from 'lucide-react'
import { getTranslations } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import { AnimatedNumber } from '@/components/site/animated-number'
import { ImmonationMark } from '@/components/site/brand/immonation-mark'
import { CONTAINER, EYEBROW, SectionHeader } from './section-shell'
import { NewBuildAudience, type NewBuildAudienceOption } from './new-build-audience'

type Tile = { title: string; text: string }
type Stat = { value: string; label: string }
type UnitType = {
  floor: string
  name: string
  rooms: string
  area: string
  feature: string
  alt: string
}

const TILE_ICONS = [KeyRound, Building2, Handshake] as const

/** Grundrisse in der Reihenfolge von `types.items` (Kundenfolie „Wohnungstypen“). */
const UNIT_PLANS = [
  '/images/new-build/grundriss-gartenwohnung.webp',
  '/images/new-build/grundriss-drei-zimmer.webp',
  '/images/new-build/grundriss-penthouse.webp',
] as const

const NEW_BUILD_ENQUIRY = {
  pathname: '/contact' as const,
  query: { topic: 'new-build' },
  hash: '#enquiry',
}

/**
 * Neubau-Vertriebszugang (Kundenvorlage Runde 5, Teil B; Neubau-Folien 1–2).
 * Bewusst ohne Menüeintrag und ohne Bauträger- oder Projektnamen — konkrete
 * Projekte nennt Immonation im persönlichen Gespräch.
 */
export async function NewBuildAccess() {
  const t = await getTranslations('Home.newBuild')
  const stats = t.raw('stats') as Stat[]
  const tiles = t.raw('tiles') as Tile[]
  const audiences = t.raw('audience.options') as NewBuildAudienceOption[]
  const unitTypes = t.raw('types.items') as UnitType[]
  const steps = t.raw('flow.steps') as string[]

  return (
    <section id="neubau" className="border-border bg-muted/45 scroll-mt-24 border-y py-16 md:py-24">
      <div className={CONTAINER}>
        <NewBuildHero
          eyebrow={t('eyebrow')}
          title={t('title')}
          lede={t('lede')}
          imageAlt={t('imageAlt')}
          stats={stats}
        />

        <div className="mt-14 grid gap-10 md:mt-20 lg:grid-cols-[1fr_1fr] lg:gap-16">
          <div>
            <h3 className="font-serif text-2xl font-semibold md:text-3xl">{t('audience.title')}</h3>
            <div className="mt-6">
              <NewBuildAudience options={audiences} label={t('audience.label')} />
            </div>
          </div>
          <ul className="grid gap-3">
            {tiles.map((tile, index) => {
              const Icon = TILE_ICONS[index] ?? Building2
              return (
                <li
                  key={tile.title}
                  className="flex gap-5 rounded-sm border border-black/5 bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_20px_-12px_rgba(0,0,0,0.12)] transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_1px_2px_rgba(0,0,0,0.05),0_16px_32px_-16px_rgba(13,103,138,0.28)] motion-reduce:hover:translate-y-0"
                >
                  <span className="bg-brand-50 text-brand-700 flex size-11 shrink-0 items-center justify-center rounded-full">
                    <Icon className="size-5" strokeWidth={1.7} aria-hidden="true" />
                  </span>
                  <div>
                    <h4 className="text-lg font-semibold">{tile.title}</h4>
                    <p className="text-muted-foreground mt-1.5 text-[15px] leading-[1.6]">
                      {tile.text}
                    </p>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>

        <div className="mt-16 md:mt-24">
          <SectionHeader as="h3" eyebrow={t('types.eyebrow')} title={t('types.title')} />
          <ul className="-mt-4 grid gap-5 md:-mt-8 md:grid-cols-3">
            {unitTypes.map((unit, index) => (
              <li
                key={unit.name}
                className="flex flex-col rounded-sm border border-black/5 bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_20px_-12px_rgba(0,0,0,0.12)]"
              >
                <p className="text-brand-700 text-center text-[11px] font-semibold tracking-[0.2em] uppercase">
                  {unit.floor}
                </p>
                <div className="relative mt-5 aspect-[3/2] w-full">
                  <Image
                    src={UNIT_PLANS[index] ?? UNIT_PLANS[0]}
                    alt={unit.alt}
                    fill
                    sizes="(min-width: 768px) 30vw, 90vw"
                    className="object-contain"
                  />
                </div>
                <h4 className="border-border mt-6 border-b pb-4 text-2xl font-semibold">
                  {unit.name}
                </h4>
                <p className="mt-4 text-[17px]">
                  <span className="font-semibold">{unit.rooms}</span>
                  <span className="text-muted-foreground"> · {unit.area}</span>
                </p>
                <p className="text-muted-foreground mt-1 text-[15px]">{unit.feature}</p>
              </li>
            ))}
          </ul>
          <p className="text-muted-foreground mt-4 text-sm">{t('types.note')}</p>
        </div>

        <div className="mt-16 md:mt-20">
          <h3 className="font-serif text-2xl font-semibold md:text-3xl">{t('flow.title')}</h3>
          <ol className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => (
              <li
                key={step}
                className="relative flex items-center gap-4 rounded-sm border border-black/5 bg-white p-5 font-semibold"
              >
                <span className="bg-brand-600 flex size-9 shrink-0 items-center justify-center rounded-full text-sm text-white tabular-nums">
                  {index + 1}
                </span>
                <span className="text-[15px] leading-snug">{step}</span>
              </li>
            ))}
          </ol>
        </div>

        <details className="group border-border mt-10 border-y">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold [&::-webkit-details-marker]:hidden">
            {t('more')}
            <ChevronDown
              className="size-5 shrink-0 transition-transform duration-300 group-open:rotate-180"
              aria-hidden="true"
            />
          </summary>
          <div className="grid max-w-[80ch] gap-4 pb-6 text-[16px] leading-[1.75] text-pretty text-neutral-700">
            <p>{t('text')}</p>
            <p>{t('jointText')}</p>
          </div>
        </details>

        <div className="mt-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <p className="max-w-[60ch] text-[16px] leading-[1.7] font-medium text-pretty">
            {t('closing')}
          </p>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link
              href={NEW_BUILD_ENQUIRY}
              className="bg-brand-700 hover:bg-brand-800 focus-visible:ring-brand-500 inline-flex min-h-12 items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white shadow-[0_8px_24px_-6px_rgba(16,156,216,0.45)] transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none active:translate-y-px"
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
    </section>
  )
}

function NewBuildHero({
  eyebrow,
  title,
  lede,
  imageAlt,
  stats,
}: {
  eyebrow: string
  title: string
  lede: string
  imageAlt: string
  stats: Stat[]
}) {
  return (
    <div className="relative isolate overflow-hidden rounded-sm bg-neutral-950 text-white">
      <div className="absolute inset-0 -z-20 lg:left-auto lg:w-[62%]">
        <Image
          src="/images/new-build/neubau-metropolregion.webp"
          alt={imageAlt}
          fill
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-cover object-[70%_20%]"
        />
      </div>
      {/* Verlauf: Text links lesbar, Bild rechts frei; mobil von unten. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-t from-neutral-950 via-neutral-950/85 to-neutral-950/20 lg:bg-gradient-to-r lg:from-neutral-950 lg:from-38% lg:via-neutral-950/45 lg:via-55% lg:to-transparent"
      />
      <div className="flex min-h-[520px] flex-col justify-end p-6 pt-56 sm:p-10 sm:pt-64 lg:min-h-[560px] lg:justify-center lg:p-14">
        <span className="flex items-center gap-2.5">
          <ImmonationMark className="h-5 shrink-0" />
          <span className={`${EYEBROW} text-brand-300`}>{eyebrow}</span>
        </span>
        <h2 className="max-sm:hyphens-headline mt-4 max-w-[20ch] font-serif text-[2rem] leading-[1.06] font-medium tracking-[-0.025em] text-balance sm:text-[2.35rem] md:text-[3rem]">
          {title}
        </h2>
        <p className="mt-5 max-w-[48ch] text-[17px] leading-[1.7] text-pretty text-neutral-300">
          {lede}
        </p>
        <dl className="mt-10 grid max-w-[720px] grid-cols-2 gap-px overflow-hidden rounded-sm bg-white/15 md:grid-cols-4">
          {stats.map((stat, index) => (
            <div
              key={stat.label}
              className="flex flex-col-reverse bg-neutral-950/80 p-4 backdrop-blur-sm"
            >
              <dt className="mt-1 text-[13px] leading-snug text-neutral-400">{stat.label}</dt>
              <dd className="text-2xl font-semibold tracking-[-0.02em] whitespace-nowrap md:text-xl">
                <AnimatedNumber value={stat.value} delay={index * 0.12} />
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  )
}
