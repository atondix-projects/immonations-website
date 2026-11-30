import { ManagedAnchor } from '@/components/site/managed-anchor'
import { ExternalLink } from 'lucide-react'

export type AuthorityEntry = { area: string; authority: string }

type AuthorityListProps = {
  rows: readonly AuthorityEntry[]
  columns: { area: string; authority: string; online: string }
  onlineLabel: string
  onlineHref: string
  ariaLabel: string
}

const LABEL = 'text-muted-foreground text-[11px] font-semibold tracking-[0.16em] uppercase'

/**
 * Zuständige Gutachterausschüsse je Stadt/Landkreis als Verzeichnis statt Tabelle:
 * Ort als Serifen-Überschrift, darunter Stelle und Link zu BORIS. Jede Zeile ist ein
 * Datensatz (`article`), kein Zellenraster — so bricht nichts auf 375 px.
 */
export function AuthorityList({
  rows,
  columns,
  onlineLabel,
  onlineHref,
  ariaLabel,
}: AuthorityListProps) {
  return (
    <ul
      aria-label={ariaLabel}
      className="border-border bg-background divide-border divide-y border"
    >
      {rows.map((row) => (
        <li key={row.area}>
          <article className="grid gap-x-8 gap-y-4 px-5 py-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_auto] md:items-center md:px-8">
            <h3 className="font-serif text-xl leading-snug font-medium tracking-[-0.01em] text-neutral-900 md:text-2xl">
              {row.area}
            </h3>
            <dl className="contents">
              <div className="flex flex-col gap-1.5">
                <dt className={LABEL}>{columns.authority}</dt>
                <dd className="text-[16px] leading-[1.6] text-neutral-700">{row.authority}</dd>
              </div>
              <div className="flex flex-col gap-1.5 md:items-end">
                <dt className={LABEL}>{columns.online}</dt>
                <dd>
                  <ManagedAnchor
                    href={onlineHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-brand-700 inline-flex min-h-11 items-center gap-1.5 font-semibold underline-offset-4 hover:underline"
                  >
                    {onlineLabel}
                    <ExternalLink className="size-3.5" aria-hidden="true" />
                  </ManagedAnchor>
                </dd>
              </div>
            </dl>
          </article>
        </li>
      ))}
    </ul>
  )
}
