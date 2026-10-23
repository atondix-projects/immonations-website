/**
 * Die redaktionell freigegebene Google-Kennzahl — Fallback, solange die Google Business
 * Profile API keine Live-Werte liefert.
 *
 * Eigenes Modul ohne Server-Importe, damit auch clientseitig gebündelter Inhalt
 * (`src/content/navigation.ts`) die Zahl ableiten statt wiederholen kann. 230 statt der
 * zuvor daneben gepflegten 223: vom Projektinhaber am 2026-10-23 als die zu
 * veröffentlichende Zahl bestätigt. `tests/contracts/google-rating.test.ts` hält jede
 * sichtbare Angabe an dieser Konstante fest.
 */
import { CLAIM_REGISTRY } from './provenance'

export const PUBLISHED_GOOGLE_RATING = 4.9
export const PUBLISHED_GOOGLE_REVIEW_COUNT = 230

/** Prüfdatum der veröffentlichten Kennzahl — Grundlage jeder „Stand …"-Angabe. */
export const PUBLISHED_GOOGLE_CHECKED_AT = CLAIM_REGISTRY['trust:google-rating'].checkedAt ?? ''

/** „September 2026" — Monatsgenauigkeit, weil die Zahl nicht täglich nachgeschlagen wird. */
export function formatGoogleCheckedAt(locale: 'de' | 'en') {
  return new Intl.DateTimeFormat(locale === 'en' ? 'en-GB' : 'de-DE', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${PUBLISHED_GOOGLE_CHECKED_AT}T12:00:00Z`))
}
