import type { GuideDefinition } from './types'

export const AGENT_COMMISSION: GuideDefinition = {
  id: 'agent-commission',
  internal: '/agent-commission',
  updated: '2026-09-22',
  keywords: [
    'Maklerprovision Bayern',
    'Maklerprovision wer zahlt',
    'Maklerprovision Höhe',
    'Maklerprovision Haus verkaufen',
    'Provisionsteilung',
  ],
  copy: {
    de: {
      shortTitle: 'Maklerprovision Bayern',
      title: 'Maklerprovision in Bayern: Wer zahlt, wie viel – und was das Gesetz regelt',
      metaTitle: 'Maklerprovision Bayern – wer zahlt, wie viel | Immonation',
      metaDescription:
        'Maklerprovision beim Immobilienverkauf in Bayern: gesetzliche Teilung seit 2020, übliche Höhe, Textform und wann der Käufer seinen Anteil zahlt – kompakt erklärt.',
      lede: 'Beim Verkauf einer Wohnung oder eines Einfamilienhauses an einen privaten Käufer gilt seit dem 23. Dezember 2020 eine gesetzliche Regel: Beauftragen Verkäufer und Käufer denselben Makler, teilen sie sich die Provision zu gleichen Teilen. In Bayern sind dabei jeweils 3,57 % des Kaufpreises inklusive Mehrwertsteuer üblich – die Höhe selbst ist aber frei verhandelbar.',
      teaser: 'Wer zahlt, wie viel',
      sections: [
        {
          id: 'gesetz',
          heading: 'Was regelt das Gesetz zur Maklerprovision?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Die §§ 656a bis 656d BGB gelten für den Verkauf von Wohnungen und Einfamilienhäusern, wenn der Käufer Verbraucher ist. Sie sollen verhindern, dass die Provision einseitig auf den Käufer abgewälzt wird.',
            },
            {
              kind: 'list',
              items: [
                'Textform: Der Maklervertrag muss mindestens in Textform geschlossen werden, etwa per E-Mail (§ 656a BGB).',
                'Halbteilung: Arbeitet der Makler für beide Seiten, muss die Provision für beide gleich hoch sein (§ 656c BGB).',
                'Einseitige Beauftragung: Beauftragt nur der Verkäufer, darf der Käufer höchstens die Hälfte übernehmen – und muss erst zahlen, wenn der Verkäufer seinen Anteil nachweislich gezahlt hat (§ 656d BGB).',
              ],
            },
          ],
        },
        {
          id: 'hoehe',
          heading: 'Wie hoch ist die Maklerprovision in Bayern?',
          blocks: [
            {
              kind: 'table',
              caption: 'Übliche Provisionsteilung in Bayern',
              head: ['Partei', 'Übliche Provision', 'Hinweis'],
              rows: [
                ['Verkäufer', '3,57 % inkl. MwSt.', '3 % zzgl. 19 % MwSt.'],
                ['Käufer', '3,57 % inkl. MwSt.', 'gleiche Höhe bei Beauftragung durch beide'],
                ['Gesamt', '7,14 % inkl. MwSt.', 'frei verhandelbar, keine gesetzliche Höhe'],
              ],
            },
            {
              kind: 'paragraph',
              text: 'Eine gesetzlich festgelegte Höhe gibt es nicht. Die genannten Sätze sind in Bayern üblich; im Einzelfall wird anders vereinbart.',
            },
          ],
        },
        {
          id: 'geltungsbereich',
          heading: 'Wann gilt die Halbteilung nicht?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Die gesetzliche Teilung gilt nur für Wohnungen und Einfamilienhäuser, die an Verbraucher verkauft werden. Bei Mehrfamilienhäusern, Grundstücken, Gewerbeimmobilien oder einem Käufer, der als Unternehmer kauft, kann die Provision frei vereinbart werden.',
            },
          ],
        },
        {
          id: 'faelligkeit',
          heading: 'Wann ist die Provision fällig?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Der Makler verdient seine Provision erst, wenn der Kaufvertrag wirksam beim Notar geschlossen ist. Kommt kein Verkauf zustande, fällt keine Provision an. Bei einseitiger Beauftragung durch den Verkäufer wird der Käuferanteil erst fällig, wenn der Verkäufer seinen Anteil gezahlt hat.',
            },
          ],
        },
        {
          id: 'steuer',
          heading: 'Lässt sich die Provision steuerlich berücksichtigen?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Beim privaten Verkauf innerhalb der zehnjährigen Spekulationsfrist mindert die Verkäuferprovision den steuerpflichtigen Veräußerungsgewinn. Bei vermieteten Objekten kann sie im Einzelfall anders zu behandeln sein.',
            },
            {
              kind: 'link',
              label: 'Spekulationssteuer beim Immobilienverkauf',
              href: '/speculation-tax',
            },
            {
              kind: 'notice',
              label: 'Hinweis',
              text: 'Allgemeine Information zur Rechtslage nach §§ 656a–656d BGB; ersetzt keine Rechts- oder Steuerberatung.',
            },
          ],
        },
      ],
      faq: [
        {
          question: 'Wer zahlt die Maklerprovision beim Hausverkauf?',
          answer:
            'Bei Einfamilienhäusern und Wohnungen, die an Verbraucher verkauft werden, teilen sich Verkäufer und Käufer die Provision zu gleichen Teilen, wenn beide den Makler beauftragen.',
        },
        {
          question: 'Wie hoch ist die Maklerprovision in Bayern?',
          answer:
            'Üblich sind je 3,57 % inklusive Mehrwertsteuer für Verkäufer und Käufer, zusammen 7,14 %. Die Höhe ist verhandelbar.',
        },
        {
          question: 'Muss der Maklervertrag schriftlich sein?',
          answer: 'Er muss mindestens in Textform geschlossen werden, eine E-Mail genügt.',
        },
        {
          question: 'Fällt Provision an, wenn der Verkauf scheitert?',
          answer: 'Nein. Die Provision entsteht erst mit einem wirksamen notariellen Kaufvertrag.',
        },
      ],
      related: [
        { label: 'Kaufnebenkosten und Grunderwerbsteuer', href: '/purchase-costs' },
        { label: 'Immobilie verkaufen ohne Makler', href: '/sell-without-agent' },
        { label: 'Ablauf beim Immobilienverkauf', href: '/sales-process' },
      ],
      cta: {
        title: 'Konditionen transparent besprechen',
        text: 'Im Erstgespräch erklären wir unsere Leistungen und Konditionen offen – und nennen Ihnen die realistische Preisspanne für Ihre Immobilie.',
      },
    },
    en: {
      shortTitle: 'Agent commission in Bavaria',
      title: 'Estate agent commission in Bavaria: who pays, how much – and what the law says',
      metaTitle: 'Agent commission in Bavaria – who pays, how much | Immonation',
      metaDescription:
        'Estate agent commission when selling property in Bavaria: the statutory split since 2020, the usual rate, text form and when the buyer pays their share – explained concisely.',
      lede: 'When a flat or detached house is sold to a private buyer, a statutory rule has applied since 23 December 2020: if seller and buyer commission the same agent, they share the commission equally. In Bavaria, 3.57% of the purchase price including VAT per side is usual – but the rate itself is freely negotiable.',
      teaser: 'Who pays, how much',
      sections: [
        {
          id: 'gesetz',
          heading: 'What does the law say about agent commission?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Sections 656a to 656d of the German Civil Code (BGB) apply to the sale of flats and detached houses when the buyer is a consumer. They are meant to prevent the commission being shifted entirely onto the buyer.',
            },
            {
              kind: 'list',
              items: [
                'Text form: the agency agreement must be concluded at least in text form, for example by email (Section 656a BGB).',
                'Equal split: if the agent works for both sides, the commission must be the same for both (Section 656c BGB).',
                'One-sided commission: if only the seller commissions the agent, the buyer may take on at most half – and only has to pay once the seller has demonstrably paid their share (Section 656d BGB).',
              ],
            },
          ],
        },
        {
          id: 'hoehe',
          heading: 'How much is the agent commission in Bavaria?',
          blocks: [
            {
              kind: 'table',
              caption: 'Usual commission split in Bavaria',
              head: ['Party', 'Usual commission', 'Note'],
              rows: [
                ['Seller', '3.57% incl. VAT', '3% plus 19% VAT'],
                ['Buyer', '3.57% incl. VAT', 'same rate when both commission the agent'],
                ['Total', '7.14% incl. VAT', 'freely negotiable, no statutory rate'],
              ],
            },
            {
              kind: 'paragraph',
              text: 'There is no statutory rate. The figures above are usual in Bavaria; individual agreements may differ.',
            },
          ],
        },
        {
          id: 'geltungsbereich',
          heading: 'When does the equal split not apply?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'The statutory split only applies to flats and detached houses sold to consumers. For apartment buildings, land, commercial property or a buyer acting as a business, the commission can be agreed freely.',
            },
          ],
        },
        {
          id: 'faelligkeit',
          heading: 'When is the commission due?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'The agent only earns the commission once the purchase contract has been validly concluded before the notary. If no sale takes place, no commission is due. If only the seller commissioned the agent, the buyer’s share becomes due only once the seller has paid theirs.',
            },
          ],
        },
        {
          id: 'steuer',
          heading: 'Can the commission be taken into account for tax purposes?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'In a private sale within the ten-year speculation period, the seller’s commission reduces the taxable gain. For let properties it may have to be treated differently in individual cases.',
            },
            {
              kind: 'link',
              label: 'Speculation tax when selling property',
              href: '/speculation-tax',
            },
            {
              kind: 'notice',
              label: 'Note',
              text: 'General information on the legal position under Sections 656a–656d BGB; does not replace legal or tax advice.',
            },
          ],
        },
      ],
      faq: [
        {
          question: 'Who pays the agent commission when selling a house?',
          answer:
            'For detached houses and flats sold to consumers, seller and buyer share the commission equally if both commission the agent.',
        },
        {
          question: 'How much is the agent commission in Bavaria?',
          answer:
            '3.57% including VAT each for seller and buyer is usual, 7.14% in total. The rate is negotiable.',
        },
        {
          question: 'Does the agency agreement have to be in writing?',
          answer: 'It must be concluded at least in text form; an email is sufficient.',
        },
        {
          question: 'Is commission due if the sale falls through?',
          answer: 'No. The commission only arises with a valid notarised purchase contract.',
        },
      ],
      related: [
        { label: 'Purchase costs and property transfer tax', href: '/purchase-costs' },
        { label: 'Selling without an agent', href: '/sell-without-agent' },
        { label: 'The property sales process', href: '/sales-process' },
      ],
      cta: {
        title: 'Discussing terms openly',
        text: 'In the initial consultation we explain our services and terms openly – and give you the realistic price range for your property.',
      },
    },
  },
}
