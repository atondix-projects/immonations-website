import type { NavigationHref } from './navigation'
import type { CatalogPageId, LocalizedPage, PageDefinition } from './catalog-pages'
import { getMovedSituationTarget } from '@/lib/routing/route-catalog'

type Copy = Pick<
  LocalizedPage,
  'title' | 'lede' | 'answer' | 'sectionTitles' | 'sectionTexts' | 'sectionHrefs' | 'faq'
> &
  Partial<Pick<LocalizedPage, 'eyebrow' | 'description' | 'ctaSecondary'>>

function localize(copy: Copy, locale: 'de' | 'en'): LocalizedPage {
  return {
    eyebrow: locale === 'de' ? 'Immonation Ratgeber' : 'Immonation guide',
    description: copy.answer,
    ctaTitle:
      locale === 'de'
        ? 'Ihre Immobilie verdient einen klaren Plan.'
        : 'Your property deserves a clear plan.',
    ctaText:
      locale === 'de'
        ? 'Wir ordnen Ausgangslage, Wert und nächste Schritte persönlich ein.'
        : 'We assess your situation, value, and next steps personally.',
    ctaLabel: locale === 'de' ? 'Kostenlose Bewertung starten' : 'Start a free valuation',
    ...copy,
  }
}

function define(
  de: Copy,
  en: Copy,
  ctaHref: NavigationHref = '/property-valuation',
): PageDefinition {
  return { de: localize(de, 'de'), en: localize(en, 'en'), ctaHref }
}

/**
 * Situation pages that defer to a full guide (`CANONICAL_TARGETS` in the route catalog):
 * the hub links the guide directly instead of a page whose canonical points elsewhere.
 */
export const GUIDE_FOR_SITUATION: Readonly<Record<string, NavigationHref>> = {
  sanierung: '/sell-renovation-property',
  renovation: '/sell-renovation-property',
  erbfall: '/sell-inherited-property',
  inheritance: '/sell-inherited-property',
  trennung: '/sell-in-divorce',
  separation: '/sell-in-divorce',
  kapitalanlage: '/sell-rented-apartment',
  'investment-property': '/sell-rented-apartment',
}

/** Hub-Ziel je Anlass: Ratgeber (verwiesen oder umgezogen), sonst die Situationsseite. */
const guides = (slugs: string[]): NavigationHref[] =>
  slugs.map(
    (slug) =>
      GUIDE_FOR_SITUATION[slug] ??
      (getMovedSituationTarget(slug) as NavigationHref | undefined) ?? {
        pathname: '/situations/[slug]' as const,
        params: { slug },
      },
  )

export const SAFE_CATALOG_OVERRIDES: Partial<Record<CatalogPageId, PageDefinition>> = {
  'buyer-search': define(
    {
      title: 'Beschreibt gerade jemand Ihre Immobilie?',
      lede: 'Konkrete Suchprofile aus der Region können den passenden Käufer schon vor dem öffentlichen Inserat sichtbar machen.',
      answer:
        'Immonation führt Suchprofile für Häuser, Wohnungen, Grundstücke und Anlageobjekte. Passt Ihre Immobilie zu einem dieser Profile, kann ein diskreter Verkauf ohne öffentliche Vermarktung sinnvoll sein – immer mit qualifizierter Anfrage, abgestimmter Kommunikation und Ihrer Freigabe.',
      sectionTitles: [
        '8.000+ Suchkunden im Netzwerk',
        'Vorqualifiziert statt Besichtigungstourismus',
        'Diskret verkaufen',
        'Suchauftrag anlegen',
      ],
      sectionTexts: [
        'Unser Netzwerk verbindet konkrete Wohnwünsche mit Lage, Objektart, Budget und Zeitplan. So wird aus Reichweite eine relevante Vorauswahl.',
        'Wir prüfen Anfrage, Käuferprofil und Finanzierbarkeit, bevor ein Termin mit Eigentümern abgestimmt wird.',
        'Auf Wunsch sprechen wir passende Suchkunden direkt an, ohne die Immobilie öffentlich zu inserieren.',
        'Wer selbst sucht, kann ein Profil hinterlegen und neue passende Objekte vor der öffentlichen Vermarktung erhalten.',
      ],
      faq: [
        {
          question: 'Wird meine Immobilie automatisch an alle Suchkunden gesendet?',
          answer:
            'Nein. Wir gleichen Objektmerkmale und Suchprofil ab und sprechen passende Interessenten nur im abgestimmten Umfang an.',
        },
        {
          question: 'Wie werden Interessenten geprüft?',
          answer:
            'Wir klären Interesse, Objektpassung und – soweit für den nächsten Schritt erforderlich – die Finanzierung, bevor eine Besichtigung koordiniert wird.',
        },
        {
          question: 'Kann der Verkauf vollständig diskret bleiben?',
          answer:
            'Ja. Zielgruppe, Informationsumfang und Zeitpunkt der Ansprache werden vor Beginn gemeinsam festgelegt.',
        },
        {
          question: 'Gibt es Suchkunden für meinen Stadtteil?',
          answer:
            'Für jeden Stadtteil in Nürnberg, Fürth, Erlangen, Zirndorf und Schwabach sind Suchprofile hinterlegt. Sie finden sie auf dieser Seite über die Stadtteilsuche und auf der jeweiligen Stadtteilseite.',
        },
        {
          question: 'Werden Namen von Suchkunden veröffentlicht?',
          answer:
            'Nein. Die Suchprofile sind anonymisiert. Namen und Kontaktdaten geben wir nur mit Einwilligung und erst im abgestimmten Kontakt weiter.',
        },
        {
          question: 'Wie hinterlege ich als Käufer ein Suchprofil?',
          answer:
            'Beschreiben Sie uns Objektart, Wunschlage, Budget, Finanzierungsstand und Zeitplan im persönlichen Gespräch. Passt ein Objekt, melden wir uns – auf Wunsch der Eigentümer auch vor einer öffentlichen Vermarktung.',
        },
      ],
    },
    {
      title: 'Is someone already looking for your property?',
      lede: 'Specific buyer profiles from the region can reveal a suitable buyer before a public listing is needed.',
      answer:
        'Immonation maintains search profiles for homes, apartments, land, and investment property. If your property fits one of them, a discreet sale without public marketing may be sensible – with qualified enquiries, agreed communication, and your approval.',
      sectionTitles: [
        '8,000+ buyer profiles',
        'Qualified instead of crowded viewings',
        'Discreet by design',
        'Create a search request',
      ],
      sectionTexts: [
        'Our network connects concrete requirements with location, property type, budget, and timing.',
        'We clarify interest, fit, and finance before arranging a viewing with an owner.',
        'When requested, suitable buyers can be approached directly without a public listing.',
        'People looking to buy can leave a profile and hear about suitable properties before public marketing.',
      ],
      faq: [
        {
          question: 'Is my property automatically sent to every buyer?',
          answer:
            'No. We match property details and search criteria and contact suitable buyers only within the agreed scope.',
        },
        {
          question: 'How are buyers checked?',
          answer:
            'We clarify interest, fit, and – where needed for the next step – financing before arranging a viewing.',
        },
        {
          question: 'Can the sale remain completely discreet?',
          answer: 'Yes. Audience, information, and timing are agreed before contact begins.',
        },
        {
          question: 'Are there buyers for my district?',
          answer:
            'Search profiles are listed for every district of Nuremberg, Fürth, Erlangen, Zirndorf, and Schwabach. Find them here with the district search and on each district page.',
        },
        {
          question: 'Are buyers’ names published?',
          answer:
            'No. The search profiles are anonymised. Names and contact details are shared only with consent and only once contact has been agreed.',
        },
        {
          question: 'How do I register a search as a buyer?',
          answer:
            'Tell us the property type, preferred areas, budget, financing status, and timing in a personal conversation. When a property fits, we get in touch – where the owner agrees, even before any public marketing.',
        },
      ],
    },
  ),
  // Seite 10 · Immobilien-KI (Kundenvorlage 07.10.2026): H1, Einleitung, Meta-Description
  // und FAQ wörtlich. Meta-Titel und Abschnitte unter dem Chat liegen in `ai-page.ts`;
  // `answer` bleibt leer, damit die Einleitung nur einmal unter der H1 steht.
  ai: define(
    {
      title: 'Die Immobilien-KI von Immonation',
      lede: 'Unser digitaler Assistent beantwortet Ihre Fragen zum Immobilienverkauf sofort – auch abends und am Wochenende. Er kennt unseren Verkaufsprozess, die Region und die häufigsten Fragen von Eigentümern. Für alles Verbindliche übernimmt unser Team.',
      answer: '',
      description:
        'Der digitale Immobilien-Assistent von Immonation beantwortet Fragen zu Bewertung, Unterlagen, Ablauf und Kosten beim Immobilienverkauf – sofort, kostenlos, datensparsam.',
      sectionTitles: [],
      sectionTexts: [],
      faq: [
        { question: 'Ist die KI kostenlos?', answer: 'Ja, ohne Anmeldung.' },
        {
          question: 'Wie genau ist die Preisorientierung?',
          answer:
            'Sie basiert auf Marktdaten der Region und gibt eine Spanne. Den belastbaren Wert ermitteln wir vor Ort.',
        },
        {
          question: 'Spreche ich mit einem Menschen?',
          answer:
            'Nein, mit einer KI. Sie können jederzeit einen Rückruf durch unser Team anfordern.',
        },
        { question: 'In welchen Sprachen kann ich fragen?', answer: 'Auf Deutsch und Englisch.' },
      ],
      ctaSecondary: {
        label: 'Erstgespräch buchen',
        href: { pathname: '/appointment', hash: 'kontakt' },
      },
    },
    {
      title: 'The Immonation property AI',
      lede: 'Our digital assistant answers your questions about selling a property immediately – even in the evening and at the weekend. It knows our sales process, the region and the questions owners ask most often. For anything binding, our team takes over.',
      answer: '',
      description:
        'The Immonation digital property assistant answers questions about valuation, documents, process and costs when selling a property – instantly, free of charge, with minimal data.',
      sectionTitles: [],
      sectionTexts: [],
      faq: [
        { question: 'Is the AI free of charge?', answer: 'Yes, and no registration is needed.' },
        {
          question: 'How accurate is the price indication?',
          answer:
            'It is based on market data for the region and gives a range. We determine a reliable value on site.',
        },
        {
          question: 'Am I talking to a person?',
          answer: 'No, to an AI. You can request a callback from our team at any time.',
        },
        { question: 'Which languages can I ask in?', answer: 'In German and English.' },
      ],
      ctaSecondary: {
        label: 'Book an initial consultation',
        href: { pathname: '/appointment', hash: 'kontakt' },
      },
    },
  ),
  // Seite 09 · Erstgespräch buchen (Kundenvorlage 07.10.2026): H1, Einleitung und FAQ
  // wörtlich. Meta-Angaben und Abschnitte (Formate, Ablauf, Vorbereitung, Ansprechpartner)
  // liegen in `appointment-page.ts`; `answer` bleibt leer, damit die Einleitung nur einmal
  // unter der H1 steht.
  appointment: {
    ...define(
      {
        title: 'Kostenloses Erstgespräch buchen',
        lede: 'In 15 Minuten wissen Sie, wo Sie stehen: Wir ordnen Ihre Situation ein, geben eine erste Preisorientierung und sagen Ihnen ehrlich, welcher nächste Schritt sinnvoll ist. Kostenlos, unverbindlich und ohne Verkaufsdruck.',
        answer: '',
        description:
          'Buchen Sie Ihr kostenloses Erstgespräch mit Immonation: 15 Minuten, vor Ort in Zirndorf, telefonisch oder per Video. Direkt online einen freien Termin wählen.',
        sectionTitles: [],
        sectionTexts: [],
        faq: [
          {
            question: 'Kostet das Erstgespräch etwas?',
            answer: 'Nein. Es ist kostenlos und verpflichtet zu nichts.',
          },
          {
            question: 'Kann ich auch außerhalb der Öffnungszeiten sprechen?',
            answer: 'Ja, nach Absprache auch abends oder am Samstag.',
          },
          {
            question: 'Muss ich mich danach für Immonation entscheiden?',
            answer: 'Nein. Sie entscheiden in Ruhe, ob und wann Sie weitermachen.',
          },
          {
            question: 'Können mehrere Familienmitglieder teilnehmen?',
            answer: 'Gern – am einfachsten per Video.',
          },
        ],
        ctaSecondary: {
          label: 'Erstgespräch buchen',
          href: { pathname: '/appointment', hash: 'kontakt' },
        },
      },
      {
        title: 'Book a free initial consultation',
        lede: 'In 15 minutes you will know where you stand: we assess your situation, give you a first indication of price and tell you honestly which next step makes sense. Free of charge, non-binding and without sales pressure.',
        answer: '',
        description:
          'Book your free initial consultation with Immonation: 15 minutes, on site in Zirndorf, by phone or by video. Choose an available slot directly online.',
        sectionTitles: [],
        sectionTexts: [],
        faq: [
          {
            question: 'Does the initial consultation cost anything?',
            answer: 'No. It is free of charge and places you under no obligation.',
          },
          {
            question: 'Can I also talk outside opening hours?',
            answer: 'Yes, by arrangement also in the evening or on Saturdays.',
          },
          {
            question: 'Do I have to choose Immonation afterwards?',
            answer: 'No. You decide in your own time whether and when to continue.',
          },
          {
            question: 'Can several family members take part?',
            answer: 'Of course – the easiest way is by video.',
          },
        ],
        ctaSecondary: {
          label: 'Book an initial consultation',
          href: { pathname: '/appointment', hash: 'kontakt' },
        },
      },
    ),
    preview: 'appointment',
  },
  // Seite 16 · Auszeichnungen (Kundenvorlage 07.10.2026): H1, Einleitung, Meta-Description
  // und FAQ wörtlich. Meta-Titel, Überblickstabelle, Nachweise und interne Links liegen in
  // `awards-page.ts`; `answer` bleibt leer, damit die Einleitung nur einmal unter der H1 steht.
  awards: define(
    {
      title: 'Auszeichnungen: unabhängig geprüft',
      lede: 'Qualität lässt sich behaupten oder prüfen lassen. Unsere Auszeichnungen stammen von Wirtschaftsmedien, unabhängigen Instituten und Immobilienportalen, die unsere Arbeit nach eigenen Kriterien bewertet haben.',
      answer: '',
      description:
        'F.A.Z. Institut TOP Makler 2026, Capital Top-Makler Nürnberg, immowelt Business Partner, Deutscher Immobilienpreis: wer die Auszeichnungen vergibt und wie geprüft wird.',
      sectionTitles: [],
      sectionTexts: [],
      faq: [
        {
          question: 'Was bedeutet „TOP Makler“ des F.A.Z. Instituts?',
          answer:
            'Das F.A.Z. Institut zeichnet gemeinsam mit QuantiQuest Makler aus, die in strukturierten Recherchen sowie in Experten- und Kundenbewertungen überzeugen.',
        },
        {
          question: 'Kann man Auszeichnungen kaufen?',
          answer:
            'Seriöse Auszeichnungen beruhen auf Prüfungen und Bewertungen. Achten Sie auf die vergebende Stelle und einen nachprüfbaren Nachweis.',
        },
        {
          question: 'Wie aktuell sind die Auszeichnungen?',
          answer:
            'Jahreszahlen stehen bei jeder Auszeichnung; wir aktualisieren die Seite bei jeder neuen Vergabe.',
        },
      ],
      ctaSecondary: {
        label: 'Erstgespräch buchen',
        href: { pathname: '/appointment', hash: 'kontakt' },
      },
    },
    {
      title: 'Awards: independently assessed',
      lede: 'Quality can be claimed or it can be put to the test. Our awards come from business media, independent institutes and property portals that have assessed our work against their own criteria.',
      answer: '',
      description:
        'F.A.Z. Institut TOP Makler 2026, Capital top agent Nuremberg, immowelt Business Partner, Deutscher Immobilienpreis: who grants the awards and how they are assessed.',
      sectionTitles: [],
      sectionTexts: [],
      faq: [
        {
          question: 'What does the F.A.Z. Institut’s “TOP Makler” award mean?',
          answer:
            'Together with QuantiQuest, the F.A.Z. Institut recognises estate agents who stand out in structured research as well as in expert and client ratings.',
        },
        {
          question: 'Can awards be bought?',
          answer:
            'Reputable awards are based on assessments and ratings. Look at who grants the award and whether there is verifiable proof.',
        },
        {
          question: 'How current are the awards?',
          answer:
            'The year is shown next to every award; we update this page whenever a new award is granted.',
        },
      ],
      ctaSecondary: {
        label: 'Book an initial consultation',
        href: { pathname: '/appointment', hash: 'kontakt' },
      },
    },
  ),
  // Seite 14 · REVIER – das Magazin (Kundenvorlage 07.10.2026): H1, Einleitung,
  // Meta-Description und FAQ wörtlich. Meta-Titel und die Abschnitte unter dem Blätterbuch
  // liegen in `magazine-page.ts`; `answer` bleibt leer, damit die Einleitung nur einmal
  // unter der H1 steht.
  magazine: define(
    {
      title: 'REVIER – das Immobilienmagazin für den Großraum Nürnberg',
      lede: 'REVIER erzählt, was hinter einem Immobilienverkauf steckt: die Ausgangslage, die Entscheidung, den Weg bis zum Notar. Keine Hochglanz-Versprechen, sondern echte, beurkundete Verkäufe aus der Metropolregion Nürnberg.',
      answer: '',
      description:
        'REVIER zeigt echte, beurkundete Immobilienverkäufe aus Nürnberg, Fürth, Erlangen, Zirndorf und Forchheim – und die Geschichten dahinter. Online durchblättern oder gedruckt anfordern.',
      sectionTitles: [],
      sectionTexts: [],
      faq: [
        {
          question: 'Sind die Verkäufe im Magazin echt?',
          answer:
            'Ja, alle gezeigten Objekte wurden von uns vermittelt und notariell beurkundet; Namen und Details mit Einwilligung.',
        },
        {
          question: 'Wie oft erscheint REVIER?',
          answer:
            'Einmal pro Quartal. Jede Ausgabe liegt im Büro in Zirndorf aus und erscheint hier als Blätterbuch.',
        },
        {
          question: 'Kann meine Immobilie im nächsten Heft erscheinen?',
          answer: 'Gern – wenn Sie mit uns verkaufen und zustimmen.',
        },
      ],
      ctaSecondary: {
        label: 'Erstgespräch buchen',
        href: { pathname: '/appointment', hash: 'kontakt' },
      },
    },
    {
      title: 'REVIER – the property magazine for greater Nuremberg',
      lede: 'REVIER tells the story behind a property sale: the starting point, the decision, the path to the notary. No glossy promises, but real, notarised sales from the Nuremberg metropolitan region.',
      answer: '',
      description:
        'REVIER shows real, notarised property sales from Nuremberg, Fürth, Erlangen, Zirndorf and Forchheim – and the stories behind them. Flip through it online or request a printed copy.',
      sectionTitles: [],
      sectionTexts: [],
      faq: [
        {
          question: 'Are the sales in the magazine real?',
          answer:
            'Yes, every property shown was brokered by us and notarised; names and details are published with consent.',
        },
        {
          question: 'How often is REVIER published?',
          answer:
            'Once a quarter. Every issue is available at our office in Zirndorf and appears here as a flip-through edition.',
        },
        {
          question: 'Can my property appear in the next issue?',
          answer: 'Gladly – if you sell with us and agree to it.',
        },
      ],
      ctaSecondary: {
        label: 'Book an initial consultation',
        href: { pathname: '/appointment', hash: 'kontakt' },
      },
    },
  ),
  sold: define(
    {
      title: 'Verkaufte Immobilien – echte Abschlüsse aus der Region',
      lede: 'Ausgewählte Verkäufe aus Nürnberg, Fürth, Erlangen, Zirndorf und dem weiteren Großraum – ergänzt um Video-Belege vom Tag der Übergabe.',
      answer:
        'Jeder gezeigte Fall steht für eine abgeschlossene Vermarktung. Veröffentlicht werden nur freigegebene Angaben; Adressen, Namen und vertrauliche Vertragsinhalte bleiben geschützt.',
      sectionTitles: [
        'Ausgewählte Referenzen',
        'Verkauft-Clips',
        'Verkaufsglocke',
        'Nachvollziehbare Ergebnisse',
      ],
      sectionTexts: [
        'Ausgangslage, Vorgehen und Ergebnis machen sichtbar, wie unterschiedlich ein Verkauf vorbereitet werden kann.',
        'Kurze Clips vom Übergabetag zeigen Objektart und Ort der abgeschlossenen Vermarktung.',
        'Die gesprochenen Glocken-Videos dokumentieren Abschlüsse aus dem Büro – erst nach Klick und mit Ton.',
        'Bewertungen und Referenzen bleiben ihrer Quelle und dem jeweiligen Verkaufsfall zugeordnet.',
      ],
      faq: [
        {
          question: 'Warum sind nicht alle Verkäufe aufgeführt?',
          answer:
            'Die Übersicht zeigt ausgewählte und freigegebene Fälle. Eine vollständige Liste wäre mit Rücksicht auf die Privatsphäre unserer Kunden nicht sinnvoll.',
        },
        {
          question: 'Sind die Kaufpreise öffentlich?',
          answer:
            'Nein. Wir nennen nur Angaben, die für die jeweilige Referenz freigegeben und belastbar dokumentiert sind.',
        },
        {
          question: 'Kann ich eine ähnliche Referenz besprechen?',
          answer:
            'Ja. In einer kostenlosen Bewertung ordnen wir Objektart, Lage, Ausgangslage und passende Vermarktungswege persönlich ein.',
        },
      ],
    },
    {
      title: 'Sold properties – genuine completions from the region',
      lede: 'Selected sales from Nuremberg, Fürth, Erlangen, Zirndorf, and the wider region, supplemented by handover-day video proof.',
      answer:
        'Every case shown represents a completed campaign. Only approved information is published; addresses, names, and confidential contract details remain protected.',
      sectionTitles: ['Selected references', 'Sold clips', 'The sales bell', 'Traceable outcomes'],
      sectionTexts: [
        'Starting point, approach, and outcome show how differently a sale can be prepared.',
        'Short handover-day clips show the property type and town of completed campaigns.',
        'Spoken bell videos document completions from the office and start only after a click.',
        'Reviews and references remain linked to their source and the relevant sales case.',
      ],
      faq: [
        {
          question: 'Why are not all sales listed?',
          answer:
            'The overview shows selected approved cases. A complete list would not be appropriate out of respect for client privacy.',
        },
        {
          question: 'Are purchase prices public?',
          answer:
            'No. We publish only information approved and reliably documented for the reference.',
        },
        {
          question: 'Can I discuss a similar reference?',
          answer:
            'Yes. A free valuation can cover the property type, location, starting point, and suitable marketing routes.',
        },
      ],
    },
  ),
  // Seite 11 · Warnsignale beim Immobilienverkauf (Kundenvorlage 07.10.2026): H1, Einleitung,
  // Meta-Description und die 14 FAQ wörtlich. Meta-Titel und Abschnitte (Masche, Warnsätze,
  // Folgeschäden, Vergleich, Zahlen) liegen in `warning-signs-page.ts`; `answer` bleibt leer,
  // damit die Einleitung nur einmal unter der H1 steht.
  'warning-signs': define(
    {
      title: 'Warnsignale beim Immobilienverkauf',
      lede: 'Manche Makler-Sätze klingen im ersten Moment gut. Dahinter steckt oft eine Masche – und die kostet Sie am Ende bares Geld. Hier lesen Sie, worauf Sie achten sollten. Ehrlich, ohne Namen zu nennen: Es geht um Muster, nicht um einzelne Firmen.',
      answer: '',
      description:
        'Phantom-Käufer, Lockpreis, Unterschrifts-Druck: Diese 9 Makler-Sätze sollten Eigentümer aufhorchen lassen. Woran Sie einen seriösen Immobilienmakler in Nürnberg erkennen.',
      sectionTitles: [],
      sectionTexts: [],
      faq: [
        {
          question: 'Woran erkenne ich einen seriösen Immobilienmakler?',
          answer:
            'Ein seriöser Makler nennt einen nachvollziehbaren, am Markt orientierten Preis, legt die Unterlagen vor dem Verkaufsstart an, arbeitet mit professionellen Fotos, macht keinen Druck beim Vertrag und kann bisherige Verkäufe belegen. Vorsicht bei überhöhten Wunschpreisen, anonymen „Phantom-Käufern“ und Sätzen wie „einfach schnell unterschreiben“.',
        },
        {
          question: 'Was ist ein Phantom-Käufer?',
          answer:
            'Ein Phantom-Käufer ist ein angeblich schon vorhandener Interessent, mit dem ein Makler den Alleinauftrag gewinnen will („Ich hätte da schon jemanden“). Häufig existiert dieser Käufer nicht oder springt ab. Lassen Sie sich den Interessenten nicht versprechen, sondern die Vermarktungsstrategie zeigen.',
        },
        {
          question: 'Ist ein Alleinauftrag beim Immobilienverkauf schlecht?',
          answer:
            'Nein, ein Alleinauftrag ist grundsätzlich sinnvoll: Er bündelt die Vermarktung bei einem verantwortlichen Ansprechpartner und verhindert, dass eine Immobilie parallel bei mehreren Maklern zu unterschiedlichen Preisen im Netz auftaucht. Problematisch ist nicht der Alleinauftrag selbst, sondern wenn er verharmlost oder mit falschen Versprechen verkauft wird.',
        },
        {
          question: 'Was ist der Unterschied zwischen einfachem und qualifiziertem Alleinauftrag?',
          answer:
            'Beim einfachen Alleinauftrag dürfen Sie zusätzlich selbst einen Käufer finden, beim qualifizierten Alleinauftrag müssen auch selbst gefundene Interessenten über den Makler laufen. Wichtig ist, dass Ihnen die konkrete Ausgestaltung offen erklärt wird, bevor Sie unterschreiben.',
        },
        {
          question: 'Darf ein Makler Vorkosten oder eine Vorab-Gebühr verlangen?',
          answer:
            'Seriöse Makler in Deutschland arbeiten in der Regel erfolgsabhängig: Die Provision fällt erst bei erfolgreichem, notariell beurkundetem Verkauf an. Verlangt jemand vorab pauschale „Bearbeitungs-“ oder „Marketinggebühren“, sollten Sie sehr vorsichtig sein und die Grundlage schriftlich prüfen.',
        },
        {
          question: 'Wie erkenne ich einen realistischen Angebotspreis?',
          answer:
            'Ein realistischer Preis stützt sich auf aktuelle, vergleichbare Verkäufe in der gleichen Lage, den Zustand der Immobilie und amtliche Marktdaten – nicht auf den höchsten „was wäre schön“-Wunsch. Lassen Sie sich die Herleitung zeigen. Ein Preis, der deutlich über allem Vergleichbaren liegt, ist oft nur ein Lockmittel, um den Auftrag zu gewinnen.',
        },
        {
          question: 'Warum ist ein zu hoher Startpreis ein Problem?',
          answer:
            'Ein überhöhter Startpreis schreckt genau die Käufer ab, die sonst kaufen würden. Die Immobilie bleibt liegen, muss Schritt für Schritt reduziert werden – und diese öffentliche Preishistorie signalisiert Käufern „da stimmt etwas nicht“. Am Ende bringt eine überteuerte Immobilie oft weniger als eine von Anfang an richtig bepreiste.',
        },
        {
          question: 'Was bedeutet „die Immobilie verbrennt am Markt“?',
          answer:
            'Wenn ein Objekt lange, mit mehreren Preissenkungen und über mehrere Portale im Netz steht, kennen ernsthafte Interessenten es irgendwann und ordnen es als „Problemimmobilie“ ein. Sie warten dann auf die nächste Senkung oder verlieren das Interesse ganz. Ein sauberer, gut vorbereiteter Verkaufsstart ist deshalb entscheidend.',
        },
        {
          question: 'Wie lange sollte die Vermarktung einer Immobilie dauern?',
          answer:
            'Bei realistischem Preis und guter Vorbereitung finden marktgängige Objekte in der Metropolregion Nürnberg meist innerhalb weniger Wochen einen Käufer. Zieht sich die Vermarktung über viele Monate mit wiederholten Preissenkungen, war der Preis oder die Aufbereitung zu Beginn meist nicht stimmig.',
        },
        {
          question: 'Ich habe einen Maklervertrag unterschrieben – kann ich widerrufen?',
          answer:
            'Wenn Sie den Vertrag als Verbraucher außerhalb der Geschäftsräume des Maklers oder im Fernabsatz (z. B. bei Ihnen zu Hause, online oder telefonisch) geschlossen haben, steht Ihnen in der Regel ein 14-tägiges Widerrufsrecht zu. Prüfen Sie die Widerrufsbelehrung im Vertrag. Im Zweifel lassen Sie sich rechtlich beraten – dies ist keine Rechtsberatung.',
        },
        {
          question: 'Wie hoch ist eine übliche Maklerprovision?',
          answer:
            'In Bayern ist eine Provision von 3,57 % inkl. MwSt. pro Seite üblich; seit der Reform von 2020 teilen sich Verkäufer und Käufer die Kosten in der Regel. Entscheidend ist, dass die Höhe transparent im Vertrag steht und die Leistung dahinter nachvollziehbar ist.',
        },
        {
          question: 'Welche Unterlagen braucht ein Makler vor dem Verkaufsstart?',
          answer:
            'Unter anderem Grundbuchauszug, Grundriss, Wohnflächenberechnung, Energieausweis und – bei Eigentumswohnungen – Teilungserklärung und Protokolle der Eigentümerversammlungen. Ein seriöser Makler beschafft und prüft diese Unterlagen vor der Veröffentlichung, nicht erst „wenn ein Käufer da ist“.',
        },
        {
          question: 'Wie läuft ein diskreter Immobilienverkauf ab?',
          answer:
            'Beim diskreten Verkauf wird die Immobilie nicht öffentlich in den Portalen inseriert, sondern gezielt einem vorqualifizierten Interessentenkreis angeboten. So erfahren Nachbarn, Kollegen oder Bekannte nichts vom Verkauf – sinnvoll bei Trennung, Erbschaft oder aus persönlichen Gründen.',
        },
        {
          question: 'Woran erkenne ich, dass ein Makler wirklich Käufer hat?',
          answer:
            'Nicht an Behauptungen wie „wir haben tausende Interessenten“, sondern an nachweisbaren, notariell beurkundeten Verkäufen der letzten Monate. Fragen Sie nach belegbaren Referenzen und aktuellen Abschlüssen – nicht nach der Größe einer angeblichen Datenbank.',
        },
      ],
      ctaSecondary: {
        label: 'Erstgespräch buchen',
        href: { pathname: '/appointment', hash: 'kontakt' },
      },
    },
    {
      title: 'Warning signs when selling property',
      lede: 'Some things estate agents say sound good at first. Behind them there is often a trick – and in the end it costs you real money. Here you can read what to look out for. Honestly and without naming names: this is about patterns, not individual companies.',
      answer: '',
      description:
        'Phantom buyers, bait prices, pressure to sign: these 9 estate agent sentences should make owners sit up. How to recognise a reputable estate agent in Nuremberg.',
      sectionTitles: [],
      sectionTexts: [],
      faq: [
        {
          question: 'How do I recognise a reputable estate agent?',
          answer:
            'A reputable agent names a price that is traceable and based on the market, prepares the documents before the sale starts, works with professional photos, does not put you under pressure over the contract and can prove previous sales. Be careful with inflated wish prices, anonymous “phantom buyers” and sentences like “just sign quickly”.',
        },
        {
          question: 'What is a phantom buyer?',
          answer:
            'A phantom buyer is a supposedly existing prospect that an agent uses to win the sole agency (“I already have someone in mind”). Often this buyer does not exist or drops out. Do not let anyone promise you the prospect – ask to be shown the marketing strategy instead.',
        },
        {
          question: 'Is a sole agency agreement bad when selling a property?',
          answer:
            'No, a sole agency is fundamentally sensible: it bundles the marketing with one responsible contact and prevents a property from appearing online with several agents at different prices at the same time. The problem is not the sole agency itself, but when it is played down or sold with false promises.',
        },
        {
          question: 'What is the difference between a simple and a qualified sole agency?',
          answer:
            'With a simple sole agency you may also find a buyer yourself; with a qualified sole agency, even prospects you find yourself must go through the agent. What matters is that the exact terms are explained to you openly before you sign.',
        },
        {
          question: 'Can an estate agent charge upfront costs or an advance fee?',
          answer:
            'Reputable agents in Germany generally work on a success basis: the commission is only due once the sale has been successfully notarised. If someone asks for flat-rate “processing” or “marketing fees” upfront, you should be very careful and check the basis in writing.',
        },
        {
          question: 'How do I recognise a realistic asking price?',
          answer:
            'A realistic price is based on recent, comparable sales in the same location, the condition of the property and official market data – not on the highest “wouldn’t it be nice” wish. Ask to be shown how it was derived. A price that is well above anything comparable is often just bait to win the mandate.',
        },
        {
          question: 'Why is an asking price that is too high a problem?',
          answer:
            'An inflated starting price deters precisely the buyers who would otherwise buy. The property sits on the market and has to be reduced step by step – and this public price history signals to buyers that “something is wrong”. In the end, an overpriced property often fetches less than one priced correctly from the start.',
        },
        {
          question: 'What does it mean when “the property gets burned on the market”?',
          answer:
            'When a property has been online for a long time, with several price cuts and across several portals, serious prospects eventually know it and classify it as a “problem property”. They then wait for the next reduction or lose interest altogether. A clean, well-prepared start to the sale is therefore decisive.',
        },
        {
          question: 'How long should it take to market a property?',
          answer:
            'With a realistic price and good preparation, marketable properties in the Nuremberg metropolitan region usually find a buyer within a few weeks. If marketing drags on for many months with repeated price cuts, the price or the presentation was usually not right at the start.',
        },
        {
          question: 'I have signed an agency agreement – can I withdraw from it?',
          answer:
            'If you concluded the contract as a consumer outside the agent’s business premises or at a distance (for example at your home, online or by phone), you generally have a 14-day right of withdrawal. Check the withdrawal notice in the contract. If in doubt, seek legal advice – this is not legal advice.',
        },
        {
          question: 'How high is a typical estate agent commission?',
          answer:
            'In Bavaria, a commission of 3.57% including VAT per side is customary; since the 2020 reform, seller and buyer generally share the costs. What matters is that the amount is stated transparently in the contract and that the service behind it is clear.',
        },
        {
          question: 'Which documents does an agent need before the sale starts?',
          answer:
            'Among others, the land register extract, floor plan, living area calculation, energy certificate and – for condominiums – the declaration of division and the minutes of the owners’ meetings. A reputable agent obtains and checks these documents before the listing is published, not only “once a buyer is there”.',
        },
        {
          question: 'How does a discreet property sale work?',
          answer:
            'In a discreet sale, the property is not advertised publicly on the portals but offered specifically to a pre-qualified group of prospects. That way neighbours, colleagues or acquaintances learn nothing about the sale – useful in a separation, an inheritance or for personal reasons.',
        },
        {
          question: 'How can I tell whether an agent really has buyers?',
          answer:
            'Not by claims such as “we have thousands of prospects”, but by verifiable, notarised sales in recent months. Ask for references that can be proven and for recent completions – not for the size of a supposed database.',
        },
      ],
      ctaSecondary: {
        label: 'Book an initial consultation',
        href: { pathname: '/appointment', hash: 'kontakt' },
      },
    },
  ),
  'selling-situations': define(
    {
      title: 'Ratgeber für besondere Verkaufssituationen',
      lede: 'Zwölf konkrete Einstiege zeigen, wie sich Wertbasis, Entscheidungsbefugnis, Zeitplan, Unterlagen und Diskretion je nach Anlass verändern.',
      answer:
        'Der Anlass bestimmt den Ablauf: Bei einer Erbengemeinschaft muss zuerst Entscheidungsfähigkeit entstehen, bei Zeitdruck das verfügbare Handlungsfenster und bei vermieteten oder gewerblichen Objekten die wirtschaftliche Dokumentation.',
      sectionTitles: [
        'Trennung & Scheidung',
        'Erbfall',
        'Insolvenz',
        'Immobilienverrentung',
        'Alter & Pflege',
        'Sanierungsbedarf',
        'Kapitalanlage',
        'Umzug',
        'Finanznot',
        'Vollmacht',
        'Gewerbeimmobilie',
        'Leerstand',
      ],
      sectionTexts: [
        'Neutrale Wertbasis und einen nachvollziehbaren Ablauf schaffen.',
        'Erben, Grundbuch, Unterlagen und Entscheidungen koordinieren.',
        'Zeitfenster, Bank oder Verwaltung und freien Verkauf früh klären.',
        'Wohnrecht, Kapitalbedarf und Vertragsmodelle vergleichen.',
        'Vollmacht, Familie, Pflegefinanzierung und Übergang planen.',
        'Rechnen, ob Maßnahmen Wert schaffen oder der Ist-Zustand überzeugt.',
        'Mietdaten, Ertrag, Unterlagen und Investorenansprache vorbereiten.',
        'Verkauf, neue Wohnsituation, Finanzierung und Übergabe verzahnen.',
        'Mit früher Bewertung unnötigen Zeitdruck vermeiden.',
        'Vertretungsmacht vor Vermarktungsstart prüfen.',
        'Nutzung, Verträge, Ertrag und Käuferkreis zusammenführen.',
        'Risiken begrenzen, Zustand dokumentieren und Verfügbarkeit nutzen.',
      ],
      sectionHrefs: guides([
        'trennung',
        'erbfall',
        'insolvenz',
        'verrentung',
        'alter-pflege',
        'sanierung',
        'kapitalanlage',
        'umzug',
        'finanznot',
        'vollmacht',
        'gewerbe',
        'leerstand',
      ]),
      faq: [
        {
          question: 'Welcher Ratgeber passt bei mehreren Themen?',
          answer:
            'Beginnen Sie mit dem Thema, das Entscheidungsbefugnis oder Zeitfenster am stärksten begrenzt.',
        },
        {
          question: 'Verändert der Anlass den Marktwert?',
          answer:
            'Nicht unmittelbar. Rechte, Fristen, Nutzung oder fehlende Unterlagen verändern aber Risiko und Ablauf.',
        },
        {
          question: 'Ist ein diskreter Verkauf möglich?',
          answer:
            'Ja. Informationsumfang, Zielgruppe und Zeitpunkt werden vor der Vermarktung vereinbart.',
        },
      ],
    },
    {
      title: 'Guides for specific selling situations',
      lede: 'Twelve focused guides explain how valuation basis, authority, timing, documents, and discretion change with the situation.',
      answer:
        'The reason for selling shapes the process: co-heirs need decision-making clarity, urgent cases need a realistic time window, and tenanted or commercial property needs sound financial documentation.',
      sectionTitles: [
        'Separation & divorce',
        'Inheritance',
        'Insolvency',
        'Property annuity',
        'Ageing & care',
        'Renovation needs',
        'Investment property',
        'Relocation',
        'Financial pressure',
        'Power of attorney',
        'Commercial property',
        'Vacancy',
      ],
      sectionTexts: [
        'Create a neutral value basis and shared process.',
        'Coordinate heirs, title, documents, and decisions.',
        'Clarify the timeline, lender or administrator, and market options.',
        'Compare residence rights, capital needs, and contract structures.',
        'Plan authority, family involvement, care funding, and transition.',
        'Assess whether work creates value or current condition should be sold.',
        'Prepare tenancy data, income, documents, and investor communication.',
        'Align the sale, new home, finance, and handover.',
        'Use early valuation to preserve options under pressure.',
        'Check the scope and usability of authority before marketing.',
        'Bring use, leases, income, and professional buyers together.',
        'Limit risks, document condition, and use availability.',
      ],
      sectionHrefs: guides([
        'separation',
        'inheritance',
        'insolvency',
        'property-annuity',
        'ageing-and-care',
        'renovation',
        'investment-property',
        'relocation',
        'financial-distress',
        'power-of-attorney',
        'commercial-property',
        'vacancy',
      ]),
      faq: [
        {
          question: 'Which guide applies when issues overlap?',
          answer: 'Start with the issue that most limits authority or timing.',
        },
        {
          question: 'Does the reason for selling change market value?',
          answer:
            'Not directly, but rights, deadlines, use, and missing documents can change risk and process.',
        },
        {
          question: 'Can the sale remain discreet?',
          answer: 'Yes. Information scope, audience, and timing are agreed before marketing.',
        },
      ],
    },
  ),
  'virtual-tour': define(
    {
      title: 'Virtuelle Besichtigung mit klaren Grenzen',
      lede: 'Ein 360°-Rundgang hilft Interessenten, Raumfolgen vorab zu verstehen. Er ergänzt die Besichtigung vor Ort und wird erst nach abgestimmter Aufnahme und Freigabe eingesetzt.',
      answer:
        'Vor der Aufnahme werden private Gegenstände, sichtbare Dokumente, Spiegelungen und sensible Bereiche geprüft. Der Zugang kann passend zur Vermarktung offen oder gezielt bereitgestellt werden.',
      sectionTitles: [
        'Aufnahme & Freigabe',
        'Vorqualifizierung & Fernzugang',
        'Vor-Ort-Termin & Alternative',
      ],
      sectionTexts: [
        'Kamerapositionen, Datenschutz, Einwilligungen und auszublendende Bereiche werden gemeinsam festgelegt.',
        'Der Rundgang ermöglicht eine Vorauswahl für entfernte oder zeitlich eingeschränkte Interessenten.',
        'Physische Besichtigungen bleiben wichtig. Alternativ stehen Bilder, Pläne und persönliche Erläuterung bereit.',
      ],
      faq: [
        {
          question: 'Ersetzt der Rundgang die Besichtigung?',
          answer: 'Nein. Er verbessert die Vorauswahl; eine Vor-Ort-Prüfung bleibt sinnvoll.',
        },
        {
          question: 'Sind alle Räume öffentlich sichtbar?',
          answer:
            'Nur freigegebene Bereiche werden aufgenommen; Zugang und Sichtbarkeit werden vereinbart.',
        },
        {
          question: 'Was geschieht mit privaten Dingen?',
          answer:
            'Sensible Informationen werden entfernt, verdeckt oder von der Aufnahme ausgeschlossen.',
        },
      ],
    },
    {
      title: 'Virtual viewings with clear boundaries',
      lede: 'A 360° tour helps buyers understand spatial sequence before travelling. It complements a physical viewing and follows agreed capture and approval.',
      answer:
        'Personal items, visible documents, reflections, and sensitive areas are reviewed before capture. Access can be public or selective depending on the agreed campaign.',
      sectionTitles: [
        'Capture & approval',
        'Pre-qualification & remote access',
        'Physical viewing & alternatives',
      ],
      sectionTexts: [
        'Camera positions, privacy, consent, and excluded areas are agreed together.',
        'The tour supports meaningful screening for remote or time-constrained buyers.',
        'Physical viewings remain important. Photographs, plans, and personal guidance provide an accessible alternative.',
      ],
      faq: [
        {
          question: 'Does the tour replace a viewing?',
          answer: 'No. It improves screening; an in-person inspection remains sensible.',
        },
        {
          question: 'Is every room public?',
          answer: 'Only approved areas are captured; access and visibility are agreed.',
        },
        {
          question: 'What happens to private items?',
          answer: 'Sensitive information is removed, concealed, or excluded from capture.',
        },
      ],
    },
  ),
  video: define(
    {
      title: 'Immobilien werden inszeniert, nicht nur inseriert',
      lede: 'Ein Objektvideo übersetzt Raum, Lage und Nutzung in eine klare Erzählung. Es ergänzt Fotos, Grundrisse und 360°-Rundgang – als Film für die Website und als Kurzvideo für Social Media.',
      answer:
        'Video-Marketing heißt bei Immonation: Wir drehen die Immobilie als Film, schneiden daraus Hochformat-Clips für Instagram, TikTok und YouTube Shorts und spielen beides dort aus, wo die passenden Käufer suchen. Vor dem Dreh legen wir Zielgruppe, Kernaussage und sensible Bereiche fest; vor der Veröffentlichung gibt der Eigentümer jede Fassung frei.',
      sectionTitles: [
        'Warum Video verkauft',
        'Konzept & Aufnahme',
        'Schnitt & Freigabe',
        'Kurzvideos & Reichweite',
      ],
      sectionTexts: [
        'Käufer entscheiden emotional. Ein Film zeigt Raumfolge, Licht und Wohngefühl, die ein Foto nicht transportiert – und filtert Interessenten vor, bevor sie zur Besichtigung kommen.',
        'Dramaturgie, Motive, Licht und Privatsphäre werden aus dem Objekt abgeleitet. Wie genau Lage und private Bereiche zu sehen sind, legen Sie vor dem Dreh mit uns fest.',
        'Aus geprüftem Material entstehen Langfassung, Hochformat und kurze Ausschnitte. Der Eigentümer sieht jede Fassung vor der Veröffentlichung.',
        '9:16-Cuts laufen auf Instagram, TikTok und YouTube Shorts sowie auf der Website und erreichen so auch Käufer, die (noch) nicht aktiv in Portalen suchen.',
      ],
      faq: [
        {
          question: 'Bekommt jede Immobilie ein Video?',
          answer:
            'Das wird nach Objekt, Zielgruppe, Freigabe und sinnvoller Strategie entschieden.',
        },
        {
          question: 'Wer gibt das Video frei?',
          answer: 'Der Eigentümer prüft Fassung und Kanäle vor Veröffentlichung.',
        },
        {
          question: 'Ersetzt Video Fotos und Pläne?',
          answer: 'Nein. Es ergänzt sie um Bewegung, Raumfolge und Atmosphäre.',
        },
        {
          question: 'Wo wird das Video gezeigt?',
          answer:
            'Auf der Website, im Exposé und als Kurzvideo auf Instagram, TikTok und YouTube Shorts – jeweils nur auf den Kanälen, die Sie freigeben.',
        },
        {
          question: 'Ist die Lage im Video erkennbar?',
          answer:
            'Nur so genau, wie Sie es freigeben. Straßennamen, Hausnummern und private Details lassen wir auf Wunsch weg.',
        },
      ],
    },
    {
      title: 'Properties are staged, not just listed',
      lede: 'A property video turns space, location, and use into a clear story. It complements photography, floor plans, and the 360° tour – as a film for the website and as short clips for social media.',
      answer:
        'At Immonation, video marketing means we film the property, cut vertical clips for Instagram, TikTok, and YouTube Shorts, and publish both where the right buyers are looking. Before filming we agree the audience, the central message, and sensitive areas; before publication the owner approves every edit.',
      sectionTitles: [
        'Why video sells',
        'Concept & capture',
        'Edit & approval',
        'Short clips & reach',
      ],
      sectionTexts: [
        'Buyers decide emotionally. A film shows the flow of rooms, the light, and the feel of living there in a way a photo cannot – and pre-qualifies prospects before they come to a viewing.',
        'Story, imagery, light, and privacy follow the property. How much of the location and private areas can be seen is agreed with you before filming.',
        'Long-form, vertical, and short edits are made from checked footage. The owner sees every edit before publication.',
        '9:16 cuts run on Instagram, TikTok, and YouTube Shorts as well as on the website, reaching buyers who are not (yet) searching the portals.',
      ],
      faq: [
        {
          question: 'Does every property get a video?',
          answer: 'That depends on the property, audience, approval, and a sensible strategy.',
        },
        {
          question: 'Who approves the video?',
          answer: 'The owner reviews the edit and the channels before publication.',
        },
        {
          question: 'Does video replace photos and plans?',
          answer: 'No. It adds movement, the flow of rooms, and atmosphere.',
        },
        {
          question: 'Where is the video shown?',
          answer:
            'On the website, in the exposé, and as short clips on Instagram, TikTok, and YouTube Shorts – only on the channels you approve.',
        },
        {
          question: 'Can the location be identified in the video?',
          answer:
            'Only as precisely as you approve. We leave out street names, house numbers, and private details on request.',
        },
      ],
    },
  ),
  social: define(
    {
      title: 'Social Media mit Freigabe und klarer Rolle',
      lede: 'Social-Kanäle können Objektgeschichten ergänzen. Welche Plattform sinnvoll ist, entscheidet sich nach Zielgruppe, Format und Einwilligung.',
      answer:
        'Kurzvideos schaffen erste Aufmerksamkeit, längere Formate erklären Zusammenhänge. Es gibt keine automatische Veröffentlichung auf allen Plattformen und keine garantierte Reichweite.',
      sectionTitles: [
        'Rolle der Kanäle',
        'Einwilligung & Privatsphäre',
        'Veröffentlichung & Rückmeldung',
      ],
      sectionTexts: [
        'Instagram, Facebook, TikTok und YouTube erfüllen unterschiedliche Aufgaben; die Auswahl folgt dem Objekt.',
        'Eigentümer stimmen Motive, Personen, sensible Bereiche und Kanäle vorab ab.',
        'Selbst gehostete Beispiele oder klare externe Links sind tracking-intensiven Feeds vorzuziehen.',
      ],
      faq: [
        {
          question: 'Wird jedes Objekt überall veröffentlicht?',
          answer:
            'Nein. Kanäle und Formate werden passend zu Zielgruppe, Objekt und Freigabe gewählt.',
        },
        {
          question: 'Kann ich Social Media ausschließen?',
          answer: 'Ja. Der Veröffentlichungsumfang wird vor dem Start dokumentiert.',
        },
        {
          question: 'Garantiert Social Media Nachfrage?',
          answer:
            'Nein. Es kann Sichtbarkeit ergänzen, ersetzt aber weder Preisstrategie noch Unterlagen.',
        },
      ],
    },
    {
      title: 'Social media with approval and a clear role',
      lede: 'Social channels can extend a property story. Platform choice follows audience, format, and owner consent.',
      answer:
        'Short video can create attention and longer formats can explain context. There is no automatic publication everywhere and no guaranteed reach.',
      sectionTitles: ['Channel roles', 'Consent & privacy', 'Publication & feedback'],
      sectionTexts: [
        'Instagram, Facebook, TikTok, and YouTube serve different purposes; selection follows the property.',
        'Owners approve images, people, sensitive areas, and channels in advance.',
        'Self-hosted examples or clear outbound links are preferred to tracking-heavy feeds.',
      ],
      faq: [
        {
          question: 'Is every property published everywhere?',
          answer: 'No. Channels and formats follow the audience, property, and approval.',
        },
        {
          question: 'Can I exclude social media?',
          answer: 'Yes. The publication scope is documented before launch.',
        },
        {
          question: 'Does social media guarantee demand?',
          answer: 'No. It can add visibility but does not replace pricing or documents.',
        },
      ],
    },
  ),
  // Seite 17 · Unternehmensgruppe (Kundenvorlage 07.10.2026): H1, Einleitung, Meta-
  // Description, FAQ und CTA wörtlich. Meta-Titel, Organigramm, Tabelle, Eigentümer-Nutzen
  // und interne Links liegen in `group-page.ts`. „IN Beteiligung GmbH" ist die Schreibweise
  // der Vorlage (bestätigter Firmenname: „IN Beteiligungs GmbH").
  group: define(
    {
      eyebrow: 'Unternehmensgruppe',
      title: 'Die Immonation-Unternehmensgruppe',
      lede: 'Drei rechtlich eigenständige Gesellschaften bilden die Immonation-Gruppe. Für Sie als Eigentümer ist das wichtig: Ihr Ansprechpartner für Bewertung und Verkauf ist immer die Immonation GmbH – mit der Erfahrung und dem Rückhalt einer Gruppe, die selbst in Immobilien investiert.',
      answer: '',
      description:
        'Die Immonation-Gruppe: operative Immonation GmbH, vermögensverwaltende IN Beteiligung GmbH und Immonation Capital Holding GmbH als Muttergesellschaft – Aufgaben und Ansprechpartner.',
      sectionTitles: [],
      sectionTexts: [],
      faq: [
        {
          question: 'Mit welcher Gesellschaft schließe ich einen Maklervertrag?',
          answer: 'Mit der Immonation GmbH.',
        },
        {
          question: 'Kauft die Gruppe auch selbst Immobilien?',
          answer:
            'Ja. Die Immonation GmbH kauft, entwickelt und verkauft auch selbst; die IN Beteiligung erwirbt Objekte für den langfristigen Bestand.',
        },
        {
          question: 'Ist die Gruppe ein Franchise?',
          answer: 'Nein. Alle Gesellschaften sind inhabergeführt und eigenständig.',
        },
      ],
      ctaSecondary: {
        label: 'Erstgespräch buchen',
        href: { pathname: '/appointment', hash: 'kontakt' },
      },
    },
    {
      eyebrow: 'Company group',
      title: 'The Immonation group of companies',
      lede: 'Three legally independent companies make up the Immonation group. For you as an owner, this matters: your contact for valuation and sale is always Immonation GmbH – with the experience and backing of a group that invests in property itself.',
      answer: '',
      description:
        'The Immonation group: the operating Immonation GmbH, the asset-holding IN Beteiligung GmbH and Immonation Capital Holding GmbH as the parent company – responsibilities and contacts.',
      sectionTitles: [],
      sectionTexts: [],
      faq: [
        {
          question: 'Which company do I sign a brokerage agreement with?',
          answer: 'With Immonation GmbH.',
        },
        {
          question: 'Does the group also buy property itself?',
          answer:
            'Yes. Immonation GmbH also buys, develops and sells property itself; IN Beteiligung acquires properties for its long-term portfolio.',
        },
        {
          question: 'Is the group a franchise?',
          answer: 'No. All companies are owner-managed and independent.',
        },
      ],
      ctaSecondary: {
        label: 'Book an initial consultation',
        href: { pathname: '/appointment', hash: 'kontakt' },
      },
    },
  ),
  partners: define(
    {
      title: 'Als Partnermakler mit Immonation arbeiten',
      lede: 'Zwei Gesprächswege trennen punktuelle Kooperation von einer engeren Zusammenarbeit unter gemeinsamen Qualitäts- und Prozessstandards.',
      answer:
        'Das Kennenlernen klärt Region, Erfahrung, Kundenverantwortung und gewünschte Zusammenarbeit. Erst danach werden Rollen, Markenauftritt, Administration, Datenschutz und Übergaben vereinbart.',
      sectionTitles: [
        'Kooperation im Einzelfall',
        'Dauerhafte Zusammenarbeit',
        'Qualität, Rollen & Onboarding',
      ],
      sectionTexts: [
        'Für ein konkretes Objekt werden Zuständigkeit, Kommunikation und Datenaustausch fallbezogen festgelegt.',
        'Engere Zusammenarbeit verlangt abgestimmte Prozesse, Erreichbarkeit und Standards für Beratung und Dokumentation.',
        'Eignung und Erwartungen werden geklärt; Rollen, Freigaben, Datenschutz und Kontakte werden vor Start dokumentiert.',
      ],
      faq: [
        {
          question: 'Welches Modell passt zu mir?',
          answer: 'Das hängt von Region, Erfahrung, gewünschter Bindung und Aufgabe ab.',
        },
        {
          question: 'Gibt es feste Gebiete oder Vergütungen?',
          answer: 'Diese Punkte werden nur in einer konkreten Vereinbarung geregelt.',
        },
        {
          question: 'Was wird erwartet?',
          answer:
            'Verlässliche Kommunikation, Dokumentation, transparente Kundenführung und vereinbarte Standards.',
        },
      ],
    },
    {
      title: 'Working with Immonation as a partner agent',
      lede: 'Two conversation paths distinguish one-off cooperation from closer collaboration under shared quality and process standards.',
      answer:
        'The first conversation covers region, experience, client responsibility, and the preferred relationship. Roles, brand use, administration, privacy, and handovers are agreed afterwards.',
      sectionTitles: [
        'Case-by-case cooperation',
        'Ongoing collaboration',
        'Quality, roles & onboarding',
      ],
      sectionTexts: [
        'For a specific property, responsibility, communication, and data exchange are defined for that case.',
        'Closer collaboration requires aligned processes, availability, and standards for advice and documentation.',
        'Suitability and expectations are discussed; roles, approvals, privacy, and contacts are documented before work begins.',
      ],
      faq: [
        {
          question: 'Which model suits me?',
          answer: 'That depends on region, experience, desired commitment, and task.',
        },
        {
          question: 'Are territories or compensation fixed?',
          answer: 'Those points are governed only by a specific agreement.',
        },
        {
          question: 'What is expected?',
          answer:
            'Reliable communication, documentation, transparent client handling, and agreed standards.',
        },
      ],
    },
  ),
  engagement: define(
    {
      title: 'Engagement, das man nachsehen kann',
      lede: 'Immonation unterstützt Sport, Bildung und Familien dort, wo es sichtbar ankommt — regional in Zirndorf, weltweit in Uganda und mit dem Projekt „Schutz für Kinder“. Die Quellen sind auf dieser Seite verlinkt.',
      answer:
        'Drei Vorhaben tragen dieses Engagement. Seit Dezember 2025 ist Immonation Partner der Leichtathletikabteilung des TSV Zirndorf und fördert die Bundeskadertalente Eni Kuske und Amelie Giese sowie die gesamte Nachwuchsarbeit. Im April 2026 kam die Bildungsarbeit der Organisation Pateka in Uganda dazu, deren Schulgebühren Immonation mitträgt. Außerdem hat Immonation rund 60 Exemplare der Aufklärungs-Auslage „Kindern eine Krankheit erklären“ des Projekts „Schutz für Kinder“ gesponsert. TSV Zirndorf und Pateka haben die Zusammenarbeit selbst öffentlich gemacht — die Quellen sind auf dieser Seite verlinkt.',
      sectionTitles: [
        'TSV Zirndorf Leichtathletik',
        'Bildungsunterstützung in Uganda',
        'Kindern eine Krankheit erklären',
      ],
      sectionTexts: [
        'Partner der Leichtathletikabteilung seit Dezember 2025 — mit Athletensponsoring für Eni Kuske und Amelie Giese und einer Zuwendung an die Nachwuchsarbeit.',
        'Seit April 2026 trägt Immonation die Schulgebühren der Organisation Pateka mit — von Pateka selbst öffentlich dokumentiert.',
        'Rund 60 gesponserte Exemplare der Aufklärungs-Auslage des Projekts „Schutz für Kinder“ — für Familien, in denen eine Diagnose alles verändert.',
      ],
      faq: [
        {
          question: 'Welche lokale Partnerschaft besteht?',
          answer:
            'Seit Dezember 2025 ist Immonation Partner der Leichtathletikabteilung des TSV Zirndorf und fördert Eni Kuske, Amelie Giese und die Nachwuchsarbeit.',
        },
        {
          question: 'Woher stammen die Angaben auf dieser Seite?',
          answer:
            'Die Angaben zu TSV Zirndorf und Pateka stammen von den Partnern selbst; beide Bekanntgaben sind hier verlinkt. Das Sponsoring für „Schutz für Kinder“ beschreiben wir selbst und verlinken das Projekt.',
        },
        {
          question: 'Wie werden Bildrechte behandelt?',
          answer:
            'Fotos und Filme veröffentlichen wir nur mit Freigabe für Person, Motiv und Kanal — für alles auf dieser Seite liegt sie vor.',
        },
      ],
    },
    {
      title: 'Support you can look up',
      lede: 'Immonation backs sport, education and families where it visibly lands — locally in Zirndorf, internationally in Uganda and through the “Schutz für Kinder” project. The sources are linked on this page.',
      answer:
        'Three commitments carry this work. Since December 2025 Immonation has been a partner of the athletics division at TSV Zirndorf, backing national squad talents Eni Kuske and Amelie Giese along with the entire youth programme. In April 2026 education support in Uganda joined it: Immonation helps cover school fees through the organisation Pateka. Immonation has also sponsored around 60 copies of the information booklet “Kindern eine Krankheit erklären” from the “Schutz für Kinder” project. TSV Zirndorf and Pateka made the collaboration public themselves — the sources are linked on this page.',
      sectionTitles: [
        'TSV Zirndorf Athletics',
        'Education support in Uganda',
        'Explaining an illness to children',
      ],
      sectionTexts: [
        'Partner of the athletics division since December 2025 — with athlete sponsorship for Eni Kuske and Amelie Giese and a contribution to the youth programme.',
        'Since April 2026 Immonation helps cover school fees through the organisation Pateka — documented publicly by Pateka themselves.',
        'Around 60 sponsored copies of the “Schutz für Kinder” information booklet — for families in which a diagnosis changes everything.',
      ],
      faq: [
        {
          question: 'Which local partnership is in place?',
          answer:
            'Since December 2025 Immonation has been a partner of the athletics division at TSV Zirndorf, backing Eni Kuske, Amelie Giese, and the youth programme.',
        },
        {
          question: 'Where do the details on this page come from?',
          answer:
            'The details on TSV Zirndorf and Pateka come from the partners themselves; both announcements are linked here. We describe the “Schutz für Kinder” sponsorship ourselves and link to the project.',
        },
        {
          question: 'How are image rights handled?',
          answer:
            'Photos and films are published only with permission for the person, subject, and channel — and that permission is in place for everything on this page.',
        },
      ],
    },
  ),
}
