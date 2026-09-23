import type { GuideDefinition } from './types'

export const VALUATION_METHODS: GuideDefinition = {
  id: 'valuation-methods',
  internal: '/valuation-methods',
  updated: '2026-09-22',
  keywords: [
    'Immobilie bewerten',
    'Vergleichswertverfahren',
    'Ertragswertverfahren',
    'Sachwertverfahren',
    'Immobilienbewertung Verfahren',
  ],
  copy: {
    de: {
      shortTitle: 'Immobilie bewerten',
      title: 'Immobilie richtig bewerten: Vergleichs-, Ertrags- und Sachwertverfahren',
      metaTitle: 'Immobilie bewerten – Vergleichs-, Ertrags-, Sachwert | Immonation',
      metaDescription:
        'Wie wird eine Immobilie bewertet? Vergleichswert, Ertragswert und Sachwert verständlich erklärt – wann welches Verfahren passt und was Online-Rechner leisten.',
      lede: 'Der Wert einer Immobilie wird in Deutschland nach drei Verfahren ermittelt, die in der Immobilienwertermittlungsverordnung (ImmoWertV) geregelt sind: Vergleichswert, Ertragswert und Sachwert. Welches Verfahren passt, hängt von der Objektart ab – beim Verkauf zählt am Ende, was vergleichbare Immobilien tatsächlich erzielt haben.',
      teaser: 'Vergleichs-, Ertrags- und Sachwert',
      sections: [
        {
          id: 'verfahren',
          heading: 'Welche Bewertungsverfahren gibt es?',
          blocks: [
            {
              kind: 'table',
              caption: 'Die drei Wertermittlungsverfahren im Überblick',
              head: ['Verfahren', 'Grundlage', 'Typisch für'],
              rows: [
                [
                  'Vergleichswertverfahren',
                  'Kaufpreise vergleichbarer Immobilien',
                  'Eigentumswohnungen, Reihenhäuser, Bauland',
                ],
                [
                  'Ertragswertverfahren',
                  'nachhaltig erzielbare Mieterträge',
                  'Mehrfamilienhäuser, vermietete Objekte, Gewerbe',
                ],
                [
                  'Sachwertverfahren',
                  'Bodenwert plus Herstellungskosten abzüglich Alterswertminderung',
                  'selbst genutzte Ein- und Zweifamilienhäuser ohne gute Vergleichsdaten',
                ],
              ],
            },
          ],
        },
        {
          id: 'vergleichswert',
          heading: 'Vergleichswertverfahren: Was haben ähnliche Immobilien gekostet?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Das Vergleichswertverfahren leitet den Wert aus tatsächlich gezahlten Kaufpreisen ähnlicher Immobilien in vergleichbarer Lage ab. Unterschiede bei Größe, Baujahr, Zustand oder Ausstattung werden mit Zu- und Abschlägen ausgeglichen. Es ist das marktnächste Verfahren – vorausgesetzt, es gibt genug belastbare Vergleichsfälle.',
            },
            { kind: 'link', label: 'Quadratmeterpreise im Preisatlas', href: '/price-atlas' },
          ],
        },
        {
          id: 'ertragswert',
          heading: 'Ertragswertverfahren: Was bringt die Immobilie ein?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Beim Ertragswertverfahren zählt, welche Miete sich nachhaltig erzielen lässt. Aus dem Jahresrohertrag werden die Bewirtschaftungskosten abgezogen, der Reinertrag wird über die Restnutzungsdauer kapitalisiert und der Bodenwert hinzugerechnet. Käufer von Anlageobjekten denken ähnlich – oft vereinfacht über den Faktor, also den Kaufpreis im Verhältnis zur Jahresnettokaltmiete.',
            },
          ],
        },
        {
          id: 'sachwert',
          heading: 'Sachwertverfahren: Was würde der Neubau kosten?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Das Sachwertverfahren addiert den Bodenwert und die Herstellungskosten des Gebäudes, abzüglich der Wertminderung durch das Alter. Über einen Marktanpassungsfaktor wird das Ergebnis an die regionale Nachfrage angepasst. Es kommt vor allem bei selbst genutzten Einfamilienhäusern zum Einsatz, für die es wenig direkte Vergleichsfälle gibt.',
            },
            { kind: 'link', label: 'Bodenrichtwerte erklärt', href: '/land-value' },
          ],
        },
        {
          id: 'online-rechner',
          heading: 'Was leisten Online-Bewertungen?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Online-Rechner geben eine erste Orientierung auf Basis von Lage, Fläche und Baujahr. Zustand, Modernisierungen, Grundriss, Ausblick oder rechtliche Besonderheiten erkennen sie nicht. Für eine Verkaufsentscheidung braucht es deshalb eine Bewertung vor Ort mit echten Vergleichswerten.',
            },
          ],
        },
        {
          id: 'gutachten',
          heading: 'Maklerbewertung oder Verkehrswertgutachten?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Für den Verkauf genügt in der Regel eine fundierte Marktwerteinschätzung durch einen erfahrenen Makler. Ein Verkehrswertgutachten eines Sachverständigen ist sinnvoll, wenn der Wert gegenüber Dritten belegt werden muss – etwa bei Erbauseinandersetzungen, Scheidung oder gegenüber dem Finanzamt – und ist deutlich teurer.',
            },
            {
              kind: 'notice',
              label: 'Hinweis',
              text: 'Allgemeine Orientierung zu den Verfahren der ImmoWertV; ersetzt kein Verkehrswertgutachten.',
            },
          ],
        },
      ],
      faq: [
        {
          question: 'Welches Verfahren wird bei einem Einfamilienhaus angewendet?',
          answer:
            'Häufig das Sachwertverfahren, ergänzt um Vergleichswerte, wenn genügend ähnliche Verkäufe vorliegen.',
        },
        {
          question: 'Wie wird eine vermietete Immobilie bewertet?',
          answer:
            'Über das Ertragswertverfahren bzw. den Faktor: Entscheidend ist die nachhaltig erzielbare Miete.',
        },
        {
          question: 'Was kostet eine Immobilienbewertung?',
          answer:
            'Die Ersteinschätzung und die Bewertung vor Ort durch Immonation sind kostenlos. Ein Verkehrswertgutachten eines Sachverständigen kostet deutlich mehr.',
        },
        {
          question: 'Wie genau sind Online-Rechner?',
          answer:
            'Sie liefern eine grobe Spanne. Zustand, Modernisierungen und Besonderheiten der Immobilie fließen nicht ein.',
        },
      ],
      related: [
        { label: 'Preisatlas mit allen Stadtteilen', href: '/price-atlas' },
        { label: 'Bodenrichtwerte erklärt', href: '/land-value' },
        { label: 'Ablauf beim Immobilienverkauf', href: '/sales-process' },
      ],
      cta: {
        title: 'Den Wert Ihrer Immobilie kennen',
        text: 'Kostenlose Bewertung vor Ort – mit Vergleichswerten aus beurkundeten Abschlüssen in Ihrer Lage.',
      },
    },
    en: {
      shortTitle: 'Valuing a property',
      title: 'Valuing a property correctly: comparison, income and cost approach',
      metaTitle: 'Valuing a property – comparison, income and cost approach | Immonation',
      metaDescription:
        'How is a property valued? The comparison, income and cost approaches explained clearly – which method fits when and what online calculators can do.',
      lede: 'In Germany, the value of a property is determined using three methods set out in the Property Valuation Ordinance (ImmoWertV): the comparison, income and cost approaches. Which method fits depends on the property type – when selling, what ultimately counts is what comparable properties have actually achieved.',
      teaser: 'Comparison, income and cost approach',
      sections: [
        {
          id: 'verfahren',
          heading: 'Which valuation methods are there?',
          blocks: [
            {
              kind: 'table',
              caption: 'The three valuation methods at a glance',
              head: ['Method', 'Basis', 'Typical for'],
              rows: [
                [
                  'Comparison approach',
                  'purchase prices of comparable properties',
                  'flats, terraced houses, building land',
                ],
                [
                  'Income approach',
                  'sustainably achievable rental income',
                  'apartment buildings, let properties, commercial',
                ],
                [
                  'Cost approach',
                  'land value plus construction costs minus age-related depreciation',
                  'owner-occupied detached and two-family houses without good comparables',
                ],
              ],
            },
          ],
        },
        {
          id: 'vergleichswert',
          heading: 'Comparison approach: what did similar properties cost?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'The comparison approach derives the value from prices actually paid for similar properties in a comparable location. Differences in size, year of construction, condition or fittings are balanced with surcharges and deductions. It is the method closest to the market – provided there are enough reliable comparable sales.',
            },
            {
              kind: 'link',
              label: 'Prices per square metre in the price atlas',
              href: '/price-atlas',
            },
          ],
        },
        {
          id: 'ertragswert',
          heading: 'Income approach: what does the property earn?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'The income approach looks at the rent that can be achieved sustainably. Management costs are deducted from the annual gross income, the net income is capitalised over the remaining useful life and the land value is added. Investors think similarly – often simplified via the multiplier, the purchase price relative to the annual net cold rent.',
            },
          ],
        },
        {
          id: 'sachwert',
          heading: 'Cost approach: what would the new building cost?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'The cost approach adds the land value and the construction costs of the building, less depreciation due to age. A market adjustment factor then aligns the result with regional demand. It is used mainly for owner-occupied detached houses, for which there are few direct comparables.',
            },
            { kind: 'link', label: 'Standard land values explained', href: '/land-value' },
          ],
        },
        {
          id: 'online-rechner',
          heading: 'What can online valuations do?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Online calculators give a first orientation based on location, floor area and year of construction. They cannot see condition, modernisation, layout, views or legal particularities. A sales decision therefore needs an on-site valuation with real comparable figures.',
            },
          ],
        },
        {
          id: 'gutachten',
          heading: 'Agent valuation or formal expert report?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'For a sale, a sound market value assessment by an experienced agent is usually sufficient. A formal market value report by a sworn expert makes sense when the value has to be proven to third parties – for example in inheritance disputes, divorce or towards the tax office – and costs considerably more.',
            },
            {
              kind: 'notice',
              label: 'Note',
              text: 'General guidance on the ImmoWertV methods; does not replace a formal market value report.',
            },
          ],
        },
      ],
      faq: [
        {
          question: 'Which method is used for a detached house?',
          answer:
            'Often the cost approach, supplemented by comparable values where enough similar sales are available.',
        },
        {
          question: 'How is a let property valued?',
          answer:
            'Using the income approach or the multiplier: the sustainably achievable rent is what counts.',
        },
        {
          question: 'How much does a property valuation cost?',
          answer:
            'The initial assessment and the on-site valuation by Immonation are free of charge. A formal expert report costs considerably more.',
        },
        {
          question: 'How accurate are online calculators?',
          answer:
            'They provide a rough range. The condition, modernisation and particularities of the property are not taken into account.',
        },
      ],
      related: [
        { label: 'Price atlas covering all districts', href: '/price-atlas' },
        { label: 'Standard land values explained', href: '/land-value' },
        { label: 'The property sales process', href: '/sales-process' },
      ],
      cta: {
        title: 'Know what your property is worth',
        text: 'A free on-site valuation – with comparable figures from notarised sales in your location.',
      },
    },
  },
}
