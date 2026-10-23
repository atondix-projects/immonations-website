import type { GuideDefinition } from './types'

/**
 * „Meine Situation" 08 · Leerstand (Umsetzungsvorlage, Stand 07.10.2026). Ersetzt die frühere
 * Situationsseite `/de/nische/leerstand`, die per 301 hierher weiterleitet (`next.config.ts`).
 */
export const SELL_VACANT_PROPERTY: GuideDefinition = {
  id: 'sell-vacant-property',
  internal: '/sell-vacant-property',
  updated: '2026-10-07',
  keywords: [
    'leerstehende Immobilie verkaufen',
    'leerstehendes Haus verkaufen',
    'Leerstand Kosten',
    'leere Wohnung verkaufen',
  ],
  copy: {
    de: {
      shortTitle: 'Leerstand',
      title: 'Leerstehende Immobilie verkaufen',
      metaTitle: 'Leerstehende Immobilie verkaufen – Kosten stoppen, Wert sichern | Immonation',
      metaDescription:
        'Haus oder Wohnung steht leer? So verkaufen Sie eine leerstehende Immobilie in Nürnberg und Region schnell und zum guten Preis – mit KI-Visualisierung statt leerer Räume.',
      lede: 'Eine leerstehende Immobilie kostet jeden Monat Geld – und verliert an Wert, wenn sich niemand kümmert. Gleichzeitig bietet Leerstand einen Vorteil: Käufer können sofort einziehen oder renovieren. Wir zeigen, wie Sie das nutzen.',
      teaser: 'Kosten stoppen, Wert sichern',
      sections: [
        {
          id: 'kosten',
          heading: 'Was Leerstand kostet',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Je länger eine Immobilie leer steht, desto höher die Summe – und desto eher sinkt der Zustand.',
            },
            {
              kind: 'table',
              caption: 'Was Leerstand kostet',
              head: ['Kostenpunkt', 'Hinweis'],
              rows: [
                ['Grundsteuer und Abgaben', 'Laufen weiter'],
                [
                  'Versicherung',
                  'Gebäudeversicherung prüfen – manche Policen verlangen Meldung bei Leerstand',
                ],
                ['Heizung und Frostschutz', 'Leitungen müssen geschützt werden'],
                ['Hausgeld (bei Wohnungen)', 'Wird weiter fällig'],
                ['Instandhaltung', 'Feuchtigkeit, Schimmel, Garten, Verkehrssicherungspflicht'],
                ['Finanzierung', 'Zinsen ohne Mieteinnahmen'],
              ],
            },
          ],
        },
        {
          id: 'leere-raeume',
          heading: 'Leere Räume verkaufen schlecht – das ändern wir',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Leere Räume wirken kleiner und kälter. Mit KI-Visualisierung zeigen wir dieselben Räume eingerichtet, gekennzeichnet und neben dem Originalfoto. Dazu kommen ein 360°-Rundgang und ein professionelles Objektvideo. So können sich Käufer ihr künftiges Zuhause vorstellen.',
            },
          ],
        },
        {
          id: 'gruende',
          heading: 'Typische Gründe für Leerstand',
          blocks: [
            {
              kind: 'list',
              items: [
                'Erbschaft – die Erben wohnen woanders',
                'Umzug ins Pflegeheim',
                'Mieter ausgezogen, Neuvermietung nicht gewollt',
                'Sanierungsstau – Renovierung lohnt sich für den Eigentümer nicht',
                'Trennung, bei der keiner der Partner bleiben will',
              ],
            },
          ],
        },
        {
          id: 'vorgehen',
          heading: 'So gehen wir vor',
          blocks: [
            {
              kind: 'steps',
              items: [
                'Besichtigung und ehrliche Bewertung im aktuellen Zustand',
                'Klärung: verkaufen wie besehen oder kleine Maßnahmen vorher',
                'Sicherung der Immobilie und Abstimmung mit Hausverwaltung oder Nachbarn',
                'Vermarktung mit KI-Visualisierung, 360° und Video',
                'Besichtigungen durch uns – Sie müssen nicht vor Ort sein',
              ],
            },
          ],
        },
      ],
      faq: [
        {
          question: 'Sollte ich vor dem Verkauf renovieren?',
          answer:
            'Meist nicht. Große Sanierungen holen ihre Kosten selten wieder rein. Kleine Maßnahmen wie Entrümpeln und Streichen können sich lohnen.',
        },
        {
          question: 'Muss ich den Leerstand der Versicherung melden?',
          answer:
            'Das hängt von Ihrer Police ab. Prüfen Sie Ihre Bedingungen, denn sonst kann der Schutz gefährdet sein.',
        },
        {
          question: 'Wer kümmert sich um Besichtigungen?',
          answer: 'Wir. Sie erhalten nach jedem Termin eine Rückmeldung.',
        },
        {
          question: 'Kann ich die Immobilie auch mit Möbeln verkaufen?',
          answer: 'Ja. Die Räumung kann vor oder nach dem Notartermin geregelt werden.',
        },
      ],
      related: [
        { label: 'KI-Visualisierung & Home Staging', href: '/staging' },
        { label: 'Sanierungsbedürftig verkaufen', href: '/sell-renovation-property' },
        { label: 'Erbimmobilie verkaufen', href: '/sell-inherited-property' },
        { label: 'Kostenlose Bewertung', href: '/property-valuation' },
      ],
      cta: {
        title: 'Ihre leerstehende Immobilie verkaufen',
        text: 'Kostenlos, unverbindlich und ohne Verkaufsdruck.',
        primaryLabel: 'Kostenlose Bewertung starten',
      },
    },
    en: {
      shortTitle: 'Vacant property',
      title: 'Selling a vacant property',
      metaTitle: 'Selling a vacant property – stop the costs, protect the value | Immonation',
      metaDescription:
        'Is your house or flat standing empty? How to sell a vacant property in Nuremberg and the region quickly and at a good price – with AI visualisation instead of empty rooms.',
      lede: 'A vacant property costs money every month – and loses value if nobody looks after it. At the same time, vacancy offers an advantage: buyers can move in or renovate straight away. We show you how to make use of that.',
      teaser: 'Stop the costs, protect the value',
      sections: [
        {
          id: 'kosten',
          heading: 'What vacancy costs',
          blocks: [
            {
              kind: 'paragraph',
              text: 'The longer a property stands empty, the higher the total – and the sooner its condition declines.',
            },
            {
              kind: 'table',
              caption: 'What vacancy costs',
              head: ['Cost item', 'Note'],
              rows: [
                ['Property tax and charges', 'Continue to be payable'],
                [
                  'Insurance',
                  'Check your buildings insurance – some policies require vacancy to be reported',
                ],
                ['Heating and frost protection', 'Pipes must be protected'],
                ['Service charge (for flats)', 'Remains due'],
                ['Maintenance', 'Damp, mould, garden, duty to keep the property safe'],
                ['Financing', 'Interest without rental income'],
              ],
            },
          ],
        },
        {
          id: 'leere-raeume',
          heading: 'Empty rooms sell poorly – we change that',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Empty rooms look smaller and colder. With AI visualisation we show the same rooms furnished, labelled and next to the original photo. On top of that come a 360° tour and a professional property video. This lets buyers picture their future home.',
            },
          ],
        },
        {
          id: 'gruende',
          heading: 'Typical reasons for vacancy',
          blocks: [
            {
              kind: 'list',
              items: [
                'Inheritance – the heirs live elsewhere',
                'A move into a care home',
                'The tenant has moved out and re-letting is not wanted',
                'Renovation backlog – renovating does not pay off for the owner',
                'A separation in which neither partner wants to stay',
              ],
            },
          ],
        },
        {
          id: 'vorgehen',
          heading: 'How we proceed',
          blocks: [
            {
              kind: 'steps',
              items: [
                'Viewing and an honest valuation in the current condition',
                'Deciding whether to sell as seen or to carry out small measures first',
                'Securing the property and coordinating with the property management or neighbours',
                'Marketing with AI visualisation, 360° tour and video',
                'Viewings conducted by us – you do not need to be on site',
              ],
            },
          ],
        },
      ],
      faq: [
        {
          question: 'Should I renovate before selling?',
          answer:
            'Usually not. Major renovations rarely recoup their costs. Small measures such as clearing out and painting can be worthwhile.',
        },
        {
          question: 'Do I have to report the vacancy to my insurer?',
          answer:
            'That depends on your policy. Check your terms and conditions, as otherwise your cover may be at risk.',
        },
        {
          question: 'Who takes care of viewings?',
          answer: 'We do. You receive feedback after every appointment.',
        },
        {
          question: 'Can I also sell the property with its furniture?',
          answer:
            'Yes. Clearing the property can be arranged before or after the notary appointment.',
        },
      ],
      related: [
        { label: 'AI visualisation & home staging', href: '/staging' },
        { label: 'Selling a property in need of renovation', href: '/sell-renovation-property' },
        { label: 'Selling an inherited property', href: '/sell-inherited-property' },
        { label: 'Free valuation', href: '/property-valuation' },
      ],
      cta: {
        title: 'Sell your vacant property',
        text: 'Free, non-binding, and without sales pressure.',
        primaryLabel: 'Start a free valuation',
      },
    },
  },
}
