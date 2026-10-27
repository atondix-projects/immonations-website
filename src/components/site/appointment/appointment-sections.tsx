import Image from 'next/image'
import { Link } from '@/i18n/navigation'
import type { AppointmentPageCopy } from '@/content/appointment-page'
import { FOUNDER } from '@/lib/content/founder'
import { CONTAINER, SECTION_LINK } from '../home/section-shell'

/**
 * Abschnitte der Seite „Erstgespräch anfragen" (Kundenvorlage 07.10.2026). Tabelle und
 * Listen bleiben echtes `<table>` / `<ol>` / `<ul>`, damit Crawler und Antwortmaschinen
 * die Struktur ohne JavaScript lesen.
 */

const H2 =
  'font-serif text-[2rem] leading-[1.08] font-medium tracking-[-0.02em] text-balance md:text-[2.6rem]'
const TH = 'bg-brand-800 px-4 py-3 text-sm font-semibold text-white'
const TD = 'border-border border-t px-4 py-3 align-top text-neutral-700'

export function AppointmentFormats({ copy }: { copy: AppointmentPageCopy['formats'] }) {
  return (
    <section className="py-16 md:py-20">
      <div className={CONTAINER}>
        <h2 className={H2}>{copy.title}</h2>
        <div className="border-border mt-8 overflow-x-auto border">
          <table className="w-full min-w-[34rem] border-collapse text-left text-[15px] leading-[1.6]">
            <thead>
              <tr>
                <th scope="col" className={TH}>
                  {copy.columns.format}
                </th>
                <th scope="col" className={TH}>
                  {copy.columns.idealFor}
                </th>
                <th scope="col" className={TH}>
                  {copy.columns.duration}
                </th>
              </tr>
            </thead>
            <tbody>
              {copy.rows.map((row) => (
                <tr key={row.format} className="even:bg-muted/50">
                  <th
                    scope="row"
                    className="border-border border-t px-4 py-3 align-top font-semibold text-neutral-900"
                  >
                    {row.format}
                  </th>
                  <td className={TD}>{row.idealFor}</td>
                  <td className={`${TD} whitespace-nowrap`}>{row.duration}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Link href={copy.link.href} className={`${SECTION_LINK} mt-6 inline-block`}>
          {copy.link.label}
        </Link>
      </div>
    </section>
  )
}

export function AppointmentConversation({
  steps,
  prepare,
}: {
  steps: AppointmentPageCopy['steps']
  prepare: AppointmentPageCopy['prepare']
}) {
  return (
    <section className="border-border border-y py-16 md:py-20">
      <div className={`${CONTAINER} grid gap-14 lg:grid-cols-[1.15fr_0.85fr] lg:gap-20`}>
        <div>
          <h2 className={H2}>{steps.title}</h2>
          <ol className="mt-8 flex flex-col gap-px bg-neutral-900/10">
            {steps.items.map((step, index) => (
              <li key={step.term} className="bg-background flex gap-5 py-5">
                <span className="text-brand-700 pt-0.5 font-mono text-xs tabular-nums">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <p className="text-[17px] leading-[1.65] text-pretty">
                  <strong className="font-semibold">{step.term}:</strong> {step.text}
                </p>
              </li>
            ))}
          </ol>
          <Link href={steps.link.href} className={`${SECTION_LINK} mt-6 inline-block`}>
            {steps.link.label}
          </Link>
        </div>
        <div className="bg-muted/45 border-border self-start border p-7 md:p-9">
          <h2 className="font-serif text-2xl leading-[1.12] font-semibold tracking-[-0.02em] text-balance md:text-3xl">
            {prepare.title}
          </h2>
          <ul className="marker:text-brand-600 mt-6 flex list-disc flex-col gap-3 pl-5 text-[16px] leading-[1.65] text-neutral-700">
            {prepare.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

export function AppointmentContactPerson({ copy }: { copy: AppointmentPageCopy['contact'] }) {
  return (
    <section className="py-16 md:py-20">
      <div className={`${CONTAINER} grid items-center gap-8 sm:grid-cols-[180px_1fr] md:gap-12`}>
        <Image
          src={FOUNDER.portrait.src}
          alt={copy.portraitAlt}
          width={FOUNDER.portrait.width}
          height={FOUNDER.portrait.height}
          sizes="180px"
          className="h-auto w-[150px] bg-neutral-800 sm:w-full"
        />
        <div className="min-w-0">
          <h2 className={H2}>{copy.title}</h2>
          <p className="text-muted-foreground mt-4 max-w-[62ch] text-[17px] leading-[1.7] text-pretty">
            {copy.text}
          </p>
          <div className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
            {copy.links.map((link) => (
              <Link key={link.label} href={link.href} className={SECTION_LINK}>
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
