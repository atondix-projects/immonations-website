import type { GuideDefinition } from './types'

/**
 * Die Spanne im Text (2.290 – 5.980 €/m²) und die Tabelle stammen aus demselben
 * Datenbestand wie der Preisatlas (`price-atlas-data.ts`). Die Tabelle wird zur
 * Laufzeit daraus gebaut; ein Contract-Test hält die Zahlen im Fließtext synchron.
 */
export const PROPERTY_PRICES_NUREMBERG_2026: GuideDefinition = {
  id: 'property-prices-nuremberg-2026',
  internal: '/property-prices-nuremberg-2026',
  updated: '2026-09-21',
  keywords: [
    'Immobilienpreise Nürnberg',
    'Immobilienpreise Nürnberg 2026',
    'Quadratmeterpreis Nürnberg',
    'Eigentumswohnung Preis Nürnberg',
    'Immobilienmarkt Nürnberg',
  ],
  copy: {
    de: {
      shortTitle: 'Immobilienpreise Nürnberg 2026',
      title: 'Immobilienpreise Nürnberg 2026 – was Käufer und Verkäufer jetzt zahlen',
      metaTitle: 'Immobilienpreise Nürnberg 2026 – €/m² nach Stadtteil | Immonation',
      metaDescription:
        'Immobilienpreise Nürnberg 2026: Quadratmeterpreise nach Stadtteil und Objektart – auf Basis beurkundeter Abschlüsse der Immonation.',
      lede: 'Was kostet der Quadratmeter in Nürnberg 2026? Diese Einordnung verbindet unsere tatsächlich beurkundeten Abschlüsse mit dem Immonation-Preisatlas – getrennt nach Stadtteil und Objektart und mit dem nötigen Blick auf die Mikrolage statt auf einen stadtweiten Mittelwert.',
      teaser: '€/m² nach Stadtteil und Objektart',
      sections: [
        {
          id: 'ueberblick',
          heading: 'Immobilienpreise Nürnberg 2026 im Überblick',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Eigentumswohnungen in Nürnberg bewegen sich 2026 je nach Lage grob zwischen rund 2.290 und 5.980 €/m². Die Spanne zeigt, wie stark die Mikrolage entscheidet:',
            },
            {
              kind: 'price-extract',
              caption:
                'Eigentumswohnungen in Nürnberg: teuerste und günstigste Stadtteile (Ausschnitt)',
              head: ['Stadtteil (Ausschnitt)', 'Eigentumswohnungen €/m²'],
              note: 'Dies ist ein Ausschnitt der teuersten und günstigsten Lagen. Im Immonation-Preisatlas finden Sie alle 119 Stadtteile aus fünf Städten – auch für Häuser.',
            },
            { kind: 'link', label: 'Zum Immonation-Preisatlas', href: '/price-atlas' },
          ],
        },
        {
          id: 'durchschnittspreis',
          heading: 'Warum ein Durchschnittspreis in die Irre führt',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Ein stadtweiter Mittelwert sagt für Ihre konkrete Immobilie wenig aus. Straße, unmittelbares Umfeld, Baujahr, Zustand und die Vollständigkeit der Unterlagen erklären den Preis oft besser als jede Statistik.',
            },
          ],
        },
        {
          id: 'preisentwicklung',
          heading: 'Preisentwicklung und Nachfrage 2026',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Nach der Zinswende hat sich der Markt spürbar stabilisiert. Gefragt sind vor allem energieeffiziente, gut dokumentierte Objekte; sanierungsbedürftige Immobilien werden mit klaren Preisabschlägen gehandelt. Die Metropolregion bleibt durch Arbeitgeber, Hochschulen und Zuzug nachfragestark – die Preise hängen dabei stärker von Lage und Zustand ab als von einem allgemeinen Trend.',
            },
          ],
        },
        {
          id: 'preise-nach-objektart',
          heading: 'Preise nach Objektart',
          blocks: [
            {
              kind: 'list',
              items: [
                'Häuser: stark von Grundstück, Lage und Energiestandard geprägt',
                'Eigentumswohnungen: Lage, Baujahr und Zustand entscheiden',
                'Grundstücke: maßgeblich sind Bodenrichtwert, Baurecht und Erschließung',
                'Mehrfamilienhäuser: bewertet über Faktor und nachhaltig erzielbare Miete',
              ],
            },
          ],
        },
        {
          id: 'was-ist-ihre-immobilie-wert',
          heading: 'Was ist Ihre Immobilie in Nürnberg wert?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Angebotspreise zeigen Wünsche – wir arbeiten mit tatsächlich beurkundeten Abschlüssen. Eine kostenlose Ersteinschätzung nennt Ihnen die realistische Spanne für Ihre Adresse.',
            },
          ],
        },
      ],
      faq: [
        {
          question: 'Was kostet eine Eigentumswohnung in Nürnberg 2026?',
          answer:
            'Je nach Lage grob zwischen rund 2.290 und 5.980 €/m². In Toplagen wie Erlenstegen oder St. Johannis liegt das Niveau deutlich höher als in einfacheren Lagen.',
        },
        {
          question: 'Steigen die Immobilienpreise in Nürnberg 2026?',
          answer:
            'Der Markt ist stabilisiert. Gut sanierte, energieeffiziente Objekte in gefragten Lagen sind wertstabil bis steigend, sanierungsbedürftige Objekte werden mit Abschlägen gehandelt.',
        },
        {
          question: 'Woher stammen diese Daten?',
          answer:
            'Aus tatsächlich beurkundeten Abschlüssen der Immonation sowie ergänzender Marktrecherche für die Metropolregion.',
        },
        {
          question: 'Wie finde ich den Preis für meinen Stadtteil?',
          answer:
            'Im Immonation-Preisatlas mit allen 119 Stadtteilen – oder über eine persönliche Bewertung.',
        },
      ],
      related: [
        { label: 'Preisatlas mit allen 119 Stadtteilen', href: '/price-atlas' },
        { label: 'Marktdaten aus beurkundeten Abschlüssen', href: '/market-data' },
        { label: 'Bodenrichtwerte Nürnberg, Fürth, Erlangen', href: '/land-value' },
      ],
      cta: {
        title: 'Der Preis für Ihre Adresse, nicht für die Stadt',
        text: 'Wir nennen Ihnen die realistische Spanne für Ihre Immobilie – auf Basis beurkundeter Abschlüsse in Ihrer Lage.',
      },
    },
    en: {
      shortTitle: 'Property prices Nuremberg 2026',
      title: 'Property prices in Nuremberg 2026 – what buyers and sellers are paying now',
      metaTitle: 'Property prices Nuremberg 2026 – €/m² by district | Immonation',
      metaDescription:
        'Property prices in Nuremberg 2026: prices per square metre by district and property type – based on sales notarised through Immonation.',
      lede: 'What does a square metre cost in Nuremberg in 2026? This overview combines our actually notarised sales with the Immonation price atlas – broken down by district and property type, and focused on the micro-location rather than a city-wide average.',
      teaser: '€/m² by district and property type',
      sections: [
        {
          id: 'ueberblick',
          heading: 'Property prices in Nuremberg 2026 at a glance',
          blocks: [
            {
              kind: 'paragraph',
              text: 'In 2026, flats in Nuremberg range roughly between about €2,290 and €5,980 per m², depending on location. The range shows how much the micro-location matters:',
            },
            {
              kind: 'price-extract',
              caption: 'Flats in Nuremberg: most and least expensive districts (extract)',
              head: ['District (extract)', 'Flats €/m²'],
              note: 'This is an extract of the most and least expensive locations. The Immonation price atlas covers all 119 districts in five cities – including houses.',
            },
            { kind: 'link', label: 'Go to the Immonation price atlas', href: '/price-atlas' },
          ],
        },
        {
          id: 'durchschnittspreis',
          heading: 'Why an average price is misleading',
          blocks: [
            {
              kind: 'paragraph',
              text: 'A city-wide average says little about your specific property. The street, the immediate surroundings, year of construction, condition and the completeness of the documents often explain the price better than any statistic.',
            },
          ],
        },
        {
          id: 'preisentwicklung',
          heading: 'Price trends and demand in 2026',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Since the interest-rate turnaround, the market has noticeably stabilised. Energy-efficient, well-documented properties are in particular demand; properties in need of renovation trade at clear discounts. Employers, universities and people moving in keep demand in the metropolitan region strong – prices depend more on location and condition than on a general trend.',
            },
          ],
        },
        {
          id: 'preise-nach-objektart',
          heading: 'Prices by property type',
          blocks: [
            {
              kind: 'list',
              items: [
                'Houses: strongly shaped by plot, location and energy standard',
                'Flats: location, year of construction and condition decide',
                'Land: land value, building rights and utilities are decisive',
                'Apartment buildings: valued by multiplier and sustainably achievable rent',
              ],
            },
          ],
        },
        {
          id: 'was-ist-ihre-immobilie-wert',
          heading: 'What is your property in Nuremberg worth?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Asking prices show wishes – we work with sales that were actually notarised. A free initial assessment gives you the realistic range for your address.',
            },
          ],
        },
      ],
      faq: [
        {
          question: 'What does a flat in Nuremberg cost in 2026?',
          answer:
            'Depending on location, roughly between about €2,290 and €5,980 per m². In top locations such as Erlenstegen or St. Johannis, prices are considerably higher than in simpler areas.',
        },
        {
          question: 'Are property prices in Nuremberg rising in 2026?',
          answer:
            'The market has stabilised. Well-renovated, energy-efficient properties in popular locations are holding or gaining value; properties in need of renovation trade at a discount.',
        },
        {
          question: 'Where does this data come from?',
          answer:
            'From sales actually notarised through Immonation, supplemented by market research for the metropolitan region.',
        },
        {
          question: 'How do I find the price for my district?',
          answer:
            'In the Immonation price atlas covering all 119 districts – or through a personal valuation.',
        },
      ],
      related: [
        { label: 'Price atlas covering all 119 districts', href: '/price-atlas' },
        { label: 'Market data from notarised sales', href: '/market-data' },
        { label: 'Land values in Nuremberg, Fürth, Erlangen', href: '/land-value' },
      ],
      cta: {
        title: 'The price for your address, not for the city',
        text: 'We give you the realistic range for your property – based on notarised sales in your location.',
      },
    },
  },
}
