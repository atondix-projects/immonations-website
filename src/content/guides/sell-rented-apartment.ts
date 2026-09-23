import type { GuideDefinition } from './types'

export const SELL_RENTED_APARTMENT: GuideDefinition = {
  id: 'sell-rented-apartment',
  internal: '/sell-rented-apartment',
  updated: '2026-09-22',
  keywords: [
    'vermietete Wohnung verkaufen',
    'Wohnung mit Mieter verkaufen',
    'Vorkaufsrecht Mieter',
    'Kauf bricht nicht Miete',
  ],
  copy: {
    de: {
      shortTitle: 'Vermietete Wohnung verkaufen',
      title: 'Vermietete Wohnung verkaufen – Mieterrechte, Preis und Käufer',
      metaTitle: 'Vermietete Wohnung verkaufen – Mieter, Preis, Ablauf | Immonation',
      metaDescription:
        'Wohnung mit Mieter verkaufen: Kauf bricht nicht Miete, Vorkaufsrecht des Mieters, Kaution, Besichtigungen und wie Kapitalanleger den Preis berechnen.',
      lede: 'Eine vermietete Wohnung lässt sich jederzeit verkaufen – der Mietvertrag geht unverändert auf den Käufer über. Käufer sind vor allem Kapitalanleger, die den Preis an der Miete messen. Ein Vorkaufsrecht hat der Mieter nur in einem Sonderfall: wenn die Wohnung erst nach seinem Einzug in eine Eigentumswohnung umgewandelt wurde.',
      teaser: 'Mieterrechte, Preis, Käufer',
      sections: [
        {
          id: 'mietvertrag',
          heading: 'Was passiert mit dem Mietvertrag?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Es gilt der Grundsatz „Kauf bricht nicht Miete“ (§ 566 BGB): Der Käufer tritt mit allen Rechten und Pflichten in den bestehenden Mietvertrag ein. Der Mieter kann bleiben, Miete und Vertragsbedingungen ändern sich durch den Verkauf nicht. Auch die Mietkaution geht auf den Käufer über (§ 566a BGB).',
            },
          ],
        },
        {
          id: 'vorkaufsrecht',
          heading: 'Hat der Mieter ein Vorkaufsrecht?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Nur, wenn die Wohnung nach dem Einzug des Mieters in Wohnungseigentum umgewandelt wurde und nun erstmals verkauft wird (§ 577 BGB). Dann darf der Mieter zu den Bedingungen des Kaufvertrags mit dem Dritten eintreten; der Notar informiert ihn nach der Beurkundung. In allen anderen Fällen besteht kein gesetzliches Vorkaufsrecht.',
            },
          ],
        },
        {
          id: 'eigenbedarf',
          heading: 'Kann der Käufer wegen Eigenbedarf kündigen?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Grundsätzlich ja, mit den gesetzlichen Fristen. Wurde die Wohnung jedoch nach dem Einzug des Mieters umgewandelt, gilt eine Kündigungssperrfrist von drei Jahren ab dem ersten Verkauf (§ 577a BGB); in Gemeinden mit angespanntem Wohnungsmarkt kann sie per Landesverordnung auf bis zu zehn Jahre verlängert sein. Für Eigennutzer ist die Wohnung deshalb oft weniger interessant – für Kapitalanleger dagegen gerade wegen der laufenden Miete.',
            },
          ],
        },
        {
          id: 'preis',
          heading: 'Wie wird der Preis einer vermieteten Wohnung ermittelt?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Kapitalanleger rechnen mit der Rendite: Sie setzen den Kaufpreis ins Verhältnis zur Jahresnettokaltmiete (Faktor) und prüfen, ob die Miete marktgerecht ist und sich entwickeln kann. Eine niedrige Bestandsmiete drückt den Preis, eine marktübliche und gut dokumentierte Miete stützt ihn. Ob eine leere Wohnung mehr erzielen würde, hängt vom Einzelfall ab – das zeigt eine Bewertung beider Szenarien.',
            },
            { kind: 'link', label: 'Ertragswertverfahren erklärt', href: '/valuation-methods' },
          ],
        },
        {
          id: 'unterlagen',
          heading: 'Welche Unterlagen brauchen Käufer?',
          blocks: [
            {
              kind: 'list',
              items: [
                'Mietvertrag mit allen Nachträgen und Mieterhöhungen',
                'Nachweis über die Mietkaution',
                'Aktuelle Nebenkostenabrechnung',
                'WEG-Unterlagen: Teilungserklärung, Protokolle, Wirtschaftsplan, Hausgeldabrechnung',
                'Energieausweis und Grundriss',
              ],
            },
            {
              kind: 'link',
              label: 'Vollständige Unterlagen-Checkliste',
              href: '/documents-checklist',
            },
          ],
        },
        {
          id: 'besichtigung',
          heading: 'Besichtigungen mit Mieter',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Der Mieter muss Besichtigungen nach rechtzeitiger Ankündigung und zu zumutbaren Zeiten ermöglichen. Ein offenes Gespräch vorab und gebündelte Termine mit vorab geprüften Interessenten halten die Belastung gering – und sorgen dafür, dass der Mieter den Verkauf nicht als Bedrohung erlebt.',
            },
            {
              kind: 'notice',
              label: 'Hinweis',
              text: 'Allgemeine Orientierung zum Mietrecht; ersetzt keine Rechtsberatung. Kündigungssperrfristen können je nach Gemeinde abweichen.',
            },
          ],
        },
      ],
      faq: [
        {
          question: 'Darf ich eine vermietete Wohnung verkaufen?',
          answer:
            'Ja. Der Mietvertrag geht unverändert auf den Käufer über, der Mieter muss nicht zustimmen.',
        },
        {
          question: 'Muss ich die Wohnung dem Mieter zuerst anbieten?',
          answer:
            'Nur, wenn sie nach seinem Einzug in eine Eigentumswohnung umgewandelt wurde und erstmals verkauft wird. Dann hat er ein gesetzliches Vorkaufsrecht.',
        },
        {
          question: 'Wer bekommt die Kaution?',
          answer: 'Die Mietkaution geht mit dem Verkauf auf den Käufer über.',
        },
        {
          question: 'Muss der Mieter Besichtigungen zulassen?',
          answer: 'Ja, nach rechtzeitiger Ankündigung und zu zumutbaren Zeiten.',
        },
      ],
      related: [
        { label: 'Immobilie richtig bewerten', href: '/valuation-methods' },
        { label: 'Unterlagen-Checkliste je Objektart', href: '/documents-checklist' },
        { label: 'Spekulationssteuer beim Immobilienverkauf', href: '/speculation-tax' },
      ],
      cta: {
        title: 'Kapitalanleger gezielt ansprechen',
        text: 'Wir bewerten Ihre vermietete Wohnung mit Blick auf Miete und Rendite und sprechen passende Anleger aus unserem Suchkunden-Netzwerk an.',
      },
    },
    en: {
      shortTitle: 'Selling a rented flat',
      title: 'Selling a rented flat – tenant rights, price and buyers',
      metaTitle: 'Selling a rented flat – tenants, price, process | Immonation',
      metaDescription:
        'Selling a flat with a tenant: the tenancy passes to the buyer, the tenant’s pre-emption right, the deposit, viewings and how investors calculate the price.',
      lede: 'A rented flat can be sold at any time – the tenancy agreement passes unchanged to the buyer. Buyers are mainly investors who measure the price against the rent. The tenant only has a pre-emption right in one special case: if the flat was converted into a condominium after they moved in.',
      teaser: 'Tenant rights, price, buyers',
      sections: [
        {
          id: 'mietvertrag',
          heading: 'What happens to the tenancy agreement?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'The principle is “sale does not break a lease” (Section 566 BGB): the buyer takes over the existing tenancy with all rights and obligations. The tenant can stay; rent and terms do not change because of the sale. The rent deposit also passes to the buyer (Section 566a BGB).',
            },
          ],
        },
        {
          id: 'vorkaufsrecht',
          heading: 'Does the tenant have a pre-emption right?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Only if the flat was converted into a condominium after the tenant moved in and is now being sold for the first time (Section 577 BGB). The tenant may then step into the contract with the third party on the same terms; the notary informs them after notarisation. In all other cases there is no statutory pre-emption right.',
            },
          ],
        },
        {
          id: 'eigenbedarf',
          heading: 'Can the buyer give notice for personal use?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'In principle yes, with the statutory notice periods. If the flat was converted after the tenant moved in, however, a notice ban of three years from the first sale applies (Section 577a BGB); in municipalities with a tight housing market it can be extended to up to ten years by state ordinance. The flat is therefore often less attractive to owner-occupiers – but attractive to investors precisely because of the ongoing rent.',
            },
          ],
        },
        {
          id: 'preis',
          heading: 'How is the price of a rented flat determined?',
          blocks: [
            {
              kind: 'paragraph',
              text: 'Investors calculate by yield: they set the purchase price against the annual net cold rent (multiplier) and check whether the rent is in line with the market and can develop. A low existing rent depresses the price; a market-level, well-documented rent supports it. Whether a vacant flat would achieve more depends on the individual case – a valuation of both scenarios shows it.',
            },
            { kind: 'link', label: 'The income approach explained', href: '/valuation-methods' },
          ],
        },
        {
          id: 'unterlagen',
          heading: 'Which documents do buyers need?',
          blocks: [
            {
              kind: 'list',
              items: [
                'The tenancy agreement with all amendments and rent increases',
                'Proof of the rent deposit',
                'The latest service charge statement',
                'Owners’ association documents: declaration of division, minutes, budget plan, service charge statement',
                'Energy certificate and floor plan',
              ],
            },
            { kind: 'link', label: 'Complete document checklist', href: '/documents-checklist' },
          ],
        },
        {
          id: 'besichtigung',
          heading: 'Viewings with a tenant',
          blocks: [
            {
              kind: 'paragraph',
              text: 'The tenant has to allow viewings after timely notice and at reasonable times. An open conversation beforehand and bundled appointments with pre-screened prospects keep the burden low – and make sure the tenant does not experience the sale as a threat.',
            },
            {
              kind: 'notice',
              label: 'Note',
              text: 'General guidance on tenancy law; does not replace legal advice. Notice bans may differ by municipality.',
            },
          ],
        },
      ],
      faq: [
        {
          question: 'May I sell a rented flat?',
          answer:
            'Yes. The tenancy agreement passes unchanged to the buyer; the tenant does not have to agree.',
        },
        {
          question: 'Do I have to offer the flat to the tenant first?',
          answer:
            'Only if it was converted into a condominium after they moved in and is being sold for the first time. They then have a statutory pre-emption right.',
        },
        {
          question: 'Who receives the deposit?',
          answer: 'The rent deposit passes to the buyer with the sale.',
        },
        {
          question: 'Does the tenant have to allow viewings?',
          answer: 'Yes, after timely notice and at reasonable times.',
        },
      ],
      related: [
        { label: 'Valuing a property correctly', href: '/valuation-methods' },
        { label: 'Document checklist by property type', href: '/documents-checklist' },
        { label: 'Speculation tax when selling property', href: '/speculation-tax' },
      ],
      cta: {
        title: 'Approaching investors in a targeted way',
        text: 'We value your rented flat with a view to rent and yield and approach suitable investors from our buyer network.',
      },
    },
  },
}
