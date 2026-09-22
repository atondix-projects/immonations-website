import type { GuideDefinition } from './types'

export const EARLY_REPAYMENT_PENALTY: GuideDefinition = {
  id: 'early-repayment-penalty',
  internal: '/early-repayment-penalty',
  updated: '2026-09-22',
  keywords: [
    'Vorfälligkeitsentschädigung',
    'Haus verkaufen laufender Kredit',
    'Vorfälligkeitsentschädigung vermeiden',
    'Kredit ablösen Hausverkauf',
  ],
  copy: {
    de: {
      shortTitle: 'Vorfälligkeitsentschädigung',
      title: 'Vorfälligkeitsentschädigung: Haus verkaufen mit laufendem Kredit',
      metaTitle: 'Vorfälligkeitsentschädigung – Verkauf mit laufendem Kredit | Immonation',
      metaDescription:
        'Haus verkaufen trotz laufendem Kredit: Wann die Bank eine Vorfälligkeitsentschädigung verlangen darf, wann nicht, wie sie berechnet wird und wie Sie sie vermeiden.',
      lede: 'Eine Immobilie mit laufendem Kredit lässt sich jederzeit verkaufen – das Darlehen wird aus dem Kaufpreis abgelöst. Läuft die Zinsbindung noch, darf die Bank dafür eine Vorfälligkeitsentschädigung verlangen. Nach zehn Jahren seit Auszahlung, bei variablen Darlehen oder mit Alternativen wie dem Pfandtausch lässt sie sich oft vermeiden.',
      teaser: 'Verkauf mit laufendem Kredit',
      sections: [
        {
          id: 'was-ist-das',
          heading: 'Was ist eine Vorfälligkeitsentschädigung?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Wer ein Darlehen mit fester Zinsbindung vorzeitig zurückzahlt, nimmt der Bank die vereinbarten Zinsen. Der Verkauf der Immobilie gibt Ihnen ein Recht zur vorzeitigen Kündigung (§ 490 Abs. 2 BGB), die Bank darf dafür aber einen Ausgleich verlangen – die Vorfälligkeitsentschädigung.',
            },
          ],
        },
        {
          id: 'wann-nicht',
          heading: 'Wann fällt keine Vorfälligkeitsentschädigung an?',
          blocks: [
            {
              kind: 'list',
              items: [
                'Zehn Jahre nach vollständiger Auszahlung: Das Darlehen ist mit sechs Monaten Frist ohne Entschädigung kündbar (§ 489 Abs. 1 Nr. 2 BGB) – auch bei längerer Zinsbindung.',
                'Variable Darlehen: jederzeit mit drei Monaten Frist kündbar.',
                'Ende der Zinsbindung: Zum Ablauf der Zinsbindung kann ohne Entschädigung abgelöst werden.',
                'Unzureichende Vertragsangaben: Fehlen bei Immobiliar-Verbraucherdarlehen ausreichende Angaben zur Berechnung, kann der Anspruch entfallen (§ 502 BGB) – das lohnt eine Prüfung.',
              ],
            },
          ],
        },
        {
          id: 'berechnung',
          heading: 'Wie wird die Vorfälligkeitsentschädigung berechnet?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Die Bank berechnet den Zinsschaden aus entgangener Marge und dem Unterschied zwischen Vertragszins und dem Zins, zu dem sie das Geld heute wieder anlegen kann. Ersparte Verwaltungs- und Risikokosten werden abgezogen. Je höher die Restschuld, je länger die restliche Zinsbindung und je größer der Abstand zum aktuellen Zinsniveau, desto höher fällt die Entschädigung aus.',
            },
          ],
        },
        {
          id: 'vermeiden',
          heading: 'Wie lässt sich die Vorfälligkeitsentschädigung vermeiden oder senken?',
          blocks: [
            {
              kind: 'table',
              caption: 'Wege, die Vorfälligkeitsentschädigung zu vermeiden oder zu senken',
              head: ['Weg', 'So funktioniert es', 'Voraussetzung'],
              rows: [
                [
                  'Zehn-Jahres-Kündigung',
                  'Nach zehn Jahren ab Auszahlung kündigen',
                  'Verkaufszeitpunkt passt dazu',
                ],
                [
                  'Pfandtausch',
                  'Das Darlehen wird auf eine neue Immobilie übertragen',
                  'Zustimmung der Bank, ausreichend Wert',
                ],
                [
                  'Übernahme durch den Käufer',
                  'Der Käufer übernimmt das bestehende Darlehen',
                  'Zustimmung der Bank, Bonität des Käufers',
                ],
                [
                  'Sondertilgungen',
                  'Vereinbarte Sondertilgungen vor der Ablösung nutzen',
                  'Sondertilgungsrecht im Vertrag',
                ],
              ],
            },
          ],
        },
        {
          id: 'ablauf',
          heading: 'Wie läuft die Ablösung beim Verkauf ab?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Der Notar holt bei Ihrer Bank die Löschungsbewilligung für die Grundschuld ein. Der Käufer zahlt den abzulösenden Betrag direkt an Ihre Bank, den Rest an Sie. Fragen Sie die Bank früh nach der voraussichtlichen Höhe der Vorfälligkeitsentschädigung – sie gehört in Ihre Verkaufsrechnung.',
            },
            {
              kind: 'notice',
              label: 'Hinweis',
              text: 'Allgemeine Orientierung; ersetzt keine Finanz- oder Rechtsberatung. Lassen Sie die Berechnung Ihrer Bank im Zweifel prüfen.',
            },
          ],
        },
      ],
      faq: [
        {
          question: 'Darf ich mein Haus trotz laufendem Kredit verkaufen?',
          answer:
            'Ja. Der Kredit wird aus dem Kaufpreis abgelöst; bei laufender Zinsbindung kann eine Vorfälligkeitsentschädigung anfallen.',
        },
        {
          question: 'Wann entfällt die Vorfälligkeitsentschädigung?',
          answer:
            'Zum Beispiel zehn Jahre nach vollständiger Auszahlung, bei variablen Darlehen oder zum Ende der Zinsbindung.',
        },
        {
          question: 'Wie hoch ist die Vorfälligkeitsentschädigung?',
          answer:
            'Das hängt von Restschuld, restlicher Zinsbindung und Zinsunterschied ab. Ihre Bank nennt Ihnen den konkreten Betrag.',
        },
        {
          question: 'Kann der Käufer meinen Kredit übernehmen?',
          answer: 'Ja, wenn die Bank zustimmt und der Käufer die nötige Bonität hat.',
        },
      ],
      related: [
        { label: 'Ablauf beim Immobilienverkauf', href: '/sales-process' },
        { label: 'Notartermin und Kaufvertrag', href: '/notary-appointment' },
        { label: 'Immobilie verkaufen bei Scheidung', href: '/sell-in-divorce' },
      ],
      cta: {
        title: 'Den Verkauf richtig durchrechnen',
        text: 'Wir nennen Ihnen die realistische Preisspanne, damit Sie Kaufpreis, Restschuld und Vorfälligkeitsentschädigung gegenüberstellen können.',
      },
    },
    en: {
      shortTitle: 'Early repayment penalty',
      title: 'Early repayment penalty: selling a house with an outstanding mortgage',
      metaTitle: 'Early repayment penalty – selling with a mortgage | Immonation',
      metaDescription:
        'Selling a house despite an outstanding mortgage: when the bank may charge an early repayment penalty, when not, how it is calculated and how to avoid it.',
      lede: 'A property with an outstanding mortgage can be sold at any time – the loan is repaid from the purchase price. If the fixed-rate period is still running, the bank may charge an early repayment penalty for this. Ten years after full disbursement, with variable-rate loans or with alternatives such as a collateral swap, it can often be avoided.',
      teaser: 'Selling with an outstanding mortgage',
      sections: [
        {
          id: 'was-ist-das',
          heading: 'What is an early repayment penalty?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Anyone who repays a fixed-rate loan early deprives the bank of the agreed interest. Selling the property gives you a right to terminate early (Section 490(2) BGB), but the bank may demand compensation for this – the early repayment penalty.',
            },
          ],
        },
        {
          id: 'wann-nicht',
          heading: 'When is no early repayment penalty due?',
          blocks: [
            {
              kind: 'list',
              items: [
                'Ten years after full disbursement: the loan can be terminated with six months’ notice without compensation (Section 489(1) No. 2 BGB) – even with a longer fixed-rate period.',
                'Variable-rate loans: can be terminated at any time with three months’ notice.',
                'End of the fixed-rate period: the loan can be repaid without compensation when the fixed period expires.',
                'Insufficient contract information: for consumer real estate loans, the claim may lapse if the contract lacks sufficient information on the calculation (Section 502 BGB) – worth checking.',
              ],
            },
          ],
        },
        {
          id: 'berechnung',
          heading: 'How is the early repayment penalty calculated?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'The bank calculates its interest loss from the lost margin and the difference between the contract rate and the rate at which it can reinvest the money today. Saved administrative and risk costs are deducted. The higher the outstanding balance, the longer the remaining fixed-rate period and the larger the gap to current interest rates, the higher the penalty.',
            },
          ],
        },
        {
          id: 'vermeiden',
          heading: 'How can the early repayment penalty be avoided or reduced?',
          blocks: [
            {
              kind: 'table',
              caption: 'Ways to avoid or reduce the early repayment penalty',
              head: ['Route', 'How it works', 'Requirement'],
              rows: [
                [
                  'Ten-year termination',
                  'Terminate ten years after disbursement',
                  'the timing of the sale fits',
                ],
                [
                  'Collateral swap',
                  'The loan is transferred to a new property',
                  'bank consent, sufficient value',
                ],
                [
                  'Takeover by the buyer',
                  'The buyer takes over the existing loan',
                  'bank consent, buyer’s creditworthiness',
                ],
                [
                  'Special repayments',
                  'Use agreed special repayments before the redemption',
                  'special repayment right in the contract',
                ],
              ],
            },
          ],
        },
        {
          id: 'ablauf',
          heading: 'How does the redemption work in a sale?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'The notary obtains the release of the land charge from your bank. The buyer pays the amount to be redeemed directly to your bank and the rest to you. Ask your bank early for the expected amount of the early repayment penalty – it belongs in your sales calculation.',
            },
            {
              kind: 'notice',
              label: 'Note',
              text: 'General guidance; does not replace financial or legal advice. If in doubt, have your bank’s calculation checked.',
            },
          ],
        },
      ],
      faq: [
        {
          question: 'May I sell my house despite an outstanding mortgage?',
          answer:
            'Yes. The loan is repaid from the purchase price; an early repayment penalty may apply during the fixed-rate period.',
        },
        {
          question: 'When does the early repayment penalty not apply?',
          answer:
            'For example ten years after full disbursement, with variable-rate loans or at the end of the fixed-rate period.',
        },
        {
          question: 'How high is the early repayment penalty?',
          answer:
            'That depends on the outstanding balance, the remaining fixed-rate period and the interest difference. Your bank will give you the exact amount.',
        },
        {
          question: 'Can the buyer take over my loan?',
          answer: 'Yes, if the bank agrees and the buyer is sufficiently creditworthy.',
        },
      ],
      related: [
        { label: 'The property sales process', href: '/sales-process' },
        { label: 'Notary appointment and purchase contract', href: '/notary-appointment' },
        { label: 'Selling property in a divorce', href: '/sell-in-divorce' },
      ],
      cta: {
        title: 'Calculating the sale properly',
        text: 'We give you the realistic price range so that you can set purchase price, outstanding balance and early repayment penalty against each other.',
      },
    },
  },
}
