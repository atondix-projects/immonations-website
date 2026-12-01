import type { ComponentProps } from 'react'
import type { Link } from '@/i18n/navigation'

export type GuideLocale = 'de' | 'en'
export type GuideHref = ComponentProps<typeof Link>['href']

/**
 * Inhaltsbausteine eines Ratgebers. Alles, was eine Suchmaschine oder ein
 * Sprachmodell zitieren soll, bleibt serverseitig gerendertes HTML — Listen als
 * `<ul>/<ol>`, Tabellen als `<dl>`-/`<ul>`-Struktur statt `<table>` (zwei Spalten = Schlüssel-Wert-Liste,
 * ab drei Spalten = Einträge mit beschrifteten Zellen), Marker `data-guide-table`.
 */
export type GuideBlock =
  | { kind: 'paragraph'; text: string }
  | { kind: 'list'; items: readonly string[] }
  | { kind: 'steps'; items: readonly string[] }
  | {
      kind: 'table'
      caption: string
      head: readonly string[]
      rows: readonly (readonly string[])[]
      /**
       * Optional je Spalte (parallel zu `head`): markiert Pro-/Contra-Spalten, die in der
       * Vergleichsmatrix ein Vorteil-/Risiko-Symbol bekommen.
       */
      tones?: readonly ('pro' | 'con' | null)[]
    }
  /** Ausschnitt des Preisatlas: teuerste und günstigste Lagen einer Stadt. */
  | { kind: 'price-extract'; caption: string; head: readonly [string, string]; note: string }
  | { kind: 'quote'; text: string; context: string }
  | { kind: 'notice'; label: string; text: string }
  | { kind: 'link'; label: string; href: GuideHref }
  | { kind: 'external-link'; label: string; href: `https://${string}` }

export type GuideSection = {
  /** Anker für das Inhaltsverzeichnis — stabil halten, sonst brechen Deeplinks. */
  id: string
  heading: string
  blocks: readonly GuideBlock[]
}

export type GuideCopy = {
  /** Kurzname für Breadcrumb, Karten und Eyebrow. */
  shortTitle: string
  /** H1 der Seite. */
  title: string
  /** Meta-Titel aus der Kundenvorlage — wird unverändert ausgespielt. */
  metaTitle: string
  metaDescription: string
  /** Einstieg, der die Frage der Seite beantwortet (AEO: erste antwortförmige Passage). */
  lede: string
  /** Ein Satz für die Ratgeber-Karte auf der Startseite. */
  teaser: string
  sections: readonly GuideSection[]
  faq: readonly { question: string; answer: string }[]
  related: readonly { label: string; href: GuideHref }[]
  cta: {
    title: string
    text: string
    /** Beschriftung des Bewertungs-Buttons, wenn die Kundenvorlage eine eigene vorgibt. */
    primaryLabel?: string
  }
}

export type GuideId =
  | 'speculation-tax'
  | 'sell-without-agent'
  | 'property-prices-nuremberg-2026'
  | 'energy-certificate'
  | 'documents-checklist'
  | 'sell-renovation-property'
  | 'immonation-experiences'
  | 'sales-process'
  | 'valuation-methods'
  | 'agent-commission'
  | 'sell-inherited-property'
  | 'sell-in-divorce'
  | 'early-repayment-penalty'
  | 'notary-appointment'
  | 'sell-rented-apartment'
  | 'purchase-costs'
  | 'sell-in-insolvency'
  | 'property-annuity'
  | 'sell-for-care-home'
  | 'sell-when-relocating'
  | 'sell-in-financial-distress'
  | 'sell-with-power-of-attorney'
  | 'sell-commercial-property'
  | 'sell-vacant-property'

export type GuideDefinition = {
  id: GuideId
  /** Interner Routenschlüssel aus `PATHNAMES`. */
  internal: `/${GuideId}`
  /** ISO-Datum der letzten inhaltlichen Prüfung. */
  updated: string
  /** Zielbegriffe der Kundenvorlage — Redaktionsnotiz, wird nicht als Meta-Tag ausgespielt. */
  keywords: readonly string[]
  copy: Record<GuideLocale, GuideCopy>
}
