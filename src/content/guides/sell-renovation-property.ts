import type { GuideDefinition } from './types'

export const SELL_RENOVATION_PROPERTY: GuideDefinition = {
  id: 'sell-renovation-property',
  internal: '/sell-renovation-property',
  updated: '2026-09-21',
  keywords: [
    'sanierungsbedürftiges Haus verkaufen',
    'unsanierte Wohnung verkaufen',
    'Haus mit Sanierungsstau verkaufen',
    'altes Haus verkaufen ohne Renovierung',
  ],
  copy: {
    de: {
      shortTitle: 'Sanierungsbedürftig verkaufen',
      title: 'Sanierungsbedürftiges Haus oder Wohnung verkaufen – ohne selbst zu renovieren',
      metaTitle: 'Sanierungsbedürftiges Haus/Wohnung verkaufen | Immonation',
      metaDescription:
        'Sanierungsbedürftiges Haus oder Wohnung verkaufen – ohne selbst zu renovieren: Zielgruppen, Preis, GEG-Pflichten und Potenzial sichtbar machen.',
      lede: 'Ein in die Jahre gekommenes Haus, eine unsanierte Wohnung, spürbarer Sanierungsstau: Verkaufen lässt sich das trotzdem – oft sogar gut. Entscheidend sind die richtige Zielgruppe, ein realistischer Preis und eine Präsentation, die das Potenzial sichtbar macht.',
      teaser: 'Ohne selbst zu renovieren',
      sections: [
        {
          id: 'sanieren-oder-unsaniert',
          heading: 'Sanieren oder unsaniert verkaufen?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Eine Vollsanierung vor dem Verkauf lohnt sich meist nicht: Sie kostet Zeit und Geld und trifft selten den Geschmack des späteren Käufers. Sinnvoller sind gezielte Kleinmaßnahmen (Aufräumen, kleine Reparaturen, gute Fotos) – und vor allem, das Potenzial sichtbar zu machen.',
            },
          ],
        },
        {
          id: 'zielgruppen',
          heading: 'Wer kauft sanierungsbedürftige Immobilien?',
          blocks: [
            {
              kind: 'list',
              items: [
                'Eigennutzer mit Vision, die nach eigenem Geschmack modernisieren wollen',
                'Handwerklich versierte Selbermacher',
                'Kapitalanleger, die modernisieren und vermieten',
                'Bauträger – bei Abriss- oder Neubaupotenzial',
              ],
            },
          ],
        },
        {
          id: 'ki-visualisierung',
          heading: 'Potenzial sichtbar machen mit KI-Visualisierung',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Leere oder veraltete Räume lassen offen, was möglich ist. Mit KI-Visualisierung zeigen wir denselben Raum eingerichtet oder saniert – klar gekennzeichnet und neben dem Originalfoto. So entsteht Vorstellungskraft, ohne dass etwas gebaut wird.',
            },
            { kind: 'link', label: 'Mehr zur KI-Visualisierung', href: '/staging' },
          ],
        },
        {
          id: 'preis',
          heading: 'Den Preis richtig ansetzen',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Ein sanierungsbedürftiges Objekt muss den Sanierungsstau ehrlich einpreisen. Ein zu hoher Preis führt zum Ladenhüter; ein transparent hergeleiteter Preis mit grober Einordnung der Modernisierungskosten schafft Vertrauen und ernsthafte Interessenten.',
            },
          ],
        },
        {
          id: 'geg-pflichten',
          heading: 'Nachrüstpflichten für den Käufer (GEG)',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Beim Eigentümerwechsel greifen nach dem Gebäudeenergiegesetz bestimmte Pflichten, die der neue Eigentümer in der Regel innerhalb von zwei Jahren erfüllen muss – etwa die Dämmung der obersten Geschossdecke oder des Dachs und der Austausch alter Heizkessel (Konstanttemperaturkessel, älter als 30 Jahre). Wer das offen kommuniziert, verkauft glaubwürdiger.',
            },
          ],
        },
        {
          id: 'vermietet-oder-leer',
          heading: 'Vermietet oder leerstehend verkaufen',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Auch eine vermietete oder leerstehende, ältere Immobilie lässt sich gut verkaufen – bei vermieteten Objekten sprechen wir gezielt Kapitalanleger an, bei leerstehenden zeigen wir das Wohnpotenzial per Visualisierung.',
            },
          ],
        },
      ],
      faq: [
        {
          question: 'Muss ich vor dem Verkauf sanieren?',
          answer:
            'Nein. In den meisten Fällen ist es wirtschaftlicher, unsaniert zu verkaufen und das Potenzial sichtbar zu machen.',
        },
        {
          question: 'Wie finde ich Käufer für ein sanierungsbedürftiges Haus?',
          answer:
            'Über die gezielte Ansprache der passenden Zielgruppe – Selbstnutzer mit Vision, Handwerker und Investoren – und über unser Suchkunden-Netzwerk.',
        },
        {
          question: 'Wie wird der Preis ermittelt?',
          answer:
            'Zustand und Sanierungsstau werden realistisch eingepreist, ergänzt um Vergleichswerte und eine fundierte Bewertung.',
        },
        {
          question: 'Welche Pflichten hat der Käufer nach dem Kauf?',
          answer:
            'Nach dem GEG greifen bestimmte Nachrüstpflichten, etwa zu Dämmung und Heizungstausch, meist innerhalb von zwei Jahren.',
        },
      ],
      related: [
        { label: 'KI-Visualisierung & digitales Home Staging', href: '/staging' },
        {
          label: 'Verkaufsanlass Sanierung',
          href: { pathname: '/situations/[slug]', params: { slug: 'sanierung' } },
        },
        { label: 'Energieausweis: Pflicht, Varianten, Kosten', href: '/energy-certificate' },
      ],
      cta: {
        title: 'Was ist Ihre Immobilie im heutigen Zustand wert?',
        text: 'Wir preisen den Sanierungsstau ehrlich ein und zeigen Ihnen, welche Käufergruppe für Ihr Objekt die richtige ist.',
      },
    },
    en: {
      shortTitle: 'Selling a property needing renovation',
      title: 'Selling a house or flat in need of renovation – without renovating it yourself',
      metaTitle: 'Selling a house/flat in need of renovation | Immonation',
      metaDescription:
        'Selling a house or flat in need of renovation – without renovating it yourself: target buyers, pricing, GEG obligations and making the potential visible.',
      lede: 'An ageing house, an unrenovated flat, a noticeable renovation backlog: you can still sell it – often well. What matters is the right target group, a realistic price and a presentation that makes the potential visible.',
      teaser: 'Without renovating it yourself',
      sections: [
        {
          id: 'sanieren-oder-unsaniert',
          heading: 'Renovate first or sell unrenovated?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'A full renovation before the sale rarely pays off: it costs time and money and seldom matches the future buyer’s taste. Targeted small measures (tidying up, minor repairs, good photos) make more sense – and above all, making the potential visible.',
            },
          ],
        },
        {
          id: 'zielgruppen',
          heading: 'Who buys properties in need of renovation?',
          blocks: [
            {
              kind: 'list',
              items: [
                'Owner-occupiers with a vision who want to modernise to their own taste',
                'Skilled do-it-yourselfers',
                'Investors who modernise and let',
                'Developers – where there is potential for demolition or new construction',
              ],
            },
          ],
        },
        {
          id: 'ki-visualisierung',
          heading: 'Making the potential visible with AI visualisation',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Empty or dated rooms leave open what is possible. With AI visualisation we show the same room furnished or renovated – clearly labelled and next to the original photo. That creates imagination without anything being built.',
            },
            { kind: 'link', label: 'More about AI visualisation', href: '/staging' },
          ],
        },
        {
          id: 'preis',
          heading: 'Setting the right price',
          blocks: [
            {
              kind: 'paragraph',
              text: 'A property in need of renovation has to price the renovation backlog in honestly. A price that is too high leaves it sitting on the market; a transparently derived price with a rough estimate of the modernisation costs builds trust and attracts serious buyers.',
            },
          ],
        },
        {
          id: 'geg-pflichten',
          heading: 'Retrofit obligations for the buyer (GEG)',
          blocks: [
            {
              kind: 'paragraph',
              text: 'When ownership changes, the German Building Energy Act triggers certain obligations that the new owner usually has to meet within two years – such as insulating the top-floor ceiling or the roof and replacing old boilers (constant-temperature boilers older than 30 years). Communicating this openly makes the sale more credible.',
            },
          ],
        },
        {
          id: 'vermietet-oder-leer',
          heading: 'Selling tenanted or vacant',
          blocks: [
            {
              kind: 'paragraph',
              text: 'An older property that is tenanted or vacant can also sell well – for tenanted properties we target investors, and for vacant ones we show the living potential through visualisation.',
            },
          ],
        },
      ],
      faq: [
        {
          question: 'Do I have to renovate before selling?',
          answer:
            'No. In most cases it is more economical to sell unrenovated and make the potential visible.',
        },
        {
          question: 'How do I find buyers for a house in need of renovation?',
          answer:
            'By targeting the right group – owner-occupiers with a vision, tradespeople and investors – and through our buyer network.',
        },
        {
          question: 'How is the price determined?',
          answer:
            'Condition and renovation backlog are priced in realistically, supplemented by comparable values and a sound valuation.',
        },
        {
          question: 'What obligations does the buyer have after the purchase?',
          answer:
            'Under the GEG, certain retrofit obligations apply, for example on insulation and replacing the heating, usually within two years.',
        },
      ],
      related: [
        { label: 'AI visualisation & digital home staging', href: '/staging' },
        {
          label: 'Selling situation: renovation',
          href: { pathname: '/situations/[slug]', params: { slug: 'renovation' } },
        },
        { label: 'Energy certificate: requirements, types, costs', href: '/energy-certificate' },
      ],
      cta: {
        title: 'What is your property worth as it stands today?',
        text: 'We price in the renovation backlog honestly and show you which buyer group is right for your property.',
      },
    },
  },
}
