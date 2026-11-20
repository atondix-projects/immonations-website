'use client'

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from 'react'
import { useLocale } from 'next-intl'
import { useInView, useMotionValue, useReducedMotion, useSpring } from 'motion/react'
import { cn } from '@/lib/utils'

type ParsedNumber = {
  value: number
  decimalPlaces: number
  suffix: string
}

/**
 * Parse CMS display strings like `300+`, `8.000+`, `4,9`, `360°`, `60 km`.
 * Non-countable values (`6–12`, `Regional`, …) return null → render as static text.
 */
function parseStatNumber(raw: string): ParsedNumber | null {
  const trimmed = raw.trim()
  if (!trimmed) return null

  // Ranges and en-dashes are labels, not counters.
  if (/^\d+\s*[–—-]\s*\d+/.test(trimmed)) return null

  // Leading integer/decimal with optional thousands separators (DE `.` / EN `,`).
  const match = trimmed.match(
    /^(\d{1,3}(?:\.\d{3})+|\d{1,3}(?:,\d{3})+|\d+)(?:([.,])(\d+))?([\s\S]*)$/,
  )
  if (!match) return null

  const [, intPart = '', decimalSep = '', fraction = '', suffix = ''] = match
  if (!/^\d/.test(intPart)) return null

  const normalizedInt = intPart.replace(/[.,]/g, '')
  const value = Number(fraction ? `${normalizedInt}.${fraction}` : normalizedInt)
  if (!Number.isFinite(value)) return null

  // Preserve explicit decimals (`5,0`, `5,00`) even when the numeric value is whole.
  const decimalPlaces = decimalSep ? fraction.length : 0

  return { value, decimalPlaces, suffix }
}

/**
 * `false` renders every number below it as a constant — no count-up. Used for the
 * clone tracks of endless marquees, so a tile that loops back into view a second
 * time does not count up again.
 */
const CountUpContext = createContext(true)

export function StaticNumbers({ children }: { children: ReactNode }) {
  return <CountUpContext.Provider value={false}>{children}</CountUpContext.Provider>
}

type AnimatedNumberProps = Omit<ComponentPropsWithoutRef<'span'>, 'children'> & {
  /** Display string from messages, e.g. `300+` or `4,9`. */
  value: string
  /** Stagger delay in seconds before the count starts. */
  delay?: number
}

function formatLocaleNumber(value: number, locale: string, decimalPlaces: number) {
  return Intl.NumberFormat(locale, {
    minimumFractionDigits: decimalPlaces,
    maximumFractionDigits: decimalPlaces,
  }).format(value)
}

/**
 * Magic UI–style number ticker for localized CMS strings (suffixes included).
 * Falls back to the raw string when the value is not countable.
 */
export function AnimatedNumber({ value, delay = 0, className, ...props }: AnimatedNumberProps) {
  const locale = useLocale()
  const countUp = useContext(CountUpContext)
  const parsed = parseStatNumber(value)

  if (!parsed) {
    return (
      <span className={cn('inline-block tabular-nums', className)} {...props}>
        {value}
      </span>
    )
  }

  return (
    // `role="img"`: ein `aria-label` ist auf einem `span` ohne Rolle unzulässig (axe
    // `aria-prohibited-attr`). Ein zusätzlicher sr-only-Text würde den Wert für Crawler
    // verdoppeln, deshalb trägt die Zahl als Ganzes ihren Endwert als Namen.
    <span
      className={cn('inline-flex items-baseline tabular-nums', className)}
      role="img"
      aria-label={value}
      {...props}
    >
      <LocaleNumberTicker
        value={parsed.value}
        decimalPlaces={parsed.decimalPlaces}
        delay={delay}
        locale={locale}
        animate={countUp}
        className="tracking-[inherit] text-inherit"
      />
      {/* `whitespace-pre`: in inline-flex fällt das führende Leerzeichen von
          ` / 5` oder ` Mio. €` sonst weg. */}
      {parsed.suffix ? (
        <span aria-hidden="true" className="whitespace-pre">
          {parsed.suffix}
        </span>
      ) : null}
    </span>
  )
}

/**
 * Locale-aware ticker. The registry NumberTicker hardcodes `en-US` and dark text;
 * this keeps the same spring motion but formats with the active site locale.
 *
 * Crawler contract: the element's text is the final value — in the server HTML and
 * in the live DOM, before, during and after the count. The count is drawn purely
 * visually: while it runs, the real text is faded out and the moving value is shown
 * through `::after { content: attr(data-count) }`. Generated content is not part of
 * `textContent`/`innerText`, so a JS-rendering crawler (Googlebot, LLM scrapers)
 * that snapshots mid-animation or before the element scrolls into view still reads
 * the end value, never `0`. The final width also reserves the space, so the suffix
 * does not shift while the digits climb.
 */
function LocaleNumberTicker({
  value,
  startValue = 0,
  direction = 'up',
  delay = 0,
  decimalPlaces = 0,
  locale,
  animate = true,
  className,
}: {
  value: number
  startValue?: number
  direction?: 'up' | 'down'
  delay?: number
  decimalPlaces?: number
  locale: string
  /** `false` (see `StaticNumbers`) shows the final value without counting. */
  animate?: boolean
  className?: string
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const motionValue = useMotionValue(direction === 'down' ? value : startValue)
  const springValue = useSpring(motionValue, {
    damping: 60,
    stiffness: 100,
  })
  const isInView = useInView(ref, { once: true, margin: '0px' })
  const prefersReducedMotion = useReducedMotion()
  const intlLocale = locale === 'de' ? 'de-DE' : 'en-US'
  const counts = animate && !prefersReducedMotion
  const formattedValue = formatLocaleNumber(value, intlLocale, decimalPlaces)

  // Mount: show the start value visually only. The text node keeps the end value.
  useEffect(() => {
    const element = ref.current
    if (!counts || !element) return
    element.dataset.count = formatLocaleNumber(
      direction === 'down' ? value : startValue,
      intlLocale,
      decimalPlaces,
    )
    element.dataset.counting = ''
    // Nur beim Mounten — danach führt die Feder.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!counts || !isInView) return
    const timer = setTimeout(() => {
      motionValue.set(direction === 'down' ? startValue : value)
    }, delay * 1000)
    return () => clearTimeout(timer)
  }, [motionValue, isInView, delay, value, direction, startValue, counts])

  useEffect(() => {
    const element = ref.current
    if (!counts) {
      // Reduced motion switched on mid-count: drop the overlay, show the real text.
      if (element) delete element.dataset.counting
      return
    }

    const target = direction === 'down' ? startValue : value
    return springValue.on('change', (latest) => {
      if (!ref.current) return
      const rounded = Number(latest.toFixed(decimalPlaces))
      ref.current.dataset.count = formatLocaleNumber(rounded, intlLocale, decimalPlaces)
      if (rounded === target) delete ref.current.dataset.counting
    })
  }, [springValue, decimalPlaces, intlLocale, counts, value, direction, startValue])

  return (
    <span
      ref={ref}
      aria-hidden="true"
      className={cn(
        'group/count relative inline-block tracking-wider tabular-nums',
        'data-counting:after:absolute data-counting:after:inset-y-0 data-counting:after:left-0 data-counting:after:whitespace-nowrap data-counting:after:content-[attr(data-count)]',
        className,
      )}
    >
      <span className="group-data-counting/count:opacity-0">{formattedValue}</span>
    </span>
  )
}
