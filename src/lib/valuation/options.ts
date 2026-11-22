import { SALUTATIONS } from '@/lib/forms/contact-identity'

/**
 * Auswahllisten der Bewertungsstrecke.
 *
 * Jede Option ist eine stabile ID. Die sichtbaren Beschriftungen liegen
 * ausschliesslich in `messages/{de,en}.json` unter `ValuationWizard.options`.
 * Nichts hier ist positionsabhaengig — die ID ist der einzige Schluessel.
 */

export const OPTION_SETS = {
  salutation: SALUTATIONS,
  condition: ['first-occupancy', 'renovated', 'maintained', 'needs-renovation'],
  occasion: ['sale', 'inheritance', 'separation', 'relocation', 'retirement', 'interest'],
  timing: ['within-3-months', 'within-12-months', 'later', 'undecided'],
} as const satisfies Record<string, readonly string[]>

export type OptionSetId = keyof typeof OPTION_SETS

/** Optionen eines Sets — immer definiert, daher ohne Fallback nutzbar. */
export function optionsOf(setId: OptionSetId): readonly string[] {
  return OPTION_SETS[setId]
}
