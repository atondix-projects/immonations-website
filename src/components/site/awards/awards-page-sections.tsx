import { ManagedAnchor } from '@/components/site/managed-anchor'
import Image from '@/components/site/managed-image'
import { ArrowUpRight } from 'lucide-react'
import type { AwardId, AwardRecord, AwardsPageCopy } from '@/content/awards-page'
import { CONTAINER } from '../home/section-shell'

/**
 * Abschnitte der Seite „Auszeichnungen" (Kundenvorlage Seite 16, 07.10.2026).
 * Überblick, Listen und Zeitleiste sind serverseitig gerenderte `<ul>` / `<ol>` / `<dl>`,
 * damit Crawler und Antwortmaschinen die Fakten ohne JavaScript lesen.
 */

const H2 =
  'font-serif text-[2rem] leading-[1.08] font-medium tracking-[-0.02em] text-balance md:text-[2.6rem]'
const DT = 'text-brand-700 text-[11px] font-semibold tracking-[0.18em] uppercase'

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
        <ul className="border-border mt-10 border-y">
          {copy.rows.map((row) => (
            // `id`: the homepage seal strip links straight to its award's row.
            <li
              key={row.id}
              id={row.id}
              className="border-border scroll-mt-[calc(var(--header-height)+1.5rem)] border-b last:border-b-0"
            >
              <article className="grid gap-x-10 gap-y-5 py-8 md:grid-cols-[9rem_minmax(0,1fr)_minmax(0,1.25fr)] md:py-10">
                <p className="text-brand-700 font-serif text-[2rem] leading-none font-medium tracking-[-0.02em] tabular-nums md:text-[2.4rem]">
                  <span className="sr-only">{copy.columns.year}: </span>
                  {row.year}
                </p>
                <div className="min-w-0">
                  <h3 className="font-serif text-xl leading-tight font-semibold text-balance md:text-2xl">
                    {row.award}
                  </h3>
                  <dl className="mt-3">
                    <dt className={DT}>{copy.columns.issuer}</dt>
                    <dd className="mt-1 text-[17px] leading-[1.5] text-neutral-700">
                      {row.issuer}
                    </dd>
                  </dl>
                </div>
                <dl className="md:border-border min-w-0 md:border-l md:pl-10">
                  <dt className={DT}>{copy.columns.basis}</dt>
                  <dd className="mt-1 text-[17px] leading-[1.65] text-pretty text-neutral-700">
                    {row.basis}
                  </dd>
                </dl>
              </article>
            </li>
          ))}
        </ul>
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
                    <ManagedAnchor
                      href={award.proofHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-brand-700 hover:text-brand-800 tap-area mt-3 inline-flex items-center gap-1.5 text-sm font-semibold transition-colors"
                    >
                      {copy.linkLabel}
                      <span className="sr-only">: {award.award}</span>
                      <ArrowUpRight className="size-4" aria-hidden="true" />
                    </ManagedAnchor>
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
