/**
 * Referenzen ohne objektspezifischen Text: `noindex, follow` und nicht in der Sitemap
 * (Kundenvorgabe 17.11.2026). Bewusst eine schlanke Liste ohne Texte, weil der Routenkatalog
 * ins Client-Bundle gelangt. `tests/contracts/route-catalog.test.ts` prüft, dass sie zu
 * `hasReferenceCaseText` in `references.ts` passt.
 */
export const REFERENCES_WITHOUT_CASE_TEXT: readonly string[] = ['zirndorf-marienbader']
