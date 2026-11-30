'use client'

import Image from '@/components/site/managed-image'
import { useRef, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import { MAGAZINE_ISSUES, type MagazineIssue } from '@/lib/content/magazine'
import { cn } from '@/lib/utils'
import { MagazineFlipbook, type MagazineFlipbookLabels } from './magazine-flipbook'

/**
 * Aktuelle REVIER-Ausgabe im Blätterbuch und darunter „Das REVIER-Archiv“ (Protokoll
 * 11.11.2026, Punkt 5): eine Kachel je Ausgabe mit Titelbild, Nummer, Quartal und Jahr. Eine
 * Kachel öffnet ihre Ausgabe im selben Blätterbuch — kein eigener Seitenaufruf, damit
 * es eine Magazin-URL bleibt.
 */

export type MagazineShelfLabels = {
  /** „Aktuelle Ausgabe“ */
  readonly current: string
  /** Vorlage mit `{number}`, `{quarter}` und `{year}`. */
  readonly issue: string
  readonly archiveTitle: string
  readonly archiveText: string
  /** Vorlage mit `{title}`. */
  readonly open: string
  readonly showing: string
}

function issueLine(template: string, issue: MagazineIssue) {
  return template
    .replace('{number}', issue.number)
    .replace('{quarter}', String(issue.quarter))
    .replace('{year}', String(issue.year))
}

export function MagazineShelf({
  reader,
  labels,
  showArchive,
}: {
  reader: MagazineFlipbookLabels
  labels: MagazineShelfLabels
  showArchive: boolean
}) {
  const [selectedId, setSelectedId] = useState(MAGAZINE_ISSUES[0].id)
  const captionRef = useRef<HTMLParagraphElement>(null)
  const reduceMotion = useReducedMotion()
  const issue = MAGAZINE_ISSUES.find((entry) => entry.id === selectedId) ?? MAGAZINE_ISSUES[0]
  const isCurrent = issue.id === MAGAZINE_ISSUES[0].id

  function open(id: string) {
    setSelectedId(id)
    captionRef.current?.scrollIntoView({
      block: 'start',
      behavior: reduceMotion ? 'auto' : 'smooth',
    })
    captionRef.current?.focus({ preventScroll: true })
  }

  return (
    <>
      <p
        ref={captionRef}
        tabIndex={-1}
        aria-live="polite"
        className="mt-10 flex scroll-mt-28 flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm outline-none"
      >
        {isCurrent ? (
          <span className="bg-brand-700 px-2 py-0.5 text-[11px] font-semibold tracking-[0.12em] text-white uppercase">
            {labels.current}
          </span>
        ) : null}
        <span className="font-semibold">{issue.title}</span>
        <span className="text-muted-foreground">{issueLine(labels.issue, issue)}</span>
      </p>

      <MagazineFlipbook
        key={issue.id}
        pages={issue.pages}
        labels={{ ...reader, pageAlt: reader.pageAlt.replace('{title}', issue.title) }}
      />

      {showArchive ? (
        <section aria-labelledby="revier-archiv" className="border-border mt-16 border-t pt-12">
          <h2
            id="revier-archiv"
            className="font-serif text-[2rem] leading-[1.08] font-medium tracking-[-0.02em] text-balance md:text-[2.6rem]"
          >
            {labels.archiveTitle}
          </h2>
          <p className="text-muted-foreground mt-4 max-w-[60ch] text-[17px] leading-[1.7] text-pretty">
            {labels.archiveText}
          </p>
          <ul className="mt-8 grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
            {MAGAZINE_ISSUES.map((entry, index) => {
              const selected = entry.id === issue.id
              const cover = entry.pages[0]
              return (
                <li key={entry.id}>
                  <button
                    type="button"
                    onClick={() => open(entry.id)}
                    aria-pressed={selected}
                    aria-label={labels.open.replace('{title}', entry.title)}
                    className="group/issue focus-visible:ring-brand-400 block w-full cursor-pointer text-left focus-visible:ring-2 focus-visible:ring-offset-4 focus-visible:outline-none"
                  >
                    <span
                      className={cn(
                        'relative block aspect-[2800/3928] overflow-hidden bg-[#f4f1ea] shadow-[0_14px_34px_-18px_rgba(20,23,29,0.45)] ring-1 transition-[transform,box-shadow] duration-300 group-hover/issue:-translate-y-1 group-hover/issue:shadow-[0_22px_44px_-20px_rgba(20,23,29,0.5)] motion-reduce:transition-none motion-reduce:group-hover/issue:translate-y-0',
                        selected ? 'ring-brand-700 ring-2' : 'ring-neutral-900/10',
                      )}
                    >
                      {cover ? (
                        <Image
                          src={cover.src}
                          alt=""
                          fill
                          sizes="(min-width: 1024px) 260px, (min-width: 640px) 30vw, 45vw"
                          className="object-cover"
                        />
                      ) : null}
                    </span>
                    <span className="mt-4 flex flex-wrap items-center gap-2">
                      <span className="font-semibold">{entry.title}</span>
                      {index === 0 ? (
                        <span className="text-brand-700 text-[11px] font-semibold tracking-[0.12em] uppercase">
                          {labels.current}
                        </span>
                      ) : null}
                    </span>
                    <span className="text-muted-foreground mt-1 block text-sm">
                      {selected ? labels.showing : issueLine(labels.issue, entry)}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      ) : null}
    </>
  )
}
