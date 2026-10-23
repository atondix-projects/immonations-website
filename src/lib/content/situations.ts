import type { Locale } from '@/i18n/routing'

export type SituationGuide = {
  translationKey: string
  locale: Locale
  slug: string
  title: string
  description: string
  lede: string
  factors: [string, string, string]
  faq: Array<{ question: string; answer: string }>
}

type SituationSeed = {
  key: string
  slugs: Record<Locale, string>
  de: { title: string; lede: string; factors: [string, string, string] }
  en: { title: string; lede: string; factors: [string, string, string] }
}

/**
 * Umgezogene Anlässe (Insolvenz → `/sell-in-insolvency` usw.) stehen hier nicht mehr — siehe
 * `MOVED_SITUATIONS` im Routenkatalog.
 */
const SEEDS: SituationSeed[] = [
  seed(
    'trennung',
    'separation',
    'Immobilie verkaufen bei Trennung & Scheidung',
    'Selling property after separation or divorce',
    'Eine gemeinsame Immobilie braucht unter emotionalem Druck eine neutrale Wertbasis und einen Ablauf, den beide Seiten nachvollziehen können.',
    'A jointly owned property needs a neutral valuation and a process both parties can understand, especially under emotional pressure.',
    [
      'Neutral vermitteln',
      'Auszahlung oder Verkauf vergleichen',
      'Teilungsversteigerung vermeiden',
    ],
    ['Mediate neutrally', 'Compare buyout and sale', 'Avoid a forced partition sale'],
  ),
  seed(
    'erbfall',
    'inheritance',
    'Geerbte Immobilie verkaufen',
    'Selling an inherited property',
    'Erbengemeinschaft, Grundbuch, Erbschein und möglicher Leerstand werden zu einem koordinierten Verkaufsweg zusammengeführt.',
    'Co-heirs, land-register status, probate documents, and possible vacancy are brought into one coordinated sales process.',
    ['Erben koordinieren', 'Unterlagen klären', 'Gemeinsame Wertbasis schaffen'],
    ['Coordinate heirs', 'Clarify documents', 'Create a shared value basis'],
  ),
  seed(
    'sanierung',
    'renovation',
    'Sanierungsbedürftige Immobilie verkaufen',
    'Selling a property requiring renovation',
    'Vor dem Verkauf wird ehrlich gerechnet, ob eine Sanierung Mehrwert schafft oder der Ist-Zustand gezielt vermarktet werden sollte.',
    'Before the sale, we assess whether renovation creates value or whether the current condition should be marketed directly.',
    ['Sanierung rechnen', 'Potenzial darstellen', 'Käufergruppe ansprechen'],
    ['Model renovation costs', 'Show potential', 'Target suitable buyers'],
  ),
  seed(
    'kapitalanlage',
    'investment-property',
    'Vermietete Kapitalanlage verkaufen',
    'Selling a tenanted investment property',
    'Mietverhältnisse, Rendite, Unterlagen und Käuferzielgruppe bestimmen die Positionierung einer Kapitalanlage.',
    'Tenancies, yield, documents, and the buyer audience determine how an investment property is positioned.',
    ['Mietdaten aufbereiten', 'Rendite einordnen', 'Investoren qualifizieren'],
    ['Prepare tenancy data', 'Assess yield', 'Qualify investors'],
  ),
]

function seed(
  deSlug: string,
  enSlug: string,
  deTitle: string,
  enTitle: string,
  deLede: string,
  enLede: string,
  deFactors: [string, string, string],
  enFactors: [string, string, string],
): SituationSeed {
  return {
    key: deSlug,
    slugs: { de: deSlug, en: enSlug },
    de: { title: deTitle, lede: deLede, factors: deFactors },
    en: { title: enTitle, lede: enLede, factors: enFactors },
  }
}

function createGuide(seed: SituationSeed, locale: Locale): SituationGuide {
  const content = seed[locale]
  const isGerman = locale === 'de'
  return {
    translationKey: seed.key,
    locale,
    slug: seed.slugs[locale],
    title: content.title,
    description: content.lede,
    lede: content.lede,
    factors: content.factors,
    faq: [
      {
        question: isGerman
          ? 'Was sollte zuerst geklärt werden?'
          : 'What should be clarified first?',
        answer: isGerman
          ? 'Am Anfang stehen Eigentumssituation, Zeitfenster, Unterlagen und eine neutrale Bewertung.'
          : 'Start with ownership, timing, documents, and a neutral valuation.',
      },
      {
        question: isGerman ? 'Ist ein diskreter Verkauf möglich?' : 'Is a discreet sale possible?',
        answer: isGerman
          ? 'Ja. Wenn Situation und Käuferprofil passen, kann die Immobilie gezielt statt öffentlich angeboten werden.'
          : 'Yes. Where the situation and buyer profile fit, the property can be offered selectively rather than publicly.',
      },
      {
        question: isGerman
          ? 'Ist die Erstberatung verbindlich?'
          : 'Is the initial consultation binding?',
        answer: isGerman
          ? 'Nein. Das erste Gespräch dient der Einordnung und ist kostenlos und unverbindlich.'
          : 'No. The first conversation is free, non-binding, and intended to clarify the situation.',
      },
    ],
  }
}

function listSituationGuides(locale: Locale) {
  return SEEDS.map((entry) => createGuide(entry, locale))
}

export function listAllSituationGuides() {
  return (['de', 'en'] as const).flatMap(listSituationGuides)
}

export function getSituationGuide(locale: Locale, slug: string) {
  const entry = SEEDS.find((candidate) => candidate.slugs[locale] === slug)
  return entry ? createGuide(entry, locale) : undefined
}
