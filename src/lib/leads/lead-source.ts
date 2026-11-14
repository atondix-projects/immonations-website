/**
 * Lead-Quelle: woher eine Anfrage kam (Entscheidung 1.11.2026, Protokoll Punkt 1).
 *
 * Das Formular liest beim Absenden Seite, Referrer und die UTM-Parameter der
 * aktuellen URL und schickt sie mit. Nichts davon wird im Browser gespeichert —
 * eine Kampagne zählt nur, wenn der Besuch auf der Formularseite sie noch trägt.
 * Der Server prüft und kürzt alles (`parseLeadSource`), bevor es nach onOffice
 * oder in die Lead-Mail geht.
 */

export type LeadSource = {
  /** Pfad der Seite mit dem Formular, ohne Query und Fragment. */
  readonly page: string
  /** Herkunft des Besuchs: Origin + Pfad der verweisenden Seite, oder „direkt“. */
  readonly referrer: string
  readonly utmSource?: string
  readonly utmMedium?: string
  readonly utmCampaign?: string
}

const DIRECT = 'direkt'
const MAX_PATH = 200
const MAX_REFERRER = 200
const MAX_UTM = 80
const SAFE_PATH = /^\/[\p{L}\p{N}\-._~/%]*$/u
const SAFE_UTM = /^[\p{L}\p{N}\-._~+ ]+$/u

const UTM_KEYS = [
  ['utm_source', 'utmSource'],
  ['utm_medium', 'utmMedium'],
  ['utm_campaign', 'utmCampaign'],
] as const

function cleanPath(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const path = value.trim().slice(0, MAX_PATH)
  return SAFE_PATH.test(path) ? path : null
}

function cleanReferrer(value: unknown): string {
  if (typeof value !== 'string' || value.trim() === '' || value === DIRECT) return DIRECT
  try {
    const url = new URL(value.trim())
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return DIRECT
    // Nur Origin und Pfad: Query-Strings fremder Seiten können persönliche Daten tragen.
    return `${url.origin}${url.pathname}`.slice(0, MAX_REFERRER)
  } catch {
    return DIRECT
  }
}

function cleanUtm(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined
  const utm = value.trim().slice(0, MAX_UTM)
  return utm && SAFE_UTM.test(utm) ? utm : undefined
}

/** Prüft die vom Browser gelieferte Quelle. Unbrauchbares wird verworfen, nie übernommen. */
export function parseLeadSource(raw: unknown): LeadSource | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined
  const record = raw as Record<string, unknown>
  const page = cleanPath(record.page)
  if (!page) return undefined
  const utm = Object.fromEntries(
    UTM_KEYS.flatMap(([, key]) => {
      const value = cleanUtm(record[key])
      return value ? [[key, value]] : []
    }),
  ) as Pick<LeadSource, 'utmSource' | 'utmMedium' | 'utmCampaign'>
  return { page, referrer: cleanReferrer(record.referrer), ...utm }
}

/** Liest die Quelle im Browser beim Absenden. Auf dem Server `undefined`. */
export function collectLeadSource(): LeadSource | undefined {
  if (typeof window === 'undefined') return undefined
  const params = new URLSearchParams(window.location.search)
  const utm = Object.fromEntries(
    UTM_KEYS.flatMap(([param, key]) => {
      const value = params.get(param)
      return value ? [[key, value]] : []
    }),
  )
  return {
    page: window.location.pathname,
    referrer: document.referrer || DIRECT,
    ...utm,
  }
}

/** Zeilen für onOffice-Notiz und Lead-Mail, in fester Reihenfolge. */
export function leadSourceLines(source: LeadSource | undefined): readonly [string, string][] {
  if (!source) return [['Seite', 'unbekannt']]
  const lines: [string, string][] = [
    ['Seite', source.page],
    ['Referrer', source.referrer],
  ]
  if (source.utmSource) lines.push(['utm_source', source.utmSource])
  if (source.utmMedium) lines.push(['utm_medium', source.utmMedium])
  if (source.utmCampaign) lines.push(['utm_campaign', source.utmCampaign])
  return lines
}
