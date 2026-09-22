import type { GuideDefinition } from './types'

export const DOCUMENTS_CHECKLIST: GuideDefinition = {
  id: 'documents-checklist',
  internal: '/documents-checklist',
  updated: '2026-09-21',
  keywords: [
    'Immobilie verkaufen Unterlagen',
    'Checkliste Hausverkauf',
    'Unterlagen Wohnungsverkauf',
    'welche Unterlagen Immobilienverkauf',
  ],
  copy: {
    de: {
      shortTitle: 'Unterlagen-Checkliste',
      title: 'Immobilie verkaufen: Checkliste der Unterlagen (nach Objektart)',
      metaTitle: 'Immobilie verkaufen – Unterlagen-Checkliste je Objektart | Immonation',
      metaDescription:
        'Welche Unterlagen brauchen Sie zum Immobilienverkauf? Checkliste nach Objektart – Haus, Wohnung, Mehrfamilienhaus und Grundstück.',
      lede: 'Welche Unterlagen brauchen Sie für den Verkauf? Das hängt von der Objektart ab. Diese Checkliste zeigt kompakt, was bei Haus, Wohnung, Mehrfamilienhaus und Grundstück nötig ist – und was immer dazugehört.',
      teaser: 'Was Sie je Objektart brauchen',
      sections: [
        {
          id: 'immer',
          heading: 'Diese Unterlagen brauchen Sie immer',
          blocks: [
            {
              kind: 'list',
              items: [
                'Grundbuchauszug',
                'Lageplan / Flurkarte',
                'Energieausweis',
                'Objektfotos & Eckdaten',
              ],
            },
          ],
        },
        {
          id: 'je-objektart',
          heading: 'Unterlagen je Objektart',
          blocks: [
            {
              kind: 'table',
              caption: 'Zusätzlich benötigte Unterlagen je Objektart',
              head: ['Objektart', 'Zusätzlich benötigte Unterlagen'],
              rows: [
                [
                  'Haus (EFH · DHH · RH)',
                  'Grundrisse aller Geschosse · Wohnflächenberechnung · Baubeschreibung/Bauunterlagen · Baugenehmigung · Modernisierungsnachweise',
                ],
                [
                  'Eigentumswohnung',
                  'Teilungserklärung + Aufteilungsplan · Grundriss inkl. Wohnflächenberechnung · Gemeinschaftsordnung · Protokolle der letzten 3 Eigentümerversammlungen · Wirtschaftsplan + Jahresabrechnung',
                ],
                [
                  'Mehrfamilienhaus',
                  'Mietverträge & Mieterliste · IST-Mieten/Aufstellung · Nebenkostenabrechnungen · Grundrisse inkl. Wohnflächenberechnung · Flächen je Einheit · Instandhaltungshistorie · Gebäudeversicherung',
                ],
                [
                  'Grundstück',
                  'Grundbuchauszug · Flurkarte/Lageplan · Bebauungsplan/Bauamt · Erschließungsnachweis · Altlasten/Baulasten · ggf. Bodengutachten',
                ],
              ],
            },
          ],
        },
        {
          id: 'warum-vollstaendig',
          heading: 'Warum vollständige Unterlagen den Preis sichern',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Vollständige, bankfähige Unterlagen sind die Grundlage dafür, dass die Finanzierung des Käufers durchläuft und keine Rückfragen den Verkauf verzögern. Fehlende Dokumente kosten Zeit, Vertrauen – und oft Geld.',
            },
          ],
        },
        {
          id: 'fehlende-unterlagen',
          heading: 'Fehlende Unterlagen? So kommen Sie dran',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Den Grundbuchauszug erhalten Sie beim Grundbuchamt, Baupläne und Baugenehmigung beim Bauamt, Wohnungsunterlagen bei der Hausverwaltung. Fehlt etwas, beschaffen wir es über unser Netzwerk (Hausverwaltungen, Ämter) und erstellen Grundrisse und Wohnflächenberechnungen über unseren eigenen Architekten.',
            },
          ],
        },
      ],
      faq: [
        {
          question: 'Welche Unterlagen brauche ich zum Hausverkauf?',
          answer:
            'Immer Grundbuchauszug, Lageplan/Flurkarte, Energieausweis und Objektfotos – beim Haus zusätzlich Grundrisse, Wohnflächenberechnung, Baubeschreibung, Baugenehmigung und Modernisierungsnachweise.',
        },
        {
          question: 'Was brauche ich für den Verkauf einer Eigentumswohnung?',
          answer:
            'Zusätzlich Teilungserklärung, Aufteilungsplan, Gemeinschaftsordnung, Protokolle der letzten drei Eigentümerversammlungen sowie Wirtschaftsplan und Jahresabrechnung.',
        },
        {
          question: 'Wo bekomme ich den Grundbuchauszug?',
          answer: 'Beim zuständigen Grundbuchamt am Amtsgericht.',
        },
        {
          question: 'Brauche ich einen Energieausweis?',
          answer:
            'Ja, der Energieausweis ist beim Verkauf Pflicht und gehört zu den Angaben im Inserat.',
        },
      ],
      related: [
        {
          label: 'Haus verkaufen: Leitfaden',
          href: { pathname: '/sell/[slug]', params: { slug: 'haus' } },
        },
        {
          label: 'Eigentumswohnung verkaufen: Leitfaden',
          href: { pathname: '/sell/[slug]', params: { slug: 'wohnung' } },
        },
        { label: 'Energieausweis: Pflicht, Varianten, Kosten', href: '/energy-certificate' },
        { label: 'Immobilie verkaufen ohne Makler', href: '/sell-without-agent' },
        {
          label: 'Verkauf vorbereiten: Unterlagen in die richtige Reihenfolge bringen',
          href: {
            pathname: '/blog/[slug]',
            params: { slug: 'immobilienverkauf-vorbereiten-unterlagen' },
          },
        },
      ],
      cta: {
        title: 'Unterlagen unvollständig? Kein Grund zu warten.',
        text: 'Wir prüfen, was vorliegt, beschaffen den Rest und nennen Ihnen parallel die realistische Preisspanne.',
      },
    },
    en: {
      shortTitle: 'Document checklist',
      title: 'Selling a property: document checklist (by property type)',
      metaTitle: 'Selling a property – document checklist by property type | Immonation',
      metaDescription:
        'Which documents do you need to sell a property? A checklist by property type – house, flat, apartment building and land.',
      lede: 'Which documents do you need for the sale? That depends on the property type. This checklist shows at a glance what is needed for a house, a flat, an apartment building and a plot of land – and what is always required.',
      teaser: 'What you need for each property type',
      sections: [
        {
          id: 'immer',
          heading: 'Documents you always need',
          blocks: [
            {
              kind: 'list',
              items: [
                'Land register extract',
                'Site plan / cadastral map',
                'Energy certificate',
                'Property photos & key data',
              ],
            },
          ],
        },
        {
          id: 'je-objektart',
          heading: 'Documents by property type',
          blocks: [
            {
              kind: 'table',
              caption: 'Additional documents required for each property type',
              head: ['Property type', 'Additional documents required'],
              rows: [
                [
                  'House (detached · semi-detached · terraced)',
                  'Floor plans of all storeys · living-area calculation · building specification/construction documents · building permit · proof of modernisation',
                ],
                [
                  'Flat',
                  'Declaration of division + division plan · floor plan incl. living-area calculation · community regulations · minutes of the last 3 owners’ meetings · budget plan + annual statement',
                ],
                [
                  'Apartment building',
                  'Tenancy agreements & tenant list · actual rents/rent roll · service charge statements · floor plans incl. living-area calculation · areas per unit · maintenance history · building insurance',
                ],
                [
                  'Land',
                  'Land register extract · cadastral map/site plan · development plan/building authority · proof of utilities · contamination/building encumbrances · soil survey if applicable',
                ],
              ],
            },
          ],
        },
        {
          id: 'warum-vollstaendig',
          heading: 'Why complete documents protect the price',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Complete, bank-ready documents are what allow the buyer’s financing to go through without queries delaying the sale. Missing documents cost time, trust – and often money.',
            },
          ],
        },
        {
          id: 'fehlende-unterlagen',
          heading: 'Missing documents? How to get them',
          blocks: [
            {
              kind: 'paragraph',
              text: 'You obtain the land register extract from the land registry, building plans and the building permit from the building authority, and flat documents from the property management. If anything is missing, we obtain it through our network (property managers, authorities) and have floor plans and living-area calculations produced by our own architect.',
            },
          ],
        },
      ],
      faq: [
        {
          question: 'Which documents do I need to sell a house?',
          answer:
            'Always a land register extract, site plan/cadastral map, energy certificate and property photos – for a house, also floor plans, a living-area calculation, the building specification, the building permit and proof of modernisation.',
        },
        {
          question: 'What do I need to sell a flat?',
          answer:
            'In addition, the declaration of division, division plan, community regulations, minutes of the last three owners’ meetings, and the budget plan and annual statement.',
        },
        {
          question: 'Where do I get the land register extract?',
          answer: 'From the land registry at the responsible local court.',
        },
        {
          question: 'Do I need an energy certificate?',
          answer:
            'Yes, an energy certificate is mandatory for a sale and is part of the details in the listing.',
        },
      ],
      related: [
        {
          label: 'Selling a house: guide',
          href: { pathname: '/sell/[slug]', params: { slug: 'house' } },
        },
        {
          label: 'Selling a flat: guide',
          href: { pathname: '/sell/[slug]', params: { slug: 'apartment' } },
        },
        { label: 'Energy certificate: requirements, types, costs', href: '/energy-certificate' },
        { label: 'Selling without an agent', href: '/sell-without-agent' },
        {
          label: 'Preparing a sale: putting documents in the right order',
          href: { pathname: '/blog/[slug]', params: { slug: 'prepare-property-sale-documents' } },
        },
      ],
      cta: {
        title: 'Documents incomplete? No reason to wait.',
        text: 'We check what you have, obtain the rest and give you the realistic price range at the same time.',
      },
    },
  },
}
