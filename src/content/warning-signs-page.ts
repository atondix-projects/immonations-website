import type { NavigationHref } from './navigation'

/**
 * Seite 11 · Warnsignale beim Immobilienverkauf (`/de/warnsignale-immobilienverkauf` ↔
 * `/en/property-sale-warning-signs`), Kundenvorlage „Umsetzungsvorlage" vom 07.10.2026.
 * H1, Einleitung, Meta-Description, die 14 FAQ und der Abschluss-CTA stehen im
 * Katalog-Override (`safe-catalog-pages.ts`), weil Hero, FAQ-Block und FAQPage-Schema aus
 * der gemeinsamen Prototyp-Shell kommen. Hier liegen Meta-Titel und die Abschnitte
 * (4-Schritte-Masche, 9 Warnsätze, 4 Folgeschäden, Vergleich seriös/unseriös, Zahlen).
 *
 * Der Meta-Titel ist der Kundentitel wörtlich (inkl. „| Immonation") und wird mit
 * `absoluteTitle` gerendert — die Marke erscheint so genau einmal.
 */

type Term = { term: string; text: string }
type PageLink = { label: string; href: NavigationHref }
type WarningRow = { sign: string; statement: string; scheme: string; risk: string }
type ComparisonRow = { dubious: string; immonation: string }

export type WarningSignsPageCopy = {
  metaTitle: string
  pattern: { title: string; text: string; steps: Term[]; link: PageLink }
  statements: {
    title: string
    text: string
    columns: WarningRow
    rows: WarningRow[]
  }
  damages: { title: string; text: string; items: Term[] }
  comparison: {
    title: string
    text: string
    columns: ComparisonRow
    rows: ComparisonRow[]
    link: PageLink
  }
  numbers: { title: string; items: string[]; links: PageLink[] }
}

const COPY: Record<'de' | 'en', WarningSignsPageCopy> = {
  de: {
    metaTitle: 'Warnsignale beim Immobilienverkauf – 9 Makler-Maschen erkennen | Immonation',
    pattern: {
      title: 'Nach dem gleichen Muster – fast immer in vier Schritten',
      text: 'Es geht selten um ein einzelnes schwarzes Schaf, sondern um ein wiederkehrendes Vorgehen. Wer es einmal kennt, erkennt es sofort wieder.',
      steps: [
        {
          term: 'Auftrag gewinnen',
          text: 'Überhöhter Wunschpreis oder ein „schon vorhandener Käufer“ – Hauptsache, Sie unterschreiben.',
        },
        {
          term: 'Minimal vermarkten',
          text: 'Handyfotos, dünnes Exposé, breit in alle Portale gestellt. Wenig Aufwand, viel Reichweite.',
        },
        {
          term: 'Preis-Salami',
          text: 'Weil nichts passiert, wird der Preis Stück für Stück gesenkt – öffentlich sichtbar für alle.',
        },
        {
          term: 'Weniger Erlös',
          text: 'Am Ende verkauft sich die Immobilie unter Wert – nach Monaten und mit viel Stress.',
        },
      ],
      link: { label: 'Kostenlose Bewertung', href: '/property-valuation' },
    },
    statements: {
      title: 'Neun Aussagen – und was wirklich dahintersteckt',
      text: 'Kein einzelner Satz ist ein Beweis – aber die Häufung dieser Aussagen ist ein deutliches Warnsignal. Zu jeder: die Masche dahinter und Ihr konkretes Risiko.',
      columns: {
        sign: 'Warnsignal',
        statement: 'Der Satz',
        scheme: 'Die Masche',
        risk: 'Ihr Risiko',
      },
      rows: [
        {
          sign: 'Phantom-Käufer',
          statement: '„Ich hätte da schon einen konkreten Käufer für Ihre Immobilie.“',
          scheme:
            'Ein angeblicher Interessent, mit dem der Auftrag gewonnen wird. Oft gibt es ihn nicht – oder er springt sofort ab.',
          risk: 'Sie binden sich vertraglich für einen Käufer, der nie auftaucht. Danach beginnt die echte Vermarktung bei null.',
        },
        {
          sign: 'Phantom-Investor',
          statement: '„Ein Investor aus München sucht genau so ein Objekt.“',
          scheme:
            'Der anonyme „Investor aus der Ferne“ schafft Dringlichkeit und Exklusivität – ohne je greifbar zu sein.',
          risk: 'Sie handeln unter künstlichem Druck und verzichten womöglich auf eine offene, faire Preisfindung.',
        },
        {
          sign: 'Kartei-Bluff',
          statement: '„Wir haben tausende vorgemerkte Interessenten in unserer Datenbank.“',
          scheme:
            'Eine große Zahl klingt beeindruckend, sagt aber nichts über echte, kaufbereite Käufer für Ihr Objekt aus.',
          risk: 'Sie vertrauen auf eine Behauptung statt auf belegbare, abgeschlossene Verkäufe.',
        },
        {
          sign: 'Lockpreis',
          statement: '„Wir setzen den Preis ruhig höher an – runtergehen können wir immer.“',
          scheme:
            'Der überhöhte Preis dient nur dazu, Ihren Auftrag zu bekommen. Gesenkt wird später, öffentlich.',
          risk: 'Die Immobilie bleibt liegen, wird zum „Ladenhüter“ und bringt am Ende weniger als bei realistischem Start.',
        },
        {
          sign: 'Alleinauftrag verharmlost',
          statement:
            '„Der Alleinauftrag ist reine Formsache – Sie können ja jederzeit selbst verkaufen.“',
          scheme:
            'Die konkrete Bindung wird kleingeredet, statt sie offen zu erklären. Ein Alleinauftrag ist sinnvoll – aber nur transparent.',
          risk: 'Sie unterschreiben Pflichten, die Sie nicht überblicken – etwa Provision auch bei Eigenverkauf.',
        },
        {
          sign: 'Unterlagen vertagt',
          statement: '„Die ganzen Unterlagen brauchen wir erst später – wir starten schon mal.“',
          scheme:
            'Ohne Grundbuch, Grundriss, Wohnfläche und Energieausweis wird veröffentlicht. Das spart dem Makler Arbeit – nicht Ihnen.',
          risk: 'Käufer springen ab, wenn Angaben fehlen oder sich ändern. Vertrauen ist einmal verspielt.',
        },
        {
          sign: 'Handyfotos',
          statement: '„Ihre eigenen Handyfotos reichen völlig, das spart Zeit.“',
          scheme:
            'Auf professionelle Aufbereitung wird verzichtet. Der erste Eindruck im Portal entscheidet – und der ist dann schwach.',
          risk: 'Weniger Anfragen, niedrigere Wahrnehmung, am Ende ein geringerer Preis.',
        },
        {
          sign: 'Unterschrifts-Druck',
          statement: '„Unterschreiben Sie am besten gleich hier – das Angebot gilt nur heute.“',
          scheme:
            'Künstliche Eile soll verhindern, dass Sie den Vertrag in Ruhe lesen oder eine zweite Meinung einholen.',
          risk: 'Sie binden sich an Konditionen, die Sie nie geprüft haben. Ein seriöser Partner gibt Ihnen Zeit.',
        },
        {
          sign: 'Blindstart',
          statement:
            '„Wir haben schon viele Interessenten – wir legen einfach ohne Bewertung los.“',
          scheme:
            'Ohne fundierte Bewertung wird gestartet; der Preis ist geraten – meist an den Wünschen des Maklers ausgerichtet.',
          risk: 'Zu tief heißt verschenkt, zu hoch heißt Ladenhüter. Beides kostet Sie Geld – nur merken Sie es zu spät.',
        },
      ],
    },
    damages: {
      title: 'Die vier Schäden, die kaum jemand vorher sieht',
      text: 'Nicht die Provision ist das eigentliche Problem. Es sind die stillen Kosten, die entstehen, wenn eine Immobilie falsch vermarktet wird.',
      items: [
        {
          term: 'Die Immobilie verbrennt im Netz',
          text: 'Steht ein Objekt lange und mit mehreren Preissenkungen online, kennen ernsthafte Käufer es irgendwann – „die kenne ich schon“. Es gilt dann als Problemimmobilie, unabhängig vom echten Wert.',
        },
        {
          term: 'Aus Wochen werden Monate',
          text: 'Jeder Monat kostet: laufende Zinsen, doppelte Belastung bei einem bereits gekauften Folgeobjekt – und mit der Zeit eine spürbar schwächere Verhandlungsposition.',
        },
        {
          term: 'Die Preis-Salami',
          text: 'Jede öffentliche Senkung wird zur Preishistorie. Käufer sehen sie, warten auf die nächste Reduzierung – und bieten von vornherein niedriger.',
        },
        {
          term: 'Das ganze Umfeld schaut zu',
          text: 'Nachbarn, Freunde und Kollegen sehen Objekt, Preis und jede Reduzierung im Portal. Was diskret bleiben sollte, wird zum Gesprächsthema.',
        },
      ],
    },
    comparison: {
      title: 'Woran Sie einen seriösen Partner erkennen',
      text: 'Kein erhobener Zeigefinger – nur der klare Unterschied zwischen Behaupten und Belegen.',
      columns: { dubious: 'Unseriöses Muster', immonation: 'So arbeitet Immonation' },
      rows: [
        {
          dubious: 'Ein anonymer Phantom-Käufer, der nie greifbar wird',
          immonation: 'Ein echter Mensch als Ansprechpartner – mit Namen und Gesicht',
        },
        {
          dubious: 'Unterlagen später – veröffentlicht wird auf Verdacht',
          immonation: 'Unterlagen zuerst: geprüft, bevor die Immobilie sichtbar wird',
        },
        {
          dubious: 'Wunschpreis zum Auftraggewinnen, danach die Preis-Salami',
          immonation: 'Bankgeprüfter, marktnaher Preis – hergeleitet, nicht geraten',
        },
        {
          dubious: 'Breit in alle Portale – keine Rücksicht auf Diskretion',
          immonation: 'Diskreter Verkauf möglich – ohne öffentliches Inserat',
        },
        {
          dubious: 'Druck beim Unterschreiben, „nur heute gültig“',
          immonation: 'Zeit statt Druck: Sie lesen den Vertrag in Ruhe',
        },
        {
          dubious: 'Behauptungen statt Nachweise',
          immonation: 'Nachweisbar: notariell beurkundete Verkäufe, echte Bewertungen',
        },
      ],
      link: { label: 'Diskret verkaufen (Suchkunden)', href: '/buyer-search' },
    },
    numbers: {
      title: 'Zahlen statt Behauptungen',
      items: [
        '4,9 von 5 Sternen bei rund 230 Google-Bewertungen',
        'Im Schnitt rund 60 Verkäufe pro Jahr',
        'Rund 30 Mio. € jährliches Beurkundungsvolumen',
      ],
      links: [
        { label: 'Kundenbewertungen', href: '/reviews' },
        { label: 'Referenzen', href: '/references' },
      ],
    },
  },
  en: {
    metaTitle: 'Warning signs when selling property – spot 9 estate agent tricks | Immonation',
    pattern: {
      title: 'The same pattern – almost always in four steps',
      text: 'It is rarely about a single black sheep, but about a recurring approach. Once you know it, you will recognise it straight away.',
      steps: [
        {
          term: 'Win the mandate',
          text: 'An inflated wish price or a buyer who is “already lined up” – as long as you sign.',
        },
        {
          term: 'Market as little as possible',
          text: 'Smartphone photos, a thin brochure, listed broadly on every portal. Little effort, lots of reach.',
        },
        {
          term: 'Salami-slice pricing',
          text: 'Because nothing happens, the price is cut bit by bit – publicly visible to everyone.',
        },
        {
          term: 'Lower proceeds',
          text: 'In the end the property sells below its value – after months and with a lot of stress.',
        },
      ],
      link: { label: 'Free valuation', href: '/property-valuation' },
    },
    statements: {
      title: 'Nine statements – and what is really behind them',
      text: 'No single sentence is proof – but when these statements pile up, that is a clear warning sign. For each one: the trick behind it and your concrete risk.',
      columns: {
        sign: 'Warning sign',
        statement: 'The sentence',
        scheme: 'The trick',
        risk: 'Your risk',
      },
      rows: [
        {
          sign: 'Phantom buyer',
          statement: '“I already have a specific buyer for your property.”',
          scheme:
            'A supposed prospect used to win the mandate. Often they do not exist – or they drop out immediately.',
          risk: 'You commit contractually for a buyer who never shows up. After that, the real marketing starts from zero.',
        },
        {
          sign: 'Phantom investor',
          statement: '“An investor from Munich is looking for exactly this kind of property.”',
          scheme:
            'The anonymous “investor from afar” creates urgency and exclusivity – without ever becoming tangible.',
          risk: 'You act under artificial pressure and may give up an open, fair price-finding process.',
        },
        {
          sign: 'Database bluff',
          statement: '“We have thousands of registered prospects in our database.”',
          scheme:
            'A large number sounds impressive but says nothing about real buyers who are ready to purchase your property.',
          risk: 'You rely on a claim instead of verifiable, completed sales.',
        },
        {
          sign: 'Bait price',
          statement: '“Let’s set the price a bit higher – we can always come down.”',
          scheme: 'The inflated price only serves to win your mandate. It is cut later, in public.',
          risk: 'The property sits on the market, becomes “shelf stock” and in the end fetches less than with a realistic start.',
        },
        {
          sign: 'Sole agency played down',
          statement: '“The sole agency is a mere formality – you can always sell it yourself.”',
          scheme:
            'The actual commitment is downplayed instead of being explained openly. A sole agency makes sense – but only when it is transparent.',
          risk: 'You sign obligations you cannot see the full extent of – such as commission even if you sell it yourself.',
        },
        {
          sign: 'Documents postponed',
          statement: '“We won’t need all the documents until later – let’s just get started.”',
          scheme:
            'The listing goes live without land register extract, floor plan, living area and energy certificate. That saves the agent work – not you.',
          risk: 'Buyers drop out when information is missing or changes. Once trust is lost, it is gone.',
        },
        {
          sign: 'Smartphone photos',
          statement: '“Your own phone photos are perfectly fine – it saves time.”',
          scheme:
            'Professional preparation is skipped. The first impression on the portal is decisive – and then it is weak.',
          risk: 'Fewer enquiries, lower perceived value, and in the end a lower price.',
        },
        {
          sign: 'Pressure to sign',
          statement: '“It’s best to sign right here – the offer is only valid today.”',
          scheme:
            'Artificial haste is meant to stop you from reading the contract calmly or getting a second opinion.',
          risk: 'You commit to terms you have never checked. A reputable partner gives you time.',
        },
        {
          sign: 'Blind start',
          statement: '“We already have lots of prospects – let’s just start without a valuation.”',
          scheme:
            'Marketing starts without a sound valuation; the price is a guess – usually aligned with what the agent wants.',
          risk: 'Too low means money given away, too high means shelf stock. Both cost you money – you just notice too late.',
        },
      ],
    },
    damages: {
      title: 'The four kinds of damage hardly anyone sees coming',
      text: 'The commission is not the real problem. It is the hidden costs that arise when a property is marketed the wrong way.',
      items: [
        {
          term: 'The property gets burned online',
          text: 'If a property stays online for a long time with several price cuts, serious buyers eventually know it – “I’ve seen that one before”. It is then regarded as a problem property, regardless of its real value.',
        },
        {
          term: 'Weeks turn into months',
          text: 'Every month costs money: ongoing interest, a double burden if you have already bought your next home – and, over time, a noticeably weaker negotiating position.',
        },
        {
          term: 'Salami-slice pricing',
          text: 'Every public price cut becomes part of the price history. Buyers see it, wait for the next reduction – and bid lower from the outset.',
        },
        {
          term: 'Everyone around you is watching',
          text: 'Neighbours, friends and colleagues see the property, the price and every reduction on the portal. What should have stayed discreet becomes a topic of conversation.',
        },
      ],
    },
    comparison: {
      title: 'How to recognise a reputable partner',
      text: 'No wagging finger – just the clear difference between claiming and proving.',
      columns: { dubious: 'Dubious pattern', immonation: 'How Immonation works' },
      rows: [
        {
          dubious: 'An anonymous phantom buyer who never becomes tangible',
          immonation: 'A real person as your contact – with a name and a face',
        },
        {
          dubious: 'Documents later – the listing goes live on spec',
          immonation: 'Documents first: checked before the property becomes visible',
        },
        {
          dubious: 'A wish price to win the mandate, followed by salami-slice pricing',
          immonation: 'A bank-checked, market-based price – derived, not guessed',
        },
        {
          dubious: 'Listed broadly on every portal – no regard for discretion',
          immonation: 'Discreet sale possible – without a public listing',
        },
        {
          dubious: 'Pressure to sign, “only valid today”',
          immonation: 'Time instead of pressure: you read the contract in peace',
        },
        {
          dubious: 'Claims instead of evidence',
          immonation: 'Verifiable: notarised sales, genuine reviews',
        },
      ],
      link: { label: 'Sell discreetly (active buyers)', href: '/buyer-search' },
    },
    numbers: {
      title: 'Figures instead of claims',
      items: [
        '4.9 out of 5 stars from around 230 Google reviews',
        'Around 60 sales per year on average',
        'Around €30 million in notarised sales volume per year',
      ],
      links: [
        { label: 'Client reviews', href: '/reviews' },
        { label: 'References', href: '/references' },
      ],
    },
  },
}

export function getWarningSignsPageCopy(locale: 'de' | 'en'): WarningSignsPageCopy {
  return COPY[locale]
}
