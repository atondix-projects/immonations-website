import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

const EYEBROW = 'text-[11px] font-semibold tracking-[0.18em] uppercase text-brand-700'
const ROW_TITLE = 'text-[17px] leading-[1.5] font-semibold text-neutral-900'
const CELL = 'text-[16px] leading-[1.6] text-pretty text-neutral-700'

/**
 * Tabellarische Inhalte ohne `<table>` (Ratgeber-Blöcke und Markdown-Tabellen in
 * Blogartikeln): zwei Spalten werden zur Schlüssel-Wert-Liste, ab drei Spalten wird
 * jede Zeile ein Eintrag mit Titel und nebeneinander stehenden, beschrifteten
 * Zellen (auf dem Handy untereinander). Kein Horizontal-Scroll, alles serverseitig.
 */
export function RecordList({
  caption,
  head,
  rows,
  className,
}: {
  caption?: ReactNode
  head: readonly ReactNode[]
  rows: readonly (readonly ReactNode[])[]
  className?: string
}) {
  const columns = Math.max(head.length, ...rows.map((row) => row.length))
  const detailCount = Math.max(columns - 1, 1)

  return (
    <figure
      data-guide-table={columns <= 2 ? 'list' : 'comparison'}
      className={cn('flex flex-col gap-3', className)}
    >
      {caption ? <figcaption className={EYEBROW}>{caption}</figcaption> : null}
      {columns <= 2 ? (
        <dl className="border-border flex flex-col border-y">
          {rows.map((row, rowIndex) => (
            <div
              key={rowIndex}
              className="border-border flex flex-col gap-1 border-b py-4 last:border-b-0 sm:grid sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:gap-8"
            >
              <dt className={ROW_TITLE}>{row[0]}</dt>
              <dd className={cn(CELL, 'tabular-nums')}>{row[1]}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <ul className="border-border flex flex-col border-y">
          {rows.map((row, rowIndex) => (
            <li
              key={rowIndex}
              className="border-border flex flex-col gap-3 border-b py-5 last:border-b-0"
            >
              <p className={ROW_TITLE}>{row[0]}</p>
              <dl
                className={cn(
                  'grid gap-4 sm:gap-6',
                  detailCount === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-3',
                )}
              >
                {row.slice(1).map((cell, index) => (
                  <div key={index} className="border-border border-l pl-4">
                    <dt className={cn(EYEBROW, 'mb-1')}>{head[index + 1]}</dt>
                    <dd className={CELL}>{cell}</dd>
                  </div>
                ))}
              </dl>
            </li>
          ))}
        </ul>
      )}
    </figure>
  )
}
