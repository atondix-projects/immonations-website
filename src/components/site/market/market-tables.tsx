import type { Locale } from '@/i18n/routing'
import {
  formatCurrency,
  formatThousandsRange,
  HOUSING_MARKET,
  NUREMBERG_DISTRICT_TRANSACTIONS,
  type HousingSeries,
} from '@/lib/content/cockpit/market-insights'
import { cn } from '@/lib/utils'

/**
 * House ranges grouped per city. Each property type is one row: its name, then the
 * years side by side as small figures, the latest year on a tinted ground. Three
 * short columns fit at 375px, so nothing scrolls sideways.
 */
export function HouseCorridorTable({
  locale,
  labels,
  className,
}: {
  locale: Locale
  labels: { city: string; propertyType: string; unit: string }
  className?: string
}) {
  const years = [...new Set(HOUSING_MARKET.flatMap((s) => s.years.map((y) => y.year)))].sort(
    (a, b) => a - b,
  )
  const latest = Math.max(...years)

  return (
    <div data-market-table="house-corridor" className={className}>
      <p className="text-muted-foreground pb-4 text-[12.5px]">{labels.unit}</p>
      <div className="grid gap-x-12 gap-y-px md:grid-cols-2">
        {groupByCity(HOUSING_MARKET).map((group) => (
          <article key={group.key} aria-label={`${labels.city}: ${group.series[0]?.city[locale]}`}>
            <h4 className="border-b border-neutral-900/80 pb-3 font-serif text-[19px] font-medium">
              {group.series[0]?.city[locale]}
            </h4>
            <ul>
              {group.series.map((series) => (
                <li key={series.propertyType.de} className="border-border border-b py-4">
                  <p className="text-muted-foreground mb-2 text-[12px] font-semibold">
                    {series.propertyType[locale]}
                  </p>
                  <dl className="flex gap-px">
                    {years.map((year) => {
                      const value = series.years.find((item) => item.year === year)
                      return (
                        <div
                          key={year}
                          className={cn(
                            'min-w-0 flex-1 px-2.5 py-2',
                            year === latest ? 'bg-brand-50' : 'bg-muted/50',
                          )}
                        >
                          <dt
                            className={cn(
                              'text-[11px] font-semibold tabular-nums',
                              year === latest ? 'text-brand-700' : 'text-muted-foreground',
                            )}
                          >
                            {year}
                          </dt>
                          <dd
                            className={cn(
                              'mt-0.5 text-[13px] whitespace-nowrap tabular-nums sm:text-sm',
                              year === latest
                                ? 'text-foreground font-semibold'
                                : 'text-muted-foreground',
                            )}
                          >
                            {value ? formatThousandsRange(value.lowK, value.highK, locale) : '–'}
                          </dd>
                        </div>
                      )
                    })}
                  </dl>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </div>
  )
}

function groupByCity(series: readonly HousingSeries[]) {
  const keys = [...new Set(series.map((item) => item.city.de))]
  return keys.map((key) => ({ key, series: series.filter((item) => item.city.de === key) }))
}

/** Nuremberg district sales grouped by year, newest first, each price on a 0-based bar. */
export function DistrictTable({
  locale,
  labels,
  className,
}: {
  locale: Locale
  labels: { district: string; propertyType: string; salePrice: string }
  className?: string
}) {
  const rows = NUREMBERG_DISTRICT_TRANSACTIONS
  const years = [...new Set(rows.map((row) => row.year))].sort((a, b) => b - a)
  const scaleMax = Math.ceil(Math.max(...rows.map((row) => row.price)) / 100_000) * 100_000

  return (
    <div data-market-table="district" className={className}>
      {years.map((year) => (
        <section key={year} aria-label={`${labels.salePrice} ${year}`}>
          <h4 className="text-brand-700 pt-6 pb-2 text-[13px] font-semibold tabular-nums">
            {year}
          </h4>
          <ul className="border-t border-neutral-900/80">
            {rows
              .filter((row) => row.year === year)
              .sort((a, b) => b.price - a.price)
              .map((row) => (
                <li
                  key={`${row.district.de}-${row.propertyType.de}`}
                  className="border-border border-b py-3"
                >
                  <dl className="flex items-baseline justify-between gap-4">
                    <div className="min-w-0">
                      <dt className="sr-only">{labels.district}</dt>
                      <dd className="text-sm font-semibold">{row.district[locale]}</dd>
                      <dt className="sr-only">{labels.propertyType}</dt>
                      <dd className="text-muted-foreground text-[12.5px]">
                        {row.propertyType[locale]}
                      </dd>
                    </div>
                    <div className="shrink-0 text-right">
                      <dt className="sr-only">{labels.salePrice}</dt>
                      <dd className="text-sm font-semibold whitespace-nowrap tabular-nums">
                        {formatCurrency(row.price, locale)}
                      </dd>
                    </div>
                  </dl>
                  <span aria-hidden="true" className="bg-brand-100 relative mt-2 block h-1">
                    {/* Datengetriebene Breite — einzige Inline-Style-Ausnahme, wie im Preisatlas. */}
                    <span
                      className="bg-brand-600 absolute inset-y-0 left-0"
                      style={{ width: `${(row.price / scaleMax) * 100}%` }}
                    />
                  </span>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
