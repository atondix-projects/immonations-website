import type { GuideDefinition } from './types'

export const NOTARY_APPOINTMENT: GuideDefinition = {
  id: 'notary-appointment',
  internal: '/notary-appointment',
  updated: '2026-09-22',
  keywords: [
    'Notartermin Hausverkauf',
    'Kaufvertrag Immobilie Notar',
    'Ablauf Notartermin',
    'Auflassungsvormerkung',
  ],
  copy: {
    de: {
      shortTitle: 'Notartermin & Kaufvertrag',
      title: 'Notartermin und Kaufvertrag beim Immobilienverkauf – der Ablauf',
      metaTitle: 'Notartermin & Kaufvertrag – Ablauf beim Hausverkauf | Immonation',
      metaDescription:
        'Wie läuft der Notartermin beim Immobilienverkauf ab? Vertragsentwurf, Beurkundung, Auflassungsvormerkung, Kaufpreiszahlung und Eigentumsumschreibung – Schritt für Schritt.',
      lede: 'Jeder Immobilienkaufvertrag muss in Deutschland notariell beurkundet werden. Der Notar ist neutral: Er entwirft den Vertrag, verliest ihn beim Termin und sorgt danach dafür, dass der Käufer erst zahlt, wenn er abgesichert ist – und der Verkäufer das Eigentum erst verliert, wenn das Geld da ist.',
      teaser: 'Vom Entwurf bis zum Grundbuch',
      sections: [
        {
          id: 'vorbereitung',
          heading: 'Wie wird der Notartermin vorbereitet?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Nach der Einigung auf Preis und Bedingungen erhält der Notar die Daten von Käufer, Verkäufer und Immobilie und erstellt einen Vertragsentwurf. Beide Seiten bekommen ihn vorab zur Prüfung. Bei Verträgen zwischen einem Verbraucher und einem Unternehmer schreibt das Gesetz vor, dass der Entwurf in der Regel zwei Wochen vor dem Termin vorliegt (§ 17 Abs. 2a Beurkundungsgesetz); auch beim privaten Verkauf ist ein Vorlauf üblich.',
            },
          ],
        },
        {
          id: 'inhalt',
          heading: 'Was steht im Kaufvertrag?',
          blocks: [
            {
              kind: 'list',
              items: [
                'Vertragsparteien und genaue Bezeichnung der Immobilie laut Grundbuch',
                'Kaufpreis, ggf. mitverkauftes Inventar, und die Voraussetzungen für die Fälligkeit',
                'Übergabetermin: wann Besitz, Nutzen und Lasten auf den Käufer übergehen',
                'Umgang mit Belastungen im Grundbuch, etwa der Löschung einer Grundschuld',
                'Haftung für Sachmängel – üblich ist ein Ausschluss, außer bei arglistig verschwiegenen Mängeln',
              ],
            },
          ],
        },
        {
          id: 'termin',
          heading: 'Wie läuft der Beurkundungstermin ab?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Beim Termin weisen sich alle Beteiligten mit Personalausweis oder Reisepass aus. Der Notar liest den Vertrag vollständig vor, erklärt die rechtlichen Folgen und beantwortet Fragen. Änderungen können noch im Termin aufgenommen werden. Zum Schluss unterschreiben Käufer, Verkäufer und Notar.',
            },
          ],
        },
        {
          id: 'danach',
          heading: 'Was passiert nach dem Notartermin?',
          blocks: [
            {
              kind: 'steps',
              items: [
                'Der Notar beantragt die Auflassungsvormerkung – sie sichert den Käufer im Grundbuch ab',
                'Er holt Genehmigungen, die Verzichtserklärung der Gemeinde zum Vorkaufsrecht und ggf. die Löschungsbewilligung der Bank ein',
                'Er teilt dem Käufer mit, dass der Kaufpreis fällig ist',
                'Der Käufer zahlt – abzulösende Kredite direkt an die Bank des Verkäufers, den Rest an den Verkäufer',
                'Schlüsselübergabe mit Übergabeprotokoll',
                'Nach Zahlung der Grunderwerbsteuer wird der Käufer als Eigentümer im Grundbuch eingetragen',
              ],
            },
          ],
        },
        {
          id: 'kosten',
          heading: 'Was kostet der Notar – und wer zahlt?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Notar- und Grundbuchkosten sind gesetzlich geregelt und richten sich nach dem Kaufpreis; zusammen liegen sie meist bei rund 1,5 bis 2 % des Kaufpreises. Üblicherweise trägt sie der Käufer. Der Verkäufer zahlt die Kosten für die Löschung seiner eigenen Grundschuld.',
            },
            { kind: 'link', label: 'Kaufnebenkosten im Überblick', href: '/purchase-costs' },
          ],
        },
      ],
      faq: [
        {
          question: 'Muss ein Immobilienkauf immer notariell beurkundet werden?',
          answer:
            'Ja. Ohne notarielle Beurkundung ist ein Immobilienkaufvertrag in Deutschland unwirksam.',
        },
        {
          question: 'Was muss ich zum Notartermin mitbringen?',
          answer:
            'Einen gültigen Personalausweis oder Reisepass. Weitere Unterlagen fordert der Notar vorab an.',
        },
        {
          question: 'Wann bekommt der Verkäufer das Geld?',
          answer:
            'Nachdem der Notar die Fälligkeit mitgeteilt hat – in der Regel einige Wochen nach dem Termin, sobald die Auflassungsvormerkung eingetragen ist.',
        },
        {
          question: 'Wer zahlt die Notarkosten?',
          answer:
            'Üblicherweise der Käufer. Die Löschung einer eigenen Grundschuld zahlt der Verkäufer.',
        },
      ],
      related: [
        { label: 'Ablauf beim Immobilienverkauf', href: '/sales-process' },
        { label: 'Kaufnebenkosten und Grunderwerbsteuer', href: '/purchase-costs' },
        { label: 'Vorfälligkeitsentschädigung beim Verkauf', href: '/early-repayment-penalty' },
      ],
      cta: {
        title: 'Bis zum Notartermin begleitet',
        text: 'Wir bereiten Vertragsdaten und Unterlagen mit dem Notar vor und begleiten Sie zum Termin – kostenlose Ersteinschätzung zum Start.',
      },
    },
    en: {
      shortTitle: 'Notary appointment & contract',
      title: 'Notary appointment and purchase contract when selling property – the process',
      metaTitle: 'Notary appointment & purchase contract – the process | Immonation',
      metaDescription:
        'How does the notary appointment work when selling property? Draft contract, notarisation, priority notice, payment of the purchase price and transfer of ownership – step by step.',
      lede: 'Every property purchase contract in Germany must be notarised. The notary is neutral: they draft the contract, read it aloud at the appointment and afterwards make sure the buyer only pays once they are secured – and the seller only loses ownership once the money has arrived.',
      teaser: 'From the draft to the land register',
      sections: [
        {
          id: 'vorbereitung',
          heading: 'How is the notary appointment prepared?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Once price and terms are agreed, the notary receives the details of buyer, seller and property and prepares a draft contract. Both sides receive it in advance for review. For contracts between a consumer and a business, the law requires the draft to be available as a rule two weeks before the appointment (Section 17(2a) Notarisation Act); in private sales a lead time is also usual.',
            },
          ],
        },
        {
          id: 'inhalt',
          heading: 'What is in the purchase contract?',
          blocks: [
            {
              kind: 'list',
              items: [
                'The parties and the exact description of the property according to the land register',
                'The purchase price, any furniture included, and the conditions for payment falling due',
                'The handover date: when possession, benefits and burdens pass to the buyer',
                'How encumbrances in the land register are dealt with, such as deleting a land charge',
                'Liability for defects – an exclusion is usual, except for fraudulently concealed defects',
              ],
            },
          ],
        },
        {
          id: 'termin',
          heading: 'How does the notarisation appointment work?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'At the appointment all parties identify themselves with an ID card or passport. The notary reads the entire contract aloud, explains the legal consequences and answers questions. Changes can still be made during the appointment. Finally, buyer, seller and notary sign.',
            },
          ],
        },
        {
          id: 'danach',
          heading: 'What happens after the notary appointment?',
          blocks: [
            {
              kind: 'steps',
              items: [
                'The notary applies for the priority notice of conveyance – it protects the buyer in the land register',
                'They obtain approvals, the municipality’s waiver of its pre-emption right and, if needed, the bank’s release of the land charge',
                'They notify the buyer that the purchase price is due',
                'The buyer pays – loans to be redeemed directly to the seller’s bank, the rest to the seller',
                'Handover of the keys with a handover protocol',
                'Once the property transfer tax has been paid, the buyer is entered in the land register as owner',
              ],
            },
          ],
        },
        {
          id: 'kosten',
          heading: 'What does the notary cost – and who pays?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Notary and land registry fees are set by law and depend on the purchase price; together they are usually around 1.5 to 2% of the purchase price. The buyer usually pays them. The seller pays for deleting their own land charge.',
            },
            { kind: 'link', label: 'Purchase costs at a glance', href: '/purchase-costs' },
          ],
        },
      ],
      faq: [
        {
          question: 'Does a property purchase always have to be notarised?',
          answer: 'Yes. Without notarisation, a property purchase contract in Germany is invalid.',
        },
        {
          question: 'What do I need to bring to the notary appointment?',
          answer:
            'A valid ID card or passport. The notary requests any further documents in advance.',
        },
        {
          question: 'When does the seller receive the money?',
          answer:
            'After the notary has announced that payment is due – usually a few weeks after the appointment, once the priority notice has been registered.',
        },
        {
          question: 'Who pays the notary fees?',
          answer: 'Usually the buyer. The seller pays for deleting their own land charge.',
        },
      ],
      related: [
        { label: 'The property sales process', href: '/sales-process' },
        { label: 'Purchase costs and property transfer tax', href: '/purchase-costs' },
        { label: 'Early repayment penalty when selling', href: '/early-repayment-penalty' },
      ],
      cta: {
        title: 'Supported up to the notary appointment',
        text: 'We prepare the contract details and documents with the notary and accompany you to the appointment – starting with a free initial assessment.',
      },
    },
  },
}
