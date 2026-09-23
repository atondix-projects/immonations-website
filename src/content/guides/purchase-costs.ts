import type { GuideDefinition } from './types'

export const PURCHASE_COSTS: GuideDefinition = {
  id: 'purchase-costs',
  internal: '/purchase-costs',
  updated: '2026-09-22',
  keywords: [
    'Kaufnebenkosten Bayern',
    'Grunderwerbsteuer Bayern',
    'Kaufnebenkosten Immobilie',
    'Notarkosten Hauskauf',
  ],
  copy: {
    de: {
      shortTitle: 'Kaufnebenkosten',
      title: 'Kaufnebenkosten und Grunderwerbsteuer in Bayern – was Käufer zusätzlich zahlen',
      metaTitle: 'Kaufnebenkosten & Grunderwerbsteuer Bayern | Immonation',
      metaDescription:
        'Kaufnebenkosten beim Immobilienkauf in Bayern: 3,5 % Grunderwerbsteuer, Notar und Grundbuch, Maklerprovision – mit Beispielrechnung und Spartipps.',
      lede: 'Zum Kaufpreis kommen in Bayern rund 8,5 bis 9 % Kaufnebenkosten hinzu: 3,5 % Grunderwerbsteuer, etwa 1,5 bis 2 % für Notar und Grundbuch und – wenn ein Makler beteiligt ist – üblicherweise 3,57 % Käuferprovision. Die Nebenkosten muss der Käufer in aller Regel aus Eigenkapital bezahlen.',
      teaser: 'Grunderwerbsteuer, Notar, Makler',
      sections: [
        {
          id: 'ueberblick',
          heading: 'Welche Kaufnebenkosten fallen in Bayern an?',
          blocks: [
            {
              kind: 'table',
              caption: 'Kaufnebenkosten beim Immobilienkauf in Bayern',
              head: ['Kostenart', 'Höhe', 'Hinweis'],
              rows: [
                ['Grunderwerbsteuer', '3,5 % des Kaufpreises', 'Steuersatz in Bayern'],
                ['Notar', 'ca. 1,0 – 1,5 %', 'gesetzliche Gebühren nach GNotKG'],
                ['Grundbuchamt', 'ca. 0,5 %', 'Eintragung von Eigentum und Grundschuld'],
                [
                  'Maklerprovision (Käuferanteil)',
                  'üblich 3,57 % inkl. MwSt.',
                  'nur, wenn ein Makler beteiligt ist',
                ],
              ],
            },
          ],
        },
        {
          id: 'beispiel',
          heading: 'Beispielrechnung: Wohnung für 400.000 €',
          blocks: [
            {
              kind: 'table',
              caption: 'Beispielhafte Kaufnebenkosten bei 400.000 € Kaufpreis in Bayern',
              head: ['Position', 'Betrag'],
              rows: [
                ['Grunderwerbsteuer (3,5 %)', '14.000 €'],
                ['Notar und Grundbuch (ca. 1,5 – 2 %)', 'ca. 6.000 – 8.000 €'],
                ['Maklerprovision Käufer (3,57 %)', '14.280 €'],
                ['Summe Nebenkosten', 'ca. 34.000 – 36.000 €'],
              ],
            },
            {
              kind: 'paragraph',
              text: 'Die Werte sind Orientierung. Die tatsächlichen Notar- und Grundbuchkosten hängen unter anderem von der Höhe der eingetragenen Grundschuld ab.',
            },
          ],
        },
        {
          id: 'grunderwerbsteuer',
          heading: 'Wann ist die Grunderwerbsteuer fällig?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Nach der Beurkundung meldet der Notar den Kauf dem Finanzamt, das den Steuerbescheid an den Käufer schickt. Erst wenn die Steuer bezahlt ist, stellt das Finanzamt die Unbedenklichkeitsbescheinigung aus – ohne sie wird der Käufer nicht als Eigentümer ins Grundbuch eingetragen.',
            },
          ],
        },
        {
          id: 'sparen',
          heading: 'Lassen sich Kaufnebenkosten senken?',
          blocks: [
            {
              kind: 'list',
              items: [
                'Mitverkauftes Inventar wie eine Einbauküche separat und realistisch im Kaufvertrag ausweisen – auf bewegliche Gegenstände fällt keine Grunderwerbsteuer an.',
                'Die anteilige Instandhaltungsrücklage einer Eigentumswohnung mindert die Grunderwerbsteuer dagegen nicht (Bundesfinanzhof, 2020).',
                'Die Grundschuld nur in der Höhe eintragen lassen, die für die Finanzierung nötig ist.',
              ],
            },
          ],
        },
        {
          id: 'verkaeufer',
          heading: 'Warum sollten Verkäufer die Kaufnebenkosten kennen?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Käufer planen mit einem Gesamtbudget aus Kaufpreis und Nebenkosten. Wer als Verkäufer weiß, was beim Käufer zusätzlich anfällt, setzt den Angebotspreis realistischer an und erkennt schneller, ob eine Finanzierung tragfähig ist. Die Kosten des Verkäufers sind dagegen gering – meist nur die Löschung einer eigenen Grundschuld und gegebenenfalls die Verkäuferprovision.',
            },
            {
              kind: 'notice',
              label: 'Hinweis',
              text: 'Allgemeine Orientierung mit gerundeten Werten, Stand September 2026; ersetzt keine Steuerberatung.',
            },
          ],
        },
      ],
      faq: [
        {
          question: 'Wie hoch ist die Grunderwerbsteuer in Bayern?',
          answer: '3,5 % des Kaufpreises.',
        },
        {
          question: 'Wie hoch sind die Kaufnebenkosten insgesamt?',
          answer:
            'In Bayern mit Makler rund 8,5 bis 9 % des Kaufpreises, ohne Makler etwa 5 bis 5,5 %.',
        },
        {
          question: 'Wer zahlt die Grunderwerbsteuer?',
          answer:
            'Üblicherweise der Käufer, so ist es in praktisch allen Kaufverträgen vereinbart.',
        },
        {
          question: 'Kann man Kaufnebenkosten finanzieren?',
          answer:
            'Banken erwarten in der Regel, dass die Nebenkosten aus Eigenkapital bezahlt werden. Eine Vollfinanzierung ist möglich, aber meist teurer.',
        },
      ],
      related: [
        { label: 'Maklerprovision in Bayern', href: '/agent-commission' },
        { label: 'Notartermin und Kaufvertrag', href: '/notary-appointment' },
        { label: 'Baufinanzierung', href: '/financing' },
      ],
      cta: {
        title: 'Den richtigen Preis ansetzen',
        text: 'Wir kennen die Budgets unserer Suchkunden und nennen Ihnen einen Angebotspreis, der für Käufer inklusive Nebenkosten tragfähig ist.',
      },
    },
    en: {
      shortTitle: 'Purchase costs',
      title: 'Purchase costs and property transfer tax in Bavaria – what buyers pay on top',
      metaTitle: 'Purchase costs & property transfer tax in Bavaria | Immonation',
      metaDescription:
        'Purchase costs when buying property in Bavaria: 3.5% property transfer tax, notary and land registry, agent commission – with an example calculation and tips.',
      lede: 'In Bavaria, around 8.5 to 9% in purchase costs come on top of the purchase price: 3.5% property transfer tax, about 1.5 to 2% for the notary and land registry and – if an agent is involved – usually 3.57% buyer’s commission. As a rule, the buyer has to pay these costs from their own capital.',
      teaser: 'Transfer tax, notary, agent',
      sections: [
        {
          id: 'ueberblick',
          heading: 'Which purchase costs apply in Bavaria?',
          blocks: [
            {
              kind: 'table',
              caption: 'Purchase costs when buying property in Bavaria',
              head: ['Cost', 'Amount', 'Note'],
              rows: [
                ['Property transfer tax', '3.5% of the purchase price', 'tax rate in Bavaria'],
                ['Notary', 'approx. 1.0 – 1.5%', 'statutory fees under the GNotKG'],
                ['Land registry', 'approx. 0.5%', 'registration of ownership and land charge'],
                [
                  'Agent commission (buyer’s share)',
                  'usually 3.57% incl. VAT',
                  'only if an agent is involved',
                ],
              ],
            },
          ],
        },
        {
          id: 'beispiel',
          heading: 'Example: a flat for €400,000',
          blocks: [
            {
              kind: 'table',
              caption: 'Example purchase costs for a purchase price of €400,000 in Bavaria',
              head: ['Item', 'Amount'],
              rows: [
                ['Property transfer tax (3.5%)', '€14,000'],
                ['Notary and land registry (approx. 1.5 – 2%)', 'approx. €6,000 – 8,000'],
                ['Buyer’s agent commission (3.57%)', '€14,280'],
                ['Total purchase costs', 'approx. €34,000 – 36,000'],
              ],
            },
            {
              kind: 'paragraph',
              text: 'The figures are a guide. The actual notary and land registry costs depend, among other things, on the amount of the registered land charge.',
            },
          ],
        },
        {
          id: 'grunderwerbsteuer',
          heading: 'When is the property transfer tax due?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'After notarisation, the notary reports the purchase to the tax office, which sends the tax assessment to the buyer. Only once the tax has been paid does the tax office issue the clearance certificate – without it the buyer is not entered in the land register as owner.',
            },
          ],
        },
        {
          id: 'sparen',
          heading: 'Can purchase costs be reduced?',
          blocks: [
            {
              kind: 'list',
              items: [
                'State furniture sold with the property, such as a fitted kitchen, separately and realistically in the purchase contract – no property transfer tax is due on movable items.',
                'The proportionate maintenance reserve of a condominium, by contrast, does not reduce the property transfer tax (Federal Fiscal Court, 2020).',
                'Register the land charge only in the amount needed for the financing.',
              ],
            },
          ],
        },
        {
          id: 'verkaeufer',
          heading: 'Why should sellers know the purchase costs?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Buyers plan with a total budget of purchase price and purchase costs. A seller who knows what the buyer pays on top sets the asking price more realistically and sees sooner whether financing is viable. The seller’s own costs are small – usually just deleting their own land charge and, where applicable, the seller’s commission.',
            },
            {
              kind: 'notice',
              label: 'Note',
              text: 'General guidance with rounded figures, as of September 2026; does not replace tax advice.',
            },
          ],
        },
      ],
      faq: [
        {
          question: 'How high is the property transfer tax in Bavaria?',
          answer: '3.5% of the purchase price.',
        },
        {
          question: 'How high are the purchase costs in total?',
          answer:
            'In Bavaria around 8.5 to 9% of the purchase price with an agent, about 5 to 5.5% without.',
        },
        {
          question: 'Who pays the property transfer tax?',
          answer: 'Usually the buyer; this is agreed in practically all purchase contracts.',
        },
        {
          question: 'Can purchase costs be financed?',
          answer:
            'Banks usually expect the purchase costs to be paid from own capital. Full financing is possible but usually more expensive.',
        },
      ],
      related: [
        { label: 'Agent commission in Bavaria', href: '/agent-commission' },
        { label: 'Notary appointment and purchase contract', href: '/notary-appointment' },
        { label: 'Property financing', href: '/financing' },
      ],
      cta: {
        title: 'Setting the right price',
        text: 'We know our buyers’ budgets and suggest an asking price that is viable for buyers including purchase costs.',
      },
    },
  },
}
