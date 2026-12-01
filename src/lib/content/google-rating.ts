/**
 * Die redaktionell freigegebene Google-Kennzahl — Fallback, solange die Google Business
 * Profile API keine Live-Werte liefert.
 *
 * Eigenes Modul ohne Server-Importe, damit auch clientseitig gebündelter Inhalt
 * (`src/content/navigation.ts`) die Zahl daraus ableiten kann.
 */
import { CLAIM_REGISTRY } from './provenance'

export const PUBLISHED_GOOGLE_RATING = 4.9
export const PUBLISHED_GOOGLE_REVIEW_COUNT = 245

/** Prüfdatum der veröffentlichten Kennzahl — Grundlage jeder „Stand …"-Angabe. */
export const PUBLISHED_GOOGLE_CHECKED_AT = CLAIM_REGISTRY['trust:google-rating'].checkedAt ?? ''

/** Der Monat der letzten Prüfung in der jeweiligen Seitensprache. */
export function formatGoogleCheckedAt(locale: 'de' | 'en') {
  return new Intl.DateTimeFormat(locale === 'en' ? 'en-GB' : 'de-DE', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${PUBLISHED_GOOGLE_CHECKED_AT}T12:00:00Z`))
}
