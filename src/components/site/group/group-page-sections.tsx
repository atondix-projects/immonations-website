import type { Locale } from '@/i18n/routing'
import type { GroupPageCopy } from '@/content/group-page'
import { getGroupPageCopy } from '@/lib/content/cockpit/copy'
import { CONTAINER } from '../home/section-shell'
import { MagazineLinks } from '../magazine/magazine-page-sections'
import { GroupOrgChart } from './group-org-chart'

/**
 * Abschnitte der Seite „Unternehmensgruppe" (Kundenvorlage Seite 17, 07.10.2026).
 * Gesellschaften und Liste sind serverseitig gerenderte `<ul>` / `<dl>`, damit Crawler und
 * Antwortmaschinen die Fakten ohne JavaScript lesen.
 */

const H2 =
  'font-serif text-[2rem] leading-[1.08] font-medium tracking-[-0.02em] text-balance md:text-[2.6rem]'

function GroupStructure({ copy }: { copy: GroupPageCopy['structure'] }) {
  return (
    <section className="py-16 md:py-20">
      <div className={CONTAINER}>
        <h2 className={H2}>{copy.title}</h2>
        <GroupOrgChart companies={copy.companies} label={copy.chartLabel} hint={copy.chartHint} />
        <ul className="border-border mt-14 grid gap-px border bg-neutral-900/10 md:grid-cols-3">
          {copy.rows.map((row, index) => (
            <li key={row.company} className="bg-background">
              <article className="flex h-full flex-col p-7 md:p-9">
                <p className="text-brand-700 font-serif text-sm tabular-nums">
                  {String(index + 1).padStart(2, '0')}
                </p>
                <h3 className="mt-4 font-serif text-xl leading-tight font-semibold text-balance md:text-2xl">
                  {row.company}
                </h3>
                <dl className="mt-6 flex flex-1 flex-col gap-5">
                  <div>
                    <dt className="text-brand-700 text-[11px] font-semibold tracking-[0.18em] uppercase">
                      {copy.columns.role}
                    </dt>
                    <dd className="mt-1.5 text-[17px] leading-[1.6] text-neutral-700">
                      {row.role}
                    </dd>
                  </div>
                  <div className="border-border mt-auto border-t pt-5">
                    <dt className="text-brand-700 text-[11px] font-semibold tracking-[0.18em] uppercase">
                      {copy.columns.relevant}
                    </dt>
                    <dd className="mt-1.5 text-[17px] leading-[1.6] font-medium text-pretty">
                      {row.relevant}
                    </dd>
                  </div>
                </dl>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function GroupForOwners({ copy }: { copy: GroupPageCopy['owners'] }) {
  return (
    <section className="bg-muted/45 border-border border-y py-16 md:py-20">
      <div className={CONTAINER}>
        <h2 className={H2}>{copy.title}</h2>
        <ul className="border-border mt-10 grid gap-px border bg-neutral-900/10 md:grid-cols-3">
          {copy.items.map((item) => (
            <li
              key={item}
              className="bg-background p-7 text-[17px] leading-[1.65] text-pretty md:p-8"
            >
              {item}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

// Reihenfolge laut Vorlage: Aufbau (Organigramm + Gesellschaftskarten), Nutzen für Eigentümer,
// interne Links. FAQ und Abschluss-CTA kommen aus der Prototyp-Shell.
export async function GroupContent({ locale }: { locale: Locale }) {
  const page = await getGroupPageCopy(locale)

  return (
    <>
      <GroupStructure copy={page.structure} />
      <GroupForOwners copy={page.owners} />
      <MagazineLinks copy={page.links} />
    </>
  )
}
