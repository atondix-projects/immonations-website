import type { GuideDefinition } from './types'

export const ENERGY_CERTIFICATE: GuideDefinition = {
  id: 'energy-certificate',
  internal: '/energy-certificate',
  updated: '2026-09-21',
  keywords: [
    'Energieausweis Pflicht',
    'Bedarfsausweis Verbrauchsausweis Unterschied',
    'Energieausweis Kosten',
    'Energieausweis Verkauf',
    'Energieausweis Gültigkeit',
  ],
  copy: {
    de: {
      shortTitle: 'Energieausweis',
      title: 'Energieausweis beim Verkauf: Pflicht, Bedarf vs. Verbrauch und Kosten',
      metaTitle: 'Energieausweis – Pflicht, Bedarf vs. Verbrauch, Kosten | Immonation',
      metaDescription:
        'Energieausweis beim Verkauf: Pflicht nach GEG, Unterschied Bedarfs- und Verbrauchsausweis, Kosten und Bußgelder – kompakt erklärt.',
      lede: 'Ohne gültigen Energieausweis dürfen Sie eine Immobilie weder inserieren noch verkaufen. Hier erfahren Sie, welche Variante Sie brauchen, was hineingehört, was er kostet – und welche Bußgelder drohen, wenn er fehlt.',
      teaser: 'Pflicht, Bedarf/Verbrauch, Kosten',
      sections: [
        {
          id: 'pflicht',
          heading: 'Ist der Energieausweis Pflicht?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Ja. Nach dem Gebäudeenergiegesetz (GEG) ist der Energieausweis bei Verkauf und Vermietung Pflicht. Er muss Interessenten spätestens bei der Besichtigung unaufgefordert vorgelegt und dem Käufer spätestens bei Vertragsabschluss übergeben werden. Bereits im Inserat sind bestimmte Angaben Pflicht.',
            },
          ],
        },
        {
          id: 'bedarf-oder-verbrauch',
          heading: 'Bedarfsausweis oder Verbrauchsausweis?',
          blocks: [
            {
              kind: 'table',
              caption: 'Verbrauchsausweis und Bedarfsausweis im Vergleich',
              head: ['Merkmal', 'Verbrauchsausweis', 'Bedarfsausweis'],
              rows: [
                [
                  'Grundlage',
                  'tatsächlicher Verbrauch der letzten 3 Jahre',
                  'technische Analyse der Bausubstanz',
                ],
                ['Aussagekraft', 'abhängig vom Nutzerverhalten', 'objektiv, unabhängig vom Nutzer'],
                ['Kosten (Orientierung)', 'ca. 50 – 100 €', 'ca. 300 – 500 €'],
                ['Typisch für', 'neuere / größere Gebäude', 'ältere, kleine Gebäude'],
              ],
            },
            {
              kind: 'paragraph',
              text: 'In vielen Fällen dürfen Sie wählen. Ein Bedarfsausweis ist jedoch Pflicht für Wohngebäude mit weniger als fünf Wohnungen, für die der Bauantrag vor dem 1. November 1977 gestellt wurde und die seither nicht auf den Standard der Wärmeschutzverordnung 1977 modernisiert wurden.',
            },
          ],
        },
        {
          id: 'pflichtangaben',
          heading: 'Was muss im Energieausweis – und im Inserat – stehen?',
          blocks: [
            {
              kind: 'list',
              items: [
                'Art des Energieausweises (Bedarf oder Verbrauch)',
                'Energiekennwert (Endenergiebedarf bzw. -verbrauch)',
                'wesentlicher Energieträger der Heizung',
                'Baujahr des Gebäudes',
                'Energieeffizienzklasse (A+ bis H)',
              ],
            },
          ],
        },
        {
          id: 'kosten',
          heading: 'Was kostet ein Energieausweis?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Ein Verbrauchsausweis kostet je nach Anbieter meist rund 50 bis 100 €, ein Bedarfsausweis rund 300 bis 500 € – abhängig von Objekt und Aufwand. Jeder Energieausweis ist zehn Jahre gültig.',
            },
          ],
        },
        {
          id: 'bussgeld',
          heading: 'Bußgeld: Was passiert ohne Energieausweis?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Fehlt der Energieausweis oder fehlen die Pflichtangaben im Inserat, handelt es sich um eine Ordnungswidrigkeit. Es drohen Bußgelder von bis zu 10.000 €.',
            },
            {
              kind: 'notice',
              label: 'Hinweis',
              text: 'Allgemeine Information nach GEG; im Einzelfall kann eine energetische Fachberatung sinnvoll sein.',
            },
          ],
        },
      ],
      faq: [
        {
          question: 'Wer braucht einen Energieausweis?',
          answer: 'Verkäufer und Vermieter – bei Neuvermietung wie beim Verkauf.',
        },
        {
          question: 'Welcher Energieausweis ist besser?',
          answer:
            'Der Bedarfsausweis ist aussagekräftiger, weil er unabhängig vom Nutzerverhalten ist. Der Verbrauchsausweis ist günstiger und schneller erstellt.',
        },
        {
          question: 'Wie lange ist der Energieausweis gültig?',
          answer: 'Zehn Jahre ab Ausstellung.',
        },
        {
          question: 'Wann muss ich ihn vorlegen?',
          answer:
            'Spätestens bei der Besichtigung; dem Käufer übergeben Sie ihn spätestens bei Vertragsabschluss.',
        },
        {
          question: 'Was kostet ein Energieausweis?',
          answer: 'Rund 50 – 100 € (Verbrauch) bzw. 300 – 500 € (Bedarf).',
        },
      ],
      related: [
        { label: 'Unterlagen-Checkliste für den Verkauf', href: '/documents-checklist' },
        { label: 'Sanierungsbedürftige Immobilie verkaufen', href: '/sell-renovation-property' },
        { label: 'Begriffe im Immobilienlexikon', href: '/glossary' },
      ],
      cta: {
        title: 'Energieausweis fehlt? Wir kümmern uns darum.',
        text: 'Im Rahmen der Vermarktung organisieren wir die passenden Unterlagen – und nennen Ihnen vorab die realistische Preisspanne.',
      },
    },
    en: {
      shortTitle: 'Energy certificate',
      title: 'Energy certificates when selling: requirements, demand vs. consumption and costs',
      metaTitle: 'Energy certificate – requirements, demand vs. consumption, costs | Immonation',
      metaDescription:
        'Energy certificates when selling in Germany: the requirement under the GEG, demand-based vs. consumption-based certificates, costs and fines – explained concisely.',
      lede: 'Without a valid energy certificate you may neither advertise nor sell a property. Here you can find out which type you need, what it has to contain, what it costs – and which fines apply if it is missing.',
      teaser: 'Requirements, demand/consumption, costs',
      sections: [
        {
          id: 'pflicht',
          heading: 'Is an energy certificate mandatory?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Yes. Under the German Building Energy Act (GEG), an energy certificate is mandatory for sales and lettings. It must be shown to prospective buyers without being asked at the latest at the viewing, and handed over to the buyer at the latest when the contract is concluded. Certain details are already mandatory in the listing.',
            },
          ],
        },
        {
          id: 'bedarf-oder-verbrauch',
          heading: 'Demand-based or consumption-based certificate?',
          blocks: [
            {
              kind: 'table',
              caption: 'Consumption-based and demand-based certificates compared',
              head: ['Feature', 'Consumption-based certificate', 'Demand-based certificate'],
              rows: [
                [
                  'Basis',
                  'actual consumption over the last 3 years',
                  'technical analysis of the building fabric',
                ],
                [
                  'Informative value',
                  'depends on occupants’ behaviour',
                  'objective, independent of occupants',
                ],
                ['Cost (guide)', 'approx. €50 – 100', 'approx. €300 – 500'],
                ['Typical for', 'newer / larger buildings', 'older, small buildings'],
              ],
            },
            {
              kind: 'paragraph',
              text: 'In many cases you can choose. A demand-based certificate is mandatory, however, for residential buildings with fewer than five flats whose building application was submitted before 1 November 1977 and which have not since been modernised to the standard of the 1977 Thermal Insulation Ordinance.',
            },
          ],
        },
        {
          id: 'pflichtangaben',
          heading: 'What must appear in the energy certificate – and in the listing?',
          blocks: [
            {
              kind: 'list',
              items: [
                'Type of energy certificate (demand or consumption)',
                'Energy performance figure (final energy demand or consumption)',
                'Main energy source for heating',
                'Year of construction of the building',
                'Energy efficiency class (A+ to H)',
              ],
            },
          ],
        },
        {
          id: 'kosten',
          heading: 'How much does an energy certificate cost?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Depending on the provider, a consumption-based certificate usually costs around €50 to €100 and a demand-based certificate around €300 to €500 – depending on the property and the effort involved. Every energy certificate is valid for ten years.',
            },
          ],
        },
        {
          id: 'bussgeld',
          heading: 'Fines: what happens without an energy certificate?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'If the energy certificate or the mandatory details in the listing are missing, this is an administrative offence. Fines of up to €10,000 may be imposed.',
            },
            {
              kind: 'notice',
              label: 'Note',
              text: 'General information under the GEG; in individual cases, specialist energy advice may be useful.',
            },
          ],
        },
      ],
      faq: [
        {
          question: 'Who needs an energy certificate?',
          answer: 'Sellers and landlords – for new lettings as well as for sales.',
        },
        {
          question: 'Which energy certificate is better?',
          answer:
            'The demand-based certificate is more informative because it does not depend on occupants’ behaviour. The consumption-based certificate is cheaper and quicker to produce.',
        },
        { question: 'How long is an energy certificate valid?', answer: 'Ten years from issue.' },
        {
          question: 'When do I have to present it?',
          answer:
            'At the latest at the viewing; you hand it over to the buyer at the latest when the contract is concluded.',
        },
        {
          question: 'How much does an energy certificate cost?',
          answer: 'Around €50 – 100 (consumption) or €300 – 500 (demand).',
        },
      ],
      related: [
        { label: 'Document checklist for the sale', href: '/documents-checklist' },
        { label: 'Selling a property in need of renovation', href: '/sell-renovation-property' },
        { label: 'Terms in the property glossary', href: '/glossary' },
      ],
      cta: {
        title: 'No energy certificate? We take care of it.',
        text: 'As part of the marketing, we organise the right documents – and give you the realistic price range up front.',
      },
    },
  },
}
