import type { GuideDefinition } from './types'

/**
 * „Meine Situation" 07 · Gewerbeimmobilie (Umsetzungsvorlage, Stand 07.10.2026). Ersetzt die
 * frühere Situationsseite `/de/nische/gewerbe`, die per 301 hierher weiterleitet
 * (`next.config.ts`). Die Objektart-Seiten unter `/sell/[slug]` bleiben unberührt.
 */
export const SELL_COMMERCIAL_PROPERTY: GuideDefinition = {
  id: 'sell-commercial-property',
  internal: '/sell-commercial-property',
  updated: '2026-10-07',
  keywords: [
    'Gewerbeimmobilie verkaufen Nürnberg',
    'Wohn- und Geschäftshaus verkaufen',
    'Büro verkaufen',
    'Praxis verkaufen',
    'Ertragswert Gewerbeimmobilie',
  ],
  copy: {
    de: {
      shortTitle: 'Gewerbeimmobilie',
      title: 'Gewerbeimmobilie verkaufen in Nürnberg und der Metropolregion',
      metaTitle: 'Gewerbeimmobilie verkaufen in Nürnberg & Region | Immonation',
      metaDescription:
        'Büro, Praxis, Laden oder Wohn- und Geschäftshaus verkaufen: Ertragswert, Mietverträge, Umsatzsteuer und diskrete Investorenansprache – professionell begleitet.',
      lede: 'Gewerbeimmobilien werden anders gekauft als Wohnungen: Investoren rechnen mit Mieten, Laufzeiten und Risiken. Wer diese Zahlen sauber aufbereitet, verkauft schneller und zu einem besseren Preis. Wir haben unter anderem ein Medizinisches Versorgungszentrum in Fürth an Investoren vermittelt.',
      teaser: 'Ertragswert, Mietverträge und diskrete Investorenansprache',
      sections: [
        {
          id: 'bewertung-durch-kaeufer',
          heading: 'Wie Käufer eine Gewerbeimmobilie bewerten',
          blocks: [
            {
              kind: 'table',
              caption: 'Wie Käufer eine Gewerbeimmobilie bewerten',
              head: ['Faktor', 'Warum er zählt'],
              rows: [
                ['Jahresnettokaltmiete', 'Grundlage des Ertragswerts'],
                ['Mietvertragslaufzeit (WALT)', 'Lange, feste Laufzeiten senken das Risiko'],
                ['Mieterbonität', 'Ein starker Mieter erhöht den Wert'],
                ['Lage und Drittverwendbarkeit', 'Kann die Fläche auch anders genutzt werden?'],
                ['Zustand und Investitionsstau', 'Dach, Technik, Energie, Brandschutz'],
                ['Umsatzsteuer', 'Option zur Umsatzsteuer kann für den Käufer entscheidend sein'],
              ],
            },
          ],
        },
        {
          id: 'unterlagen',
          heading: 'Unterlagen, die Investoren erwarten',
          blocks: [
            {
              kind: 'list',
              items: [
                'Mieterliste mit Flächen, Mieten, Laufzeiten und Indexierung',
                'Alle Mietverträge mit Nachträgen',
                'Betriebskostenabrechnungen der letzten Jahre',
                'Grundbuch, Baugenehmigungen, Grundrisse und Flächenberechnung',
                'Energieausweis und Wartungsnachweise',
                'Übersicht über Investitionen und bekannte Mängel',
              ],
            },
          ],
        },
        {
          id: 'vorgehen',
          heading: 'Unser Vorgehen',
          blocks: [
            {
              kind: 'steps',
              items: [
                'Bewertung nach Ertrags- und Vergleichswert',
                'Aufbereitung eines Investoren-Exposés mit allen Kennzahlen',
                'Diskrete Ansprache passender Investoren aus unserem Netzwerk, auf Wunsch mit Vertraulichkeitsvereinbarung',
                'Datenraum für die Prüfung durch Käufer und Banken',
                'Verhandlung und Begleitung bis zum Notar, inklusive Abstimmung mit Ihrem Steuerberater',
              ],
            },
          ],
        },
        {
          id: 'steuern',
          heading: 'Steuern im Blick',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Beim Verkauf von Gewerbeimmobilien spielen Umsatzsteuer, Spekulationsfrist im Privatvermögen oder die Besteuerung im Betriebsvermögen eine Rolle. Die Grunderwerbsteuer in Bayern beträgt 3,5 % und wird üblicherweise vom Käufer getragen. Klären Sie steuerliche Fragen frühzeitig mit Ihrem Steuerberater.',
            },
          ],
        },
      ],
      faq: [
        {
          question: 'Verkaufen Sie auch vermietete Gewerbeobjekte?',
          answer: 'Ja. Vermietete Objekte sind für Kapitalanleger oft besonders interessant.',
        },
        {
          question: 'Bleibt der Verkauf vertraulich gegenüber den Mietern?',
          answer:
            'Ja. Wir sprechen Investoren gezielt und diskret an, auf Wunsch mit Vertraulichkeitsvereinbarung.',
        },
        {
          question: 'Was ist ein realistischer Kaufpreisfaktor?',
          answer:
            'Das hängt von Lage, Mieter und Zustand ab. Wir leiten ihn aus vergleichbaren Transaktionen her.',
        },
        {
          question: 'Begleiten Sie auch Wohn- und Geschäftshäuser?',
          answer: 'Ja, gemischt genutzte Objekte gehören zu unserem Alltag.',
        },
      ],
      related: [
        {
          label: 'Mehrfamilienhaus verkaufen',
          href: { pathname: '/sell/[slug]', params: { slug: 'mehrfamilienhaus' } },
        },
        {
          label: 'Referenz Versorgungszentrum Fürth',
          href: { pathname: '/references/[slug]', params: { slug: 'fuerth-versorgungszentrum' } },
        },
        { label: 'Kostenlose Bewertung', href: '/property-valuation' },
      ],
      cta: {
        title: 'Ihre Gewerbeimmobilie diskret verkaufen',
        text: 'Kostenlos, vertraulich und ohne Verkaufsdruck.',
        primaryLabel: 'Kostenlose Bewertung starten',
      },
    },
    en: {
      shortTitle: 'Commercial property',
      title: 'Selling commercial property in Nuremberg and the metropolitan region',
      metaTitle: 'Selling commercial property in Nuremberg & the region | Immonation',
      metaDescription:
        'Selling an office, practice, shop or mixed-use residential and commercial building: income value, leases, VAT and discreet outreach to investors – with professional support.',
      lede: 'Commercial properties are bought differently from flats: investors calculate with rents, lease terms and risks. Anyone who prepares these figures properly sells faster and at a better price. Among other properties, we have brokered a medical centre in Fürth to investors.',
      teaser: 'Income value, leases and discreet outreach to investors',
      sections: [
        {
          id: 'bewertung-durch-kaeufer',
          heading: 'How buyers assess a commercial property',
          blocks: [
            {
              kind: 'table',
              caption: 'How buyers assess a commercial property',
              head: ['Factor', 'Why it matters'],
              rows: [
                ['Annual net rent (excluding service charges)', 'The basis of the income value'],
                ['Lease term (WALT)', 'Long, fixed terms reduce the risk'],
                ['Tenant creditworthiness', 'A strong tenant increases the value'],
                ['Location and alternative use', 'Could the space also be used differently?'],
                [
                  'Condition and investment backlog',
                  'Roof, building services, energy, fire safety',
                ],
                ['VAT', 'Opting into VAT can be decisive for the buyer'],
              ],
            },
          ],
        },
        {
          id: 'unterlagen',
          heading: 'Documents investors expect',
          blocks: [
            {
              kind: 'list',
              items: [
                'Tenancy schedule with floor areas, rents, lease terms and indexation',
                'All leases including addenda',
                'Service charge statements for recent years',
                'Land register, building permits, floor plans and floor area calculation',
                'Energy certificate and maintenance records',
                'Overview of investments and known defects',
              ],
            },
          ],
        },
        {
          id: 'vorgehen',
          heading: 'How we proceed',
          blocks: [
            {
              kind: 'steps',
              items: [
                'Valuation using the income and comparative value methods',
                'Preparation of an investor exposé with all key figures',
                'Discreet outreach to suitable investors from our network, with a non-disclosure agreement on request',
                'Data room for due diligence by buyers and banks',
                'Negotiation and support through to the notary, including coordination with your tax adviser',
              ],
            },
          ],
        },
        {
          id: 'steuern',
          heading: 'Keeping an eye on taxes',
          blocks: [
            {
              kind: 'paragraph',
              text: 'When selling commercial property, VAT, the speculation period for privately held assets or taxation as business assets all play a role. Real estate transfer tax in Bavaria is 3.5 % and is usually paid by the buyer. Clarify tax questions with your tax adviser at an early stage.',
            },
          ],
        },
      ],
      faq: [
        {
          question: 'Do you also sell let commercial properties?',
          answer: 'Yes. Let properties are often particularly attractive to investors.',
        },
        {
          question: 'Does the sale remain confidential from the tenants?',
          answer:
            'Yes. We approach investors in a targeted and discreet way, with a non-disclosure agreement on request.',
        },
        {
          question: 'What is a realistic purchase price multiplier?',
          answer:
            'That depends on location, tenant and condition. We derive it from comparable transactions.',
        },
        {
          question: 'Do you also handle mixed-use residential and commercial buildings?',
          answer: 'Yes, mixed-use properties are part of our day-to-day work.',
        },
      ],
      related: [
        {
          label: 'Selling an apartment building',
          href: { pathname: '/sell/[slug]', params: { slug: 'apartment-building' } },
        },
        {
          label: 'Reference: medical centre in Fürth',
          href: { pathname: '/references/[slug]', params: { slug: 'fuerth-versorgungszentrum' } },
        },
        { label: 'Free valuation', href: '/property-valuation' },
      ],
      cta: {
        title: 'Sell your commercial property discreetly',
        text: 'Free, confidential, and without sales pressure.',
        primaryLabel: 'Start a free valuation',
      },
    },
  },
}
