import type { GuideDefinition } from './types'

export const SELL_IN_DIVORCE: GuideDefinition = {
  id: 'sell-in-divorce',
  internal: '/sell-in-divorce',
  updated: '2026-09-22',
  keywords: [
    'Immobilie verkaufen Scheidung',
    'Haus verkaufen Scheidung',
    'Trennung Haus was tun',
    'Haus Scheidung auszahlen',
  ],
  copy: {
    de: {
      shortTitle: 'Verkauf bei Scheidung',
      title: 'Immobilie verkaufen bei Trennung und Scheidung – Wege, Fristen, Fallstricke',
      metaTitle: 'Immobilie verkaufen bei Scheidung – Optionen & Fallstricke | Immonation',
      metaDescription:
        'Haus oder Wohnung bei Trennung und Scheidung: gemeinsam verkaufen, einen Partner auszahlen oder versteigern? Zustimmung, Kredit und Steuern verständlich erklärt.',
      lede: 'Bei einer Trennung gibt es für die gemeinsame Immobilie drei Wege: gemeinsam verkaufen, einen Partner auszahlen oder – wenn keine Einigung gelingt – die Teilungsversteigerung. Ein freiwilliger Verkauf bringt fast immer den besseren Preis. Wichtig sind die Zustimmung beider Partner, der Umgang mit dem gemeinsamen Kredit und steuerliche Fristen.',
      teaser: 'Wege, Fristen, Fallstricke',
      sections: [
        {
          id: 'optionen',
          heading: 'Welche Möglichkeiten gibt es für das gemeinsame Haus?',
          blocks: [
            {
              kind: 'table',
              caption: 'Möglichkeiten für die gemeinsame Immobilie bei einer Trennung',
              head: ['Weg', 'Was passiert', 'Zu bedenken'],
              rows: [
                [
                  'Gemeinsamer Verkauf',
                  'Beide verkaufen, der Erlös wird geteilt',
                  'Einigung auf Preis und Ablauf nötig',
                ],
                [
                  'Auszahlung',
                  'Ein Partner übernimmt die Immobilie und zahlt den anderen aus',
                  'Bank muss den ausziehenden Partner aus dem Kredit entlassen',
                ],
                [
                  'Vermieten',
                  'Beide bleiben Eigentümer und vermieten',
                  'Gemeinsame Entscheidungen bleiben nötig',
                ],
                [
                  'Teilungsversteigerung',
                  'Das Gericht versteigert auf Antrag eines Eigentümers',
                  'letzter Ausweg, oft deutlich niedrigerer Erlös',
                ],
              ],
            },
          ],
        },
        {
          id: 'zustimmung',
          heading: 'Brauche ich die Zustimmung meines Ehepartners?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Gehört die Immobilie beiden, müssen beide den Kaufvertrag unterschreiben. Aber auch als Alleineigentümer kann die Zustimmung nötig sein: Leben Sie im gesetzlichen Güterstand der Zugewinngemeinschaft und macht die Immobilie im Wesentlichen Ihr gesamtes Vermögen aus, verlangt § 1365 BGB die Einwilligung des Ehepartners.',
            },
          ],
        },
        {
          id: 'kredit',
          heading: 'Was passiert mit dem gemeinsamen Kredit?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Haben beide den Darlehensvertrag unterschrieben, haften beide weiter – auch nach dem Auszug. Beim Verkauf wird der Kredit aus dem Erlös abgelöst; dabei kann eine Vorfälligkeitsentschädigung anfallen. Übernimmt ein Partner die Immobilie, muss die Bank zustimmen, den anderen aus der Haftung zu entlassen.',
            },
            {
              kind: 'link',
              label: 'Vorfälligkeitsentschädigung beim Verkauf',
              href: '/early-repayment-penalty',
            },
          ],
        },
        {
          id: 'steuern',
          heading: 'Steuern: Wann kann Spekulationssteuer anfallen?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Liegt der Kauf weniger als zehn Jahre zurück, bleibt der Verkauf nur steuerfrei, wenn die Immobilie im Verkaufsjahr und den beiden Vorjahren selbst bewohnt wurde. Zieht ein Partner aus, kann diese Eigennutzung für seinen Anteil entfallen. Auch der Verkauf des eigenen Anteils an den Ex-Partner innerhalb der Zehnjahresfrist kann steuerpflichtig sein – der Bundesfinanzhof hat das 2023 so entschieden.',
            },
            { kind: 'link', label: 'Spekulationssteuer im Detail', href: '/speculation-tax' },
          ],
        },
        {
          id: 'vorgehen',
          heading: 'So gelingt ein Verkauf in der Trennung',
          blocks: [
            {
              kind: 'list',
              items: [
                'Eine neutrale Bewertung schafft eine gemeinsame Grundlage für Verkauf oder Auszahlung.',
                'Ein fester Ansprechpartner, der beide gleichermaßen informiert, entlastet die Kommunikation.',
                'Früh mit Bank, Notar und ggf. Anwälten klären, wie Kredit und Erlös aufgeteilt werden.',
                'Auf Wunsch diskret vermarkten – ohne öffentliches Inserat, direkt an geprüfte Suchkunden.',
              ],
            },
            {
              kind: 'notice',
              label: 'Hinweis',
              text: 'Allgemeine Orientierung; ersetzt keine Rechts- oder Steuerberatung. Familienrechtliche Fragen klären Sie mit einem Fachanwalt, steuerliche mit einem Steuerberater.',
            },
          ],
        },
      ],
      faq: [
        {
          question: 'Kann ich das Haus ohne meinen Ex-Partner verkaufen?',
          answer:
            'Nicht, wenn es beiden gehört – dann müssen beide unterschreiben. Auch als Alleineigentümer kann in der Zugewinngemeinschaft die Zustimmung des Ehepartners nötig sein.',
        },
        {
          question: 'Ist Verkaufen oder Auszahlen besser?',
          answer:
            'Das hängt davon ab, ob ein Partner die Immobilie allein finanzieren kann und will. Eine neutrale Bewertung ist in beiden Fällen die Grundlage.',
        },
        {
          question: 'Was ist eine Teilungsversteigerung?',
          answer:
            'Ein gerichtliches Verfahren, das jeder Miteigentümer beantragen kann. Es ist langwierig und bringt meist einen niedrigeren Erlös als ein freiwilliger Verkauf.',
        },
        {
          question: 'Kann ich diskret verkaufen?',
          answer:
            'Ja. Auf Wunsch vermarkten wir ohne öffentliches Inserat, direkt an vorgemerkte und geprüfte Suchkunden.',
        },
      ],
      related: [
        { label: 'Vorfälligkeitsentschädigung beim Verkauf', href: '/early-repayment-penalty' },
        { label: 'Spekulationssteuer beim Immobilienverkauf', href: '/speculation-tax' },
        { label: 'Immobilie richtig bewerten', href: '/valuation-methods' },
      ],
      cta: {
        title: 'Neutral, diskret, für beide',
        text: 'Eine kostenlose Bewertung vor Ort schafft eine gemeinsame Grundlage – und wir informieren beide Partner gleichermaßen.',
      },
    },
    en: {
      shortTitle: 'Selling in a divorce',
      title: 'Selling property during separation and divorce – options, deadlines, pitfalls',
      metaTitle: 'Selling property in a divorce – options and pitfalls | Immonation',
      metaDescription:
        'A house or flat in separation and divorce: sell together, buy one partner out or auction? Consent, the loan and taxes explained clearly.',
      lede: 'In a separation there are three routes for the shared property: sell together, buy one partner out or – if no agreement is reached – a partition auction. A voluntary sale almost always achieves the better price. What matters is both partners’ consent, how the joint loan is handled and tax deadlines.',
      teaser: 'Options, deadlines, pitfalls',
      sections: [
        {
          id: 'optionen',
          heading: 'What options are there for the shared house?',
          blocks: [
            {
              kind: 'table',
              caption: 'Options for the shared property in a separation',
              head: ['Route', 'What happens', 'To consider'],
              rows: [
                [
                  'Joint sale',
                  'Both sell, the proceeds are split',
                  'agreement on price and process needed',
                ],
                [
                  'Buy-out',
                  'One partner takes over the property and pays the other',
                  'the bank must release the departing partner from the loan',
                ],
                [
                  'Letting',
                  'Both remain owners and let the property',
                  'joint decisions are still needed',
                ],
                [
                  'Partition auction',
                  'The court auctions the property at one owner’s request',
                  'last resort, often much lower proceeds',
                ],
              ],
            },
          ],
        },
        {
          id: 'zustimmung',
          heading: 'Do I need my spouse’s consent?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'If the property belongs to both, both have to sign the purchase contract. But consent may be required even as sole owner: if you live under the statutory matrimonial property regime of the community of accrued gains and the property essentially makes up your entire assets, Section 1365 BGB requires your spouse’s consent.',
            },
          ],
        },
        {
          id: 'kredit',
          heading: 'What happens to the joint loan?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'If both signed the loan agreement, both remain liable – even after moving out. When selling, the loan is repaid from the proceeds; an early repayment penalty may apply. If one partner takes over the property, the bank has to agree to release the other from liability.',
            },
            {
              kind: 'link',
              label: 'Early repayment penalty when selling',
              href: '/early-repayment-penalty',
            },
          ],
        },
        {
          id: 'steuern',
          heading: 'Taxes: when can speculation tax apply?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'If the purchase was less than ten years ago, the sale only remains tax-free if the property was owner-occupied in the year of sale and the two previous years. If one partner moves out, this owner-occupation may no longer apply to their share. Selling one’s own share to the ex-partner within the ten-year period can also be taxable – the Federal Fiscal Court ruled so in 2023.',
            },
            { kind: 'link', label: 'Speculation tax in detail', href: '/speculation-tax' },
          ],
        },
        {
          id: 'vorgehen',
          heading: 'How a sale during separation succeeds',
          blocks: [
            {
              kind: 'list',
              items: [
                'A neutral valuation creates a common basis for a sale or a buy-out.',
                'One dedicated contact who informs both partners equally eases communication.',
                'Clarify early with the bank, notary and lawyers if needed how the loan and proceeds are split.',
                'Market discreetly on request – without a public listing, directly to vetted buyers.',
              ],
            },
            {
              kind: 'notice',
              label: 'Note',
              text: 'General guidance; does not replace legal or tax advice. Clarify family law questions with a specialist lawyer and tax questions with a tax adviser.',
            },
          ],
        },
      ],
      faq: [
        {
          question: 'Can I sell the house without my ex-partner?',
          answer:
            'Not if it belongs to both of you – then both must sign. Even as sole owner, your spouse’s consent may be required under the community of accrued gains.',
        },
        {
          question: 'Is selling or buying out better?',
          answer:
            'That depends on whether one partner can and wants to finance the property alone. A neutral valuation is the basis in either case.',
        },
        {
          question: 'What is a partition auction?',
          answer:
            'A court procedure any co-owner can apply for. It takes a long time and usually achieves lower proceeds than a voluntary sale.',
        },
        {
          question: 'Can I sell discreetly?',
          answer:
            'Yes. On request we market without a public listing, directly to registered and vetted buyers.',
        },
      ],
      related: [
        { label: 'Early repayment penalty when selling', href: '/early-repayment-penalty' },
        { label: 'Speculation tax when selling property', href: '/speculation-tax' },
        { label: 'Valuing a property correctly', href: '/valuation-methods' },
      ],
      cta: {
        title: 'Neutral, discreet, for both of you',
        text: 'A free on-site valuation creates a common basis – and we keep both partners equally informed.',
      },
    },
  },
}
