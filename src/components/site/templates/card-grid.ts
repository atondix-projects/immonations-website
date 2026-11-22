/**
 * Spalten für die nummerierten Kartenraster der Unterseiten.
 *
 * Das Raster zeichnet seine Trennlinien über `gap-px` auf einem grauen Hintergrund. Geht
 * die Kartenzahl nicht in der Spaltenzahl auf, bleibt eine leere graue Restzelle stehen
 * (vier Karten in drei Spalten). Deshalb richtet sich die Spaltenzahl nach der Kartenzahl:
 * Vielfache von drei bleiben dreispaltig, gerade Zahlen werden zweispaltig, und bei allen
 * übrigen füllt die letzte Karte die Reihe auf.
 */
export function cardGridColumns(count: number): string {
  if (count % 3 !== 0 && count % 2 === 0) return 'md:grid-cols-2'
  return 'md:grid-cols-3'
}

/*
 * Reine CSS-Varianten für Raster, deren Kartenzahl im Markup nicht feststeht oder deren
 * Spaltenzahl je Breakpoint wechselt. Die Klassen gehören auf jedes Listenelement; über
 * `last:` + `nth-child` greift die Spannweite nur bei der letzten Karte und nur dann,
 * wenn die Reihe sonst eine graue Restzelle hätte. Die Klassen stehen hier als ganze
 * Strings, damit Tailwind sie beim Scannen findet.
 */

/** Zwei Spalten ab `md`. */
export const FILL_LAST_MD2 = 'md:last:odd:col-span-2'

/**
 * Zwei Spalten ab `sm`, ab `lg` eine einzige volle Reihe (z. B. fünf Karten in fünf
 * Spalten): Die Spannweite gilt nur im Zweispalter.
 */
export const FILL_LAST_SM2_THEN_ONE_ROW = 'sm:last:odd:col-span-2 lg:last:odd:col-span-1'

/** Drei Spalten ab `md`. */
export const FILL_LAST_MD3 =
  'md:last:[&:nth-child(3n+1)]:col-span-3 md:last:[&:nth-child(3n+2)]:col-span-2'

/** Zwei Spalten ab `sm`, drei ab `lg`. */
export const FILL_LAST_SM2_LG3 =
  'sm:last:odd:col-span-2 lg:last:[&:nth-child(3n)]:col-span-1 lg:last:[&:nth-child(3n+1)]:col-span-3 lg:last:[&:nth-child(3n+2)]:col-span-2'

/** Zwei Spalten ab `md`, drei ab `xl`. */
export const FILL_LAST_MD2_XL3 =
  'md:last:odd:col-span-2 xl:last:[&:nth-child(3n)]:col-span-1 xl:last:[&:nth-child(3n+1)]:col-span-3 xl:last:[&:nth-child(3n+2)]:col-span-2'

/** Spannweite einer Karte, damit die letzte Reihe ohne Restzelle endet. */
export function cardGridSpan(index: number, count: number): string {
  if (count % 3 === 0 || count % 2 === 0 || index !== count - 1) return ''
  return count % 3 === 1 ? 'md:col-span-3' : 'md:col-span-2'
}
