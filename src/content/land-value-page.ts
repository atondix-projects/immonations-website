import type { NavigationHref } from './navigation'

/**
 * Seite 12 · Bodenrichtwerte (`/de/bodenrichtwert` ↔ `/en/land-value`), Kundenvorlage
 * „Umsetzungsvorlage" vom 07.10.2026. H1, Einleitung, Meta-Description, FAQ und CTA-Texte
 * stehen weiter in `messages/{de,en}.json` (`LandValuePage`), ebenso die Spannen der
 * Bodenrichtwert-Kacheln (`values.rows`), die auch die lokalen Verkaufsseiten lesen. Hier
 * liegen Meta-Titel, Quellenzeile und die neuen Abschnitte (Fundstellen-Verzeichnis,
 * Unterschied zum Verkaufspreis, Rechenbeispiel, Potenzialprüfung mit internen Links).
 *
 * Der Meta-Titel ist der Kundentitel wörtlich (inkl. „| Immonation") und wird mit
 * `absoluteTitle` gerendert — die Marke erscheint so genau einmal.
 */

type PageLink = { label: string; href: NavigationHref }
type AuthorityRow = { area: string; authority: string }

export const BORIS_BAYERN_URL = 'https://www.boris.bayern.de'

export type LandValuePageCopy = {
  metaTitle: string
  /** Quellenzeile unter den Spannen (Entscheidung Erman, 14.10.2026). */
  sourceLabel: string
  find: {
    title: string
    text: string
    columns: { area: string; authority: string; online: string }
    rows: AuthorityRow[]
    onlineLabel: string
  }
  difference: { title: string; items: string[] }
  example: { title: string; text: string }
  potential: { title: string; text: string; links: PageLink[] }
}

const COPY: Record<'de' | 'en', LandValuePageCopy> = {
  de: {
    metaTitle: 'Bodenrichtwert Nürnberg, Fürth, Erlangen 2026 – was er aussagt | Immonation',
    sourceLabel: 'Quelle: Gutachterausschüsse / BORIS Bayern',
    find: {
      title: 'Wo Sie den Bodenrichtwert finden',
      text: 'Bodenrichtwerte werden in Bayern in der Regel alle zwei Jahre neu festgestellt. Aktuelle Werte sind bei BORIS Bayern kostenfrei einsehbar.',
      columns: { area: 'Stadt / Landkreis', authority: 'Zuständig', online: 'Online' },
      rows: [
        { area: 'Nürnberg', authority: 'Gutachterausschuss Stadt Nürnberg' },
        { area: 'Fürth', authority: 'Gutachterausschuss Stadt Fürth' },
        { area: 'Erlangen', authority: 'Gutachterausschuss Stadt Erlangen' },
        { area: 'Zirndorf (Lkr. Fürth)', authority: 'Gutachterausschuss Landkreis Fürth' },
        { area: 'Schwabach', authority: 'Gutachterausschuss Stadt Schwabach' },
      ],
      onlineLabel: 'BORIS Bayern',
    },
    difference: {
      title: 'Bodenrichtwert und Verkaufspreis: der Unterschied',
      items: [
        'Der Bodenrichtwert gilt für ein typisches Grundstück der Zone – Ihr Grundstück kann größer, kleiner, besser oder schlechter geschnitten sein.',
        'Baurecht entscheidet: Darf mehr gebaut werden als in der Zone üblich, steigt der Wert.',
        'Teilbarkeit: Ein teilbares Grundstück kann deutlich mehr erzielen.',
        'Erschließung, Hanglage, Altlasten und Baulasten wirken sich aus.',
        'Bei bebauten Grundstücken zählt zusätzlich der Wert des Gebäudes.',
      ],
    },
    example: {
      title: 'Rechenbeispiel',
      text: 'Grundstück 600 m², Bodenrichtwert der Zone 800 €/m² ergibt einen rechnerischen Bodenwert von 480.000 €. Ist das Grundstück teilbar und lässt sich ein zweites Haus errichten, kann der erzielbare Preis deutlich darüber liegen. Ist es dagegen schmal geschnitten oder mit einem Wegerecht belastet, kann er darunter liegen. (Beispielwerte, keine Marktaussage.)',
    },
    potential: {
      title: 'Wir prüfen das Potenzial',
      text: 'Mit unserer Erfahrung in der Projektentwicklung prüfen wir Bebaubarkeit, Teilbarkeit und Erschließung Ihres Grundstücks, bevor es auf den Markt geht. So verschenken Sie keinen Wert.',
      links: [
        {
          label: 'Grundstück verkaufen',
          href: { pathname: '/sell/[slug]', params: { slug: 'grundstueck' } },
        },
        { label: 'Preisatlas', href: '/price-atlas' },
        { label: 'Kostenlose Bewertung', href: '/property-valuation' },
        { label: 'Erman Karabacak (Projektentwicklung)', href: '/about/erman-karabacak' },
      ],
    },
  },
  en: {
    metaTitle:
      'Standard land value Nuremberg, Fürth, Erlangen 2026 – what it tells you | Immonation',
    sourceLabel: 'Source: appraisal committees / BORIS Bayern',
    find: {
      title: 'Where to find the standard land value',
      text: 'In Bavaria, standard land values are usually redetermined every two years. Current values can be viewed free of charge on BORIS Bayern.',
      columns: { area: 'City / district', authority: 'Responsible body', online: 'Online' },
      rows: [
        { area: 'Nuremberg', authority: 'Appraisal committee City of Nuremberg' },
        { area: 'Fürth', authority: 'Appraisal committee City of Fürth' },
        { area: 'Erlangen', authority: 'Appraisal committee City of Erlangen' },
        { area: 'Zirndorf (Fürth district)', authority: 'Appraisal committee District of Fürth' },
        { area: 'Schwabach', authority: 'Appraisal committee City of Schwabach' },
      ],
      onlineLabel: 'BORIS Bayern',
    },
    difference: {
      title: 'Standard land value and sale price: the difference',
      items: [
        'The standard land value applies to a typical plot in the zone – your plot may be larger or smaller, or better or worse in shape.',
        'Building rights are decisive: if more may be built than is usual in the zone, the value rises.',
        'Divisibility: a plot that can be subdivided can achieve considerably more.',
        'Servicing, a hillside location, contaminated soil and registered building encumbrances all have an effect.',
        'For developed plots, the value of the building counts as well.',
      ],
    },
    example: {
      title: 'Worked example',
      text: 'A plot of 600 m² with a zone standard land value of 800 €/m² gives a calculated land value of €480,000. If the plot can be subdivided and a second house can be built, the achievable price can be well above that. If, on the other hand, it is narrow or encumbered by a right of way, it can be below. (Example figures, not a market statement.)',
    },
    potential: {
      title: 'We assess the potential',
      text: 'Drawing on our experience in project development, we check the buildability, divisibility and servicing of your plot before it goes on the market. That way you give no value away.',
      links: [
        {
          label: 'Sell land',
          href: { pathname: '/sell/[slug]', params: { slug: 'land' } },
        },
        { label: 'Price atlas', href: '/price-atlas' },
        { label: 'Free valuation', href: '/property-valuation' },
        { label: 'Erman Karabacak (project development)', href: '/about/erman-karabacak' },
      ],
    },
  },
}

export function getLandValuePageCopy(locale: 'de' | 'en'): LandValuePageCopy {
  return COPY[locale]
}
