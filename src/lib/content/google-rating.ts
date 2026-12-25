/**
 * Die redaktionell freigegebene Google-Kennzahl — Fallback, solange die Google Business
 * Profile API keine Live-Werte liefert.
 *
 * Eigenes Modul ohne Server-Importe, damit auch clientseitig gebündelter Inhalt
 * (`src/content/navigation.ts`) die Zahl daraus ableiten kann.
 */
import { CLAIM_REGISTRY } from './provenance'

export const PUBLISHED_GOOGLE_RATING = 4.9
export const PUBLISHED_GOOGLE_REVIEW_COUNT = 246

/** The original Cockpit import stored the December count as prose in both languages. */
export function refreshImportedGoogleCount(text: string): string {
  const count = String(PUBLISHED_GOOGLE_REVIEW_COUNT)
  return text
    .replace(/\b245(?= Google(?:-Bewertungen|-Rezensionen| reviews)\b)/g, count)
    .replaceAll('4,9 von 5 aus 245 Bewertungen', `4,9 von 5 aus ${count} Bewertungen`)
    .replaceAll('4.9 out of 5 from 245 reviews', `4.9 out of 5 from ${count} reviews`)
}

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
