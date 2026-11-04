import type { PriceAtlasEntry } from '@/lib/content/price-atlas'

type DistrictPriceListProps = {
  /** Teuerste Lagen zuerst, dann (optional) die günstigsten. */
  top: readonly PriceAtlasEntry[]
  bottom: readonly PriceAtlasEntry[]
  /** Hinweis für die ausgelassenen Stadtteile dazwischen; `null` = nichts ausgelassen. */
  gapLabel: string | null
  /** Gemeinsame Skala der Spannenbalken (€/m²). */
  scale: { low: number; high: number }
  labels: { range: string; median: string }
  intlLocale: string
  ariaLabel: string
}

const LABEL = 'text-muted-foreground text-[11px] font-semibold tracking-[0.14em] uppercase'

function fmt(value: number, intlLocale: string) {
  return new Intl.NumberFormat(intlLocale, { maximumFractionDigits: 0 }).format(value)
}

/**
 * Quadratmeterpreise je Stadtteil als Liste statt Tabelle: Name, eine Spannenleiste auf
 * gemeinsamer Skala (macht Ausreißer sofort sichtbar) und der Median als große Zahl.
 * Die Leiste ist Dekoration — die Zahlen stehen als Text in der `dl`.
 */
export function DistrictPriceList({
  top,
  bottom,
  gapLabel,
  scale,
  labels,
  intlLocale,
  ariaLabel,
}: DistrictPriceListProps) {
  const span = Math.max(scale.high - scale.low, 1)

  const renderRow = (entry: PriceAtlasEntry) => {
    const left = Math.min(Math.max(((entry.low - scale.low) / span) * 100, 0), 96)
    const width = Math.min(Math.max(((entry.high - entry.low) / span) * 100, 4), 100 - left)
    return (
      <li
        key={entry.district}
        className="grid gap-x-8 gap-y-3 px-5 py-5 md:grid-cols-[minmax(0,13rem)_minmax(0,1fr)_7.5rem_7.5rem] md:items-center md:px-6"
      >
        <p className="font-serif text-lg leading-snug font-medium text-neutral-900">
          {entry.district}
        </p>
        <div className="bg-muted h-1.5 w-full" aria-hidden="true">
          <div
            className="bg-brand-600 h-full"
            style={{ width: `${width}%`, marginLeft: `${left}%` }}
          />
        </div>
        <dl className="grid grid-cols-2 gap-6 md:contents">
          <div className="flex flex-col gap-1">
            <dt className={LABEL}>{labels.range}</dt>
            <dd className="text-[15px] text-neutral-700 tabular-nums">
              {fmt(entry.low, intlLocale)} – {fmt(entry.high, intlLocale)}
            </dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className={LABEL}>{labels.median}</dt>
            <dd className="font-serif text-2xl leading-none font-medium text-neutral-900 tabular-nums">
              {fmt(entry.median, intlLocale)}
            </dd>
          </div>
        </dl>
      </li>
    )
  }

  return (
    <ul
      aria-label={ariaLabel}
      className="border-border bg-background divide-border divide-y border"
    >
      {top.map(renderRow)}
      {gapLabel ? (
        <li className="bg-muted/50 text-muted-foreground px-5 py-3 text-center text-sm md:px-6">
          {gapLabel}
        </li>
      ) : null}
      {bottom.map(renderRow)}
    </ul>
  )
}
