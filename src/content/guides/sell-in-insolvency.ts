import type { GuideDefinition } from './types'

/**
 * „Meine Situation" 01 · Insolvenz (Umsetzungsvorlage, Stand 07.10.2026). Ersetzt die frühere
 * Situationsseite `/de/nische/insolvenz`, die per 301 hierher weiterleitet (`next.config.ts`).
 */
export const SELL_IN_INSOLVENCY: GuideDefinition = {
  id: 'sell-in-insolvency',
  internal: '/sell-in-insolvency',
  updated: '2026-10-07',
  keywords: [
    'Immobilie verkaufen Insolvenz',
    'freihändiger Verkauf Insolvenz',
    'Zwangsversteigerung vermeiden',
    'Insolvenzverwalter Immobilie verkaufen',
  ],
  copy: {
    de: {
      shortTitle: 'Verkauf bei Insolvenz',
      title: 'Immobilie verkaufen bei Insolvenz',
      metaTitle:
        'Immobilie verkaufen bei Insolvenz – freihändig statt Zwangsversteigerung | Immonation',
      metaDescription:
        'Immobilie in der Insolvenz verkaufen: Wie ein freihändiger Verkauf mit Insolvenzverwalter und Gläubigern gelingt – diskret, marktgerecht und meist deutlich über dem Versteigerungserlös.',
      lede: 'Eine Insolvenz ist belastend genug. Wenn eine Immobilie dazugehört, entscheidet der Verkaufsweg darüber, wie viel für Gläubiger, Schuldner und Familie übrig bleibt. Ein freihändiger Verkauf über einen erfahrenen Makler erzielt in aller Regel deutlich mehr als eine Zwangsversteigerung – und läuft diskreter ab.',
      teaser: 'Freihändig statt Zwangsversteigerung',
      sections: [
        {
          id: 'wer-darf-verkaufen',
          heading: 'Wer darf die Immobilie in der Insolvenz verkaufen?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Mit Eröffnung des Insolvenzverfahrens geht die Verfügungsbefugnis über das Vermögen auf den Insolvenzverwalter über. Er entscheidet, ob die Immobilie verwertet wird und auf welchem Weg. Ist das Objekt mit Grundschulden belastet, müssen zusätzlich die Grundpfandgläubiger – meist Banken – einem freihändigen Verkauf zustimmen und ihre Rechte gegen Zahlung löschen lassen.',
            },
            {
              kind: 'paragraph',
              text: 'Wir arbeiten deshalb von Anfang an mit allen Beteiligten zusammen: Eigentümer, Insolvenzverwalter und finanzierenden Banken. Jeder erhält eine nachvollziehbare Bewertung und einen klaren Zeitplan.',
            },
          ],
        },
        {
          id: 'freihaendig-oder-versteigerung',
          heading: 'Freihändiger Verkauf oder Zwangsversteigerung?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Für alle Beteiligten ist der freihändige Verkauf meist der bessere Weg: Gläubiger erhalten mehr, der Schuldner reduziert seine Restschuld, und Nachbarn oder Arbeitgeber erfahren nichts davon.',
            },
            {
              kind: 'table',
              caption: 'Freihändiger Verkauf und Zwangsversteigerung im Vergleich',
              head: ['', 'Freihändiger Verkauf', 'Zwangsversteigerung'],
              tones: [null, 'pro', 'con'],
              rows: [
                [
                  'Erlös',
                  'Marktpreis durch gezielte Käuferansprache',
                  'Oft deutlich unter Marktwert',
                ],
                ['Dauer', 'Meist wenige Monate', 'Häufig deutlich länger, abhängig vom Gericht'],
                [
                  'Diskretion',
                  'Auf Wunsch ohne öffentliches Inserat',
                  'Öffentliche Bekanntmachung mit Adresse',
                ],
                ['Kosten', 'Maklerprovision, Notar', 'Gerichts- und Gutachterkosten'],
                [
                  'Kontrolle',
                  'Beteiligte stimmen Käufer und Preis ab',
                  'Zuschlag an den Meistbietenden',
                ],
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
                'Vertrauliches Erstgespräch und Sichtung der Unterlagen (Grundbuch, Darlehen, Schreiben des Verwalters)',
                'Marktgerechte Bewertung als Entscheidungsgrundlage für Verwalter und Banken',
                'Abstimmung von Mindestpreis, Zeitplan und Vermarktungsweg mit allen Beteiligten',
                'Diskrete Vermarktung, bevorzugt über vorgemerkte Suchkunden',
                'Prüfung der Käuferfinanzierung vor jeder Besichtigung',
                'Begleitung bis zum Notartermin und zur Löschung der Grundschulden',
              ],
            },
          ],
        },
        {
          id: 'was-jetzt-tun',
          heading: 'Was Eigentümer jetzt tun sollten',
          blocks: [
            {
              kind: 'list',
              items: [
                'Früh handeln: Je eher ein Verkauf vorbereitet wird, desto größer der Spielraum.',
                'Unterlagen bereithalten: Grundbuchauszug, Darlehensverträge, Energieausweis, Grundrisse.',
                'Nichts im Alleingang unterschreiben: Verkäufe ohne Zustimmung des Verwalters sind unwirksam.',
                'Rechtliche Fragen mit Insolvenzverwalter, Schuldnerberatung oder Anwalt klären – wir sind Ihr Verkaufspartner, keine Rechtsberatung.',
              ],
            },
          ],
        },
      ],
      faq: [
        {
          question: 'Darf ich meine Immobilie während der Insolvenz selbst verkaufen?',
          answer:
            'Nach Eröffnung des Verfahrens nicht ohne den Insolvenzverwalter. Er ist verfügungsbefugt; wir stimmen den Verkauf direkt mit ihm ab.',
        },
        {
          question: 'Erziele ich freihändig wirklich mehr als bei einer Versteigerung?',
          answer:
            'In aller Regel ja. Bei einer gezielten Vermarktung konkurrieren vorbereitete Käufer um das Objekt, während bei Versteigerungen häufig Abschläge entstehen.',
        },
        {
          question: 'Bleibt der Verkauf vertraulich?',
          answer:
            'Ja. Auf Wunsch vermarkten wir ohne öffentliches Inserat, direkt über geprüfte Suchkunden aus unserem Netzwerk.',
        },
        {
          question: 'Wer bezahlt den Makler?',
          answer:
            'Die Provision wird beim Verkauf aus dem Erlös bzw. vom Käufer getragen und vorab transparent mit allen Beteiligten abgestimmt.',
        },
        {
          question: 'Kann ich nach dem Verkauf in der Immobilie wohnen bleiben?',
          answer:
            'In Einzelfällen ist ein Verkauf an Kapitalanleger mit anschließendem Mietverhältnis möglich. Wir prüfen, ob das für Ihre Situation infrage kommt.',
        },
      ],
      related: [
        { label: 'Kostenlose Bewertung', href: '/property-valuation' },
        { label: 'Verkaufen bei Finanznot', href: '/sell-in-financial-distress' },
        { label: 'Diskret verkaufen über Suchkunden', href: '/buyer-search' },
        { label: 'Spekulationssteuer beim Immobilienverkauf', href: '/speculation-tax' },
      ],
      cta: {
        title: 'Ihre Situation vertraulich besprechen',
        text: 'Kostenlos, diskret und ohne Verkaufsdruck.',
        primaryLabel: 'Kostenlose Bewertung starten',
      },
    },
    en: {
      shortTitle: 'Selling in insolvency',
      title: 'Selling property in insolvency',
      metaTitle:
        'Selling property in insolvency – private sale instead of a forced auction | Immonation',
      metaDescription:
        'Selling property in insolvency: how a private sale with the insolvency administrator and creditors succeeds – discreet, at market value and usually well above the proceeds of an auction.',
      lede: 'Insolvency is stressful enough. If a property is part of it, the way it is sold determines how much is left for creditors, the debtor and the family. A private sale through an experienced estate agent as a rule achieves significantly more than a forced auction – and is more discreet.',
      teaser: 'A private sale instead of a forced auction',
      sections: [
        {
          id: 'wer-darf-verkaufen',
          heading: 'Who may sell the property in insolvency?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'When insolvency proceedings are opened, the power to dispose of the assets passes to the insolvency administrator. The administrator decides whether the property is realised and by which route. If the property is encumbered with land charges, the mortgage creditors – usually banks – must also agree to a private sale and have their rights deleted against payment.',
            },
            {
              kind: 'paragraph',
              text: 'That is why we work with everyone involved from the start: the owner, the insolvency administrator and the financing banks. Each of them receives a transparent valuation and a clear timeline.',
            },
          ],
        },
        {
          id: 'freihaendig-oder-versteigerung',
          heading: 'Private sale or forced auction?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'For everyone involved, a private sale is usually the better route: creditors receive more, the debtor reduces the remaining debt, and neighbours or employers learn nothing about it.',
            },
            {
              kind: 'table',
              caption: 'Private sale and forced auction compared',
              head: ['', 'Private sale', 'Forced auction'],
              tones: [null, 'pro', 'con'],
              rows: [
                [
                  'Proceeds',
                  'Market price through targeted buyer outreach',
                  'Often well below market value',
                ],
                [
                  'Duration',
                  'Usually a few months',
                  'Often considerably longer, depending on the court',
                ],
                [
                  'Discretion',
                  'On request without a public listing',
                  'Public announcement including the address',
                ],
                ['Costs', 'Agent’s commission, notary', 'Court and appraiser fees'],
                [
                  'Control',
                  'Those involved agree on buyer and price',
                  'The highest bidder is awarded the property',
                ],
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
                'Confidential initial consultation and review of the documents (land register, loans, letters from the administrator)',
                'Market-based valuation as a basis for decisions by the administrator and banks',
                'Agreement on minimum price, timeline and marketing route with everyone involved',
                'Discreet marketing, preferably to registered prospective buyers',
                'Check of the buyer’s financing before every viewing',
                'Support through to the notary appointment and the deletion of the land charges',
              ],
            },
          ],
        },
        {
          id: 'was-jetzt-tun',
          heading: 'What owners should do now',
          blocks: [
            {
              kind: 'list',
              items: [
                'Act early: the sooner a sale is prepared, the more room for manoeuvre there is.',
                'Have documents ready: land register extract, loan agreements, energy certificate, floor plans.',
                'Do not sign anything on your own: sales without the administrator’s consent are invalid.',
                'Clarify legal questions with the insolvency administrator, a debt counselling service or a lawyer – we are your sales partner, not legal advisers.',
              ],
            },
          ],
        },
      ],
      faq: [
        {
          question: 'May I sell my property myself during insolvency?',
          answer:
            'Once proceedings have been opened, not without the insolvency administrator. The administrator has the power of disposal; we coordinate the sale directly with them.',
        },
        {
          question: 'Do I really achieve more in a private sale than at an auction?',
          answer:
            'As a rule, yes. With targeted marketing, prepared buyers compete for the property, whereas auctions often result in discounts.',
        },
        {
          question: 'Does the sale remain confidential?',
          answer:
            'Yes. On request we market without a public listing, directly to vetted prospective buyers from our network.',
        },
        {
          question: 'Who pays the estate agent?',
          answer:
            'The commission is paid out of the proceeds of the sale or by the buyer, and is agreed transparently with everyone involved in advance.',
        },
        {
          question: 'Can I stay in the property after the sale?',
          answer:
            'In individual cases, a sale to an investor followed by a tenancy is possible. We check whether this is an option for your situation.',
        },
      ],
      related: [
        { label: 'Free valuation', href: '/property-valuation' },
        { label: 'Selling under financial pressure', href: '/sell-in-financial-distress' },
        { label: 'Selling discreetly to registered buyers', href: '/buyer-search' },
        { label: 'Speculation tax when selling property', href: '/speculation-tax' },
      ],
      cta: {
        title: 'Discuss your situation confidentially',
        text: 'Free, discreet, and without sales pressure.',
        primaryLabel: 'Start a free valuation',
      },
    },
  },
}
