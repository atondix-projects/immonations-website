import Image from '@/components/site/managed-image'
import { Clock } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import type { AppointmentPageCopy } from '@/content/appointment-page'
import { FOUNDER } from '@/lib/content/founder'
import { cn } from '@/lib/utils'
import { cardGridColumns, cardGridSpan } from '../templates/card-grid'
import { CONTAINER, SECTION_LINK } from '../home/section-shell'

/**
 * Abschnitte der Seite „Erstgespräch anfragen" (Kundenvorlage 07.10.2026). Formate und
 * Listen bleiben echtes `<ul>` / `<ol>`, damit Crawler und Antwortmaschinen
 * die Struktur ohne JavaScript lesen.
 */

const H2 =
  'font-serif text-[2rem] leading-[1.08] font-medium tracking-[-0.02em] text-balance md:text-[2.6rem]'

export function AppointmentFormats({ copy }: { copy: AppointmentPageCopy['formats'] }) {
  return (
    <section className="py-16 md:py-20">
      <div className={CONTAINER}>
        <h2 className={H2}>{copy.title}</h2>
        <ul className={cn('mt-8 grid gap-px bg-neutral-900/10', cardGridColumns(copy.rows.length))}>
          {copy.rows.map((row, index) => (
            <li
              key={row.format}
              className={cn(
                'bg-background flex flex-col p-6 md:p-8',
                cardGridSpan(index, copy.rows.length),
              )}
            >
              <article className="flex h-full flex-col">
                <p className="text-brand-700 flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] uppercase">
                  <Clock aria-hidden="true" className="size-3.5" />
                  <span className="sr-only">{copy.columns.duration}: </span>
                  {row.duration}
                </p>
                <h3 className="mt-4 font-serif text-2xl leading-[1.12] font-semibold tracking-[-0.02em] text-balance">
                  {row.format}
                </h3>
                <p className="mt-5 text-[11px] font-semibold tracking-[0.18em] text-neutral-500 uppercase">
                  {copy.columns.idealFor}
                </p>
                <p className="mt-1.5 text-[16px] leading-[1.65] text-pretty text-neutral-700">
                  {row.idealFor}
                </p>
              </article>
            </li>
          ))}
        </ul>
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
