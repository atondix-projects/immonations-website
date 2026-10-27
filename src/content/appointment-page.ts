import type { NavigationHref } from './navigation'

/**
 * Seite 09 · Erstgespräch anfragen (`/de/termin` ↔ `/en/appointment`), Kundenvorlage
 * „Umsetzungsvorlage" vom 07.10.2026. H1, Einleitung und FAQ stehen im Katalog-Override
 * (`safe-catalog-pages.ts`), weil Hero, FAQ-Block und FAQPage-Schema aus der gemeinsamen
 * Prototyp-Shell kommen. Hier liegen Meta-Angaben und die seitenspezifischen Abschnitte.
 *
 * Der Meta-Titel ist der Kundentitel wörtlich (inkl. „| Immonation Nürnberg") und wird
 * mit `absoluteTitle` gerendert — die Marke erscheint so genau einmal.
 */

type Format = { format: string; idealFor: string; duration: string }
type Step = { term: string; text: string }
type PageLink = { label: string; href: NavigationHref }

export type AppointmentPageCopy = {
  metaTitle: string
  metaDescription: string
  formats: {
    title: string
    columns: { format: string; idealFor: string; duration: string }
    rows: Format[]
    link: PageLink
  }
  steps: { title: string; items: Step[]; link: PageLink }
  prepare: { title: string; items: string[] }
  contact: {
    title: string
    text: string
    portraitAlt: string
    links: PageLink[]
  }
}

const COPY: Record<'de' | 'en', AppointmentPageCopy> = {
  de: {
    metaTitle: 'Erstgespräch anfragen – kostenlos & unverbindlich | Immonation Nürnberg',
    metaDescription:
      'Fragen Sie Ihr kostenloses Erstgespräch mit Immonation an: 15 Minuten, vor Ort in Zirndorf, telefonisch oder per Video. Wir melden uns innerhalb eines Werktags mit einem Terminvorschlag.',
    formats: {
      title: 'Wählen Sie, wie wir sprechen',
      columns: { format: 'Format', idealFor: 'Ideal für', duration: 'Dauer' },
      rows: [
        {
          format: 'Vor Ort in Zirndorf',
          idealFor: 'Persönliches Kennenlernen, Unterlagen mitbringen',
          duration: 'ca. 30 Minuten',
        },
        { format: 'Telefon', idealFor: 'Schnelle Ersteinschätzung', duration: 'ca. 15 Minuten' },
        {
          format: 'Video',
          idealFor: 'Angehörige, die weiter weg wohnen, oder mehrere Beteiligte',
          duration: 'ca. 20 Minuten',
        },
        {
          format: 'Bei Ihnen zu Hause',
          idealFor: 'Bewertungstermin mit Besichtigung',
          duration: 'nach Vereinbarung',
        },
      ],
      link: { label: 'Kontakt & Anfahrt', href: '/contact' },
    },
    steps: {
      title: 'So läuft das Gespräch ab',
      items: [
        {
          term: 'Ihre Situation',
          text: 'Warum möchten Sie verkaufen, bis wann, und was ist Ihnen wichtig?',
        },
        { term: 'Ihre Immobilie', text: 'Lage, Größe, Zustand, Besonderheiten' },
        { term: 'Erste Einordnung', text: 'Preisrahmen, Nachfrage, möglicher Verkaufsweg' },
        {
          term: 'Nächster Schritt',
          text: 'Bewertungstermin, Unterlagenliste oder einfach Bedenkzeit',
        },
      ],
      link: { label: 'Kostenlose Online-Bewertung', href: '/property-valuation' },
    },
    prepare: {
      title: 'Das können Sie vorbereiten',
      items: [
        'Adresse und Baujahr',
        'Wohnfläche und Grundstücksgröße, falls bekannt',
        'Grundriss oder Exposé, falls vorhanden',
        'Ihre Fragen – es gibt keine falschen',
      ],
    },
    contact: {
      title: 'Ihr Ansprechpartner',
      text: 'Viele Erstgespräche führt Geschäftsführer Erman Karabacak persönlich. Danach begleitet Sie ein fester Ansprechpartner aus unserem Team bis zum Notartermin.',
      portraitAlt: 'Erman Karabacak, Geschäftsführer der Immonation GmbH',
      links: [
        { label: 'Erman Karabacak', href: '/about/erman-karabacak' },
        { label: 'Wer wir sind', href: '/about' },
      ],
    },
  },
  en: {
    metaTitle: 'Request an initial consultation – free & non-binding | Immonation Nuremberg',
    metaDescription:
      'Request your free initial consultation with Immonation: 15 minutes, on site in Zirndorf, by phone or by video. We get back to you within one working day with a suggested time.',
    formats: {
      title: 'Choose how we talk',
      columns: { format: 'Format', idealFor: 'Ideal for', duration: 'Duration' },
      rows: [
        {
          format: 'On site in Zirndorf',
          idealFor: 'Getting to know each other in person, bringing your documents',
          duration: 'approx. 30 minutes',
        },
        { format: 'Phone', idealFor: 'A quick initial assessment', duration: 'approx. 15 minutes' },
        {
          format: 'Video',
          idealFor: 'Relatives who live further away, or several people involved',
          duration: 'approx. 20 minutes',
        },
        {
          format: 'At your home',
          idealFor: 'Valuation appointment with a viewing',
          duration: 'by arrangement',
        },
      ],
      link: { label: 'Contact & directions', href: '/contact' },
    },
    steps: {
      title: 'How the conversation works',
      items: [
        {
          term: 'Your situation',
          text: 'Why do you want to sell, by when, and what matters to you?',
        },
        { term: 'Your property', text: 'Location, size, condition, special features' },
        { term: 'First assessment', text: 'Price range, demand, possible route to a sale' },
        {
          term: 'Next step',
          text: 'Valuation appointment, document checklist or simply time to think it over',
        },
      ],
      link: { label: 'Free online valuation', href: '/property-valuation' },
    },
    prepare: {
      title: 'What you can prepare',
      items: [
        'Address and year of construction',
        'Living space and plot size, if known',
        'Floor plan or exposé, if available',
        'Your questions – there are no wrong ones',
      ],
    },
    contact: {
      title: 'Your contact',
      text: 'Many initial consultations are held personally by managing director Erman Karabacak. After that, a dedicated contact from our team accompanies you through to the notary appointment.',
      portraitAlt: 'Erman Karabacak, managing director of Immonation GmbH',
      links: [
        { label: 'Erman Karabacak', href: '/about/erman-karabacak' },
        { label: 'Who we are', href: '/about' },
      ],
    },
  },
}

export function getAppointmentPageCopy(locale: 'de' | 'en'): AppointmentPageCopy {
  return COPY[locale]
}
