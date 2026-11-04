import { Link } from '@/i18n/navigation'
import type { WarningSignsPageCopy } from '@/content/warning-signs-page'
import { CONTAINER, SECTION_LINK } from '../home/section-shell'

/**
 * Abschnitte der Seite „Warnsignale beim Immobilienverkauf" (Kundenvorlage 07.10.2026).
 * Alles ist serverseitig gerenderte Semantik (`<ol>` / `<ul>` / `<dl>`, keine Tabellen),
 * damit Crawler und Antwortmaschinen die Struktur ohne JavaScript lesen.
 */

const H2 =
  'font-serif text-[2rem] leading-[1.08] font-medium tracking-[-0.02em] text-balance md:text-[2.6rem]'
const BODY = 'text-muted-foreground mt-5 max-w-[66ch] text-[17px] leading-[1.7] text-pretty'
const LABEL = 'text-brand-700 text-[11px] font-semibold tracking-[0.18em] uppercase'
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
        <ol className="mt-10 grid gap-4">
          {copy.rows.map((row, index) => (
            <li
              key={row.sign}
              className="border-border bg-background grid border md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
            >
              <div className="p-6 md:p-8">
                <span className="text-brand-700 font-mono text-xs tabular-nums" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h3 className="mt-3 font-serif text-xl leading-tight font-semibold tracking-[-0.015em] text-balance md:text-2xl">
                  {row.sign}
                </h3>
                <p className="sr-only">{copy.columns.statement}</p>
                <blockquote className="border-brand-600 mt-5 border-l-2 pl-4 font-serif text-[17px] leading-[1.55] text-neutral-700 italic">
                  {row.statement}
                </blockquote>
              </div>
              <dl className="border-border grid gap-6 border-t p-6 md:border-t-0 md:border-l md:p-8">
                <div>
                  <dt className={LABEL}>{copy.columns.scheme}</dt>
                  <dd className="mt-2 text-[15px] leading-[1.65] text-pretty text-neutral-700">
                    {row.scheme}
                  </dd>
                </div>
                <div>
                  <dt className={LABEL}>{copy.columns.risk}</dt>
                  <dd className="text-foreground mt-2 text-[15px] leading-[1.65] text-pretty">
                    {row.risk}
                  </dd>
                </div>
              </dl>
            </li>
          ))}
        </ol>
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
        <div className="mt-10 hidden grid-cols-2 gap-px md:grid" aria-hidden="true">
          <p className="bg-neutral-700 px-8 py-3 text-sm font-semibold text-white">
            {copy.columns.dubious}
          </p>
          <p className="bg-brand-800 px-8 py-3 text-sm font-semibold text-white">
            {copy.columns.immonation}
          </p>
        </div>
        <ul className="mt-10 grid gap-4 md:mt-px md:gap-px">
          {copy.rows.map((row) => (
            <li key={row.dubious} className="grid gap-px md:grid-cols-2">
              <div className="border-border bg-muted/60 border p-6 md:border-0 md:px-8 md:py-6">
                <p className={`${LABEL} md:sr-only`}>{copy.columns.dubious}</p>
                <p className="mt-2 text-[15px] leading-[1.65] text-pretty text-neutral-600 md:mt-0">
                  {row.dubious}
                </p>
              </div>
              <div className="border-border border-l-brand-600 bg-background border border-l-2 p-6 md:border-0 md:border-l-2 md:px-8 md:py-6">
                <p className={`${LABEL} md:sr-only`}>{copy.columns.immonation}</p>
                <p className="text-foreground mt-2 text-[15px] leading-[1.65] font-medium text-pretty md:mt-0">
                  {row.immonation}
                </p>
              </div>
            </li>
          ))}
        </ul>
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
