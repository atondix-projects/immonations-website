import type { NavigationHref } from './navigation'

/**
 * Seite 14 · REVIER – das Magazin (`/de/magazin` ↔ `/en/magazine`), Kundenvorlage
 * „Umsetzungsvorlage" vom 07.10.2026. H1, Einleitung, Meta-Description, FAQ und der
 * Abschluss-CTA stehen im Katalog-Override (`safe-catalog-pages.ts`), weil Hero, FAQ-Block
 * und FAQPage-Schema aus der gemeinsamen Prototyp-Shell kommen. Hier liegen Meta-Titel und
 * die Textabschnitte unter dem Blätterbuch.
 *
 * Der Meta-Titel ist der Kundentitel wörtlich (inkl. „| Immonation") und wird mit
 * `absoluteTitle` gerendert — die Marke erscheint so genau einmal.
 *
 * `issue.contents` (Inhaltsverzeichnis) und `issue.stories` (Textauszüge je
 * Verkaufsgeschichte) bleiben leer, bis die Texte dafür freigegeben sind: REVIER 02
 * liegt seit 13.11.2026 als Blätterbuch vor (`src/lib/content/magazine.ts`), die
 * Vorlage liefert für diese Abschnitte aber nur Platzhalter. Leere Listen werden
 * nicht gerendert — kein Abschnitt ohne Inhalt.
 */

type PageLink = { label: string; href: NavigationHref }
type ContentsEntry = { page: string; topic: string }
type StoryExcerpt = { title: string; text: string; link: PageLink }

export type MagazinePageCopy = {
  metaTitle: string
  issue: {
    contentsTitle: string
    contentsColumns: ContentsEntry
    contents: ContentsEntry[]
    storiesTitle: string
    stories: StoryExcerpt[]
  }
  why: { title: string; text: string }
  print: { title: string; text: string; link: PageLink }
  links: { title: string; items: PageLink[] }
}

const COPY: Record<'de' | 'en', MagazinePageCopy> = {
  de: {
    metaTitle: 'REVIER – das Immobilienmagazin für den Großraum Nürnberg | Immonation',
    issue: {
      contentsTitle: 'In dieser Ausgabe',
      contentsColumns: { page: 'Seite', topic: 'Thema' },
      contents: [],
      storiesTitle: 'Geschichten aus dem Heft',
      stories: [],
    },
    why: {
      title: 'Warum ein Magazin?',
      text: 'Weil gute Verkäufe Geschichten sind. REVIER zeigt Eigentümern, wie ein Verkauf in ihrer Nachbarschaft wirklich abläuft – und Käufern, welche Immobilien in der Region den Besitzer wechseln.',
    },
    print: {
      title: 'Gedruckt anfordern',
      text: 'REVIER liegt in unserem Büro in Zirndorf aus. Auf Wunsch senden wir Ihnen ein Exemplar kostenlos zu.',
      link: { label: 'Exemplar über das Kontaktformular anfordern', href: '/contact' },
    },
    links: {
      title: 'Weiterlesen',
      items: [
        { label: 'Referenzen', href: '/references' },
        { label: 'Verkaufte Objekte', href: '/sold' },
        { label: 'Downloads', href: '/downloads' },
        { label: 'Kostenlose Bewertung', href: '/property-valuation' },
      ],
    },
  },
  en: {
    metaTitle: 'REVIER – the property magazine for greater Nuremberg | Immonation',
    issue: {
      contentsTitle: 'In this issue',
      contentsColumns: { page: 'Page', topic: 'Topic' },
      contents: [],
      storiesTitle: 'Stories from the issue',
      stories: [],
    },
    why: {
      title: 'Why a magazine?',
      text: 'Because good sales are stories. REVIER shows owners how a sale in their neighbourhood really works – and shows buyers which properties in the region are changing hands.',
    },
    print: {
      title: 'Request a printed copy',
      text: 'REVIER is available at our office in Zirndorf. On request, we will send you a copy free of charge.',
      link: { label: 'Request a copy via the contact form', href: '/contact' },
    },
    links: {
      title: 'Read on',
      items: [
        { label: 'References', href: '/references' },
        { label: 'Sold properties', href: '/sold' },
        { label: 'Downloads', href: '/downloads' },
        { label: 'Free valuation', href: '/property-valuation' },
      ],
    },
  },
}

export function getMagazinePageCopy(locale: 'de' | 'en'): MagazinePageCopy {
  return COPY[locale]
}
