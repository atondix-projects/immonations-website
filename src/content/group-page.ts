import type { NavigationHref } from './navigation'

/**
 * Seite 17 · Unternehmensgruppe (`/de/gruppe` ↔ `/en/group`), Kundenvorlage
 * „Umsetzungsvorlage" vom 07.10.2026. H1, Einleitung, Meta-Description, FAQ und der
 * Abschluss-CTA stehen im Katalog-Override (`safe-catalog-pages.ts`), weil Hero, FAQ-Block
 * und FAQPage-Schema aus der gemeinsamen Prototyp-Shell kommen. Hier liegen Meta-Titel,
 * Organigramm, „Aufbau der Gruppe", „Was die Gruppe für Eigentümer bedeutet" und die
 * internen Links.
 *
 * Der Meta-Titel ist der Kundentitel wörtlich und wird mit `absoluteTitle` gerendert. Er
 * nennt „Immonation" zweimal — einmal als Marke, einmal im Firmennamen „Immonation GmbH";
 * `tests/contracts/metadata-titles.test.ts` erlaubt das für diese Seite ausdrücklich.
 *
 * Schreibweise: Die Vorlage schreibt „IN Beteiligung GmbH" (Titel, Tabelle, FAQ) und wird
 * wörtlich übernommen. Bestätigter Firmenname laut Logo ist „IN Beteiligungs GmbH" — so
 * heißt die Gesellschaft im Organigramm (bereits freigegebene Texte aus Runde 4).
 * Handelsregister-Angaben entfallen laut Vorlage (öffentlich einsehbar).
 */

export type GroupCompanyId = 'capital-holding' | 'immonation' | 'in-beteiligung'

export type GroupCompany = {
  id: GroupCompanyId
  name: string
  role: string
  text: string
  logoAlt: string
}

type PageLink = { label: string; href: NavigationHref }

export type GroupPageCopy = {
  metaTitle: string
  structure: {
    title: string
    chartHint: string
    chartLabel: string
    companies: GroupCompany[]
    columns: { company: string; role: string; relevant: string }
    rows: Array<{ company: string; role: string; relevant: string }>
  }
  owners: { title: string; items: string[] }
  links: { title: string; items: PageLink[] }
}

const COPY: Record<'de' | 'en', GroupPageCopy> = {
  de: {
    metaTitle: 'Immonation Unternehmensgruppe – Immonation GmbH, IN Beteiligung, Capital Holding',
    structure: {
      title: 'Aufbau der Gruppe',
      chartHint: 'Logo anklicken, um die Aufgaben der Gesellschaft zu lesen.',
      chartLabel: 'Organigramm der Immonation-Gruppe',
      companies: [
        {
          id: 'capital-holding',
          name: 'Immonation Capital Holding GmbH',
          role: 'Muttergesellschaft',
          text: 'Die Immonation Capital Holding ist die Muttergesellschaft der Gruppe und bündelt die Beteiligungen an der Immonation und der IN Beteiligung. Sie verantwortet die strategische Ausrichtung, steuert das Beteiligungsportfolio und stellt den operativen Gesellschaften die kaufmännische, rechtliche und finanzielle Infrastruktur bereit. Zugleich ist die Holding aktiv auf der Suche nach Beteiligungen und Partnerschaften, die unser Kernprodukt sinnvoll erweitern – etwa in angrenzenden Feldern rund um Immobilie, Finanzierung und Dienstleistung.',
          logoAlt: 'Logo der Immonation Capital Holding GmbH',
        },
        {
          id: 'immonation',
          name: 'Immonation GmbH',
          role: 'Operative Gesellschaft',
          text: 'Die Immonation ist die operative Gesellschaft der Gruppe und auf die Vermittlung von bebauten und unbebauten Grundstücken sowie von Eigentumswohnungen und Häusern spezialisiert. Als einzige operative Gesellschaft der Gruppe kauft, entwickelt und verkauft die Immonation darüber hinaus auch selbst Immobilien.',
          logoAlt: 'Logo der Immonation GmbH',
        },
        {
          id: 'in-beteiligung',
          name: 'IN Beteiligungs GmbH',
          role: 'Vermögensverwaltende Gesellschaft',
          text: 'Die IN Beteiligung ist als vermögensverwaltende Gesellschaft tätig und erwirbt in der Metropolregion Nürnberg Immobilien mit Entwicklungspotenzial für den langfristigen Bestand. Die Objekte im Eigenbestand werden projektweise modernisiert und energetisch aufgewertet. Ziel der Gesellschaft ist es, bezahlbaren Wohnraum in der Region bereitzustellen – im Vordergrund steht dabei nicht die maximale Rendite, sondern, wie schon bei der Immonation, die maximale Zufriedenheit.',
          logoAlt: 'Logo der IN Beteiligungs GmbH',
        },
      ],
      columns: { company: 'Gesellschaft', role: 'Rolle', relevant: 'Für Sie relevant, wenn …' },
      rows: [
        {
          company: 'Immonation Capital Holding GmbH',
          role: 'Muttergesellschaft, Strategie, Infrastruktur',
          relevant: 'Sie sich für die Gruppe als Partner interessieren',
        },
        {
          company: 'Immonation GmbH',
          role: 'Operative Gesellschaft: Vermittlung, Bewertung, Vermarktung, eigener Ankauf',
          relevant: 'Sie verkaufen, bewerten lassen oder kaufen möchten',
        },
        {
          company: 'IN Beteiligung GmbH',
          role: 'Vermögensverwaltung, langfristiger Bestand',
          relevant: 'Sie an einen Bestandshalter verkaufen möchten',
        },
      ],
    },
    owners: {
      title: 'Was die Gruppe für Eigentümer bedeutet',
      items: [
        'Erfahrung aus vielen Jahren in der Region: Wir kennen Lagen, Nachfrage und Kaufpreise aus eigenen Abschlüssen.',
        'Mehr Optionen: Passt ein Objekt in den Bestand der IN Beteiligung, kann auch ein direkter Ankauf geprüft werden – transparent und zu marktgerechten Bedingungen.',
        'Bezahlbarer Wohnraum: Bestandsobjekte werden modernisiert und energetisch aufgewertet, mit Fokus auf langfristige Mietverhältnisse.',
      ],
    },
    links: {
      title: 'Weiterlesen',
      items: [
        { label: 'Wer wir sind', href: '/about' },
        { label: 'Erman Karabacak', href: '/about/erman-karabacak' },
        { label: 'Karriere', href: '/careers' },
        { label: 'Kontakt', href: '/contact' },
      ],
    },
  },
  en: {
    metaTitle: 'Immonation group of companies – Immonation GmbH, IN Beteiligung, Capital Holding',
    structure: {
      title: 'How the group is structured',
      chartHint: 'Click a logo to read what the company does.',
      chartLabel: 'Organisation chart of the Immonation group',
      companies: [
        {
          id: 'capital-holding',
          name: 'Immonation Capital Holding GmbH',
          role: 'Parent company',
          text: 'Immonation Capital Holding is the group’s parent company and holds the stakes in Immonation and IN Beteiligung. It is responsible for the strategic direction, manages the investment portfolio, and provides the operating companies with commercial, legal, and financial infrastructure. The holding is also actively looking for investments and partnerships that sensibly extend our core product – for example in adjacent fields around property, financing, and services.',
          logoAlt: 'Immonation Capital Holding GmbH logo',
        },
        {
          id: 'immonation',
          name: 'Immonation GmbH',
          role: 'Operating company',
          text: 'Immonation is the group’s operating company and specialises in brokering developed and undeveloped land as well as condominiums and houses. As the group’s only operating company, Immonation also buys, develops, and sells properties itself.',
          logoAlt: 'Immonation GmbH logo',
        },
        {
          id: 'in-beteiligung',
          name: 'IN Beteiligungs GmbH',
          role: 'Asset-holding company',
          text: 'IN Beteiligung operates as an asset-holding company and acquires properties with development potential in the Nuremberg metropolitan region to hold for the long term. The properties it holds are modernised and upgraded for energy efficiency project by project. The company’s aim is to provide affordable housing in the region – the focus is not on maximum return but, as at Immonation, on maximum satisfaction.',
          logoAlt: 'IN Beteiligungs GmbH logo',
        },
      ],
      columns: { company: 'Company', role: 'Role', relevant: 'Relevant to you if …' },
      rows: [
        {
          company: 'Immonation Capital Holding GmbH',
          role: 'Parent company, strategy, infrastructure',
          relevant: 'you are interested in the group as a partner',
        },
        {
          company: 'Immonation GmbH',
          role: 'Operating company: brokerage, valuation, marketing, own acquisitions',
          relevant: 'you want to sell, have a valuation done or buy',
        },
        {
          company: 'IN Beteiligung GmbH',
          role: 'Asset management, long-term portfolio',
          relevant: 'you want to sell to a long-term holder',
        },
      ],
    },
    owners: {
      title: 'What the group means for owners',
      items: [
        'Experience from many years in the region: we know locations, demand and purchase prices from our own transactions.',
        'More options: if a property fits the IN Beteiligung portfolio, a direct purchase can also be considered – transparently and on market terms.',
        'Affordable housing: portfolio properties are modernised and upgraded for energy efficiency, with a focus on long-term tenancies.',
      ],
    },
    links: {
      title: 'Read on',
      items: [
        { label: 'Who we are', href: '/about' },
        { label: 'Erman Karabacak', href: '/about/erman-karabacak' },
        { label: 'Careers', href: '/careers' },
        { label: 'Contact', href: '/contact' },
      ],
    },
  },
}

export function getGroupPageCopy(locale: 'de' | 'en'): GroupPageCopy {
  return COPY[locale]
}
