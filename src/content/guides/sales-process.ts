import type { GuideDefinition } from './types'

export const SALES_PROCESS: GuideDefinition = {
  id: 'sales-process',
  internal: '/sales-process',
  updated: '2026-09-22',
  keywords: [
    'Ablauf Hausverkauf',
    'Immobilienverkauf Ablauf',
    'Haus verkaufen Schritt für Schritt',
    'Wohnung verkaufen Ablauf',
  ],
  copy: {
    de: {
      shortTitle: 'Ablauf Immobilienverkauf',
      title: 'Ablauf beim Hausverkauf – Schritt für Schritt zum Notartermin',
      metaTitle: 'Ablauf Hausverkauf – Schritt für Schritt erklärt | Immonation',
      metaDescription:
        'Wie läuft ein Hausverkauf ab? Von der Bewertung über Unterlagen, Vermarktung und Besichtigungen bis zu Notartermin und Übergabe – die Schritte im Überblick.',
      lede: 'Ein Immobilienverkauf folgt einer klaren Reihenfolge: Wert ermitteln, Unterlagen vollständig machen, gezielt vermarkten, Käufer prüfen, beurkunden, übergeben. Wer diese Schritte kennt, verkauft ruhiger – und vermeidet die typischen Fehler, die Zeit und Geld kosten.',
      teaser: 'Vom Wert bis zur Übergabe',
      sections: [
        {
          id: 'ueberblick',
          heading: 'Wie läuft ein Hausverkauf ab?',
          blocks: [
            {
              kind: 'steps',
              items: [
                'Marktwert realistisch ermitteln – mit Vergleichswerten aus tatsächlichen Abschlüssen',
                'Unterlagen zusammenstellen und fehlende Dokumente beschaffen',
                'Vermarktung vorbereiten: Exposé, Fotos, Grundriss, ggf. Video und 360°-Rundgang',
                'Interessenten ansprechen und Besichtigungen durchführen',
                'Bonität prüfen und Kaufpreis verhandeln',
                'Kaufvertrag vom Notar entwerfen lassen und beurkunden',
                'Kaufpreiszahlung abwarten und die Immobilie übergeben',
              ],
            },
          ],
        },
        {
          id: 'bewertung',
          heading: 'Schritt 1: Den richtigen Preis finden',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Der Angebotspreis entscheidet über den ganzen Verkauf. Ist er zu hoch, bleibt die Immobilie liegen und muss später reduziert werden; ist er zu niedrig, verschenken Sie Geld. Eine belastbare Bewertung stützt sich auf vergleichbare, tatsächlich beurkundete Verkäufe in der Lage, nicht auf Angebotspreise aus Portalen.',
            },
            { kind: 'link', label: 'Wie Immobilien bewertet werden', href: '/valuation-methods' },
          ],
        },
        {
          id: 'unterlagen',
          heading: 'Schritt 2: Unterlagen vollständig machen',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Käufer und ihre Banken brauchen Grundbuchauszug, Energieausweis, Grundrisse, Wohnflächenberechnung und je nach Objektart weitere Dokumente. Fehlt etwas, verzögert sich die Finanzierung – deshalb gehört die Unterlagenprüfung vor den Vermarktungsstart.',
            },
            {
              kind: 'link',
              label: 'Unterlagen-Checkliste je Objektart',
              href: '/documents-checklist',
            },
          ],
        },
        {
          id: 'vermarktung',
          heading: 'Schritt 3: Vermarkten und besichtigen',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Ein aussagekräftiges Exposé mit guten Fotos und Grundriss ist die Grundlage. Dazu kommen Portale, vorgemerkte Suchkunden und – wo es zur Immobilie passt – Video, 360°-Rundgang und Social Media. Besichtigungen lohnen sich erst mit vorqualifizierten Interessenten: Wer die Finanzierung nicht darstellen kann, sollte nicht durch Ihr Haus geführt werden.',
            },
          ],
        },
        {
          id: 'verhandlung',
          heading: 'Schritt 4: Käufer prüfen und verhandeln',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Vor dem Notartermin sollte eine Finanzierungsbestätigung der Bank vorliegen. Verhandelt wird nicht nur über den Preis, sondern auch über Übergabetermin, mitverkauftes Inventar und den Zustand bei Übergabe. Alles Vereinbarte gehört später in den Kaufvertrag.',
            },
          ],
        },
        {
          id: 'notar',
          heading: 'Schritt 5: Notartermin und Übergabe',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Der Notar entwirft den Kaufvertrag, beide Seiten prüfen ihn vorab und unterschreiben beim Beurkundungstermin. Danach sichert eine Auflassungsvormerkung den Käufer im Grundbuch ab, der Notar teilt die Fälligkeit des Kaufpreises mit, und nach Zahlung werden Schlüssel und Besitz übergeben. Die Eigentumsumschreibung im Grundbuch folgt einige Wochen später.',
            },
            {
              kind: 'link',
              label: 'Notartermin und Kaufvertrag im Detail',
              href: '/notary-appointment',
            },
          ],
        },
      ],
      faq: [
        {
          question: 'Wie lange dauert ein Hausverkauf?',
          answer:
            'Das hängt von Preis, Lage, Unterlagen und Nachfrage ab. Vom Beurkundungstermin bis zur Übergabe vergehen üblicherweise noch einige Wochen, bis der Kaufpreis gezahlt ist.',
        },
        {
          question: 'Was ist der wichtigste Schritt beim Verkauf?',
          answer:
            'Der realistische Angebotspreis. Er entscheidet, ob ernsthafte Käufer anfragen und wie lange die Vermarktung dauert.',
        },
        {
          question: 'Wann bekomme ich das Geld?',
          answer:
            'Der Käufer zahlt, sobald der Notar die Fälligkeit mitteilt – in der Regel nach Eintragung der Auflassungsvormerkung und Vorliegen aller Genehmigungen.',
        },
        {
          question: 'Brauche ich für den Verkauf einen Makler?',
          answer:
            'Nein, ein Privatverkauf ist erlaubt. Ein Makler übernimmt Bewertung, Unterlagen, Vermarktung, Käuferprüfung und Vorbereitung des Notartermins.',
        },
      ],
      related: [
        { label: 'Immobilie richtig bewerten', href: '/valuation-methods' },
        { label: 'Unterlagen-Checkliste je Objektart', href: '/documents-checklist' },
        { label: 'Immobilie verkaufen ohne Makler', href: '/sell-without-agent' },
        { label: 'Notartermin und Kaufvertrag', href: '/notary-appointment' },
      ],
      cta: {
        title: 'Den ersten Schritt gehen wir gemeinsam',
        text: 'Mit einer kostenlosen Ersteinschätzung wissen Sie, wo Ihre Immobilie preislich steht – und wie der Verkauf in Ihrem Fall ablaufen würde.',
      },
    },
    en: {
      shortTitle: 'The sales process',
      title: 'Selling a house – the process step by step up to the notary appointment',
      metaTitle: 'Selling a house – the process step by step | Immonation',
      metaDescription:
        'How does selling a house work? From valuation, documents, marketing and viewings to the notary appointment and handover – the steps at a glance.',
      lede: 'A property sale follows a clear order: determine the value, complete the documents, market in a targeted way, screen buyers, notarise, hand over. Knowing these steps makes the sale calmer – and avoids the typical mistakes that cost time and money.',
      teaser: 'From the value to the handover',
      sections: [
        {
          id: 'ueberblick',
          heading: 'How does selling a house work?',
          blocks: [
            {
              kind: 'steps',
              items: [
                'Determine a realistic market value – with comparable figures from actual sales',
                'Assemble the documents and obtain anything missing',
                'Prepare the marketing: exposé, photos, floor plan, possibly video and a 360° tour',
                'Approach prospective buyers and hold viewings',
                'Check creditworthiness and negotiate the price',
                'Have the notary draft and notarise the purchase contract',
                'Wait for the purchase price and hand over the property',
              ],
            },
          ],
        },
        {
          id: 'bewertung',
          heading: 'Step 1: Finding the right price',
          blocks: [
            {
              kind: 'paragraph',
              text: 'The asking price decides the whole sale. If it is too high, the property sits on the market and has to be reduced later; if it is too low, you give money away. A reliable valuation rests on comparable, actually notarised sales in the location, not on asking prices from portals.',
            },
            { kind: 'link', label: 'How properties are valued', href: '/valuation-methods' },
          ],
        },
        {
          id: 'unterlagen',
          heading: 'Step 2: Completing the documents',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Buyers and their banks need the land register extract, energy certificate, floor plans, living-area calculation and, depending on the property type, further documents. If anything is missing, financing is delayed – which is why checking the documents comes before marketing starts.',
            },
            {
              kind: 'link',
              label: 'Document checklist by property type',
              href: '/documents-checklist',
            },
          ],
        },
        {
          id: 'vermarktung',
          heading: 'Step 3: Marketing and viewings',
          blocks: [
            {
              kind: 'paragraph',
              text: 'A convincing exposé with good photos and a floor plan is the foundation. On top come portals, registered buyers and – where it suits the property – video, a 360° tour and social media. Viewings are only worthwhile with pre-qualified prospects: anyone who cannot demonstrate financing should not be shown round your house.',
            },
          ],
        },
        {
          id: 'verhandlung',
          heading: 'Step 4: Screening buyers and negotiating',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Before the notary appointment there should be a financing confirmation from the bank. Negotiations cover not only the price but also the handover date, furniture included in the sale and the condition at handover. Everything agreed belongs in the purchase contract later.',
            },
          ],
        },
        {
          id: 'notar',
          heading: 'Step 5: Notary appointment and handover',
          blocks: [
            {
              kind: 'paragraph',
              text: 'The notary drafts the purchase contract, both sides review it in advance and sign at the notarisation appointment. A priority notice of conveyance then protects the buyer in the land register, the notary announces when the purchase price is due, and after payment the keys and possession are handed over. The change of ownership in the land register follows a few weeks later.',
            },
            {
              kind: 'link',
              label: 'The notary appointment in detail',
              href: '/notary-appointment',
            },
          ],
        },
      ],
      faq: [
        {
          question: 'How long does selling a house take?',
          answer:
            'That depends on price, location, documents and demand. From the notarisation appointment to the handover it usually takes a few more weeks until the purchase price has been paid.',
        },
        {
          question: 'What is the most important step in a sale?',
          answer:
            'A realistic asking price. It decides whether serious buyers get in touch and how long marketing takes.',
        },
        {
          question: 'When do I receive the money?',
          answer:
            'The buyer pays as soon as the notary announces that payment is due – usually after the priority notice has been registered and all approvals are in place.',
        },
        {
          question: 'Do I need an estate agent to sell?',
          answer:
            'No, a private sale is allowed. An agent handles the valuation, documents, marketing, buyer screening and preparation of the notary appointment.',
        },
      ],
      related: [
        { label: 'Valuing a property correctly', href: '/valuation-methods' },
        { label: 'Document checklist by property type', href: '/documents-checklist' },
        { label: 'Selling without an agent', href: '/sell-without-agent' },
        { label: 'Notary appointment and purchase contract', href: '/notary-appointment' },
      ],
      cta: {
        title: 'We take the first step together',
        text: 'With a free initial assessment you know where your property stands on price – and how the sale would work in your case.',
      },
    },
  },
}
