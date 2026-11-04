import { useId, type ReactNode } from 'react'
import { Check, TriangleAlert } from 'lucide-react'
import { cn } from '@/lib/utils'

/** Markiert eine Spalte als Vorteil (`pro`) oder Risiko/Abwägung (`con`). */
export type RecordTone = 'pro' | 'con'

type Cells = readonly ReactNode[]
type Tones = readonly (RecordTone | null)[] | undefined

const EYEBROW = 'text-[11px] font-semibold tracking-[0.18em] uppercase text-brand-700'
const LABEL = 'text-[11px] font-semibold tracking-[0.16em] uppercase text-neutral-600'
const ROW_TITLE = 'text-[16px] leading-[1.5] font-semibold text-neutral-900'
const CELL = 'text-[16px] leading-[1.6] text-pretty text-neutral-700'

/** Feste Klassen je Detailspaltenzahl, damit Tailwind sie statisch findet. */
const MATRIX_COLUMNS: Record<number, string> = {
  1: 'sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]',
  2: 'sm:grid-cols-[minmax(0,0.8fr)_repeat(2,minmax(0,1fr))]',
  3: 'sm:grid-cols-[minmax(0,0.8fr)_repeat(3,minmax(0,1fr))]',
}

const TONE = {
  pro: { Icon: Check, color: 'text-success' },
  con: { Icon: TriangleAlert, color: 'text-warning' },
} as const

/**
 * Tabellarische Inhalte ohne `<table>` (Ratgeber-Blöcke und Markdown-Tabellen in
 * Blogartikeln). Zwei Spalten werden zur Schlüssel-Wert-Liste; ab drei Spalten eine
 * kompakte Vergleichsmatrix mit ARIA-Tabellenrollen: Spaltenköpfe einmal oben, jede
 * Zeile eine Zeile — auf dem Handy untereinander, ohne Horizontal-Scroll. `tones`
 * (Pro/Contra je Spalte) setzt Vorteil-/Risiko-Symbole. Beschriftungen kommen immer
 * aus `head`, alles serverseitig.
 */
export function RecordList({
  caption,
  head,
  rows,
  tones,
  className,
}: {
  caption?: ReactNode
  head: Cells
  rows: readonly Cells[]
  tones?: Tones
  className?: string
}) {
  const captionId = useId()
  const columns = Math.max(head.length, ...rows.map((row) => row.length))

  return (
    <figure
      data-guide-table={columns <= 2 ? 'list' : 'comparison'}
      className={cn('flex flex-col gap-3', className)}
    >
      {caption ? (
        <figcaption id={captionId} className={EYEBROW}>
          {caption}
        </figcaption>
      ) : null}
      {columns <= 2 ? (
        <KeyValueList rows={rows} />
      ) : (
        <ComparisonMatrix
          head={head}
          rows={rows}
          tones={tones}
          columns={columns}
          labelledBy={caption ? captionId : undefined}
        />
      )}
    </figure>
  )
}

function KeyValueList({ rows }: { rows: readonly Cells[] }) {
  return (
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
  )
}

function ToneIcon({ tone, className }: { tone: RecordTone | null; className?: string }) {
  if (!tone) return null
  const { Icon, color } = TONE[tone]
  return (
    <Icon
      aria-hidden="true"
      strokeWidth={2.5}
      className={cn('size-3.5 shrink-0', color, className)}
    />
  )
}

function ComparisonMatrix({
  head,
  rows,
  tones,
  columns,
  labelledBy,
}: {
  head: Cells
  rows: readonly Cells[]
  tones: Tones
  columns: number
  labelledBy?: string
}) {
  const grid = cn('sm:grid sm:gap-x-6', MATRIX_COLUMNS[columns - 1] ?? MATRIX_COLUMNS[3])
  const details = Array.from({ length: columns - 1 }, (_, index) => index + 1)

  return (
    <div role="table" aria-labelledby={labelledBy} className="border-border border-y">
      {/* Spaltenköpfe: auf dem Handy nur für Screenreader, ab `sm` sichtbar. */}
      <div role="rowgroup" className="sr-only sm:not-sr-only">
        <div role="row" className={cn(grid, 'border-border border-b py-2.5')}>
          <span role="columnheader" className={LABEL}>
            {head[0]}
          </span>
          {details.map((column) => (
            <span
              key={column}
              role="columnheader"
              className={cn(LABEL, 'inline-flex items-center gap-1.5')}
            >
              <ToneIcon tone={tones?.[column] ?? null} />
              {head[column]}
            </span>
          ))}
        </div>
      </div>
      <div role="rowgroup">
        {rows.map((row, rowIndex) => (
          <div
            key={rowIndex}
            role="row"
            className={cn(
              grid,
              'border-border flex flex-col gap-1.5 border-b py-4 last:border-b-0',
            )}
          >
            <span role="rowheader" className={ROW_TITLE}>
              {row[0]}
            </span>
            {details.map((column) => (
              <MatrixCell
                key={column}
                label={head[column]}
                tone={tones?.[column] ?? null}
                value={row[column]}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

function MatrixCell({
  label,
  tone,
  value,
}: {
  label: ReactNode
  tone: RecordTone | null
  value: ReactNode
}) {
  return (
    <span role="cell" className={cn(CELL, 'flex items-start gap-2')}>
      {/* Handy: Symbol bzw. Kurzlabel ersetzt die ausgeblendeten Spaltenköpfe. */}
      {tone ? <ToneIcon tone={tone} className="mt-[0.3em] sm:hidden" /> : null}
      <span className="min-w-0">
        {!tone ? (
          <span aria-hidden="true" className="text-neutral-500 sm:hidden">
            {label}:{' '}
          </span>
        ) : null}
        {value}
      </span>
    </span>
  )
}
