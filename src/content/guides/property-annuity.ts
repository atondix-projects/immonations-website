import type { GuideDefinition } from './types'

/**
 * „Meine Situation" 02 · Immobilienverrentung (Umsetzungsvorlage, Stand 07.10.2026). Ersetzt
 * die frühere Situationsseite `/de/nische/verrentung`, die per 301 hierher weiterleitet
 * (`next.config.ts`).
 */
export const PROPERTY_ANNUITY: GuideDefinition = {
  id: 'property-annuity',
  internal: '/property-annuity',
  updated: '2026-10-07',
  keywords: [
    'Immobilienverrentung Nürnberg',
    'Immobilie verrenten',
    'Leibrente Immobilie',
    'Verkauf mit Nießbrauch',
    'Teilverkauf Immobilie',
  ],
  copy: {
    de: {
      shortTitle: 'Immobilienverrentung',
      title: 'Immobilienverrentung: im Eigenheim wohnen bleiben und Kapital freisetzen',
      metaTitle:
        'Immobilienverrentung Nürnberg – Leibrente, Nießbrauch, Teilverkauf im Vergleich | Immonation',
      metaDescription:
        'Immobilie verrenten in Nürnberg, Fürth und Erlangen: Leibrente, Nießbrauch, Verkauf mit Wohnrecht oder Teilverkauf – alle Modelle ehrlich verglichen, mit unabhängiger Bewertung.',
      lede: 'Viele Eigentümer im Ruhestand haben ihr Vermögen in der eigenen Immobilie gebunden. Eine Verrentung macht dieses Kapital nutzbar, ohne dass Sie ausziehen müssen. Welches Modell passt, hängt von Ihren Zielen ab – Rente, Einmalbetrag, Erben oder Flexibilität.',
      teaser: 'Leibrente, Nießbrauch, Teilverkauf im Vergleich',
      sections: [
        {
          id: 'modelle',
          heading: 'Die Modelle im Überblick',
          blocks: [
            {
              kind: 'table',
              caption: 'Modelle der Immobilienverrentung im Überblick',
              head: ['Modell', 'So funktioniert es', 'Geeignet für'],
              rows: [
                [
                  'Leibrente mit Wohnrecht',
                  'Verkauf der Immobilie, lebenslanges Wohnrecht und monatliche Rente',
                  'Wer regelmäßige Zusatzeinnahmen sucht',
                ],
                [
                  'Verkauf mit Nießbrauch',
                  'Verkauf, Sie behalten Wohn- und Nutzungsrecht inklusive Vermietung',
                  'Wer flexibel bleiben will',
                ],
                [
                  'Einmalzahlung mit Wohnrecht',
                  'Kaufpreis abzüglich Wert des Wohnrechts als Einmalbetrag',
                  'Wer Kapital für Pflege, Kinder oder Modernisierung braucht',
                ],
                [
                  'Teilverkauf',
                  'Verkauf eines Anteils, Nutzungsentgelt für den verkauften Teil',
                  'Wer Eigentümer bleiben möchte – Kosten genau prüfen',
                ],
                [
                  'Verkauf und Umzug',
                  'Klassischer Verkauf, Umzug in kleinere Wohnung',
                  'Wer ohnehin verkleinern möchte',
                ],
              ],
            },
          ],
        },
        {
          id: 'worauf-es-ankommt',
          heading: 'Worauf es bei der Verrentung ankommt',
          blocks: [
            {
              kind: 'list',
              items: [
                'Der Verkehrswert ist die Basis jeder Rechnung – lassen Sie ihn unabhängig ermitteln, bevor Sie Angebote vergleichen.',
                'Wohnrecht und Nießbrauch werden nach Lebenserwartung bewertet; je jünger, desto höher ihr Wert und desto geringer die Auszahlung.',
                'Beim Teilverkauf entstehen laufende Nutzungsentgelte; die Gesamtkosten über 10 bis 20 Jahre sollten Sie mit der Leibrente vergleichen.',
                'Instandhaltung: Klären Sie vertraglich, wer Dach, Heizung und Fassade bezahlt.',
                'Erben einbinden: Ein offenes Gespräch mit Kindern verhindert spätere Konflikte.',
              ],
            },
          ],
        },
        {
          id: 'unsere-rolle',
          heading: 'Unsere Rolle',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Wir sind unabhängig und an keinen Verrentungsanbieter gebunden. Wir ermitteln den realistischen Marktwert Ihrer Immobilie, zeigen Ihnen die Modelle mit Ihren eigenen Zahlen und finden – wenn ein Verkauf mit Wohnrecht oder Nießbrauch der richtige Weg ist – den passenden Käufer. Notar, Steuerberater und auf Wunsch Ihre Familie beziehen wir von Anfang an ein.',
            },
          ],
        },
      ],
      faq: [
        {
          question: 'Muss ich bei einer Verrentung ausziehen?',
          answer:
            'Nein. Bei Leibrente, Nießbrauch und Verkauf mit Wohnrecht wohnen Sie lebenslang bzw. für die vereinbarte Zeit weiter in Ihrer Immobilie; das Recht wird im Grundbuch abgesichert.',
        },
        {
          question: 'Welches Modell bringt am meisten?',
          answer:
            'Das hängt von Alter, Gesundheit, Kapitalbedarf und Erbwünschen ab. Wir rechnen die Varianten mit Ihrem Marktwert durch.',
        },
        {
          question: 'Was passiert, wenn ich ins Pflegeheim muss?',
          answer:
            'Das regelt der Vertrag. Beim Nießbrauch können Sie die Immobilie zum Beispiel vermieten und die Miete nutzen.',
        },
        {
          question: 'Ist der Teilverkauf eine gute Alternative?',
          answer:
            'Er kann passen, verursacht aber dauerhafte Nutzungsentgelte. Lassen Sie die Gesamtkosten unabhängig prüfen.',
        },
        {
          question: 'Wie lange dauert eine Verrentung?',
          answer:
            'Von der Bewertung bis zum Notartermin meist einige Wochen bis wenige Monate – je nach Modell und Käufer.',
        },
      ],
      related: [
        { label: 'Kostenlose Bewertung', href: '/property-valuation' },
        {
          label: 'Alter & Pflege',
          href: '/sell-for-care-home',
        },
        { label: 'Erbimmobilie verkaufen', href: '/sell-inherited-property' },
        { label: 'Vollmacht', href: '/sell-with-power-of-attorney' },
      ],
      cta: {
        title: 'Die Modelle mit Ihren eigenen Zahlen',
        text: 'Kostenlos, unabhängig und ohne Verkaufsdruck.',
        primaryLabel: 'Kostenlose Bewertung starten',
      },
    },
    en: {
      shortTitle: 'Property annuity',
      title: 'Property annuity: stay in your own home and release capital',
      metaTitle:
        'Property annuity in Nuremberg – life annuity, usufruct and partial sale compared | Immonation',
      metaDescription:
        'Turning your property into an annuity in Nuremberg, Fürth and Erlangen: life annuity, usufruct, sale with a right of residence or partial sale – all models compared honestly, with an independent valuation.',
      lede: 'Many owners in retirement have their wealth tied up in their own property. An annuity model makes this capital usable without you having to move out. Which model is right depends on your goals – a pension, a lump sum, your heirs or flexibility.',
      teaser: 'Life annuity, usufruct and partial sale compared',
      sections: [
        {
          id: 'modelle',
          heading: 'The models at a glance',
          blocks: [
            {
              kind: 'table',
              caption: 'Property annuity models at a glance',
              head: ['Model', 'How it works', 'Suitable for'],
              rows: [
                [
                  'Life annuity with a right of residence',
                  'Sale of the property, a lifelong right of residence and a monthly annuity',
                  'Those looking for regular additional income',
                ],
                [
                  'Sale with usufruct',
                  'Sale; you keep the right to live in and use the property, including letting it',
                  'Those who want to stay flexible',
                ],
                [
                  'Lump sum with a right of residence',
                  'Purchase price minus the value of the right of residence, paid as a lump sum',
                  'Those who need capital for care, their children or modernisation',
                ],
                [
                  'Partial sale',
                  'Sale of a share, usage fee for the share sold',
                  'Those who want to remain owners – check the costs carefully',
                ],
                [
                  'Sale and move',
                  'Conventional sale, move to a smaller flat',
                  'Those who want to downsize anyway',
                ],
              ],
            },
          ],
        },
        {
          id: 'worauf-es-ankommt',
          heading: 'What matters with a property annuity',
          blocks: [
            {
              kind: 'list',
              items: [
                'The market value is the basis of every calculation – have it determined independently before you compare offers.',
                'A right of residence and a usufruct are valued according to life expectancy; the younger you are, the higher their value and the lower the payout.',
                'A partial sale involves ongoing usage fees; you should compare the total costs over 10 to 20 years with those of a life annuity.',
                'Maintenance: settle in the contract who pays for the roof, heating and façade.',
                'Involve your heirs: an open conversation with your children prevents conflicts later on.',
              ],
            },
          ],
        },
        {
          id: 'unsere-rolle',
          heading: 'Our role',
          blocks: [
            {
              kind: 'paragraph',
              text: 'We are independent and not tied to any annuity provider. We determine the realistic market value of your property, show you the models with your own figures and – if a sale with a right of residence or usufruct is the right route – find the right buyer. We involve the notary, the tax adviser and, if you wish, your family from the start.',
            },
          ],
        },
      ],
      faq: [
        {
          question: 'Do I have to move out with a property annuity?',
          answer:
            'No. With a life annuity, a usufruct and a sale with a right of residence, you continue to live in your property for life or for the agreed period; the right is secured in the land register.',
        },
        {
          question: 'Which model yields the most?',
          answer:
            'That depends on age, health, capital requirements and wishes regarding inheritance. We calculate the options using your market value.',
        },
        {
          question: 'What happens if I have to move into a care home?',
          answer:
            'The contract governs this. With a usufruct, for example, you can let the property and use the rent.',
        },
        {
          question: 'Is a partial sale a good alternative?',
          answer:
            'It can be a good fit, but it causes permanent usage fees. Have the total costs checked independently.',
        },
        {
          question: 'How long does a property annuity take?',
          answer:
            'From the valuation to the notary appointment, usually a few weeks to a few months – depending on the model and the buyer.',
        },
      ],
      related: [
        { label: 'Free valuation', href: '/property-valuation' },
        {
          label: 'Ageing & care',
          href: '/sell-for-care-home',
        },
        { label: 'Selling an inherited property', href: '/sell-inherited-property' },
        { label: 'Power of attorney', href: '/sell-with-power-of-attorney' },
      ],
      cta: {
        title: 'The models with your own figures',
        text: 'Free, independent, and without sales pressure.',
        primaryLabel: 'Start a free valuation',
      },
    },
  },
}
