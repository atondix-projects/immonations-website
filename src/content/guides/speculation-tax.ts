import type { GuideDefinition } from './types'

export const SPECULATION_TAX: GuideDefinition = {
  id: 'speculation-tax',
  internal: '/speculation-tax',
  updated: '2026-09-21',
  keywords: [
    'Spekulationssteuer Immobilie',
    'Spekulationssteuer Haus verkaufen',
    'Spekulationssteuer geerbte Immobilie',
    '10 Jahre Frist Immobilie verkaufen',
    'Spekulationssteuer Eigennutzung',
  ],
  copy: {
    de: {
      shortTitle: 'Spekulationssteuer',
      title: 'Spekulationssteuer beim Immobilienverkauf: Fristen, Ausnahmen und Erbfall',
      metaTitle: 'Spekulationssteuer Immobilie – Fristen, Ausnahmen, Erbfall | Immonation',
      metaDescription:
        'Wann fällt beim Immobilienverkauf Spekulationssteuer an? 10-Jahres-Frist, Ausnahme Eigennutzung und was bei geerbten Immobilien gilt – verständlich erklärt.',
      lede: 'Muss ich den Gewinn aus meinem Immobilienverkauf versteuern? Das entscheidet die sogenannte Spekulationssteuer – abhängig vor allem von Haltedauer und Nutzung. Hier lesen Sie kompakt und verständlich, wann sie greift, welche Ausnahmen es gibt und was bei geerbten Immobilien gilt.',
      teaser: 'Fristen, Ausnahmen, Erbfall',
      sections: [
        {
          id: 'was-ist-die-spekulationssteuer',
          heading: 'Was ist die Spekulationssteuer?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Die Spekulationssteuer ist keine eigene Steuerart. Der Gewinn aus einem privaten Veräußerungsgeschäft nach § 23 Einkommensteuergesetz (EStG) wird mit Ihrem persönlichen Einkommensteuersatz besteuert, wenn zwischen Kauf und Verkauf weniger als zehn Jahre liegen.',
            },
          ],
        },
        {
          id: 'wann-faellt-sie-an',
          heading: 'Wann fällt Spekulationssteuer an?',
          blocks: [
            {
              kind: 'list',
              items: [
                'Verkauf innerhalb von zehn Jahren nach der Anschaffung',
                'Der Gewinn liegt über der Freigrenze von 1.000 € pro Jahr (seit 2024; davor 600 €)',
                'Die Immobilie wurde nicht durchgehend selbst genutzt',
              ],
            },
            {
              kind: 'paragraph',
              text: 'Maßgeblich sind die Daten der notariellen Kaufverträge – also der Tag der Beurkundung bei Kauf und Verkauf, nicht der Grundbucheintrag oder die Übergabe.',
            },
          ],
        },
        {
          id: 'haltefrist',
          heading: 'Wie lange muss ich eine Immobilie halten?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Nach Ablauf von zehn Jahren ist der Verkaufsgewinn steuerfrei. Diese Haltefrist (auch Spekulationsfrist genannt) beginnt und endet mit dem Datum des jeweiligen notariellen Kaufvertrags. Wer also mehr als zehn Jahre Eigentümer war, verkauft den Gewinn steuerfrei.',
            },
          ],
        },
        {
          id: 'eigennutzung',
          heading: 'Ausnahme Eigennutzung',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Auch vor Ablauf der zehn Jahre bleibt der Verkauf steuerfrei, wenn Sie die Immobilie im Jahr des Verkaufs und in den beiden vorangegangenen Kalenderjahren selbst bewohnt haben (§ 23 Abs. 1 Nr. 1 EStG). Es genügt ein zusammenhängender Zeitraum, der sich über drei Kalenderjahre erstreckt – es müssen keine vollen drei Jahre sein.',
            },
          ],
        },
        {
          id: 'erbfall',
          heading: 'Geerbte Immobilie: Kann man die Frist übernehmen?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Ja. Erbschaft und Schenkung sind selbst keine Anschaffung. Als Erbe treten Sie in die Besitzzeit des Erblassers ein – man spricht von der „Fußstapfentheorie“. Für die Zehn-Jahres-Frist zählt der ursprüngliche Anschaffungszeitpunkt des Erblassers. Hatte der Erblasser die Immobilie bereits länger als zehn Jahre, können Sie sofort steuerfrei verkaufen.',
            },
          ],
        },
        {
          id: 'gewinn-berechnen',
          heading: 'Wie wird der steuerpflichtige Gewinn berechnet?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Vereinfacht: Veräußerungspreis minus Anschaffungskosten (bzw. die seinerzeitigen Anschaffungskosten des Erblassers) minus Verkaufsnebenkosten wie Notar, Makler oder Vorfälligkeitsentschädigung. Der verbleibende Gewinn wird mit Ihrem persönlichen Steuersatz versteuert. Bei zuvor vermieteten Objekten kann die in Anspruch genommene Abschreibung (AfA) den Gewinn zusätzlich erhöhen.',
            },
          ],
        },
        {
          id: 'drei-objekt-grenze',
          heading: 'Drei-Objekt-Grenze: Vorsicht bei mehreren Verkäufen',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Wer innerhalb von fünf Jahren mehr als drei Objekte verkauft, kann als gewerblicher Grundstückshändler eingestuft werden. Dann gelten andere Regeln – unter anderem fällt Gewerbesteuer an. Wenn Sie mehrere Objekte veräußern möchten, lassen Sie das vorab prüfen.',
            },
            {
              kind: 'notice',
              label: 'Hinweis',
              text: 'Dieser Beitrag ist eine allgemeine Orientierung und ersetzt keine Steuerberatung. Für Ihren konkreten Fall wenden Sie sich bitte an einen Steuerberater.',
            },
          ],
        },
      ],
      faq: [
        {
          question: 'Wie hoch ist die Spekulationssteuer?',
          answer:
            'Es gibt keinen festen Satz. Der Gewinn wird mit Ihrem persönlichen Einkommensteuersatz besteuert – je nach Einkommen bis zu 45 % zuzüglich Solidaritätszuschlag und ggf. Kirchensteuer.',
        },
        {
          question: 'Zählt für die Frist der Notartermin oder der Grundbucheintrag?',
          answer:
            'Das Datum des notariellen Kaufvertrags – sowohl beim Kauf als auch beim Verkauf.',
        },
        {
          question: 'Muss ich bei einer geerbten Immobilie Spekulationssteuer zahlen?',
          answer:
            'Nur, wenn der Erblasser die Immobilie innerhalb der letzten zehn Jahre gekauft hatte und Sie innerhalb dieser laufenden Frist verkaufen. Die Frist des Erblassers läuft für Sie weiter.',
        },
        {
          question: 'Fällt beim selbst genutzten Eigenheim Spekulationssteuer an?',
          answer:
            'In der Regel nein, wenn Sie im Verkaufsjahr und in den beiden Kalenderjahren davor selbst darin gewohnt haben.',
        },
        {
          question: 'Gilt die Zehn-Jahres-Frist auch für Grundstücke?',
          answer: 'Ja, unbebaute Grundstücke fallen ebenfalls unter § 23 EStG.',
        },
      ],
      related: [
        {
          label: 'Erbimmobilie verkaufen',
          href: { pathname: '/situations/[slug]', params: { slug: 'erbfall' } },
        },
        { label: 'Unterlagen-Checkliste für den Verkauf', href: '/documents-checklist' },
        { label: 'Begriffe im Immobilienlexikon', href: '/glossary' },
      ],
      cta: {
        title: 'Verkaufen – aber zum richtigen Zeitpunkt?',
        text: 'Wir ordnen Ihren Verkauf zeitlich ein und nennen Ihnen die realistische Preisspanne. Steuerliche Einzelfragen klären Sie mit Ihrem Steuerberater.',
      },
    },
    en: {
      shortTitle: 'Speculation tax',
      title: 'Speculation tax when selling property: holding periods, exemptions and inheritance',
      metaTitle:
        'Speculation tax on property – holding period, exemptions, inheritance | Immonation',
      metaDescription:
        'When is speculation tax due on a property sale in Germany? The 10-year holding period, the owner-occupation exemption and what applies to inherited property – explained clearly.',
      lede: 'Do I have to pay tax on the profit from selling my property? That depends on the so-called speculation tax – above all on how long you owned the property and how you used it. Here you can read, briefly and clearly, when it applies, which exemptions exist and what applies to inherited property.',
      teaser: 'Holding periods, exemptions, inheritance',
      sections: [
        {
          id: 'was-ist-die-spekulationssteuer',
          heading: 'What is speculation tax?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Speculation tax is not a separate tax. The profit from a private sale under Section 23 of the German Income Tax Act (EStG) is taxed at your personal income tax rate if less than ten years pass between purchase and sale.',
            },
          ],
        },
        {
          id: 'wann-faellt-sie-an',
          heading: 'When is speculation tax due?',
          blocks: [
            {
              kind: 'list',
              items: [
                'The sale takes place within ten years of the purchase',
                'The profit exceeds the exemption limit of €1,000 per year (since 2024; €600 before)',
                'The property was not continuously owner-occupied',
              ],
            },
            {
              kind: 'paragraph',
              text: 'What counts are the dates of the notarised purchase contracts – the day of notarisation for the purchase and the sale, not the land register entry or the handover.',
            },
          ],
        },
        {
          id: 'haltefrist',
          heading: 'How long do I have to own a property?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'After ten years, the profit from the sale is tax-free. This holding period (also called the speculation period) starts and ends with the date of the respective notarised purchase contract. If you have owned the property for more than ten years, the profit is tax-free.',
            },
          ],
        },
        {
          id: 'eigennutzung',
          heading: 'The owner-occupation exemption',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Even before the ten years are up, the sale remains tax-free if you lived in the property yourself in the year of the sale and in the two preceding calendar years (Section 23(1) No. 1 EStG). A continuous period spanning three calendar years is enough – it does not have to be three full years.',
            },
          ],
        },
        {
          id: 'erbfall',
          heading: 'Inherited property: can the holding period be carried over?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Yes. An inheritance or gift is not itself an acquisition. As the heir, you take over the deceased’s period of ownership – the so-called “footsteps principle”. The ten-year period is measured from the date on which the deceased originally acquired the property. If the deceased had owned it for more than ten years, you can sell tax-free straight away.',
            },
          ],
        },
        {
          id: 'gewinn-berechnen',
          heading: 'How is the taxable profit calculated?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'In simple terms: sale price minus acquisition costs (or the deceased’s original acquisition costs) minus selling costs such as notary, agent or early repayment penalty. The remaining profit is taxed at your personal rate. For properties that were previously let, depreciation already claimed (AfA) can increase the profit further.',
            },
          ],
        },
        {
          id: 'drei-objekt-grenze',
          heading: 'The three-property rule: take care with multiple sales',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Anyone who sells more than three properties within five years may be classed as a commercial property dealer. Different rules then apply – among other things, trade tax becomes due. If you intend to sell several properties, have this checked in advance.',
            },
            {
              kind: 'notice',
              label: 'Note',
              text: 'This article is general guidance and does not replace tax advice. For your specific case, please consult a tax adviser.',
            },
          ],
        },
      ],
      faq: [
        {
          question: 'How high is speculation tax?',
          answer:
            'There is no fixed rate. The profit is taxed at your personal income tax rate – depending on income, up to 45% plus solidarity surcharge and church tax where applicable.',
        },
        {
          question:
            'Does the holding period depend on the notary appointment or the land register entry?',
          answer:
            'On the date of the notarised purchase contract – for both the purchase and the sale.',
        },
        {
          question: 'Do I have to pay speculation tax on inherited property?',
          answer:
            'Only if the deceased bought the property within the last ten years and you sell within that running period. The deceased’s holding period continues for you.',
        },
        {
          question: 'Is speculation tax due on an owner-occupied home?',
          answer:
            'As a rule, no – if you lived in it yourself in the year of the sale and in the two calendar years before.',
        },
        {
          question: 'Does the ten-year period also apply to land?',
          answer: 'Yes, undeveloped plots also fall under Section 23 EStG.',
        },
      ],
      related: [
        {
          label: 'Selling an inherited property',
          href: { pathname: '/situations/[slug]', params: { slug: 'inheritance' } },
        },
        { label: 'Document checklist for the sale', href: '/documents-checklist' },
        { label: 'Terms in the property glossary', href: '/glossary' },
      ],
      cta: {
        title: 'Selling – but at the right time?',
        text: 'We place your sale in context and give you the realistic price range. Individual tax questions are for your tax adviser.',
      },
    },
  },
}
