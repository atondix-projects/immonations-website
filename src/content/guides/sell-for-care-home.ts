import type { GuideDefinition } from './types'

/**
 * „Meine Situation" 03 · Alter & Pflege (Umsetzungsvorlage, Stand 07.10.2026). Ersetzt die
 * frühere Situationsseite `/de/nische/alter-pflege`, die per 301 hierher weiterleitet
 * (`next.config.ts`).
 */
export const SELL_FOR_CARE_HOME: GuideDefinition = {
  id: 'sell-for-care-home',
  internal: '/sell-for-care-home',
  updated: '2026-10-07',
  keywords: [
    'Haus verkaufen für Pflegeheim',
    'Immobilie verkaufen Pflegeheim',
    'Immobilie verkaufen im Alter',
    'Vorsorgevollmacht Immobilie verkaufen',
    'Betreuungsgericht Immobilienverkauf',
  ],
  copy: {
    de: {
      shortTitle: 'Verkauf im Alter & bei Pflege',
      title: 'Immobilie verkaufen im Alter oder für die Pflege',
      metaTitle: 'Haus verkaufen für Pflegeheim – Ablauf, Kosten, Fristen | Immonation Nürnberg',
      metaDescription:
        'Immobilie verkaufen, um das Pflegeheim zu finanzieren: Was Angehörige wissen müssen – Vollmacht, Betreuungsgericht, Sozialamt, Steuern. Einfühlsam begleitet in Nürnberg und Region.',
      lede: 'Wenn ein Umzug ins Pflegeheim oder in eine kleinere, barrierearme Wohnung ansteht, muss oft schnell eine Entscheidung über das Haus fallen. Meist kümmern sich Kinder oder Angehörige darum – neben Job und eigener Familie. Wir nehmen Ihnen den Verkauf ab und behalten dabei die Gefühle aller Beteiligten im Blick.',
      teaser: 'Vollmacht, Betreuungsgericht, Sozialamt und Steuern',
      sections: [
        {
          id: 'wer-darf-verkaufen',
          heading: 'Wer darf verkaufen?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Ohne gültige Vollmacht kann ein Betreuungsverfahren Wochen bis Monate dauern. Wir planen den Verkauf so, dass Bewertung und Käufersuche parallel laufen.',
            },
            {
              kind: 'table',
              caption: 'Wer verkaufen darf und was dafür nötig ist',
              head: ['Situation', 'Wer verkauft', 'Was nötig ist'],
              rows: [
                [
                  'Eigentümer ist geschäftsfähig',
                  'Eigentümer selbst',
                  'Unterschrift beim Notar, auf Wunsch begleitet',
                ],
                [
                  'Vorsorgevollmacht liegt vor',
                  'Bevollmächtigte Person',
                  'Vollmacht mindestens notariell beglaubigt, sonst akzeptiert das Grundbuchamt sie nicht',
                ],
                [
                  'Keine Vollmacht, Eigentümer nicht mehr entscheidungsfähig',
                  'Gerichtlich bestellter Betreuer',
                  'Genehmigung des Betreuungsgerichts zum Verkauf',
                ],
              ],
            },
          ],
        },
        {
          id: 'pflegekosten-sozialamt-steuern',
          heading: 'Pflegekosten, Sozialamt und Steuern',
          blocks: [
            {
              kind: 'list',
              items: [
                'Pflegeheimkosten übersteigen oft die Rente. Das Sozialamt verlangt in der Regel, dass vorhandenes Vermögen – auch eine Immobilie – zuerst eingesetzt wird.',
                'Kinder werden zum Elternunterhalt erst ab einem Jahresbruttoeinkommen von mehr als 100.000 € herangezogen.',
                'Spekulationssteuer: Bei selbstgenutzten Immobilien fällt sie nicht an, wenn sie im Verkaufsjahr und den beiden Vorjahren selbst bewohnt wurden – sonst gilt die Zehnjahresfrist. Lassen Sie den Zeitpunkt steuerlich prüfen.',
                'Rechtliche und steuerliche Fragen klären wir gemeinsam mit Notar, Steuerberater oder Betreuungsgericht – wir sind Ihr Verkaufspartner.',
              ],
            },
          ],
        },
        {
          id: 'so-entlasten-wir-familien',
          heading: 'So entlasten wir Familien',
          blocks: [
            {
              kind: 'steps',
              items: [
                'Gespräch mit allen Beteiligten, gern vor Ort oder per Video für Angehörige, die weiter weg wohnen',
                'Bewertung und Beschaffung aller Unterlagen – auch aus Ordnern, die seit Jahrzehnten niemand angefasst hat',
                'Auf Wunsch Kontakte für Haushaltsauflösung und Entrümpelung',
                'Vermarktung mit Video und 360°-Rundgang, damit nicht jede Besichtigung vor Ort sein muss',
                'Abwicklung bis zum Notar und zur Schlüsselübergabe',
              ],
            },
          ],
        },
        {
          id: 'bleiben-oder-verkaufen',
          heading: 'Bleiben oder verkaufen?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Nicht jede Situation erfordert sofort einen Verkauf. Manchmal ist eine Vermietung oder eine Verrentung sinnvoller. Wir zeigen ehrlich, welcher Weg sich rechnet – auch wenn das bedeutet, dass wir (noch) nicht verkaufen.',
            },
          ],
        },
      ],
      faq: [
        {
          question: 'Muss das Haus verkauft werden, wenn die Mutter ins Pflegeheim kommt?',
          answer:
            'Nicht zwingend. Reichen Rente und Pflegeversicherung nicht und wird Sozialhilfe beantragt, verlangt das Sozialamt aber meist den Einsatz der Immobilie.',
        },
        {
          question: 'Reicht eine handschriftliche Vollmacht?',
          answer:
            'Für den Verkauf einer Immobilie in der Regel nicht. Das Grundbuchamt verlangt eine mindestens notariell beglaubigte Vollmacht.',
        },
        {
          question: 'Wie lange dauert die Genehmigung durch das Betreuungsgericht?',
          answer:
            'Das ist unterschiedlich; rechnen Sie mit mehreren Wochen. Wir bereiten Unterlagen und Käufer parallel vor.',
        },
        {
          question: 'Können wir verkaufen, bevor das Haus ausgeräumt ist?',
          answer:
            'Ja. Viele Käufer kaufen auch möblierte Häuser; die Räumung kann vertraglich geregelt werden.',
        },
        {
          question: 'Wohnen die Eltern bis zum Umzug weiter im Haus?',
          answer: 'Ja, der Übergabetermin wird an den Umzug angepasst.',
        },
      ],
      related: [
        { label: 'Vollmacht', href: '/sell-with-power-of-attorney' },
        { label: 'Immobilienverrentung', href: '/property-annuity' },
        { label: 'Erbimmobilie verkaufen', href: '/sell-inherited-property' },
        { label: 'Kostenlose Bewertung', href: '/property-valuation' },
      ],
      cta: {
        title: 'Ihre Situation in Ruhe besprechen',
        text: 'Kostenlos, einfühlsam und ohne Verkaufsdruck.',
        primaryLabel: 'Kostenlose Bewertung starten',
      },
    },
    en: {
      shortTitle: 'Selling in old age or for care',
      title: 'Selling property in old age or to pay for care',
      metaTitle:
        'Selling a house for a care home – process, costs, deadlines | Immonation Nuremberg',
      metaDescription:
        'Selling property to pay for a care home: what relatives need to know – power of attorney, guardianship court, social welfare office, taxes. Sensitive support in Nuremberg and the region.',
      lede: 'When a move into a care home or into a smaller, barrier-free flat is coming up, a decision about the house often has to be made quickly. Usually children or relatives take care of it – alongside their job and their own family. We take the sale off your hands and keep everyone’s feelings in mind along the way.',
      teaser: 'Power of attorney, guardianship court, social welfare office and taxes',
      sections: [
        {
          id: 'wer-darf-verkaufen',
          heading: 'Who may sell?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Without a valid power of attorney, guardianship proceedings can take weeks to months. We plan the sale so that the valuation and the search for a buyer run in parallel.',
            },
            {
              kind: 'table',
              caption: 'Who may sell and what is required',
              head: ['Situation', 'Who sells', 'What is required'],
              rows: [
                [
                  'The owner has legal capacity',
                  'The owner personally',
                  'Signature at the notary, accompanied on request',
                ],
                [
                  'A lasting power of attorney exists',
                  'The authorised person',
                  'The power of attorney must at least be notarially certified, otherwise the land registry will not accept it',
                ],
                [
                  'No power of attorney, the owner can no longer make decisions',
                  'A court-appointed legal guardian',
                  'Approval of the sale by the guardianship court',
                ],
              ],
            },
          ],
        },
        {
          id: 'pflegekosten-sozialamt-steuern',
          heading: 'Care costs, the social welfare office and taxes',
          blocks: [
            {
              kind: 'list',
              items: [
                'Care home costs often exceed the pension. The social welfare office generally requires existing assets – including a property – to be used first.',
                'Children are only required to pay parental maintenance once their gross annual income exceeds €100,000.',
                'Speculation tax: for owner-occupied property it does not apply if the owner lived in it in the year of sale and the two preceding years – otherwise the ten-year period applies. Have the timing checked by a tax adviser.',
                'We clarify legal and tax questions together with the notary, a tax adviser or the guardianship court – we are your sales partner.',
              ],
            },
          ],
        },
        {
          id: 'so-entlasten-wir-familien',
          heading: 'How we take the load off families',
          blocks: [
            {
              kind: 'steps',
              items: [
                'A conversation with everyone involved, in person or by video for relatives who live further away',
                'Valuation and gathering of all documents – including from folders nobody has touched for decades',
                'On request, contacts for household clearance and decluttering',
                'Marketing with video and a 360° tour, so that not every viewing has to take place on site',
                'Handling everything through to the notary and the key handover',
              ],
            },
          ],
        },
        {
          id: 'bleiben-oder-verkaufen',
          heading: 'Keep or sell?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Not every situation calls for an immediate sale. Sometimes letting the property or a property annuity makes more sense. We show you honestly which route pays off – even if that means we do not sell (yet).',
            },
          ],
        },
      ],
      faq: [
        {
          question: 'Does the house have to be sold when my mother moves into a care home?',
          answer:
            'Not necessarily. But if the pension and long-term care insurance are not enough and social assistance is applied for, the social welfare office usually requires the property to be used.',
        },
        {
          question: 'Is a handwritten power of attorney enough?',
          answer:
            'As a rule, not for the sale of a property. The land registry requires a power of attorney that is at least notarially certified.',
        },
        {
          question: 'How long does approval by the guardianship court take?',
          answer:
            'It varies; expect several weeks. We prepare the documents and buyers in parallel.',
        },
        {
          question: 'Can we sell before the house has been cleared?',
          answer:
            'Yes. Many buyers also buy furnished houses; the clearance can be agreed in the contract.',
        },
        {
          question: 'Can the parents keep living in the house until they move?',
          answer: 'Yes, the handover date is adjusted to the move.',
        },
      ],
      related: [
        { label: 'Power of attorney', href: '/sell-with-power-of-attorney' },
        { label: 'Property annuity', href: '/property-annuity' },
        { label: 'Selling an inherited property', href: '/sell-inherited-property' },
        { label: 'Free valuation', href: '/property-valuation' },
      ],
      cta: {
        title: 'Discuss your situation calmly',
        text: 'Free, sensitive, and without sales pressure.',
        primaryLabel: 'Start a free valuation',
      },
    },
  },
}
