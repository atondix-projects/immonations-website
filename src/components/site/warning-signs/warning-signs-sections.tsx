import { Link } from '@/i18n/navigation'
import type { WarningSignsPageCopy } from '@/content/warning-signs-page'
import { CONTAINER, SECTION_LINK } from '../home/section-shell'

/**
 * Abschnitte der Seite „Warnsignale beim Immobilienverkauf" (Kundenvorlage 07.10.2026).
 * Listen und Tabellen bleiben echtes `<ol>` / `<ul>` / `<table>`, damit Crawler und
 * Antwortmaschinen die Struktur ohne JavaScript lesen.
 */

const H2 =
  'font-serif text-[2rem] leading-[1.08] font-medium tracking-[-0.02em] text-balance md:text-[2.6rem]'
const BODY = 'text-muted-foreground mt-5 max-w-[66ch] text-[17px] leading-[1.7] text-pretty'
const TH = 'bg-brand-800 px-4 py-3 text-sm font-semibold text-white'
const TD = 'border-border border-t px-4 py-3 align-top text-neutral-700'
const LINK = `${SECTION_LINK} inline-block`

export function WarningSignsPattern({ copy }: { copy: WarningSignsPageCopy['pattern'] }) {
  return (
    <section className="py-16 md:py-20">
      <div className={CONTAINER}>
        <h2 className={H2}>{copy.title}</h2>
        <p className={BODY}>{copy.text}</p>
        <ol className="border-border mt-10 grid gap-px border bg-neutral-900/10 md:grid-cols-2 xl:grid-cols-4">
          {copy.steps.map((step, index) => (
            <li key={step.term} className="bg-background flex flex-col p-7 md:p-8">
              <span className="text-brand-700 font-mono text-xs tabular-nums" aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>
              <h3 className="mt-5 font-serif text-xl leading-tight font-semibold text-balance">
                {step.term}
              </h3>
              <p className="text-muted-foreground mt-3 text-[15px] leading-[1.7]">{step.text}</p>
            </li>
          ))}
        </ol>
        <Link href={copy.link.href} className={`${LINK} mt-8`}>
          {copy.link.label}
        </Link>
      </div>
    </section>
  )
}

export function WarningSignsStatements({ copy }: { copy: WarningSignsPageCopy['statements'] }) {
  return (
    <section className="border-border bg-muted/45 border-y py-16 md:py-20">
      <div className={CONTAINER}>
        <h2 className={H2}>{copy.title}</h2>
        <p className={BODY}>{copy.text}</p>
        <div className="border-border bg-background mt-10 overflow-x-auto border">
          <table className="w-full min-w-[56rem] border-collapse text-left text-[15px] leading-[1.6]">
            <thead>
              <tr>
                <th scope="col" className={TH}>
                  {copy.columns.sign}
                </th>
                <th scope="col" className={TH}>
                  {copy.columns.statement}
                </th>
                <th scope="col" className={TH}>
                  {copy.columns.scheme}
                </th>
                <th scope="col" className={TH}>
                  {copy.columns.risk}
                </th>
              </tr>
            </thead>
            <tbody>
              {copy.rows.map((row) => (
                <tr key={row.sign} className="even:bg-muted/50">
                  <th
                    scope="row"
                    className="border-border text-foreground border-t px-4 py-3 align-top font-semibold"
                  >
                    {row.sign}
                  </th>
                  <td className={`${TD} italic`}>{row.statement}</td>
                  <td className={TD}>{row.scheme}</td>
                  <td className={TD}>{row.risk}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}

export function WarningSignsDamages({ copy }: { copy: WarningSignsPageCopy['damages'] }) {
  return (
    <section className="py-16 md:py-20">
      <div className={CONTAINER}>
        <h2 className={H2}>{copy.title}</h2>
        <p className={BODY}>{copy.text}</p>
        <ul className="mt-10 grid gap-4 md:grid-cols-2">
          {copy.items.map((item) => (
            <li
              key={item.term}
              className="border-border border-l-brand-500 bg-card border border-l-2 px-6 py-5 md:px-7 md:py-6"
            >
              <h3 className="font-serif text-[1.2rem] leading-tight font-semibold tracking-[-0.015em] md:text-[1.35rem]">
                {item.term}
              </h3>
              <p className="text-muted-foreground mt-2 text-[15px] leading-[1.65] text-pretty">
                {item.text}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export function WarningSignsComparison({ copy }: { copy: WarningSignsPageCopy['comparison'] }) {
  return (
    <section className="border-border border-y py-16 md:py-20">
      <div className={CONTAINER}>
        <h2 className={H2}>{copy.title}</h2>
        <p className={BODY}>{copy.text}</p>
        <div className="border-border mt-10 overflow-x-auto border">
          <table className="w-full min-w-[34rem] border-collapse text-left text-[15px] leading-[1.6]">
            <thead>
              <tr>
                <th scope="col" className={TH}>
                  {copy.columns.dubious}
                </th>
                <th scope="col" className={TH}>
                  {copy.columns.immonation}
                </th>
              </tr>
            </thead>
            <tbody>
              {copy.rows.map((row) => (
                <tr key={row.dubious} className="even:bg-muted/50">
                  <td className={TD}>{row.dubious}</td>
                  <td className={`${TD} text-foreground font-medium`}>{row.immonation}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Link href={copy.link.href} className={`${LINK} mt-8`}>
          {copy.link.label}
        </Link>
      </div>
    </section>
  )
}

export function WarningSignsNumbers({ copy }: { copy: WarningSignsPageCopy['numbers'] }) {
  return (
    <section className="bg-muted/45 border-border border-b py-16 md:py-20">
      <div className={CONTAINER}>
        <h2 className={H2}>{copy.title}</h2>
        <ul className="border-border mt-10 grid gap-px border bg-neutral-900/10 md:grid-cols-3">
          {copy.items.map((item) => (
            <li
              key={item}
              className="bg-background p-7 font-serif text-xl leading-snug font-semibold text-balance md:p-8"
            >
              {item}
            </li>
          ))}
        </ul>
        <div className="mt-8 flex flex-wrap gap-x-8 gap-y-4">
          {copy.links.map((link) => (
            <Link key={link.label} href={link.href} className={LINK}>
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
