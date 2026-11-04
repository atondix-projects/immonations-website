import type { GuideDefinition } from './types'

/**
 * „Meine Situation" 05 · Finanznot (Umsetzungsvorlage, Stand 07.10.2026). Ersetzt die frühere
 * Situationsseite `/de/nische/finanznot`, die per 301 hierher weiterleitet (`next.config.ts`).
 */
export const SELL_IN_FINANCIAL_DISTRESS: GuideDefinition = {
  id: 'sell-in-financial-distress',
  internal: '/sell-in-financial-distress',
  updated: '2026-10-07',
  keywords: [
    'Immobilie verkaufen finanzielle Notlage',
    'Immobilie verkaufen Raten nicht mehr bezahlbar',
    'Zwangsversteigerung vermeiden',
    'Verkauf vor Zwangsversteigerung',
  ],
  copy: {
    de: {
      shortTitle: 'Verkauf bei Finanznot',
      title: 'Immobilie verkaufen bei finanziellen Schwierigkeiten',
      metaTitle:
        'Immobilie verkaufen bei finanzieller Notlage – Zwangsversteigerung vermeiden | Immonation',
      metaDescription:
        'Raten nicht mehr bezahlbar? So verkaufen Sie Ihre Immobilie rechtzeitig selbst, vermeiden eine Zwangsversteigerung und behalten die Kontrolle – diskret und ohne Vorwürfe.',
      lede: 'Jobverlust, Trennung, Krankheit, steigende Zinsen nach Ablauf der Zinsbindung – finanzielle Engpässe können jeden treffen. Entscheidend ist der Zeitpunkt: Wer früh handelt, verkauft selbstbestimmt und zum Marktpreis. Wer wartet, riskiert eine Zwangsversteigerung.',
      teaser: 'Rechtzeitig verkaufen statt Zwangsversteigerung',
      sections: [
        {
          id: 'warnzeichen',
          heading: 'Warnzeichen, bei denen Sie handeln sollten',
          blocks: [
            {
              kind: 'list',
              items: [
                'Raten werden nur noch mit Dispo oder Krediten bezahlt',
                'Die Zinsbindung läuft aus und die Anschlussrate ist nicht tragbar',
                'Die Bank hat bereits gemahnt oder das Darlehen gekündigt',
                'Laufende Kosten wie Hausgeld, Grundsteuer oder Versicherung sind offen',
              ],
            },
          ],
        },
        {
          id: 'verkauf-vor-zwangsversteigerung',
          heading: 'Verkauf vor der Zwangsversteigerung',
          blocks: [
            {
              kind: 'table',
              caption: 'Rechtzeitiger Verkauf und Zwangsversteigerung im Vergleich',
              head: ['', 'Rechtzeitiger Verkauf', 'Zwangsversteigerung'],
              tones: [null, 'pro', 'con'],
              rows: [
                ['Preis', 'Marktpreis durch gezielte Vermarktung', 'Häufig deutlich darunter'],
                [
                  'Restschuld',
                  'Geringer, oft vollständig getilgt',
                  'Oft verbleibt eine Restschuld',
                ],
                [
                  'Diskretion',
                  'Ohne öffentliches Inserat möglich',
                  'Öffentlicher Termin mit Adresse',
                ],
                [
                  'Kontrolle',
                  'Sie entscheiden über Käufer und Zeitpunkt',
                  'Gericht bestimmt den Ablauf',
                ],
              ],
            },
          ],
        },
        {
          id: 'vorgehen',
          heading: 'So gehen wir vor',
          blocks: [
            {
              kind: 'steps',
              items: [
                'Vertrauliches Gespräch ohne Vorwürfe – wir schauen nur nach vorn',
                'Marktgerechte Bewertung als Basis für das Gespräch mit Ihrer Bank',
                'Abstimmung mit der Bank: Viele Banken unterstützen einen freihändigen Verkauf und stellen Maßnahmen zurück, wenn ein realistischer Plan vorliegt',
                'Diskreter Verkauf über vorgemerkte Suchkunden',
                'Klärung von Vorfälligkeitsentschädigung und Löschung der Grundschuld mit dem Notar',
              ],
            },
          ],
        },
        {
          id: 'wichtig-zu-wissen',
          heading: 'Wichtig zu wissen',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Bei einem Verkauf vor Ablauf der Zinsbindung kann die Bank eine Vorfälligkeitsentschädigung verlangen. Ihre Höhe hängt vom Vertrag ab und ist manchmal verhandelbar. Unabhängige Hilfe bieten auch Schuldnerberatungsstellen der Verbraucherzentrale und Wohlfahrtsverbände. Wir sind Ihr Verkaufspartner und ersetzen keine Rechts- oder Schuldnerberatung.',
            },
          ],
        },
      ],
      faq: [
        {
          question: 'Kann ich noch verkaufen, wenn die Zwangsversteigerung schon beantragt ist?',
          answer:
            'Oft ja – bis zum Zuschlag. Je früher, desto besser. Die Bank muss dem Verkauf zustimmen.',
        },
        {
          question: 'Erfährt mein Umfeld von dem Verkauf?',
          answer: 'Nein, wenn Sie das wünschen. Wir vermarkten ohne Inserat und ohne Schild.',
        },
        {
          question: 'Was, wenn der Verkaufspreis die Schulden nicht deckt?',
          answer:
            'Dann sprechen wir gemeinsam mit der Bank über die Restschuld. Ein freihändiger Verkauf führt fast immer zu einem besseren Ergebnis als eine Versteigerung.',
        },
        {
          question: 'Kann ich nach dem Verkauf zur Miete wohnen bleiben?',
          answer:
            'In manchen Fällen findet sich ein Kapitalanleger, der vermietet. Wir prüfen das.',
        },
      ],
      related: [
        { label: 'Immobilie verkaufen bei Insolvenz', href: '/sell-in-insolvency' },
        { label: 'Diskret verkaufen über Suchkunden', href: '/buyer-search' },
        { label: 'Kostenlose Bewertung', href: '/property-valuation' },
        { label: 'Vorfälligkeitsentschädigung', href: '/early-repayment-penalty' },
      ],
      cta: {
        title: 'Ihre Situation vertraulich besprechen',
        text: 'Kostenlos, diskret und ohne Vorwürfe.',
        primaryLabel: 'Kostenlose Bewertung starten',
      },
    },
    en: {
      shortTitle: 'Selling in financial distress',
      title: 'Selling property in financial difficulty',
      metaTitle: 'Selling property in financial distress – avoid a forced auction | Immonation',
      metaDescription:
        'Can no longer afford the repayments? How to sell your property yourself in good time, avoid a forced auction and stay in control – discreetly and without reproach.',
      lede: 'Job loss, separation, illness, rising interest rates once the fixed-interest period ends – financial bottlenecks can happen to anyone. Timing is what matters: those who act early sell on their own terms and at market price. Those who wait risk a forced auction.',
      teaser: 'Selling in good time instead of a forced auction',
      sections: [
        {
          id: 'warnzeichen',
          heading: 'Warning signs that mean you should act',
          blocks: [
            {
              kind: 'list',
              items: [
                'Repayments are only being made using an overdraft or other loans',
                'The fixed-interest period is ending and the follow-up instalment is not affordable',
                'The bank has already sent reminders or terminated the loan',
                'Running costs such as service charges, property tax or insurance are unpaid',
              ],
            },
          ],
        },
        {
          id: 'verkauf-vor-zwangsversteigerung',
          heading: 'Selling before a forced auction',
          blocks: [
            {
              kind: 'table',
              caption: 'A timely sale and a forced auction compared',
              head: ['', 'Timely sale', 'Forced auction'],
              tones: [null, 'pro', 'con'],
              rows: [
                ['Price', 'Market price through targeted marketing', 'Often well below'],
                [
                  'Remaining debt',
                  'Lower, often repaid in full',
                  'A remaining debt is often left over',
                ],
                [
                  'Discretion',
                  'Possible without a public listing',
                  'Public auction date including the address',
                ],
                ['Control', 'You decide on the buyer and the timing', 'The court sets the process'],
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
                'A confidential conversation without reproach – we only look ahead',
                'A market-based valuation as the basis for your discussion with your bank',
                'Coordination with the bank: many banks support a private sale and put measures on hold when a realistic plan is in place',
                'A discreet sale to registered prospective buyers',
                'Clarifying the early repayment penalty and the deletion of the land charge with the notary',
              ],
            },
          ],
        },
        {
          id: 'wichtig-zu-wissen',
          heading: 'Good to know',
          blocks: [
            {
              kind: 'paragraph',
              text: 'If you sell before the fixed-interest period ends, the bank may charge an early repayment penalty. Its amount depends on the contract and is sometimes negotiable. Independent help is also available from the debt counselling services of the consumer advice centres and from welfare organisations. We are your sales partner and do not replace legal or debt counselling.',
            },
          ],
        },
      ],
      faq: [
        {
          question: 'Can I still sell if a forced auction has already been applied for?',
          answer:
            'Often yes – until the property is knocked down at auction. The sooner, the better. The bank has to agree to the sale.',
        },
        {
          question: 'Will the people around me find out about the sale?',
          answer: 'No, if that is what you want. We market without a listing and without a sign.',
        },
        {
          question: 'What if the sale price does not cover the debts?',
          answer:
            'Then we talk to the bank together about the remaining debt. A private sale almost always leads to a better result than an auction.',
        },
        {
          question: 'Can I stay on as a tenant after the sale?',
          answer:
            'In some cases there is an investor who will let the property to you. We look into it.',
        },
      ],
      related: [
        { label: 'Selling property in insolvency', href: '/sell-in-insolvency' },
        { label: 'Selling discreetly to registered buyers', href: '/buyer-search' },
        { label: 'Free valuation', href: '/property-valuation' },
        { label: 'Early repayment penalty', href: '/early-repayment-penalty' },
      ],
      cta: {
        title: 'Discuss your situation confidentially',
        text: 'Free, discreet and without reproach.',
        primaryLabel: 'Start a free valuation',
      },
    },
  },
}
