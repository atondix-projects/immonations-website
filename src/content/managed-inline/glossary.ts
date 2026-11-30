import { GLOSSARY_ENTRIES } from '@/content/glossary/entries'
import type { Locale } from '@/i18n/routing'
export const COPY = {
  de: {
    eyebrow: 'Immobilienwissen',
    title: 'Immobilienlexikon A–Z',
    lede: 'Fachbegriffe aus Verkauf, Bewertung, Grundbuch und Finanzierung – verständlich, sorgfältig und ohne unnötigen Jargon erklärt.',
    description: `${GLOSSARY_ENTRIES.length} Immobilienbegriffe für Eigentümer und Käufer verständlich erklärt.`,
    all: 'Alle',
    filter: 'Begriffe nach Anfangsbuchstaben filtern',
    filterHint: 'Buchstaben antippen zum Filtern.',
    countSingular: 'Begriff',
    countPlural: 'Begriffe',
    ctaTitle: 'Ein Begriff reicht für Ihre Entscheidung nicht aus?',
    ctaText: 'Wir ordnen Ihre Immobilie und die nächsten Schritte persönlich ein.',
    ctaLabel: 'Kostenlose Bewertung starten',
    home: 'Start',
  },
  en: {
    eyebrow: 'Property knowledge',
    title: 'Property glossary A–Z',
    lede: 'Terms from sales, valuation, land registration, and finance—explained carefully in clear language.',
    description: `${GLOSSARY_ENTRIES.length} property terms explained clearly for owners and buyers.`,
    all: 'All',
    filter: 'Filter terms by first letter',
    filterHint: 'Tap a letter to filter.',
    countSingular: 'term',
    countPlural: 'terms',
    ctaTitle: 'Need more than a definition to make your decision?',
    ctaText: 'We assess your property and next steps personally.',
    ctaLabel: 'Start a free valuation',
    home: 'Home',
  },
} satisfies Record<Locale, object>
