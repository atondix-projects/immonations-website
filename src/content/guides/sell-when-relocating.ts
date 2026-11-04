import type { GuideDefinition } from './types'

/**
 * „Meine Situation" 04 · Umzug (Umsetzungsvorlage, Stand 07.10.2026). Ersetzt die frühere
 * Situationsseite `/de/nische/umzug`, die per 301 hierher weiterleitet (`next.config.ts`).
 */
export const SELL_WHEN_RELOCATING: GuideDefinition = {
  id: 'sell-when-relocating',
  internal: '/sell-when-relocating',
  updated: '2026-10-07',
  keywords: [
    'Immobilie verkaufen Umzug',
    'Immobilie verkaufen aus der Ferne',
    'erst verkaufen oder erst kaufen',
    'Brückenfinanzierung Immobilie',
  ],
  copy: {
    de: {
      shortTitle: 'Verkauf beim Umzug',
      title: 'Immobilie verkaufen wegen Umzug',
      metaTitle:
        'Immobilie verkaufen wegen Umzug – Timing, Brückenfinanzierung, Tipps | Immonation',
      metaDescription:
        'Umzug wegen Job, Familie oder Ruhestand: So verkaufen Sie Ihre Immobilie in Nürnberg, Fürth und Erlangen im richtigen Zeitfenster – auch aus der Ferne.',
      lede: 'Neuer Job, Familienzuwachs, Ruhestand am Meer: Ein Umzug hat feste Termine – Ihr Verkauf sollte sich danach richten, nicht umgekehrt. Wir planen den Verkauf rückwärts vom Umzugsdatum und begleiten Sie auch, wenn Sie schon weggezogen sind.',
      teaser: 'Rückwärts vom Umzugsdatum geplant',
      sections: [
        {
          id: 'erst-verkaufen-oder-kaufen',
          heading: 'Erst verkaufen oder erst kaufen?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Die beste Lösung hängt von Ihrer Finanzierung ab. Eine belastbare Bewertung ist die Grundlage für jedes Gespräch mit der Bank – auch für eine Brückenfinanzierung.',
            },
            {
              kind: 'table',
              caption: 'Erst verkaufen, erst kaufen oder Brückenfinanzierung im Vergleich',
              head: ['Variante', 'Vorteil', 'Risiko'],
              tones: [null, 'pro', 'con'],
              rows: [
                [
                  'Erst verkaufen',
                  'Klare Finanzierung, keine doppelte Belastung',
                  'Übergangslösung zum Wohnen nötig',
                ],
                ['Erst kaufen', 'Kein Zwischenumzug', 'Doppelte Belastung, Zeitdruck beim Verkauf'],
                [
                  'Gleichzeitig mit abgestimmten Terminen',
                  'Ein Umzug, planbare Kosten',
                  'Erfordert gute Koordination',
                ],
                [
                  'Brückenfinanzierung',
                  'Kauf vor Verkauf möglich',
                  'Zinskosten, Bank verlangt realistische Bewertung',
                ],
              ],
            },
          ],
        },
        {
          id: 'zeitplan',
          heading: 'Ihr Zeitplan rückwärts gerechnet',
          blocks: [
            {
              kind: 'list',
              items: [
                'Ab sechs Monaten vor dem Umzug: Bewertung, Unterlagen, Strategie',
                'Drei bis vier Monate vorher: Vermarktungsstart, Besichtigungen',
                'Zwei Monate vorher: Notartermin',
                'Umzugstag: Übergabe mit Protokoll und Zählerständen',
              ],
            },
          ],
        },
        {
          id: 'aus-der-ferne',
          heading: 'Verkaufen aus der Ferne',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Sie sind schon umgezogen? Kein Problem. Wir übernehmen Besichtigungen, halten Sie mit Berichten auf dem Laufenden und stimmen Entscheidungen per Telefon oder Video ab. Den Notartermin können Sie auch über eine Vollmacht oder bei einem Notar an Ihrem neuen Wohnort wahrnehmen. Unser 360°-Rundgang sorgt dafür, dass nur ernsthafte Interessenten vor Ort erscheinen.',
            },
          ],
        },
        {
          id: 'steuern',
          heading: 'Steuern beachten',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Haben Sie die Immobilie selbst bewohnt – im Verkaufsjahr und den beiden Jahren davor –, fällt keine Spekulationssteuer an. Bei vermieteten Objekten gilt die Zehnjahresfrist. Ein kurzer Check mit dem Steuerberater lohnt sich, bevor Sie den Verkaufstermin festlegen.',
            },
          ],
        },
      ],
      faq: [
        {
          question: 'Wie lange dauert ein Verkauf?',
          answer:
            'Typischerweise sechs bis zwölf Wochen ab Vermarktungsstart, über unser Suchkunden-Netzwerk oft schneller.',
        },
        {
          question: 'Muss ich zum Notartermin anreisen?',
          answer:
            'Nicht unbedingt. Eine Vollmacht oder ein Notar an Ihrem neuen Wohnort sind möglich.',
        },
        {
          question: 'Sollte ich die Immobilie vor dem Verkauf leer räumen?',
          answer:
            'Leere Räume wirken oft kleiner. Mit KI-Visualisierung zeigen wir, wie die Räume eingerichtet aussehen.',
        },
        {
          question: 'Wer kümmert sich um die Immobilie, wenn ich weg bin?',
          answer:
            'Wir halten Kontakt zu Hausverwaltung oder Nachbarn und organisieren Besichtigungen vor Ort.',
        },
      ],
      related: [
        { label: 'Virtuelle Besichtigung', href: '/virtual-tour' },
        { label: 'Kostenlose Bewertung', href: '/property-valuation' },
        { label: 'Spekulationssteuer', href: '/speculation-tax' },
        { label: 'Finanzierung', href: '/financing' },
      ],
      cta: {
        title: 'Ihren Verkauf rund um den Umzug planen',
        text: 'Kostenlos, unverbindlich und abgestimmt auf Ihren Umzugstermin.',
        primaryLabel: 'Kostenlose Bewertung starten',
      },
    },
    en: {
      shortTitle: 'Selling when relocating',
      title: 'Selling property because of a move',
      metaTitle: 'Selling property because of a move – timing, bridging finance, tips | Immonation',
      metaDescription:
        'Moving for a job, family or retirement: how to sell your property in Nuremberg, Fürth and Erlangen within the right time window – even from a distance.',
      lede: 'A new job, a growing family, retirement by the sea: a move has fixed dates – your sale should fit around them, not the other way round. We plan the sale backwards from your moving date and support you even if you have already moved away.',
      teaser: 'Planned backwards from your moving date',
      sections: [
        {
          id: 'erst-verkaufen-oder-kaufen',
          heading: 'Sell first or buy first?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'The best solution depends on your financing. A reliable valuation is the basis for every conversation with the bank – including for bridging finance.',
            },
            {
              kind: 'table',
              caption: 'Selling first, buying first or bridging finance compared',
              head: ['Option', 'Advantage', 'Risk'],
              tones: [null, 'pro', 'con'],
              rows: [
                [
                  'Sell first',
                  'Clear financing, no double burden',
                  'Interim housing solution needed',
                ],
                ['Buy first', 'No interim move', 'Double burden, time pressure on the sale'],
                [
                  'At the same time, with coordinated dates',
                  'One move, predictable costs',
                  'Requires good coordination',
                ],
                [
                  'Bridging finance',
                  'Buying before selling is possible',
                  'Interest costs; the bank requires a realistic valuation',
                ],
              ],
            },
          ],
        },
        {
          id: 'zeitplan',
          heading: 'Your timeline, calculated backwards',
          blocks: [
            {
              kind: 'list',
              items: [
                'From six months before the move: valuation, documents, strategy',
                'Three to four months before: start of marketing, viewings',
                'Two months before: notary appointment',
                'Moving day: handover with a handover report and meter readings',
              ],
            },
          ],
        },
        {
          id: 'aus-der-ferne',
          heading: 'Selling from a distance',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Already moved? No problem. We take care of viewings, keep you up to date with reports and agree decisions with you by phone or video. You can also attend the notary appointment by power of attorney or at a notary in your new place of residence. Our 360° tour ensures that only serious prospective buyers turn up on site.',
            },
          ],
        },
        {
          id: 'steuern',
          heading: 'Keep an eye on taxes',
          blocks: [
            {
              kind: 'paragraph',
              text: 'If you lived in the property yourself – in the year of sale and the two years before – no speculation tax is due. For rented properties, the ten-year period applies. A quick check with your tax adviser is worthwhile before you set the sale date.',
            },
          ],
        },
      ],
      faq: [
        {
          question: 'How long does a sale take?',
          answer:
            'Typically six to twelve weeks from the start of marketing, often faster through our network of registered prospective buyers.',
        },
        {
          question: 'Do I have to travel to the notary appointment?',
          answer:
            'Not necessarily. A power of attorney or a notary in your new place of residence are possible.',
        },
        {
          question: 'Should I empty the property before the sale?',
          answer:
            'Empty rooms often look smaller. With AI visualisation, we show how the rooms look furnished.',
        },
        {
          question: 'Who looks after the property while I am away?',
          answer:
            'We stay in touch with the property management or neighbours and organise viewings on site.',
        },
      ],
      related: [
        { label: 'Virtual viewing', href: '/virtual-tour' },
        { label: 'Free valuation', href: '/property-valuation' },
        { label: 'Speculation tax', href: '/speculation-tax' },
        { label: 'Financing', href: '/financing' },
      ],
      cta: {
        title: 'Plan your sale around your move',
        text: 'Free, non-binding and aligned with your moving date.',
        primaryLabel: 'Start a free valuation',
      },
    },
  },
}
