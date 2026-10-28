import { ArrowRight } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import type { GuideBlock, GuideLocale } from '@/content/guides'
import { getPriceAtlasGroup } from '@/lib/content/price-atlas'

const PARAGRAPH = 'text-[17px] leading-[1.75] text-pretty text-neutral-700'
const TABLE_WRAP = 'border-border overflow-x-auto border'
const TABLE = 'w-full min-w-[34rem] border-collapse text-left text-[15px] leading-[1.6]'
const TH = 'bg-brand-800 px-4 py-3 text-sm font-semibold text-white'
const TD = 'border-border border-t px-4 py-3 align-top text-neutral-700'
const TD_FIRST = 'border-border border-t px-4 py-3 align-top font-semibold text-neutral-900'

function formatRange(low: number, high: number, locale: GuideLocale) {
  const format = new Intl.NumberFormat(locale === 'de' ? 'de-DE' : 'en-GB')
  return `${format.format(low)} – ${format.format(high)}`
}

/**
 * Teuerste und günstigste Stadtteile aus dem Preisatlas — dieselbe Quelle wie
 * `/price-atlas`, damit die Ratgeber-Tabelle nie eigene Zahlen führt.
 */
function PriceExtract({
  block,
  locale,
  sourceLabel,
}: {
  block: Extract<GuideBlock, { kind: 'price-extract' }>
  locale: GuideLocale
  sourceLabel: string
}) {
  const { entries } = getPriceAtlasGroup('nuernberg', 'apartment')
  const rows = [...entries.slice(0, 2), ...entries.slice(-2)]

  return (
    <figure className="flex flex-col gap-3">
      <div className={TABLE_WRAP}>
        <table className={TABLE}>
          <caption className="sr-only">{block.caption}</caption>
          <thead>
            <tr>
              <th scope="col" className={TH}>
                {block.head[0]}
              </th>
              <th scope="col" className={TH}>
                {block.head[1]}
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((entry) => (
              <tr key={entry.district} className="even:bg-muted/50">
                <th scope="row" className={TD_FIRST}>
                  {entry.district}
                </th>
                <td className={`${TD} tabular-nums`}>
                  {formatRange(entry.low, entry.high, locale)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <figcaption className="text-muted-foreground text-sm leading-relaxed text-pretty">
        {block.note} {sourceLabel}
      </figcaption>
    </figure>
  )
}

export function GuideBlockView({
  block,
  locale,
  priceSourceLabel,
}: {
  block: GuideBlock
  locale: GuideLocale
  priceSourceLabel: string
}) {
  switch (block.kind) {
    case 'paragraph':
      return <p className={PARAGRAPH}>{block.text}</p>
    case 'list':
      return (
        <ul className="marker:text-brand-600 flex list-disc flex-col gap-2.5 pl-5 text-[17px] leading-[1.65] text-neutral-700">
          {block.items.map((item) => (
            <li key={item} className="pl-1.5">
              {item}
            </li>
          ))}
        </ul>
      )
    case 'steps':
      return (
        <ol className="border-border flex flex-col border-t">
          {block.items.map((item, index) => (
            <li key={item} className="border-border flex gap-5 border-b py-4">
              <span className="text-brand-700 w-7 shrink-0 font-mono text-sm leading-[1.9] tabular-nums">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="text-[17px] leading-[1.65] text-neutral-800">{item}</span>
            </li>
          ))}
        </ol>
      )
    case 'table':
      return (
        <div className={TABLE_WRAP}>
          <table className={TABLE}>
            <caption className="sr-only">{block.caption}</caption>
            <thead>
              <tr>
                {block.head.map((cell) => (
                  <th key={cell} scope="col" className={TH}>
                    {cell}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row) => (
                <tr key={row[0]} className="even:bg-muted/50">
                  {row.map((cell, index) =>
                    index === 0 ? (
                      <th key={cell} scope="row" className={TD_FIRST}>
                        {cell}
                      </th>
                    ) : (
                      <td key={`${row[0]}-${index}`} className={TD}>
                        {cell}
                      </td>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
    case 'price-extract':
      return <PriceExtract block={block} locale={locale} sourceLabel={priceSourceLabel} />
    case 'quote':
      return (
        <figure className="border-brand-600 border-l-2 pl-5">
          <blockquote className="font-serif text-xl leading-[1.5] text-pretty text-neutral-900">
            {locale === 'de' ? `„${block.text}“` : `“${block.text}”`}
          </blockquote>
          <figcaption className="text-muted-foreground mt-2 text-sm">– {block.context}</figcaption>
        </figure>
      )
    case 'notice':
      return (
        <p className="bg-muted border-border border px-5 py-4 text-sm leading-relaxed text-pretty text-neutral-700">
          <strong className="font-semibold text-neutral-900">{block.label}:</strong> {block.text}
        </p>
      )
    case 'link':
      return (
        <Link
          href={block.href}
          className="text-brand-700 border-brand-700/30 hover:border-brand-700 tap-area inline-flex w-fit items-center gap-2 border-b pb-1 text-sm font-semibold transition-colors"
        >
          {block.label}
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      )
  }
}
