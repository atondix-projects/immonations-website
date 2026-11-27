/**
 * Display labels for catalogue keys, resolved on the server so the browser only receives
 * labels for options that can occur — not all ≈150 onOffice subtypes in both languages.
 */
export type LabelMap = Readonly<Record<string, string>>

/** Own keys only: a URL value such as `__proto__` must never reach a prototype member. */
export function labelOf(labels: LabelMap, key: string): string {
  return Object.hasOwn(labels, key) ? (labels[key] ?? key) : key
}

export type OptionLabels = {
  readonly marketing: Readonly<Record<string, string>>
  readonly usage: Readonly<Record<string, string>>
  readonly type: Readonly<Record<string, string>>
  readonly subtype: Readonly<Record<string, string>>
  readonly condition: Readonly<Record<string, string>>
  readonly feature: Readonly<Record<string, string>>
  readonly media: Readonly<Record<string, string>>
}
