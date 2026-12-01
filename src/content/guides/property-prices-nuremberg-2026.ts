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
      title: 'Immobilienpreise in Nürnberg 2026 nach Stadtteil',
      metaTitle: 'Immobilienpreise Nürnberg 2026 – €/m² nach Stadtteil | Immonation',
      metaDescription:
        'Immobilienpreise Nürnberg 2026: Quadratmeterpreise nach Stadtteil und Objektart – auf Basis beurkundeter Abschlüsse der Immonation.',
      lede: 'Der Immonation-Preisatlas vergleicht Kaufpreise für Nürnberger Eigentumswohnungen nach Stadtteil. Die Daten stammen aus beurkundeten Verkäufen. Stand der Auswertung ist September 2026.',
      teaser: '€/m² nach Stadtteil und Objektart',
      sections: [
        {
          id: 'ueberblick',
          heading: 'Immobilienpreise Nürnberg 2026 im Überblick',
          blocks: [
            {
              kind: 'paragraph',
              text: 'In unserem Preisatlas liegen Nürnberger Eigentumswohnungen zwischen rund 2.290 und 5.980 €/m². Die Tabelle zeigt Stadtteile am oberen und unteren Ende der Auswertung. Achten Sie beim Vergleich auch auf Baujahr und Zustand.',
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
          heading: 'Was der amtliche Marktbericht zeigt',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Laut Nürnberger Gutachterausschuss verteuerten sich Bestandswohnungen im Stadtgebiet 2025 um 4 % gegenüber dem Vorjahr. Bei freistehenden Einfamilienhäusern meldet der Ausschuss für denselben Zeitraum einen Rückgang um 3 %. Diese amtlichen Zahlen beziehen sich auf das Stadtgebiet und ergänzen die Verkaufsbeispiele aus unserem Preisatlas.',
            },
            {
              kind: 'external-link',
              label: 'Stadt Nürnberg: Grundstücksmarktbericht 2025',
              href: 'https://www.nuernberg.de/internet/stadtportal/grundstuecksmarkt.html',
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
          question: 'Wie haben sich die Immobilienpreise in Nürnberg zuletzt entwickelt?',
          answer:
            'Der amtliche Grundstücksmarktbericht 2025 weist für Nürnberger Bestandswohnungen ein Plus von 4 % gegenüber 2024 aus. Bei freistehenden Einfamilienhäusern gingen die Preise im selben Zeitraum um 3 % zurück.',
        },
        {
          question: 'Woher stammen diese Daten?',
          answer:
            'Die Stadtteiltabelle beruht auf beurkundeten Verkäufen aus dem Immonation-Preisatlas. Für die Entwicklung im gesamten Stadtgebiet zitieren wir den Grundstücksmarktbericht des Nürnberger Gutachterausschusses.',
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
      title: 'Nuremberg property prices by district in 2026',
      metaTitle: 'Property prices Nuremberg 2026 – €/m² by district | Immonation',
      metaDescription:
        'Property prices in Nuremberg 2026: prices per square metre by district and property type – based on sales notarised through Immonation.',
      lede: 'The Immonation price atlas compares sale prices for flats across Nuremberg’s districts. The figures come from notarised sales in our September 2026 sample.',
      teaser: '€/m² by district and property type',
      sections: [
        {
          id: 'ueberblick',
          heading: 'Property prices in Nuremberg 2026 at a glance',
          blocks: [
            {
              kind: 'paragraph',
              text: 'In our price atlas, flats in Nuremberg range from roughly €2,290 to €5,980 per m². The table shows districts at the upper and lower ends of our sample. Compare the age and condition of the properties as well.',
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
          heading: 'What the city’s market report found',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Nuremberg’s appraisal committee reports that prices for existing flats in the city rose by 4% in 2025 compared with the previous year. Detached single-family homes fell by 3% over the same period. Those city-wide figures give context to the individual sales in our price atlas.',
            },
            {
              kind: 'external-link',
              label: 'City of Nuremberg: 2025 property market report (German)',
              href: 'https://www.nuernberg.de/internet/stadtportal/grundstuecksmarkt.html',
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
          question: 'How have property prices in Nuremberg changed recently?',
          answer:
            'Nuremberg’s official 2025 property market report shows a 4% rise for existing flats compared with 2024. Prices for detached single-family homes fell by 3% over the same period.',
        },
        {
          question: 'Where does this data come from?',
          answer:
            'The district table uses notarised sales from the Immonation price atlas. The city-wide trends come from the property market report by Nuremberg’s appraisal committee.',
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
