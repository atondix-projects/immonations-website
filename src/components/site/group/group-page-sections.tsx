import type { Locale } from '@/i18n/routing'
import { getGroupPageCopy, type GroupPageCopy } from '@/content/group-page'
import { CONTAINER } from '../home/section-shell'
import { MagazineLinks } from '../magazine/magazine-page-sections'
import { GroupOrgChart } from './group-org-chart'

/**
 * Abschnitte der Seite „Unternehmensgruppe" (Kundenvorlage Seite 17, 07.10.2026).
 * Tabelle und Liste bleiben echtes `<table>` / `<ul>`, damit Crawler und
 * Antwortmaschinen die Fakten ohne JavaScript lesen.
 */

const H2 =
  'font-serif text-[2rem] leading-[1.08] font-medium tracking-[-0.02em] text-balance md:text-[2.6rem]'
const TH = 'bg-brand-800 px-4 py-3 text-sm font-semibold text-white'
const TD = 'border-border border-t px-4 py-3 align-top text-neutral-700'

function GroupStructure({ copy }: { copy: GroupPageCopy['structure'] }) {
  return (
    <section className="py-16 md:py-20">
      <div className={CONTAINER}>
        <h2 className={H2}>{copy.title}</h2>
        <GroupOrgChart companies={copy.companies} label={copy.chartLabel} hint={copy.chartHint} />
        <div className="border-border mt-14 overflow-x-auto border">
          <table className="w-full min-w-[40rem] border-collapse text-left text-[15px] leading-[1.6]">
            <thead>
              <tr>
                <th scope="col" className={TH}>
                  {copy.columns.company}
                </th>
                <th scope="col" className={TH}>
                  {copy.columns.role}
                </th>
                <th scope="col" className={TH}>
                  {copy.columns.relevant}
                </th>
              </tr>
            </thead>
            <tbody>
              {copy.rows.map((row) => (
                <tr key={row.company} className="even:bg-muted/50">
                  <th scope="row" className={`${TD} text-foreground font-semibold`}>
                    {row.company}
                  </th>
                  <td className={TD}>{row.role}</td>
                  <td className={TD}>{row.relevant}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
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

// Reihenfolge laut Vorlage: Aufbau (Organigramm + Tabelle), Nutzen für Eigentümer,
// interne Links. FAQ und Abschluss-CTA kommen aus der Prototyp-Shell.
export function GroupContent({ locale }: { locale: Locale }) {
  const page = getGroupPageCopy(locale)

  return (
    <>
      <GroupStructure copy={page.structure} />
      <GroupForOwners copy={page.owners} />
      <MagazineLinks copy={page.links} />
    </>
  )
}
