import type { NavigationHref } from './navigation'

/**
 * Seite 10 · Immobilien-KI (`/de/ki` ↔ `/en/ai`), Kundenvorlage „Umsetzungsvorlage" vom
 * 07.10.2026. H1, Einleitung, Meta-Description, FAQ und Abschluss-CTA stehen im
 * Katalog-Override (`safe-catalog-pages.ts`), weil Hero, FAQ-Block und FAQPage-Schema aus
 * der gemeinsamen Prototyp-Shell kommen. Hier liegen Meta-Titel und die Abschnitte unter
 * dem Chat (Beispiel-Dialog, Kann/Kann nicht, Datenschutz, Übergabe ans Team).
 *
 * Meta-Titel: Die Vorlage nennt die Marke zweimal („… von Immonation – … | Immonation").
 * Das Suffix entfällt, damit die Marke genau einmal erscheint (Titel-Vertrag in
 * `tests/contracts/metadata-titles.test.ts`); der Titel nennt die Marke selbst und wird
 * deshalb unverändert ohne Layout-Template gerendert.
 */

type DialogTurn = { speaker: 'visitor' | 'ai'; text: string }
type PageLink = { label: string; href: NavigationHref }

export type AiPageCopy = {
  metaTitle: string
  dialog: {
    title: string
    /** Satz unter der Überschrift: was das Beispiel zeigt. */
    lead: string
    speakers: Record<DialogTurn['speaker'], string>
    /** Kopfzeile und Eingabezeile des nachgebauten Chatfensters. */
    window: { title: string; status: string; placeholder: string }
    replay: string
    turns: DialogTurn[]
  }
  scope: {
    title: string
    columns: { can: string; cannot: string }
    can: string[]
    cannot: string[]
    link: PageLink
  }
  privacy: {
    title: string
    /** Text bis vor den Link auf die Datenschutzerklärung. */
    text: string
    linkLabel: string
    after: string
  }
  handover: {
    title: string
    text: string
    link: PageLink
  }
}

const COPY: Record<'de' | 'en', AiPageCopy> = {
  de: {
    metaTitle: 'Immobilien-KI von Immonation – Fragen zum Verkauf rund um die Uhr',
    dialog: {
      title: 'So sieht ein Gespräch aus (Beispiel)',
      lead: 'Sie fragen in eigenen Worten, die KI antwortet konkret und bietet Ihnen den nächsten sinnvollen Schritt an.',
      speakers: { visitor: 'Sie', ai: 'Immobilien-KI' },
      window: {
        title: 'Immobilien-KI',
        status: 'Beispielgespräch',
        placeholder: 'Ihre Frage zum Verkauf …',
      },
      replay: 'Gespräch erneut abspielen',
      turns: [
        {
          speaker: 'visitor',
          text: 'Ich habe eine 3-Zimmer-Wohnung in Fürth geerbt. Was muss ich zuerst tun?',
        },
        {
          speaker: 'ai',
          text: 'Zuerst brauchen Sie einen Nachweis Ihres Erbrechts, meist Erbschein oder notarielles Testament. Parallel lohnt sich eine Bewertung, damit Sie mit den Miterben auf einer gemeinsamen Grundlage sprechen. Soll ich Ihnen die Unterlagenliste für Wohnungen zeigen?',
        },
        { speaker: 'visitor', text: 'Ja, und was kostet mich der Makler?' },
        {
          speaker: 'ai',
          text: 'Die Provision wird beim Verkauf von Wohnimmobilien zwischen Käufer und Verkäufer geteilt. Die genaue Höhe besprechen wir transparent im Erstgespräch. Möchten Sie einen Termin?',
        },
      ],
    },
    scope: {
      title: 'Was die KI kann – und was nicht',
      columns: { can: 'Kann', cannot: 'Kann nicht' },
      can: [
        'Fragen zu Ablauf, Unterlagen, Kosten beantworten',
        'Erste Preisorientierung nach Lage geben',
        'Passende Ratgeber und Seiten empfehlen',
        'Termin und Rückruf anstoßen',
      ],
      cannot: [
        'Eine verbindliche Bewertung ersetzen',
        'Rechts- oder Steuerberatung leisten',
        'Verträge prüfen',
        'Die Immobilie sehen und Zustand beurteilen',
      ],
      link: { label: 'Preise nach Lage im Preisatlas', href: '/price-atlas' },
    },
    privacy: {
      title: 'Datenschutz',
      text: 'Sie können anonym fragen. Persönliche Daten geben Sie nur ein, wenn Sie einen Rückruf wünschen. Gespräche werden nicht zum Training fremder Modelle verwendet. Wie lange Gesprächsverläufe gespeichert werden, steht in unserer ',
      linkLabel: 'Datenschutzerklärung',
      after: '.',
    },
    handover: {
      title: 'Vom Chat zum persönlichen Gespräch',
      text: 'Wenn Ihre Frage konkreter wird, übergibt die KI an unser Team – mit Ihrem Einverständnis inklusive Gesprächsverlauf, damit Sie nichts doppelt erklären müssen.',
      link: { label: 'Alle häufigen Fragen im FAQ', href: '/faq' },
    },
  },
  en: {
    metaTitle: 'Property AI by Immonation – questions about selling, around the clock',
    dialog: {
      title: 'What a conversation looks like (example)',
      lead: 'You ask in your own words, the AI answers specifically and offers you the next sensible step.',
      speakers: { visitor: 'You', ai: 'Property AI' },
      window: {
        title: 'Property AI',
        status: 'Example conversation',
        placeholder: 'Your question about selling …',
      },
      replay: 'Replay conversation',
      turns: [
        {
          speaker: 'visitor',
          text: 'I have inherited a three-room apartment in Fürth. What do I need to do first?',
        },
        {
          speaker: 'ai',
          text: 'First you need proof of your right of inheritance, usually a certificate of inheritance or a notarised will. At the same time, a valuation is worthwhile so that you and your co-heirs can talk on a shared basis. Shall I show you the document checklist for apartments?',
        },
        { speaker: 'visitor', text: 'Yes, and what will the estate agent cost me?' },
        {
          speaker: 'ai',
          text: 'When residential property is sold, the commission is split between buyer and seller. We discuss the exact amount transparently in the initial consultation. Would you like an appointment?',
        },
      ],
    },
    scope: {
      title: 'What the AI can do – and what it cannot',
      columns: { can: 'Can', cannot: 'Cannot' },
      can: [
        'Answer questions about the process, documents and costs',
        'Give a first price indication based on location',
        'Recommend suitable guides and pages',
        'Initiate an appointment or a callback',
      ],
      cannot: [
        'Replace a binding valuation',
        'Provide legal or tax advice',
        'Review contracts',
        'See the property and assess its condition',
      ],
      link: { label: 'Prices by location in the price atlas', href: '/price-atlas' },
    },
    privacy: {
      title: 'Data protection',
      text: 'You can ask anonymously. You only enter personal data if you would like a callback. Conversations are not used to train third-party models. How long conversation histories are stored is set out in our ',
      linkLabel: 'privacy policy',
      after: '.',
    },
    handover: {
      title: 'From chat to a personal conversation',
      text: 'When your question becomes more specific, the AI hands over to our team – with your consent including the conversation history, so you do not have to explain anything twice.',
      link: { label: 'All frequently asked questions in the FAQ', href: '/faq' },
    },
  },
}

export function getAiPageCopy(locale: 'de' | 'en'): AiPageCopy {
  return COPY[locale]
}
