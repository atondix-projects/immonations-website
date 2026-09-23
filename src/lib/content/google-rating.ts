/**
 * Die redaktionell freigegebene Google-Kennzahl — Fallback, solange die Google Business
 * Profile API keine Live-Werte liefert.
 *
 * Eigenes Modul ohne Server-Importe, damit auch clientseitig gebündelter Inhalt
 * (`src/content/navigation.ts`) die Zahl ableiten statt wiederholen kann. 223 statt der
 * zuvor daneben gepflegten 230: vom Projektinhaber am 2026-09-23 als die zu
 * veröffentlichende Zahl bestätigt. `tests/contracts/google-rating.test.ts` hält jede
 * sichtbare Angabe an dieser Konstante fest.
 */
export const PUBLISHED_GOOGLE_RATING = 4.9
export const PUBLISHED_GOOGLE_REVIEW_COUNT = 223
