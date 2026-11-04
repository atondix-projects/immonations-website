/**
 * Kundenstimmen-Seite (`/de/kundenstimmen` ↔ `/en/testimonials`), Kundenvorlage
 * „Seite 15 · Kundenstimmen" (Stand 07.10.2026).
 *
 * Die Vorlage ordnet acht Stimmen fünf Situationen zu und verlangt Filter nach
 * Objektart und Ort. Hier steht nur die Zuordnung — Zitate, Quellen und Daten
 * kommen aus den bestehenden Beständen (`google-reviews.ts`,
 * `Testimonials.items`), damit keine Stimme doppelt gepflegt wird.
 *
 * Abweichungen von der Vorlage, bewusst:
 * - Sandra Börschlein steht in der Vorlage unter „Hausverkauf". Ihre eigene
 *   Google-Bewertung und der Bestand nennen eine Eigentumswohnung in Schwabach;
 *   sie steht deshalb unter Wohnungsverkauf und „nach privatem Verkaufsversuch".
 * - Viktor Emter nennt die Vorlage mit „Terrassenwohnung Fürth". Das deckt sich
 *   weder mit dem Referenzkatalog (Zirndorf) noch mit einer Referenz; der Ort
 *   bleibt offen, „Zur Referenz" führt auf die Referenzübersicht (bestätigt
 *   2026-11-04).
 */

import type { NavigationHref } from '@/content/navigation'
import { REFERENCE_RECORDS, type ReferenceId } from '@/lib/content/references'
import { getCuratedReview, GOOGLE_PROFILE, type DisplayReview } from '@/lib/content/google-reviews'
import { isReferenceStoryId, REFERENCE_STORIES_ANCHOR } from '@/lib/content/reference-stories'
import { storyForReference, type StoryId } from '@/lib/content/testimonials'

export const VOICE_SITUATIONS = [
  'private-attempt',
  'house-sale',
  'apartment-sale',
  'multi-family-commercial',
  'inheritance',
] as const
export type VoiceSituation = (typeof VOICE_SITUATIONS)[number]

/** Objektarten laut Vorlage: Haus, Wohnung, Grundstück, Gewerbe. */
export const VOICE_PROPERTY_TYPES = ['house', 'apartment', 'land', 'commercial'] as const
export type VoicePropertyType = (typeof VOICE_PROPERTY_TYPES)[number]

export const VOICE_IDS = [
  'viktor-emter',
  'sandra-boerschlein',
  'ella-stoss',
  'markus-burkhardt',
  'thomas-hermann',
  'markus-biegel',
  'andreas-gugel',
  'herr-sippel',
] as const
export type VoiceId = (typeof VOICE_IDS)[number]

/**
 * Woher Zitat, Quelle und Datum stammen:
 * - `curated`: transkribierte Google-Bewertung aus `google-reviews.ts`
 * - `google-capture`: Google-Bewertung, nur als Aufnahme vom Profil vorhanden
 * - `story`: Kurzzitat aus `Testimonials.items` (Video-Interview oder Kundengeschichte)
 */
type VoiceQuoteSource =
  | { kind: 'curated'; reviewId: string }
  | { kind: 'google-capture'; quote: string; publishedOn: string }
  | { kind: 'story'; storyId: StoryId; medium: 'video' | 'story' }

type VoiceRecord = {
  id: VoiceId
  name: string
  situations: readonly VoiceSituation[]
  propertyTypes: readonly VoicePropertyType[]
  /** Ortsname, wie er in beiden Sprachen erscheint; `null` = nicht belegt. */
  place: string | null
  quote: VoiceQuoteSource
  /** Kein einzelnes Objekt bestätigt, „Zur Referenz" führt auf die Übersicht. */
  referenceOverview?: true
}

const VOICES: readonly VoiceRecord[] = [
  {
    id: 'viktor-emter',
    name: 'Viktor Emter',
    situations: ['private-attempt'],
    propertyTypes: ['apartment'],
    place: null,
    quote: { kind: 'curated', reviewId: 'viktor-emter' },
    referenceOverview: true,
  },
  {
    id: 'sandra-boerschlein',
    name: 'Sandra Börschlein',
    situations: ['private-attempt', 'apartment-sale'],
    propertyTypes: ['apartment'],
    place: 'Schwabach',
    quote: {
      kind: 'google-capture',
      // Wortlaut der Aufnahme `public/images/reviews/google-sandra-boerschlein.png`
      // vom 2026-10-21. Google zeigte „vor einem Jahr"; wie bei den übrigen
      // Transkriptionen auf den Monat ein Jahr vor der Aufnahme gerechnet.
      quote:
        'Vom ersten Kennenlernen bis zum Verkauf meiner Wohnung habe ich mich von Herrn Karabacak und seinem Team sehr gut betreut gefühlt. Herr Karabacak hat mir kompetent und professionell in der ganzen Zeit zur Seite gestanden. Für meine kleinen und großen Anliegen hatte er immer ein offenes Ohr und passende Lösungsansätze. Ich würde jederzeit wieder Herrn Karabacak und seinem Team mein Vertrauen schenken und kann ihn uneingeschränkt weiterempfehlen. Vielen Dank für euren Einsatz und eure gute Arbeit!',
      publishedOn: '2025-10-21',
    },
  },
  {
    id: 'ella-stoss',
    name: 'Ella Stoss',
    situations: ['house-sale'],
    propertyTypes: ['house'],
    place: 'Fischbach',
    quote: { kind: 'curated', reviewId: 'ella-stoss' },
  },
  {
    id: 'markus-burkhardt',
    name: 'Markus Burkhardt',
    situations: ['apartment-sale'],
    propertyTypes: ['apartment'],
    place: 'Zirndorf',
    quote: { kind: 'curated', reviewId: 'markus-burkhardt' },
  },
  {
    id: 'thomas-hermann',
    name: 'Thomas Hermann',
    situations: ['apartment-sale'],
    propertyTypes: ['apartment'],
    place: null,
    quote: { kind: 'curated', reviewId: 'thomas-hermann' },
  },
  {
    id: 'markus-biegel',
    name: 'Markus Biegel',
    situations: ['multi-family-commercial'],
    // Die Vorlage kennt keine eigene Objektart „Mehrfamilienhaus".
    propertyTypes: ['house'],
    place: 'Fürth',
    quote: { kind: 'curated', reviewId: 'markus-biegel' },
  },
  {
    id: 'andreas-gugel',
    name: 'Andreas Gugel',
    situations: ['multi-family-commercial'],
    propertyTypes: ['land', 'commercial'],
    place: 'Zirndorf',
    quote: { kind: 'story', storyId: 'andreas-gugel', medium: 'video' },
  },
  {
    id: 'herr-sippel',
    name: 'Herr Sippel',
    situations: ['inheritance'],
    propertyTypes: ['house'],
    place: 'Erlangen',
    quote: { kind: 'story', storyId: 'herr-sippel', medium: 'story' },
  },
]

export type ResolvedVoice = Omit<VoiceRecord, 'quote'> & {
  quoteSource: VoiceQuoteSource
  /** Google-Bewertung samt Datum, wenn die Stimme eine hat. */
  review: DisplayReview | null
  /** Referenz genau dieses Objekts — nur bei bestätigter Zuordnung. */
  referenceId: ReferenceId | null
  /**
   * Ziel von „Zur Referenz": Detailseite der Referenz, sonst die Kundengeschichte
   * derselben Person auf der Referenzseite, sonst die Übersicht; `null` = kein Link.
   */
  referenceHref: NavigationHref | null
}

/**
 * Referenzlinks nur aus bestehenden, bestätigten Zuordnungen: entweder die
 * Kundenstimme hängt an der Referenz (`storyForReference`) oder die Referenz
 * trägt die Originalbewertung dieser Person. Keine neuen Zuordnungen hier.
 */
function referenceFor(record: VoiceRecord): ReferenceId | null {
  const byStory = REFERENCE_RECORDS.find(
    (reference) => storyForReference(reference.id) === record.id,
  )
  if (byStory) return byStory.id
  const byReview = REFERENCE_RECORDS.find((reference) => reference.review?.reviewer === record.name)
  return byReview?.id ?? null
}

function reviewFor(record: VoiceRecord): ResolvedVoice['review'] {
  const source = record.quote
  if (source.kind === 'curated') {
    const curated = getCuratedReview(source.reviewId)
    if (!curated) throw new Error(`Missing curated review "${source.reviewId}"`)
    return curated
  }
  if (source.kind === 'google-capture') {
    return {
      id: record.id,
      author: record.name,
      quote: source.quote,
      rating: 5,
      source: 'google',
      sourceUrl: GOOGLE_PROFILE,
      publishedOn: source.publishedOn,
      datePrecision: 'month',
    }
  }
  return null
}

function referenceHrefFor(
  quote: VoiceQuoteSource,
  overview: boolean,
  referenceId: ReferenceId | null,
): NavigationHref | null {
  if (referenceId) return { pathname: '/references/[slug]', params: { slug: referenceId } }
  if (quote.kind === 'story' && isReferenceStoryId(quote.storyId)) {
    return { pathname: '/references', hash: REFERENCE_STORIES_ANCHOR }
  }
  return overview ? '/references' : null
}

export function listTestimonialVoices(): ResolvedVoice[] {
  return VOICES.map((record) => {
    const { quote, referenceOverview, ...rest } = record
    const referenceId = referenceFor(record)
    return {
      ...rest,
      quoteSource: quote,
      review: reviewFor(record),
      referenceId,
      referenceHref: referenceHrefFor(quote, referenceOverview === true, referenceId),
    }
  })
}
