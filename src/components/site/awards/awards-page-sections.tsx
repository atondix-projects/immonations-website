import Image from 'next/image'
import { ArrowUpRight } from 'lucide-react'
import type { AwardId, AwardRecord, AwardsPageCopy } from '@/content/awards-page'
import { CONTAINER } from '../home/section-shell'

/**
 * Abschnitte der Seite „Auszeichnungen" (Kundenvorlage Seite 16, 07.10.2026).
 * Tabelle und Listen bleiben echtes `<table>` / `<ul>` / `<ol>`, damit Crawler und
 * Antwortmaschinen die Fakten ohne JavaScript lesen.
 */

const H2 =
  'font-serif text-[2rem] leading-[1.08] font-medium tracking-[-0.02em] text-balance md:text-[2.6rem]'
const TH = 'bg-brand-800 px-4 py-3 text-sm font-semibold text-white'
const TD = 'border-border border-t px-4 py-3 align-top text-neutral-700'

/**
 * Siegelbilder nur aus bereits freigegebenen Dateien in `public/images/awards`
 * (dieselben wie in `home/awards.tsx`). F.A.Z. und Capital laufen bewusst als
 * Wortmarke: deren Siegelnutzung ist lizenzpflichtig, das Capital-Siegel trägt
 * zudem „gültig bis 10/2025".
 */
const SEALS: Record<AwardId, { src?: string; wordmark?: string }> = {
  'faz-top-makler-2026': { wordmark: 'F.A.Z.\nINSTITUT' },
  'capital-makler-kompass-2024': { wordmark: 'Capital' },
  'immowelt-business-partner': { src: '/images/awards/immowelt-business-partner-2026.png' },
  'deutscher-immobilienpreis-2021': {
    src: '/images/awards/deutscher-immobilienpreis-network-2021.jpg',
  },
  'euipo-trademark-2026': { wordmark: 'EUIPO' },
}

function Seal({ award }: { award: AwardRecord }) {
  const seal = SEALS[award.id]

  if (seal.src) {
    return (
      <div className="relative size-16 shrink-0 overflow-hidden bg-neutral-100">
        <Image src={seal.src} alt={award.sealAlt} fill sizes="64px" className="object-contain" />
      </div>
    )
  }

  return (
    <div
      className="flex size-16 shrink-0 items-center justify-center bg-neutral-900 px-1.5"
      aria-hidden="true"
    >
      <span className="text-center font-serif text-[12px] leading-[1.15] font-medium whitespace-pre-line text-white">
        {seal.wordmark}
      </span>
    </div>
  )
}

export function AwardsOverview({ copy }: { copy: AwardsPageCopy['overview'] }) {
  return (
    <section className="py-16 md:py-20">
      <div className={CONTAINER}>
        <h2 className={H2}>{copy.title}</h2>
        <div className="border-border mt-10 overflow-x-auto border">
          <table className="w-full min-w-[44rem] border-collapse text-left text-[15px] leading-[1.6]">
            <thead>
              <tr>
                <th scope="col" className={TH}>
                  {copy.columns.award}
                </th>
                <th scope="col" className={TH}>
                  {copy.columns.issuer}
                </th>
                <th scope="col" className={`${TH} whitespace-nowrap`}>
                  {copy.columns.year}
                </th>
                <th scope="col" className={TH}>
                  {copy.columns.basis}
                </th>
              </tr>
            </thead>
            <tbody>
              {copy.rows.map((row) => (
                <tr key={row.id} className="even:bg-muted/50">
                  <th scope="row" className={`${TD} text-foreground font-semibold`}>
                    {row.award}
                  </th>
                  <td className={TD}>{row.issuer}</td>
                  <td className={`${TD} whitespace-nowrap tabular-nums`}>{row.year}</td>
                  <td className={TD}>{row.basis}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}

export function AwardsWhy({ copy }: { copy: AwardsPageCopy['why'] }) {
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

/**
 * „Nachweise" als Zeitleiste: je Auszeichnung Siegel, Jahr, Vergabestelle und — wo eine
 * geprüfte Quelle vorliegt — der Link „Nachweis ansehen". Sortiert nach Vergabedatum.
 */
export function AwardsProofTimeline({
  copy,
  awards,
}: {
  copy: AwardsPageCopy['proof']
  awards: AwardRecord[]
}) {
  const timeline = [...awards].sort((a, b) => a.sortDate.localeCompare(b.sortDate))

  return (
    <section className="py-16 md:py-20">
      <div className={CONTAINER}>
        <h2 className={H2}>{copy.title}</h2>
        <ol className="border-border mt-10 border-l">
          {timeline.map((award) => (
            <li key={award.id} className="relative pb-10 pl-8 last:pb-0 md:pl-12">
              <span
                className="bg-brand-700 absolute top-1.5 -left-[5px] size-2.5 rounded-full"
                aria-hidden="true"
              />
              <p className="text-brand-700 font-mono text-sm tabular-nums">{award.year}</p>
              <div className="mt-3 flex items-start gap-5">
                <Seal award={award} />
                <div className="min-w-0">
                  <h3 className="font-serif text-xl leading-tight font-semibold text-balance">
                    {award.award}
                  </h3>
                  <p className="text-muted-foreground mt-1.5 text-sm">{award.issuer}</p>
                  {award.proofHref ? (
                    <a
                      href={award.proofHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-brand-700 hover:text-brand-800 tap-area mt-3 inline-flex items-center gap-1.5 text-sm font-semibold transition-colors"
                    >
                      {copy.linkLabel}
                      <span className="sr-only">: {award.award}</span>
                      <ArrowUpRight className="size-4" aria-hidden="true" />
                    </a>
                  ) : null}
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
