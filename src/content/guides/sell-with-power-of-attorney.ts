import type { GuideDefinition } from './types'

/**
 * „Meine Situation" 06 · Vollmacht (Umsetzungsvorlage, Stand 07.10.2026). Ersetzt die frühere
 * Situationsseite `/de/nische/vollmacht`, die per 301 hierher weiterleitet (`next.config.ts`).
 */
export const SELL_WITH_POWER_OF_ATTORNEY: GuideDefinition = {
  id: 'sell-with-power-of-attorney',
  internal: '/sell-with-power-of-attorney',
  updated: '2026-10-07',
  keywords: [
    'Immobilie verkaufen mit Vollmacht',
    'Immobilie verkaufen als Betreuer',
    'Vorsorgevollmacht Immobilienverkauf',
    'Betreuungsgericht Genehmigung Immobilienverkauf',
  ],
  copy: {
    de: {
      shortTitle: 'Verkauf mit Vollmacht',
      title: 'Immobilie verkaufen mit Vollmacht oder als Betreuer',
      metaTitle: 'Immobilie verkaufen mit Vollmacht oder als Betreuer – was gilt? | Immonation',
      metaDescription:
        'Verkauf für Eltern oder Angehörige: Welche Vollmacht das Grundbuchamt akzeptiert, wann das Betreuungsgericht zustimmen muss und wie der Verkauf reibungslos abläuft.',
      lede: 'Oft verkaufen nicht die Eigentümer selbst, sondern Kinder, Angehörige oder ein Betreuer – etwa weil die Eltern im Pflegeheim leben oder im Ausland wohnen. Damit der Verkauf rechtssicher ist, muss die Vertretung stimmen. Wir zeigen, worauf es ankommt.',
      teaser: 'Welche Vollmacht reicht und wann das Gericht zustimmen muss',
      sections: [
        {
          id: 'welche-vollmacht',
          heading: 'Welche Vollmacht reicht?',
          blocks: [
            {
              kind: 'table',
              caption: 'Vollmachten und ihre Eignung für den Immobilienverkauf',
              head: ['Art', 'Für Immobilienverkauf geeignet?', 'Hinweis'],
              rows: [
                [
                  'Privatschriftliche Vollmacht',
                  'In der Regel nein',
                  'Grundbuchamt verlangt öffentliche Form',
                ],
                [
                  'Notariell beglaubigte Vorsorgevollmacht',
                  'Ja',
                  'Unterschrift vom Notar beglaubigt',
                ],
                ['Notariell beurkundete General-/Vorsorgevollmacht', 'Ja', 'Sicherste Form'],
                ['Bankvollmacht', 'Nein', 'Gilt nur für Konten'],
                [
                  'Betreuerausweis',
                  'Nur mit Genehmigung',
                  'Betreuungsgericht muss den Verkauf genehmigen',
                ],
              ],
            },
          ],
        },
        {
          id: 'verkauf-durch-betreuer',
          heading: 'Verkauf durch einen Betreuer',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Ist keine Vollmacht vorhanden und kann der Eigentümer nicht mehr selbst entscheiden, bestellt das Betreuungsgericht einen Betreuer. Für den Verkauf einer Immobilie braucht der Betreuer die Genehmigung des Gerichts. Das Gericht prüft vor allem, ob der Preis angemessen ist – eine fundierte, nachvollziehbare Bewertung beschleunigt das Verfahren deutlich.',
            },
          ],
        },
        {
          id: 'vollmacht-ueber-den-tod-hinaus',
          heading: 'Vollmacht über den Tod hinaus',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Eine Vollmacht, die ausdrücklich über den Tod hinaus gilt (transmortal), ermöglicht den Verkauf auch nach dem Erbfall, ohne dass ein Erbschein abgewartet werden muss. Ob das im Einzelfall sinnvoll ist, klären Notar oder Anwalt.',
            },
          ],
        },
        {
          id: 'unterstuetzung',
          heading: 'So unterstützen wir Bevollmächtigte',
          blocks: [
            {
              kind: 'steps',
              items: [
                'Prüfung der Unterlagen gemeinsam mit dem Notar',
                'Bewertung, die auch vor dem Betreuungsgericht Bestand hat',
                'Transparente Dokumentation jedes Schritts – wichtig für Geschwister und Gericht',
                'Vermarktung, Besichtigungen und Notartermin aus einer Hand',
                'Abstimmung mit Pflegeeinrichtung, Sozialamt oder Erben, wenn gewünscht',
              ],
            },
          ],
        },
      ],
      faq: [
        {
          question: 'Kann ich mit einer Kontovollmacht das Haus meiner Mutter verkaufen?',
          answer:
            'Nein. Für Immobiliengeschäfte ist eine mindestens notariell beglaubigte Vollmacht nötig.',
        },
        {
          question: 'Wie lange dauert die Genehmigung des Betreuungsgerichts?',
          answer:
            'Unterschiedlich, häufig mehrere Wochen. Ein vollständiger Antrag mit Bewertung hilft.',
        },
        {
          question: 'Müssen Geschwister zustimmen?',
          answer:
            'Rechtlich entscheidet der Bevollmächtigte. Wir empfehlen trotzdem Transparenz, um Streit zu vermeiden.',
        },
        {
          question: 'Darf der Bevollmächtigte die Immobilie an sich selbst verkaufen?',
          answer: 'Das ist rechtlich heikel und sollte vorab mit dem Notar geklärt werden.',
        },
      ],
      related: [
        { label: 'Alter & Pflege', href: '/sell-for-care-home' },
        { label: 'Erbimmobilie verkaufen', href: '/sell-inherited-property' },
        { label: 'Immobilienverrentung', href: '/property-annuity' },
        { label: 'Kostenlose Bewertung', href: '/property-valuation' },
      ],
      cta: {
        title: 'Den Verkauf für Ihre Angehörigen besprechen',
        text: 'Kostenlos, vertraulich und ohne Verkaufsdruck.',
        primaryLabel: 'Kostenlose Bewertung starten',
      },
    },
    en: {
      shortTitle: 'Selling with power of attorney',
      title: 'Selling property with power of attorney or as a court-appointed guardian',
      metaTitle:
        'Selling property with power of attorney or as a guardian – what applies? | Immonation',
      metaDescription:
        'Selling for parents or relatives: which power of attorney the land registry accepts, when the guardianship court must approve the sale and how the sale runs smoothly.',
      lede: 'Often it is not the owners themselves who sell, but their children, relatives or a court-appointed guardian – for example because the parents live in a care home or abroad. For the sale to be legally secure, the representation has to be right. We show you what matters.',
      teaser: 'Which power of attorney is enough and when the court must approve',
      sections: [
        {
          id: 'welche-vollmacht',
          heading: 'Which power of attorney is enough?',
          blocks: [
            {
              kind: 'table',
              caption: 'Powers of attorney and their suitability for selling property',
              head: ['Type', 'Suitable for selling property?', 'Note'],
              rows: [
                [
                  'Power of attorney in simple written form',
                  'As a rule, no',
                  'The land registry requires an officially certified form',
                ],
                [
                  'Lasting power of attorney with notarised signature',
                  'Yes',
                  'Signature certified by a notary',
                ],
                [
                  'General or lasting power of attorney recorded by a notary',
                  'Yes',
                  'The most secure form',
                ],
                ['Bank power of attorney', 'No', 'Only applies to accounts'],
                [
                  'Guardian’s certificate of appointment',
                  'Only with approval',
                  'The guardianship court must approve the sale',
                ],
              ],
            },
          ],
        },
        {
          id: 'verkauf-durch-betreuer',
          heading: 'Sale by a court-appointed guardian',
          blocks: [
            {
              kind: 'paragraph',
              text: 'If there is no power of attorney and the owner can no longer make decisions, the guardianship court appoints a guardian. To sell a property, the guardian needs the court’s approval. Above all, the court checks whether the price is appropriate – a well-founded, transparent valuation speeds up the procedure considerably.',
            },
          ],
        },
        {
          id: 'vollmacht-ueber-den-tod-hinaus',
          heading: 'Power of attorney beyond death',
          blocks: [
            {
              kind: 'paragraph',
              text: 'A power of attorney that expressly remains valid beyond death (transmortal) allows the property to be sold even after the owner has died, without having to wait for a certificate of inheritance. Whether this makes sense in an individual case is for a notary or lawyer to clarify.',
            },
          ],
        },
        {
          id: 'unterstuetzung',
          heading: 'How we support attorneys and guardians',
          blocks: [
            {
              kind: 'steps',
              items: [
                'Review of the documents together with the notary',
                'A valuation that also stands up before the guardianship court',
                'Transparent documentation of every step – important for siblings and the court',
                'Marketing, viewings and the notary appointment from a single source',
                'Coordination with the care facility, social welfare office or heirs, if desired',
              ],
            },
          ],
        },
      ],
      faq: [
        {
          question: 'Can I sell my mother’s house with a bank account power of attorney?',
          answer:
            'No. Property transactions require a power of attorney with at least a notarised signature.',
        },
        {
          question: 'How long does approval by the guardianship court take?',
          answer:
            'It varies, often several weeks. A complete application including a valuation helps.',
        },
        {
          question: 'Do siblings have to agree?',
          answer:
            'Legally, the authorised representative decides. We nevertheless recommend transparency to avoid disputes.',
        },
        {
          question: 'May the authorised representative sell the property to themselves?',
          answer: 'That is legally delicate and should be clarified with the notary in advance.',
        },
      ],
      related: [
        { label: 'Ageing & care', href: '/sell-for-care-home' },
        { label: 'Selling an inherited property', href: '/sell-inherited-property' },
        { label: 'Property annuity', href: '/property-annuity' },
        { label: 'Free valuation', href: '/property-valuation' },
      ],
      cta: {
        title: 'Discuss selling on behalf of your relatives',
        text: 'Free, confidential, and without sales pressure.',
        primaryLabel: 'Start a free valuation',
      },
    },
  },
}
