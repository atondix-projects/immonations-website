import { ArrowUpRight } from 'lucide-react'
import { getTranslations } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import type { NavigationHref } from '@/content/navigation'
import { listLocations } from '@/lib/content/locations'

/**
 * Abschnitte der Seite „Wer wir sind" (`/de/ueber` ↔ `/en/about`) aus der Kundenvorlage
 * Seite 13 vom 07.10.2026: Geschichte, Nachweise, Büro, Wirkungsgebiet und Engagement.
 * Texte stehen in `messages/{de,en}.json` unter `AboutPage`; hier liegen nur Markup und Ziele.
 */

type HistoryRow = { year: string; milestone: string }
type ProofItem = { term: string; text: string }
type AreaCity = { slug?: string; name: string }

const CONTAINER = 'mx-auto w-full max-w-[1240px] px-6 lg:px-10'
const SECTION_TITLE =
  'hyphens-headline max-w-[30ch] font-serif text-3xl leading-[1.12] font-semibold tracking-[-0.02em] text-balance break-words md:text-4xl'
const TEXT_LINK =
  'text-brand-700 hover:text-brand-800 inline-flex min-h-11 items-center gap-2 text-sm font-semibold transition-colors'
const CHIP =
  'border-border inline-flex min-h-11 items-center gap-2 border px-4 py-2 text-sm font-semibold transition-colors hover:border-neutral-900 active:translate-y-px'

/** Ziel je Nachweis — in derselben Reihenfolge wie `AboutPage.proof.items`. */
const PROOF_TARGETS: readonly NavigationHref[] = ['/sold', '/social', '/references']

const LINK_TARGETS = [
  { key: 'awards', href: '/awards' },
  { key: 'references', href: '/references' },
  { key: 'careers', href: '/careers' },
] as const satisfies ReadonlyArray<{ key: string; href: NavigationHref }>

/** Unsere Geschichte: Meilensteine als Tabelle, danach die weiterführenden Unternehmensseiten. */
export async function AboutHistory() {
  const t = await getTranslations('AboutPage')
  const rows = t.raw('history.rows') as HistoryRow[]

  return (
    <section id="geschichte" className="border-border border-t py-16 md:py-20">
      <div className={CONTAINER}>
        <h2 className={SECTION_TITLE}>{t('history.title')}</h2>
        <div className="border-border mt-8 overflow-x-auto border">
          <table className="w-full min-w-[32rem] border-collapse text-left text-[15px] leading-[1.6]">
            <thead>
              <tr>
                <th
                  scope="col"
                  className="bg-brand-800 w-[11rem] px-4 py-3 font-semibold text-white"
                >
                  {t('history.columns.year')}
                </th>
                <th scope="col" className="bg-brand-800 px-4 py-3 font-semibold text-white">
                  {t('history.columns.milestone')}
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.year} className="even:bg-muted/50">
                  <th
                    scope="row"
                    className="border-border border-t px-4 py-3 align-top font-semibold whitespace-nowrap text-neutral-900 tabular-nums"
                  >
                    {row.year}
                  </th>
                  <td className="border-border border-t px-4 py-3 align-top text-neutral-700">
                    {row.milestone}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <nav aria-label={t('links.label')} className="mt-8">
          <ul className="flex flex-wrap gap-3">
            {LINK_TARGETS.map((link) => (
              <li key={link.key}>
                <Link href={link.href} className={CHIP}>
                  {t(`links.${link.key}`)}
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  )
}

/** So arbeiten wir: drei Nachweise, jeder führt auf die Seite mit dem Beleg. */
export async function AboutProof() {
  const t = await getTranslations('AboutPage')
  const items = t.raw('proof.items') as ProofItem[]

  return (
    <section id="nachweise" className="border-border bg-muted/45 border-y py-16 md:py-20">
      <div className={CONTAINER}>
        <h2 className={SECTION_TITLE}>{t('proof.title')}</h2>
        <ul className="mt-8 grid gap-4 md:grid-cols-3">
          {items.map((item, index) => {
            const content = (
              <>
                <h3 className="text-xl leading-snug font-semibold">{item.term}</h3>
                <p className="text-muted-foreground mt-3 leading-7 text-pretty">{item.text}</p>
              </>
            )
            const href = PROOF_TARGETS[index]

            return (
              <li key={item.term} className="flex">
                {href ? (
                  <Link
                    href={href}
                    className="group border-border bg-background hover:border-brand-300 flex w-full flex-col border p-6 transition-colors md:p-7"
                  >
                    {content}
                    <span className="mt-auto pt-5">
                      <ArrowUpRight
                        className="text-brand-700 size-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
                        aria-hidden="true"
                      />
                    </span>
                  </Link>
                ) : (
                  <div className="border-border bg-background w-full border p-6 md:p-7">
                    {content}
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

/** Büro, Wirkungsgebiet und Engagement — der regionale Teil der Seite. */
export async function AboutPlace({ locale }: { locale: 'de' | 'en' }) {
  const t = await getTranslations('AboutPage')
  const cities = t.raw('area.cities') as AreaCity[]
  const citySlugs = new Set(listLocations(locale).map((location) => location.slug))

  return (
    <section id="region" className="border-border border-t py-16 md:py-20">
      <div className={`${CONTAINER} grid gap-14 lg:grid-cols-2 lg:gap-16`}>
        <div id="buero">
          <h2 className={SECTION_TITLE}>{t('office.title')}</h2>
          <p className="mt-5 max-w-[56ch] text-[17px] leading-8 text-pretty">{t('office.text')}</p>
          <Link href="/directions" className={`${TEXT_LINK} mt-4`}>
            {t('office.link')}
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <div id="wirkungsgebiet">
          <h2 className={SECTION_TITLE}>{t('area.title')}</h2>
          <p className="text-muted-foreground mt-5 max-w-[58ch] text-[17px] leading-8 text-pretty">
            {t('area.text')}
          </p>
          <ul aria-label={t('area.citiesLabel')} className="mt-6 flex flex-wrap gap-2.5">
            {cities.map((city) =>
              city.slug && citySlugs.has(city.slug) ? (
                <li key={city.name}>
                  <Link
                    href={{ pathname: '/locations/[slug]', params: { slug: city.slug } }}
                    className={CHIP}
                  >
                    {city.name}
                  </Link>
                </li>
              ) : (
                // Ohne eigene Stadtseite (z. B. Forchheim) bleibt der Ort reiner Text.
                <li
                  key={city.name}
                  className="border-border text-muted-foreground inline-flex min-h-11 items-center border border-dashed px-4 py-2 text-sm"
                >
                  {city.name}
                </li>
              ),
            )}
            <li>
              <Link href="/locations" className={CHIP}>
                {t('area.allCities')}
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
            </li>
          </ul>

          <div id="engagement" className="border-border mt-12 border-t pt-8">
            <h2 className="font-serif text-2xl leading-[1.12] font-semibold tracking-[-0.02em] md:text-3xl">
              {t('engagement.title')}
            </h2>
            <p className="text-muted-foreground mt-4 max-w-[58ch] leading-7 text-pretty">
              {t('engagement.text')}
            </p>
            <Link href="/engagement" className={`${TEXT_LINK} mt-3`}>
              {t('engagement.link')}
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
