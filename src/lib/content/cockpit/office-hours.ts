import { OFFICE_OPENING_HOURS, type OpeningHours } from '@/lib/seo/jsonld'
import type { ManagedSnapshot } from './model'
import { getManagedState } from './server'

const days = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const
const schemaDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
type Slot = { closed: boolean; open: string; close: string }
function slots(snapshot: ManagedSnapshot | null): Slot[] | null {
  const value = snapshot?.collections.office_hours?.entries[0]?.values.hours
  if (!value || typeof value !== 'object') return null
  const values = days.map((day) => (value as Record<string, unknown>)[day])
  return values.every(
    (slot) =>
      slot &&
      typeof slot === 'object' &&
      'closed' in slot &&
      typeof slot.closed === 'boolean' &&
      'open' in slot &&
      'close' in slot &&
      (slot.closed ||
        (typeof slot.open === 'string' &&
          /^\d{2}:\d{2}$/.test(slot.open) &&
          typeof slot.close === 'string' &&
          /^\d{2}:\d{2}$/.test(slot.close))),
  )
    ? (values as Slot[])
    : null
}
export function officeOpeningHours(snapshot: ManagedSnapshot | null): OpeningHours[] {
  return (
    slots(snapshot)?.flatMap((slot, index) =>
      slot.closed
        ? []
        : [{ dayOfWeek: [schemaDays[index]!], opens: slot.open, closes: slot.close }],
    ) ?? OFFICE_OPENING_HOURS
  )
}
export async function getManagedOpeningHours() {
  return officeOpeningHours((await getManagedState()).snapshot)
}
export async function getManagedOfficeRows(
  locale: string,
  fallback: { days: string; time: string; closed?: boolean }[],
) {
  const values = slots((await getManagedState()).snapshot)
  if (!values) return fallback
  const labels = days.map((_, index) =>
    new Intl.DateTimeFormat(locale, { weekday: 'long', timeZone: 'UTC' }).format(
      new Date(Date.UTC(2026, 10, 30 + index)),
    ),
  )
  const rows: { days: string; time: string; closed?: boolean }[] = []
  for (let index = 0; index < values.length; index++) {
    const slot = values[index]!,
      start = index
    while (index + 1 < values.length && JSON.stringify(values[index + 1]) === JSON.stringify(slot))
      index++
    rows.push({
      days: start === index ? labels[start]! : `${labels[start]} – ${labels[index]}`,
      time: slot.closed
        ? locale === 'de'
          ? 'geschlossen'
          : 'closed'
        : `${slot.open.replace(/^0/, '')} – ${slot.close.replace(/^0/, '')}${locale === 'de' ? ' Uhr' : ''}`,
      closed: slot.closed,
    })
  }
  return rows
}
