import type { GuideDefinition } from './types'

export const SELL_WITHOUT_AGENT: GuideDefinition = {
  id: 'sell-without-agent',
  internal: '/sell-without-agent',
  updated: '2026-09-21',
  keywords: [
    'Immobilie verkaufen ohne Makler',
    'Haus privat verkaufen',
    'Wohnung ohne Makler verkaufen',
    'Privatverkauf Immobilie Ablauf',
    'ohne Makler verkaufen Fehler',
  ],
  copy: {
    de: {
      shortTitle: 'Ohne Makler verkaufen',
      title: 'Immobilie verkaufen ohne Makler – der ehrliche Ratgeber zum Privatverkauf',
      metaTitle: 'Immobilie verkaufen ohne Makler – Privatverkauf-Ratgeber | Immonation',
      metaDescription:
        'Immobilie ohne Makler verkaufen: Ablauf in 7 Schritten, nötige Unterlagen, typische Fehler und wann sich der Privatverkauf wirklich lohnt.',
      lede: 'Den Verkauf selbst in die Hand nehmen und die Provision sparen – das klingt verlockend. Für manche Eigentümer funktioniert der Privatverkauf, für viele wird er am Ende teurer als gedacht. Dieser Ratgeber zeigt Schritt für Schritt, wie ein Verkauf ohne Makler abläuft, wo die Fallstricke liegen und wann sich professionelle Unterstützung rechnet.',
      teaser: 'Privatverkauf ehrlich abgewogen',
      sections: [
        {
          id: 'wann-lohnt-sich-der-privatverkauf',
          heading: 'Wann sich der Privatverkauf lohnt',
          blocks: [
            {
              kind: 'list',
              items: [
                'Sie kennen den realistischen Marktwert Ihrer Immobilie',
                'Die Lage ist stark gefragt und die Immobilie „verkauft sich fast von selbst“',
                'Sie haben bereits einen konkreten, zahlungsfähigen Käufer',
                'Sie haben Zeit für Anfragen, Besichtigungen und Verhandlungen',
                'Sie fühlen sich mit Unterlagen, Preisfindung und Vertragsablauf sicher',
              ],
            },
          ],
        },
        {
          id: 'ablauf-in-7-schritten',
          heading: 'Immobilie privat verkaufen: Ablauf in 7 Schritten',
          blocks: [
            {
              kind: 'steps',
              items: [
                'Marktwert ermitteln – über Vergleichspreise, Bodenrichtwert oder eine Bewertung',
                'Unterlagen vollständig zusammenstellen (u. a. Energieausweis, Grundbuchauszug, Grundriss)',
                'Aussagekräftiges Exposé mit guten Fotos erstellen',
                'In Portalen und im Umfeld inserieren – mit den gesetzlichen Pflichtangaben',
                'Anfragen beantworten und Besichtigungen organisieren',
                'Verhandeln und die Bonität des Käufers prüfen (Finanzierungsbestätigung)',
                'Notartermin vorbereiten, Kaufvertrag beurkunden und Übergabe durchführen',
              ],
            },
          ],
        },
        {
          id: 'unterlagen',
          heading: 'Welche Unterlagen brauche ich?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Ohne vollständige Unterlagen springen Käufer ab und die Finanzierung stockt. Welche Dokumente je nach Objektart nötig sind, zeigt unsere Checkliste.',
            },
            {
              kind: 'link',
              label: 'Zur Unterlagen-Checkliste nach Objektart',
              href: '/documents-checklist',
            },
          ],
        },
        {
          id: 'haeufige-fehler',
          heading: 'Die häufigsten Fehler beim Verkauf ohne Makler',
          blocks: [
            {
              kind: 'list',
              items: [
                'Falscher Preis: zu hoch angesetzt wird die Immobilie zum Ladenhüter, zu niedrig verschenken Sie Geld',
                'Schwache Fotos und ein lieblos formuliertes Exposé',
                'Fehlende oder unvollständige Unterlagen',
                'Besichtigungstourismus – viel Aufwand mit Interessenten ohne Kaufabsicht',
                'Bonität nicht geprüft: Der Käufer bekommt die Finanzierung nicht und der Verkauf platzt',
                'Rechtliche Fehler und emotional geführte Verhandlungen',
              ],
            },
          ],
        },
        {
          id: 'kosten',
          heading: 'Was kostet der Verkauf ohne Makler wirklich?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Sie sparen die Provision – tragen aber Kosten für Energieausweis, Fotos und Inserate sowie viel Zeit. Das größte Risiko ist ein zu niedrig erzielter Verkaufspreis: Schon wenige Prozent Unterschied übersteigen oft die vermeintlich gesparte Provision.',
            },
          ],
        },
        {
          id: 'privatverkauf-oder-makler',
          heading: 'Privatverkauf oder Makler – ehrlich abgewogen',
          blocks: [
            {
              kind: 'table',
              caption: 'Privatverkauf und Verkauf mit Immonation im Vergleich',
              head: ['Kriterium', 'Privatverkauf', 'Mit Immonation'],
              rows: [
                [
                  'Preisfindung',
                  'selbst recherchiert',
                  'marktdatenbasiert, aus beurkundeten Abschlüssen',
                ],
                ['Reichweite', 'Portale', 'Portale, Social Media und Suchkunden-Netzwerk'],
                ['Zeitaufwand', 'hoch, bei Ihnen', 'gering, wir steuern'],
                ['Käuferprüfung', 'selbst', 'Bonität und Ernsthaftigkeit vorab geprüft'],
                ['Diskretion', 'öffentliches Inserat', 'auf Wunsch ganz ohne Inserat'],
                ['Rechtssicherheit', 'Eigenverantwortung', 'begleitet bis zum Notar'],
              ],
            },
          ],
        },
      ],
      faq: [
        {
          question: 'Ist der Verkauf ohne Makler erlaubt?',
          answer: 'Ja. Jeder Eigentümer darf seine Immobilie privat verkaufen.',
        },
        {
          question: 'Welche Unterlagen sind Pflicht?',
          answer:
            'Unter anderem ein gültiger Energieausweis (mit Pflichtangaben im Inserat), Grundbuchauszug, Grundriss und Wohnflächenberechnung.',
        },
        {
          question: 'Brauche ich einen Notar?',
          answer:
            'Ja. Jeder Immobilienkaufvertrag muss in Deutschland notariell beurkundet werden – auch beim Privatverkauf.',
        },
        {
          question: 'Wie ermittle ich den Wert selbst?',
          answer:
            'Über Vergleichspreise, den Bodenrichtwert oder ein Gutachten. Schneller geht eine kostenlose Ersteinschätzung.',
        },
        {
          question: 'Wie erkenne ich zahlungsfähige Käufer?',
          answer:
            'Lassen Sie sich eine Finanzierungsbestätigung der Bank vorlegen, bevor Sie den Notartermin vereinbaren.',
        },
      ],
      related: [
        { label: 'Unterlagen-Checkliste nach Objektart', href: '/documents-checklist' },
        { label: 'Energieausweis: Pflicht, Varianten, Kosten', href: '/energy-certificate' },
        { label: 'So verkaufen wir Ihre Immobilie', href: '/sell' },
      ],
      cta: {
        title: 'Erst den Wert kennen, dann entscheiden',
        text: 'Ob privat oder mit uns: Eine kostenlose Ersteinschätzung zeigt Ihnen die realistische Preisspanne für Ihre Immobilie.',
      },
    },
    en: {
      shortTitle: 'Selling without an agent',
      title: 'Selling a property without an agent – the honest guide to a private sale',
      metaTitle: 'Selling property without an agent – private sale guide | Immonation',
      metaDescription:
        'Selling a property without an agent: the process in 7 steps, the documents you need, typical mistakes and when a private sale really pays off.',
      lede: 'Taking the sale into your own hands and saving the commission sounds tempting. For some owners a private sale works; for many it ends up costing more than expected. This guide shows step by step how a sale without an agent works, where the pitfalls are and when professional support pays for itself.',
      teaser: 'A private sale, honestly weighed up',
      sections: [
        {
          id: 'wann-lohnt-sich-der-privatverkauf',
          heading: 'When a private sale pays off',
          blocks: [
            {
              kind: 'list',
              items: [
                'You know the realistic market value of your property',
                'The location is in high demand and the property “almost sells itself”',
                'You already have a specific buyer who can pay',
                'You have time for enquiries, viewings and negotiations',
                'You feel confident about documents, pricing and the contract process',
              ],
            },
          ],
        },
        {
          id: 'ablauf-in-7-schritten',
          heading: 'Selling a property privately: the process in 7 steps',
          blocks: [
            {
              kind: 'steps',
              items: [
                'Determine the market value – using comparable prices, the land value or a valuation',
                'Assemble all documents (including the energy certificate, land register extract and floor plan)',
                'Create a convincing exposé with good photos',
                'Advertise on portals and locally – with the legally required details',
                'Answer enquiries and organise viewings',
                'Negotiate and check the buyer’s creditworthiness (financing confirmation)',
                'Prepare the notary appointment, notarise the purchase contract and hand over the property',
              ],
            },
          ],
        },
        {
          id: 'unterlagen',
          heading: 'Which documents do I need?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Without complete documents, buyers drop out and financing stalls. Our checklist shows which documents you need for each property type.',
            },
            {
              kind: 'link',
              label: 'Go to the document checklist by property type',
              href: '/documents-checklist',
            },
          ],
        },
        {
          id: 'haeufige-fehler',
          heading: 'The most common mistakes when selling without an agent',
          blocks: [
            {
              kind: 'list',
              items: [
                'The wrong price: set too high, the property sits on the market; set too low, you give money away',
                'Weak photos and a carelessly written exposé',
                'Missing or incomplete documents',
                'Viewing tourism – a lot of effort for people with no intention to buy',
                'Creditworthiness not checked: the buyer fails to get financing and the sale falls through',
                'Legal mistakes and emotionally driven negotiations',
              ],
            },
          ],
        },
        {
          id: 'kosten',
          heading: 'What does selling without an agent really cost?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'You save the commission – but you pay for the energy certificate, photos and listings, and you invest a lot of time. The biggest risk is a sale price that is too low: a difference of just a few per cent often exceeds the commission you thought you had saved.',
            },
          ],
        },
        {
          id: 'privatverkauf-oder-makler',
          heading: 'Private sale or agent – honestly weighed up',
          blocks: [
            {
              kind: 'table',
              caption: 'A private sale compared with selling through Immonation',
              head: ['Criterion', 'Private sale', 'With Immonation'],
              rows: [
                ['Pricing', 'your own research', 'based on market data from notarised sales'],
                ['Reach', 'portals', 'portals, social media and our buyer network'],
                ['Time required', 'high, on your side', 'low, we manage it'],
                [
                  'Buyer screening',
                  'by yourself',
                  'creditworthiness and seriousness checked in advance',
                ],
                ['Discretion', 'public listing', 'no listing at all if you prefer'],
                ['Legal certainty', 'your own responsibility', 'supported up to the notary'],
              ],
            },
          ],
        },
      ],
      faq: [
        {
          question: 'Is it allowed to sell without an agent?',
          answer: 'Yes. Every owner may sell their property privately.',
        },
        {
          question: 'Which documents are mandatory?',
          answer:
            'Among others, a valid energy certificate (with the required details in the listing), a land register extract, a floor plan and a living-area calculation.',
        },
        {
          question: 'Do I need a notary?',
          answer:
            'Yes. Every property purchase contract in Germany must be notarised – including a private sale.',
        },
        {
          question: 'How do I determine the value myself?',
          answer:
            'Using comparable prices, the land value or an expert report. A free initial assessment is quicker.',
        },
        {
          question: 'How do I recognise buyers who can pay?',
          answer:
            'Ask for a financing confirmation from the bank before you arrange the notary appointment.',
        },
      ],
      related: [
        { label: 'Document checklist by property type', href: '/documents-checklist' },
        { label: 'Energy certificate: requirements, types, costs', href: '/energy-certificate' },
        { label: 'How we sell your property', href: '/sell' },
      ],
      cta: {
        title: 'Know the value first, then decide',
        text: 'Privately or with us: a free initial assessment shows you the realistic price range for your property.',
      },
    },
  },
}
