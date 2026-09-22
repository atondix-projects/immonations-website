import type { GuideDefinition } from './types'

export const SELL_INHERITED_PROPERTY: GuideDefinition = {
  id: 'sell-inherited-property',
  internal: '/sell-inherited-property',
  updated: '2026-09-22',
  keywords: [
    'Erbimmobilie verkaufen',
    'geerbtes Haus verkaufen',
    'Erbengemeinschaft Immobilie verkaufen',
    'Haus geerbt was tun',
  ],
  copy: {
    de: {
      shortTitle: 'Erbimmobilie verkaufen',
      title: 'Geerbte Immobilie verkaufen – was Erben und Erbengemeinschaften wissen müssen',
      metaTitle: 'Erbimmobilie verkaufen – Erbengemeinschaft, Erbschein, Steuern | Immonation',
      metaDescription:
        'Haus oder Wohnung geerbt? Erbnachweis, Grundbuch, Einigung in der Erbengemeinschaft, Spekulations- und Erbschaftsteuer – so verkaufen Sie eine Erbimmobilie.',
      lede: 'Eine geerbte Immobilie lässt sich verkaufen, sobald die Erben ihr Erbrecht nachweisen können – eine Eintragung im Grundbuch ist dafür nicht zwingend vorher nötig. Gehört die Immobilie mehreren Erben, müssen alle dem Verkauf zustimmen. Steuerlich zählen die Spekulationsfrist des Erblassers und, beim Familienheim, eine Zehnjahresfrist bei der Erbschaftsteuer.',
      teaser: 'Erbengemeinschaft, Erbschein, Steuern',
      sections: [
        {
          id: 'erste-schritte',
          heading: 'Haus geerbt – was ist zuerst zu tun?',
          blocks: [
            {
              kind: 'steps',
              items: [
                'Erbnachweis klären: Erbschein beim Nachlassgericht oder notarielles Testament mit Eröffnungsniederschrift',
                'Immobilie sichern: Versicherungen, laufende Kosten, Leerstand und Zustand prüfen',
                'Unterlagen zusammentragen: Grundbuchauszug, Pläne, Energieausweis, bei Wohnungen die WEG-Unterlagen',
                'In der Erbengemeinschaft klären: behalten, einen Erben auszahlen oder verkaufen',
                'Wert ermitteln lassen – als gemeinsame Grundlage für alle Erben',
              ],
            },
          ],
        },
        {
          id: 'grundbuch',
          heading: 'Müssen die Erben erst ins Grundbuch?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Nicht zwingend. Verkaufen die Erben, müssen sie nach § 40 Grundbuchordnung nicht vorher selbst eingetragen werden; der Erbnachweis genügt. Wer die Immobilie behalten oder erst später verkaufen will, sollte das Grundbuch dennoch berichtigen lassen – innerhalb von zwei Jahren nach dem Erbfall ist das gebührenfrei.',
            },
          ],
        },
        {
          id: 'erbengemeinschaft',
          heading: 'Erbengemeinschaft: Alle müssen zustimmen',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Mehrere Erben bilden eine Erbengemeinschaft und können über die Immobilie nur gemeinsam verfügen (§ 2040 BGB). Für den Verkauf müssen deshalb alle den Kaufvertrag unterschreiben. Eine neutrale Bewertung hilft, sich auf einen Preis zu einigen, und verhindert, dass ein Erbe sich übervorteilt fühlt.',
            },
            {
              kind: 'table',
              caption: 'Möglichkeiten für eine Erbengemeinschaft',
              head: ['Weg', 'Was passiert', 'Zu bedenken'],
              rows: [
                [
                  'Gemeinsamer Verkauf',
                  'Alle verkaufen, der Erlös wird nach Erbquoten geteilt',
                  'Einigung auf Preis und Makler nötig',
                ],
                [
                  'Auszahlung',
                  'Ein Erbe übernimmt die Immobilie und zahlt die anderen aus',
                  'Finanzierung des übernehmenden Erben',
                ],
                [
                  'Teilungsversteigerung',
                  'Das Gericht versteigert die Immobilie auf Antrag eines Erben',
                  'letzter Ausweg, oft niedrigerer Erlös, lange Dauer',
                ],
              ],
            },
          ],
        },
        {
          id: 'spekulationssteuer',
          heading: 'Fällt beim Verkauf Spekulationssteuer an?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Die Erben übernehmen die Haltedauer des Erblassers. Hat er die Immobilie vor mehr als zehn Jahren gekauft, ist der Verkaufsgewinn steuerfrei. Liegt der Kauf weniger als zehn Jahre zurück, kann Spekulationssteuer anfallen – es sei denn, die Eigennutzungsausnahme greift.',
            },
            {
              kind: 'link',
              label: 'Spekulationssteuer und Erbfall im Detail',
              href: '/speculation-tax',
            },
          ],
        },
        {
          id: 'erbschaftsteuer',
          heading: 'Erbschaftsteuer: Achtung beim Familienheim',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Die Erbschaftsteuer richtet sich nach dem Wert des Erbes und dem Verwandtschaftsgrad; Kinder haben einen Freibetrag von 400.000 €, Ehegatten von 500.000 €. Wer das selbst genutzte Familienheim erbt, kann unter Voraussetzungen ganz von der Erbschaftsteuer befreit sein – aber nur, wenn er es zehn Jahre lang selbst bewohnt. Wer innerhalb dieser Frist verkauft, riskiert, dass die Befreiung rückwirkend entfällt.',
            },
            {
              kind: 'notice',
              label: 'Hinweis',
              text: 'Allgemeine Orientierung zu Erbrecht und Steuern; ersetzt keine Rechts- oder Steuerberatung. Klären Sie Ihren Fall mit einem Notar, Fachanwalt oder Steuerberater.',
            },
          ],
        },
      ],
      faq: [
        {
          question: 'Kann ich eine geerbte Immobilie sofort verkaufen?',
          answer:
            'Ja, sobald das Erbrecht nachgewiesen ist, etwa durch einen Erbschein. Eine vorherige Eintragung der Erben im Grundbuch ist nicht zwingend nötig.',
        },
        {
          question: 'Was passiert, wenn ein Erbe nicht verkaufen will?',
          answer:
            'Ohne Zustimmung aller Erben ist kein Verkauf möglich. Als Lösung kommen eine Auszahlung oder, als letzter Ausweg, eine Teilungsversteigerung in Frage.',
        },
        {
          question: 'Muss ich Spekulationssteuer zahlen?',
          answer:
            'Nur, wenn der Erblasser die Immobilie vor weniger als zehn Jahren gekauft hat und keine Eigennutzungsausnahme greift. Die Frist des Erblassers läuft für die Erben weiter.',
        },
        {
          question: 'Was kostet die Grundbuchberichtigung?',
          answer:
            'Innerhalb von zwei Jahren nach dem Erbfall ist die Berichtigung auf die Erben gebührenfrei.',
        },
      ],
      related: [
        { label: 'Spekulationssteuer beim Immobilienverkauf', href: '/speculation-tax' },
        { label: 'Immobilie richtig bewerten', href: '/valuation-methods' },
        { label: 'Unterlagen-Checkliste je Objektart', href: '/documents-checklist' },
      ],
      cta: {
        title: 'Eine gemeinsame Grundlage für alle Erben',
        text: 'Eine neutrale, kostenlose Bewertung vor Ort hilft der Erbengemeinschaft, sich auf den nächsten Schritt zu einigen.',
      },
    },
    en: {
      shortTitle: 'Selling an inherited property',
      title: 'Selling an inherited property – what heirs and communities of heirs need to know',
      metaTitle: 'Selling an inherited property – heirs, certificate, taxes | Immonation',
      metaDescription:
        'Inherited a house or flat? Proof of inheritance, the land register, agreement among heirs, speculation and inheritance tax – how to sell an inherited property.',
      lede: 'An inherited property can be sold as soon as the heirs can prove their right of inheritance – they do not necessarily have to be entered in the land register first. If the property belongs to several heirs, all of them must agree to the sale. For tax, the deceased’s holding period counts and, for the family home, a ten-year period under inheritance tax.',
      teaser: 'Heirs, certificate of inheritance, taxes',
      sections: [
        {
          id: 'erste-schritte',
          heading: 'Inherited a house – what comes first?',
          blocks: [
            {
              kind: 'steps',
              items: [
                'Clarify proof of inheritance: a certificate of inheritance from the probate court or a notarised will with the record of its opening',
                'Secure the property: check insurance, running costs, vacancy and condition',
                'Gather documents: land register extract, plans, energy certificate and, for flats, the owners’ association documents',
                'Decide within the community of heirs: keep, buy one heir out, or sell',
                'Have the value determined – as a common basis for all heirs',
              ],
            },
          ],
        },
        {
          id: 'grundbuch',
          heading: 'Do the heirs have to be entered in the land register first?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Not necessarily. If the heirs sell, they do not have to be registered themselves beforehand under Section 40 of the Land Register Code; proof of inheritance is enough. Anyone who wants to keep the property or sell later should still have the land register corrected – within two years of the death this is free of charge.',
            },
          ],
        },
        {
          id: 'erbengemeinschaft',
          heading: 'Community of heirs: everyone has to agree',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Several heirs form a community of heirs and can only dispose of the property jointly (Section 2040 BGB). For a sale, all of them therefore have to sign the purchase contract. A neutral valuation helps to agree on a price and prevents any heir from feeling short-changed.',
            },
            {
              kind: 'table',
              caption: 'Options for a community of heirs',
              head: ['Route', 'What happens', 'To consider'],
              rows: [
                [
                  'Joint sale',
                  'All sell, the proceeds are split by inheritance share',
                  'agreement on price and agent needed',
                ],
                [
                  'Buy-out',
                  'One heir takes over the property and pays the others',
                  'financing for the heir taking over',
                ],
                [
                  'Partition auction',
                  'The court auctions the property at one heir’s request',
                  'last resort, often lower proceeds, takes long',
                ],
              ],
            },
          ],
        },
        {
          id: 'spekulationssteuer',
          heading: 'Is speculation tax due on the sale?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'The heirs take over the deceased’s holding period. If they bought the property more than ten years ago, the gain is tax-free. If the purchase was less than ten years ago, speculation tax may be due – unless the owner-occupation exemption applies.',
            },
            {
              kind: 'link',
              label: 'Speculation tax and inheritance in detail',
              href: '/speculation-tax',
            },
          ],
        },
        {
          id: 'erbschaftsteuer',
          heading: 'Inheritance tax: take care with the family home',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Inheritance tax depends on the value of the estate and the degree of kinship; children have an allowance of €400,000, spouses €500,000. Anyone who inherits the owner-occupied family home may, under certain conditions, be fully exempt from inheritance tax – but only if they live in it themselves for ten years. Selling within that period risks losing the exemption retroactively.',
            },
            {
              kind: 'notice',
              label: 'Note',
              text: 'General guidance on inheritance law and tax; does not replace legal or tax advice. Clarify your case with a notary, specialist lawyer or tax adviser.',
            },
          ],
        },
      ],
      faq: [
        {
          question: 'Can I sell an inherited property straight away?',
          answer:
            'Yes, as soon as the right of inheritance is proven, for example by a certificate of inheritance. The heirs do not necessarily have to be entered in the land register first.',
        },
        {
          question: 'What if one heir does not want to sell?',
          answer:
            'Without the consent of all heirs no sale is possible. Solutions include a buy-out or, as a last resort, a partition auction.',
        },
        {
          question: 'Do I have to pay speculation tax?',
          answer:
            'Only if the deceased bought the property less than ten years ago and no owner-occupation exemption applies. The deceased’s holding period continues for the heirs.',
        },
        {
          question: 'What does correcting the land register cost?',
          answer:
            'Within two years of the death, the correction in favour of the heirs is free of charge.',
        },
      ],
      related: [
        { label: 'Speculation tax when selling property', href: '/speculation-tax' },
        { label: 'Valuing a property correctly', href: '/valuation-methods' },
        { label: 'Document checklist by property type', href: '/documents-checklist' },
      ],
      cta: {
        title: 'A common basis for all heirs',
        text: 'A neutral, free on-site valuation helps the community of heirs agree on the next step.',
      },
    },
  },
}
