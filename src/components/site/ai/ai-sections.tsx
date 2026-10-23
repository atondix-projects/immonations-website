import { Link } from '@/i18n/navigation'
import type { AiPageCopy } from '@/content/ai-page'
import { cn } from '@/lib/utils'
import { CONTAINER, SECTION_LINK } from '../home/section-shell'

/**
 * Abschnitte der Seite „Immobilien-KI" unter dem Chat (Kundenvorlage 07.10.2026).
 * Dialog und Tabelle bleiben echtes `<ul>` / `<table>`, damit Crawler und
 * Antwortmaschinen die Struktur ohne JavaScript lesen.
 */

const H2 =
  'font-serif text-[2rem] leading-[1.08] font-medium tracking-[-0.02em] text-balance md:text-[2.6rem]'
const TH = 'bg-brand-800 px-4 py-3 text-sm font-semibold text-white'
const TD = 'border-border border-t px-4 py-3 align-top text-neutral-700'
const BODY = 'text-muted-foreground mt-5 max-w-[66ch] text-[17px] leading-[1.7] text-pretty'

export function AiExampleDialog({ copy }: { copy: AiPageCopy['dialog'] }) {
  return (
    <section className="py-16 md:py-20">
      <div className={CONTAINER}>
        <h2 className={H2}>{copy.title}</h2>
        <ul className="mt-8 flex max-w-[52rem] flex-col gap-4">
          {copy.turns.map((turn) => (
            <li
              key={turn.text}
              className={cn(
                'border-border max-w-[44rem] border p-5 md:p-6',
                turn.speaker === 'ai' ? 'bg-muted/50 self-start' : 'bg-background self-end',
              )}
            >
              <p className="text-brand-700 text-[11px] font-semibold tracking-[0.18em] uppercase">
                {copy.speakers[turn.speaker]}
              </p>
              <p className="mt-2 text-[17px] leading-[1.65] text-pretty">{turn.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export function AiScopeTable({ copy }: { copy: AiPageCopy['scope'] }) {
  return (
    <section className="border-border border-y py-16 md:py-20">
      <div className={CONTAINER}>
        <h2 className={H2}>{copy.title}</h2>
        <div className="border-border mt-8 overflow-x-auto border">
          <table className="w-full min-w-[34rem] border-collapse text-left text-[15px] leading-[1.6]">
            <thead>
              <tr>
                <th scope="col" className={TH}>
                  {copy.columns.can}
                </th>
                <th scope="col" className={TH}>
                  {copy.columns.cannot}
                </th>
              </tr>
            </thead>
            <tbody>
              {copy.rows.map((row) => (
                <tr key={row.can} className="even:bg-muted/50">
                  <td className={TD}>{row.can}</td>
                  <td className={TD}>{row.cannot}</td>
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

export function AiPrivacyAndHandover({
  privacy,
  handover,
}: {
  privacy: AiPageCopy['privacy']
  handover: AiPageCopy['handover']
}) {
  return (
    <section className="bg-muted/45 border-border border-b py-16 md:py-20">
      <div className={`${CONTAINER} grid gap-14 lg:grid-cols-2 lg:gap-20`}>
        <div>
          <h2 className={H2}>{privacy.title}</h2>
          <p className={BODY}>
            {privacy.text}
            <Link
              href="/privacy"
              className="text-brand-700 decoration-brand-700/40 hover:decoration-brand-700 underline underline-offset-4"
            >
              {privacy.linkLabel}
            </Link>
            {privacy.after}
          </p>
        </div>
        <div>
          <h2 className={H2}>{handover.title}</h2>
          <p className={BODY}>{handover.text}</p>
          <Link href={handover.link.href} className={`${SECTION_LINK} mt-6 inline-block`}>
            {handover.link.label}
          </Link>
        </div>
      </div>
    </section>
  )
}
