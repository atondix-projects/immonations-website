import { REAL_REVIEWS_POST_SLUG } from '@/lib/content/blog'
import type { GuideDefinition } from './types'

/**
 * Bewertungszahlen wie in der Kundenvorlage (Entscheidung 2026-09-21: 4,9 / 230,
 * über 300 auf 10 Portalen). `/reviews` liest die Google-Zahlen live bzw. aus dem
 * Fallback in `google-reviews.ts`; ein Contract-Test prüft, dass beide Stellen
 * denselben Fallback nennen, damit die Seiten nicht unbemerkt auseinanderlaufen.
 */
export const IMMONATION_EXPERIENCES: GuideDefinition = {
  id: 'immonation-experiences',
  internal: '/immonation-experiences',
  updated: '2026-09-21',
  keywords: [
    'Immonation Erfahrungen',
    'Immonation Bewertungen',
    'Immonation GmbH Erfahrungen',
    'Immobilienmakler Zirndorf Erfahrungen',
  ],
  copy: {
    de: {
      shortTitle: 'Immonation Erfahrungen',
      title: 'Immonation Erfahrungen – echte Bewertungen und Ergebnisse',
      // Ohne „| Immonation“: der Titel beginnt bereits mit der Marke (Marke genau einmal).
      metaTitle: 'Immonation Erfahrungen – echte Bewertungen & Ergebnisse',
      metaDescription:
        'Immonation Erfahrungen: 4,9/5 bei Google, über 300 Bewertungen auf 10 Portalen, echte Kundenstimmen und unabhängige Auszeichnungen.',
      lede: 'Bevor Sie Ihre Immobilie in fremde Hände geben, wollen Sie wissen, mit wem Sie es zu tun haben. Hier finden Sie unsere Bewertungen, echte Kundenstimmen und nachprüfbare Ergebnisse – transparent und aus unabhängigen Quellen.',
      teaser: 'Echte Bewertungen & Ergebnisse',
      sections: [
        {
          id: 'bewertungen',
          heading: 'Wie bewerten Kunden die Immonation?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Die Immonation ist auf zehn Bewertungsportalen mit einem eigenen Profil vertreten – zusammen über 300 Bewertungen. Bei Google liegt die Bewertung bei 4,9 von 5 aus 230 Bewertungen, auf fünf Portalen erreicht die Immonation die Bestnote 5,0.',
            },
            { kind: 'link', label: 'Alle Bewertungsportale im Überblick', href: '/reviews' },
          ],
        },
        {
          id: 'portale',
          heading: 'Auf welchen Portalen finde ich Bewertungen?',
          blocks: [
            {
              kind: 'list',
              items: [
                'Google',
                'Trustpilot',
                'immowelt',
                '11880',
                'golocal',
                'Maklersieger (verifiziertes Maklerprofil)',
              ],
            },
          ],
        },
        {
          id: 'kundenstimmen',
          heading: 'Was Kunden konkret sagen',
          blocks: [
            {
              kind: 'quote',
              text: 'Die offene Kommunikation und die nachvollziehbare Preisstrategie haben uns auch in einem schwierigen Zinsumfeld Sicherheit gegeben.',
              context: 'nach professionell gesteuertem Wohnungsverkauf',
            },
            {
              kind: 'quote',
              text: 'Ich bin rundum begeistert von der Betreuung und dem Ablauf meines Hausverkaufs. Vom ersten Beratungsgespräch an fühlte ich mich bestens aufgehoben.',
              context: 'nach persönlich begleitetem Hausverkauf',
            },
            {
              kind: 'quote',
              text: 'Zielorientiert, kompetent und zuverlässig – auch bei einem anspruchsvollen Verkaufsprozess war jederzeit ein persönlicher Ansprechpartner erreichbar.',
              context: 'nach dem Verkauf einer Gewerbeimmobilie',
            },
          ],
        },
        {
          id: 'auszeichnungen',
          heading: 'Unabhängig ausgezeichnet',
          blocks: [
            {
              kind: 'list',
              items: [
                'F.A.Z. INSTITUT – TOP Makler 2026',
                'Capital Makler-Kompass – Top-Makler Nürnberg',
                'immowelt Business Partner (seit 2024 durchgehend)',
                'Deutscher Immobilienpreis 2021, Kategorie Network',
              ],
            },
          ],
        },
        {
          id: 'echte-bewertungen-erkennen',
          heading: 'Woran Sie echte Bewertungen erkennen',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Echte Bewertungen sind öffentlich auf den Portalen einsehbar und mit einem Profil verknüpft. Unser Maklersieger-Profil ist zusätzlich unabhängig geprüft. Worauf Sie bei Bewertungen achten sollten, lesen Sie in unserem Ratgeber.',
            },
            {
              kind: 'link',
              label: 'Echte von gefälschten Bewertungen unterscheiden',
              href: { pathname: '/blog/[slug]', params: { slug: REAL_REVIEWS_POST_SLUG.de } },
            },
          ],
        },
      ],
      faq: [
        {
          question: 'Wie viele Bewertungen hat die Immonation?',
          answer:
            'Über 300 Bewertungen auf zehn Portalen; bei Google 4,9 von 5 aus 230 Bewertungen.',
        },
        {
          question: 'Sind die Bewertungen echt?',
          answer:
            'Ja. Sie sind öffentlich auf den jeweiligen Portalen einsehbar, und das Maklerprofil ist über Maklersieger unabhängig verifiziert.',
        },
        {
          question: 'Wo hat die Immonation ihren Sitz?',
          answer: 'In Zirndorf, Nürnberger Straße 18 – im Herzen der Metropolregion Nürnberg.',
        },
        {
          question: 'Seit wann gibt es die Immonation?',
          answer: 'Die Immonation ist inhabergeführt und seit 2017 am Markt – kein Franchise.',
        },
      ],
      related: [
        { label: 'Bewertungen auf 10 Portalen', href: '/reviews' },
        { label: 'Kundenstimmen im Volltext', href: '/testimonials' },
        { label: 'Auszeichnungen', href: '/awards' },
        { label: 'Referenzen: verkaufte Immobilien', href: '/references' },
      ],
      cta: {
        title: 'Überzeugen Sie sich selbst',
        text: 'Lernen Sie uns im persönlichen Gespräch kennen – oder starten Sie direkt mit einer kostenlosen Ersteinschätzung.',
      },
    },
    en: {
      shortTitle: 'Immonation reviews',
      title: 'Immonation reviews and experiences – real ratings and results',
      metaTitle: 'Immonation reviews & experiences – real ratings and results',
      metaDescription:
        'Immonation reviews: 4.9/5 on Google, more than 300 reviews on 10 portals, real client testimonials and independent awards.',
      lede: 'Before you put your property into someone else’s hands, you want to know who you are dealing with. Here you will find our reviews, real client testimonials and verifiable results – transparent and from independent sources.',
      teaser: 'Real reviews & results',
      sections: [
        {
          id: 'bewertungen',
          heading: 'How do clients rate Immonation?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Immonation has its own profile on ten review portals – with more than 300 reviews in total. On Google the rating is 4.9 out of 5 from 230 reviews, and on five portals Immonation achieves the top score of 5.0.',
            },
            { kind: 'link', label: 'All review portals at a glance', href: '/reviews' },
          ],
        },
        {
          id: 'portale',
          heading: 'On which portals can I find reviews?',
          blocks: [
            {
              kind: 'list',
              items: [
                'Google',
                'Trustpilot',
                'immowelt',
                '11880',
                'golocal',
                'Maklersieger (verified agent profile)',
              ],
            },
          ],
        },
        {
          id: 'kundenstimmen',
          heading: 'What clients actually say',
          blocks: [
            {
              kind: 'quote',
              text: 'The open communication and the transparent pricing strategy gave us confidence even in a difficult interest-rate environment.',
              context: 'after a professionally managed flat sale',
            },
            {
              kind: 'quote',
              text: 'I am thoroughly delighted with the support and the course of my house sale. From the first consultation, I felt in the best hands.',
              context: 'after a personally supported house sale',
            },
            {
              kind: 'quote',
              text: 'Goal-oriented, competent and reliable – even in a demanding sales process, a personal contact was always available.',
              context: 'after the sale of a commercial property',
            },
          ],
        },
        {
          id: 'auszeichnungen',
          heading: 'Independently recognised',
          blocks: [
            {
              kind: 'list',
              items: [
                'F.A.Z. INSTITUT – TOP Agent 2026',
                'Capital Makler-Kompass – top agent in Nuremberg',
                'immowelt Business Partner (continuously since 2024)',
                'Deutscher Immobilienpreis 2021, Network category',
              ],
            },
          ],
        },
        {
          id: 'echte-bewertungen-erkennen',
          heading: 'How to recognise genuine reviews',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Genuine reviews are publicly visible on the portals and linked to a profile. Our Maklersieger profile is also independently verified. Our guide explains what to look out for in reviews.',
            },
            {
              kind: 'link',
              label: 'Telling real reviews from fake ones',
              href: { pathname: '/blog/[slug]', params: { slug: REAL_REVIEWS_POST_SLUG.en } },
            },
          ],
        },
      ],
      faq: [
        {
          question: 'How many reviews does Immonation have?',
          answer: 'More than 300 reviews on ten portals; on Google, 4.9 out of 5 from 230 reviews.',
        },
        {
          question: 'Are the reviews genuine?',
          answer:
            'Yes. They are publicly visible on the respective portals, and the agent profile is independently verified through Maklersieger.',
        },
        {
          question: 'Where is Immonation based?',
          answer:
            'In Zirndorf, Nürnberger Straße 18 – at the heart of the Nuremberg metropolitan region.',
        },
        {
          question: 'How long has Immonation been around?',
          answer:
            'Immonation is owner-managed and has been on the market since 2017 – not a franchise.',
        },
      ],
      related: [
        { label: 'Reviews on 10 portals', href: '/reviews' },
        { label: 'Full client testimonials', href: '/testimonials' },
        { label: 'Awards', href: '/awards' },
        { label: 'References: sold properties', href: '/references' },
      ],
      cta: {
        title: 'See for yourself',
        text: 'Get to know us in a personal conversation – or start straight away with a free initial assessment.',
      },
    },
  },
}
