import { ArrowUpRight } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import type { MagazinePageCopy } from '@/content/magazine-page'
import { CONTAINER, SECTION_LINK } from '../home/section-shell'

/**
 * Textabschnitte unter dem REVIER-Blätterbuch (Kundenvorlage Seite 14, 07.10.2026).
 * Google liest die Heftseiten (Bilder) nicht — hier steht der indexierbare Text.
 * Inhaltsverzeichnis und Geschichten erscheinen erst, wenn die Ausgabe Inhalte liefert.
 */

const H2 =
  'font-serif text-[2rem] leading-[1.08] font-medium tracking-[-0.02em] text-balance md:text-[2.6rem]'
const BODY = 'text-muted-foreground mt-5 max-w-[66ch] text-[17px] leading-[1.7] text-pretty'
const TH = 'bg-brand-800 px-4 py-3 text-sm font-semibold text-white'
const TD = 'border-border border-t px-4 py-3 align-top text-neutral-700'

export function MagazineIssue({ copy }: { copy: MagazinePageCopy['issue'] }) {
  if (copy.contents.length === 0 && copy.stories.length === 0) return null

  return (
    <section className="py-16 md:py-20">
      <div className={CONTAINER}>
        {copy.contents.length > 0 ? (
          <>
            <h2 className={H2}>{copy.contentsTitle}</h2>
            <div className="border-border bg-background mt-8 max-w-[56rem] overflow-x-auto border">
              <table className="w-full border-collapse text-left text-[15px] leading-[1.6]">
                <thead>
                  <tr>
                    <th scope="col" className={`${TH} w-24`}>
                      {copy.contentsColumns.page}
                    </th>
                    <th scope="col" className={TH}>
                      {copy.contentsColumns.topic}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {copy.contents.map((entry) => (
                    <tr key={`${entry.page}-${entry.topic}`}>
                      <td className={`${TD} font-mono tabular-nums`}>{entry.page}</td>
                      <td className={TD}>{entry.topic}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : null}

        {copy.stories.length > 0 ? (
          <div className={copy.contents.length > 0 ? 'mt-16' : undefined}>
            <h2 className={H2}>{copy.storiesTitle}</h2>
            <div className="border-border mt-8 grid gap-px border bg-neutral-900/10 md:grid-cols-2">
              {copy.stories.map((story) => (
                <article key={story.title} className="bg-background flex flex-col p-7 md:p-9">
                  <h3 className="font-serif text-xl leading-tight font-semibold text-balance">
                    {story.title}
                  </h3>
                  <p className="text-muted-foreground mt-3 text-[15px] leading-[1.75]">
                    {story.text}
                  </p>
                  <Link
                    href={story.link.href}
                    className={`${SECTION_LINK} mt-auto inline-block pt-6`}
                  >
                    {story.link.label}
                  </Link>
                </article>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  )
}

export function MagazineWhyAndPrint({
  why,
  print,
}: {
  why: MagazinePageCopy['why']
  print: MagazinePageCopy['print']
}) {
  return (
    <section className="border-border bg-muted/45 border-y py-16 md:py-20">
      <div className={`${CONTAINER} grid gap-12 lg:grid-cols-2 lg:gap-16`}>
        <div>
          <h2 className={H2}>{why.title}</h2>
          <p className={BODY}>{why.text}</p>
        </div>
        <div>
          <h2 className={H2}>{print.title}</h2>
          <p className={BODY}>{print.text}</p>
          <Link href={print.link.href} className={`${SECTION_LINK} mt-6 inline-block`}>
            {print.link.label}
          </Link>
        </div>
      </div>
    </section>
  )
}

export function MagazineLinks({ copy }: { copy: MagazinePageCopy['links'] }) {
  return (
    <nav aria-label={copy.title} className="py-12 md:py-16">
      <div className={CONTAINER}>
        <p className="text-primary text-[13px] font-semibold tracking-[0.16em] uppercase">
          {copy.title}
        </p>
        <ul className="border-border mt-6 grid gap-px border bg-neutral-900/10 sm:grid-cols-2 lg:grid-cols-4">
          {copy.items.map((item) => (
            <li key={item.label} className="bg-background">
              <Link
                href={item.href}
                className="hover:text-brand-700 flex items-center justify-between gap-4 p-6 font-serif text-lg font-semibold transition-colors"
              >
                {item.label}
                <ArrowUpRight className="text-brand-700 size-4 shrink-0" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  )
}
