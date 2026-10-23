import type { NavigationHref } from './navigation'

/**
 * Seite 16 · Auszeichnungen (`/de/auszeichnungen` ↔ `/en/awards`), Kundenvorlage
 * „Umsetzungsvorlage" vom 07.10.2026. H1, Einleitung, Meta-Description, FAQ und der
 * Abschluss-CTA stehen im Katalog-Override (`safe-catalog-pages.ts`), weil Hero, FAQ-Block
 * und FAQPage-Schema aus der gemeinsamen Prototyp-Shell kommen. Hier liegen Meta-Titel,
 * Überblickstabelle, „Warum Auszeichnungen zählen", Nachweise und interne Links.
 *
 * Der Meta-Titel ist der Kundentitel wörtlich (inkl. „| Immonation") und wird mit
 * `absoluteTitle` gerendert — die Marke erscheint so genau einmal.
 *
 * Nachweis-Links nur, wo eine geprüfte Quelle vorliegt (F.A.Z.-Portal, immowelt-Profil).
 * Capital-Urkunde (PDF) und EUIPO-Registerauszug liegen noch nicht vor; sobald sie da
 * sind, `proofHref` ergänzen. Das Capital-Siegel trägt „gültig bis 10/25" — die Vorlage
 * führt es bewusst als Auszeichnung 2024.
 */

export type AwardId =
  | 'faz-top-makler-2026'
  | 'capital-makler-kompass-2024'
  | 'immowelt-business-partner'
  | 'deutscher-immobilienpreis-2021'
  | 'euipo-trademark-2026'

export type AwardRecord = {
  id: AwardId
  award: string
  issuer: string
  year: string
  basis: string
  /** Nur zur Sortierung der Zeitleiste (ISO-Präfix), wird nicht angezeigt. */
  sortDate: string
  /** Alt-Text des Siegels, falls ein Siegelbild vorliegt. */
  sealAlt: string
  proofHref?: string
}

type PageLink = { label: string; href: NavigationHref }

export type AwardsPageCopy = {
  metaTitle: string
  overview: {
    title: string
    columns: { award: string; issuer: string; year: string; basis: string }
    rows: AwardRecord[]
  }
  why: { title: string; items: string[] }
  proof: { title: string; linkLabel: string }
  links: { title: string; items: PageLink[] }
}

const FAZ_PROOF = 'https://topmakler.faz.net/'
const IMMOWELT_PROOF = 'https://www.immowelt.de/profil/aa4a4a5bc6a949b2981f3a050371ce96'

const COPY: Record<'de' | 'en', AwardsPageCopy> = {
  de: {
    metaTitle: 'Ausgezeichneter Immobilienmakler Nürnberg – F.A.Z. TOP Makler 2026 | Immonation',
    overview: {
      title: 'Unsere Auszeichnungen im Überblick',
      columns: { award: 'Auszeichnung', issuer: 'Vergeben von', year: 'Jahr', basis: 'Grundlage' },
      rows: [
        {
          id: 'faz-top-makler-2026',
          award: 'TOP Makler 2026',
          issuer: 'F.A.Z. Institut mit QuantiQuest',
          year: '2026',
          basis:
            'Strukturierte Recherche, Experten- und Kundenbewertungen; namentlich genannt in der F.A.Z.-Sonderbeilage vom 11.03.2026',
          sortDate: '2026-03-11',
          sealAlt: 'Siegel TOP Makler 2026 des F.A.Z. Instituts',
          proofHref: FAZ_PROOF,
        },
        {
          id: 'capital-makler-kompass-2024',
          award: 'Top-Makler Nürnberg, vier Sterne',
          issuer: 'Capital Makler-Kompass, IIB Institut',
          year: '2024',
          basis: 'Prüfung von Qualifikation, Prozessqualität, Exposé, Vertrag und Service',
          sortDate: '2024-10',
          sealAlt: 'Capital-Siegel Top-Makler Nürnberg 2024',
        },
        {
          id: 'immowelt-business-partner',
          award: 'Business Partner',
          issuer: 'immowelt',
          year: '2024–2026',
          basis: 'Ohne Unterbrechung ausgezeichnet, zuletzt für 2026',
          sortDate: '2024',
          sealAlt: 'immowelt Business Partner Siegel 2026',
          proofHref: IMMOWELT_PROOF,
        },
        {
          id: 'deutscher-immobilienpreis-2021',
          award: 'Deutscher Immobilienpreis, Kategorie Network',
          issuer: 'immowelt',
          year: '2021',
          basis: 'Auszeichnung in der Kategorie Network',
          sortDate: '2021',
          sealAlt: 'Siegel Deutscher Immobilienpreis Network 2021',
        },
        {
          id: 'euipo-trademark-2026',
          award: 'Unionsmarke Immonation',
          issuer: 'EUIPO',
          year: '2026',
          basis: 'Eingetragen am 15.03.2026, Nr. 019283377',
          sortDate: '2026-03-15',
          sealAlt: '',
        },
      ],
    },
    why: {
      title: 'Warum Auszeichnungen für Sie zählen',
      items: [
        'Sie sind ein unabhängiger Nachweis, kein Eigenlob.',
        'Prüfungen wie beim Capital Makler-Kompass sehen sich Exposés, Verträge und Abläufe an – genau das, was Ihren Verkauf ausmacht.',
        'Kombiniert mit über 230 Google-Bewertungen und beurkundeten Verkäufen ergibt sich ein vollständiges Bild.',
      ],
    },
    proof: { title: 'Nachweise', linkLabel: 'Nachweis ansehen' },
    links: {
      title: 'Weiterlesen',
      items: [
        { label: 'Bewertungen', href: '/reviews' },
        { label: 'Wer wir sind', href: '/about' },
        { label: 'Warnsignale', href: '/sale-warning-signs' },
        { label: 'Kostenlose Bewertung', href: '/property-valuation' },
      ],
    },
  },
  en: {
    metaTitle: 'Award-winning estate agent in Nuremberg – F.A.Z. TOP Makler 2026 | Immonation',
    overview: {
      title: 'Our awards at a glance',
      columns: { award: 'Award', issuer: 'Awarded by', year: 'Year', basis: 'Basis' },
      rows: [
        {
          id: 'faz-top-makler-2026',
          award: 'TOP Makler 2026',
          issuer: 'F.A.Z. Institut with QuantiQuest',
          year: '2026',
          basis:
            'Structured research, expert and client ratings; named in the F.A.Z. special supplement of 11 March 2026',
          sortDate: '2026-03-11',
          sealAlt: 'TOP Makler 2026 seal from the F.A.Z. Institut',
          proofHref: FAZ_PROOF,
        },
        {
          id: 'capital-makler-kompass-2024',
          award: 'Top agent Nuremberg, four stars',
          issuer: 'Capital Makler-Kompass, IIB Institut',
          year: '2024',
          basis: 'Assessment of qualification, process quality, listing, contract and service',
          sortDate: '2024-10',
          sealAlt: 'Capital seal, top agent Nuremberg 2024',
        },
        {
          id: 'immowelt-business-partner',
          award: 'Business Partner',
          issuer: 'immowelt',
          year: '2024–2026',
          basis: 'Awarded without interruption, most recently for 2026',
          sortDate: '2024',
          sealAlt: 'immowelt Business Partner seal 2026',
          proofHref: IMMOWELT_PROOF,
        },
        {
          id: 'deutscher-immobilienpreis-2021',
          award: 'Deutscher Immobilienpreis, Network category',
          issuer: 'immowelt',
          year: '2021',
          basis: 'Award in the Network category',
          sortDate: '2021',
          sealAlt: 'Deutscher Immobilienpreis Network 2021 seal',
        },
        {
          id: 'euipo-trademark-2026',
          award: 'Immonation EU trade mark',
          issuer: 'EUIPO',
          year: '2026',
          basis: 'Registered on 15 March 2026, No. 019283377',
          sortDate: '2026-03-15',
          sealAlt: '',
        },
      ],
    },
    why: {
      title: 'Why awards matter to you',
      items: [
        'They are independent proof, not self-praise.',
        'Assessments such as the Capital Makler-Kompass look at listings, contracts and processes – exactly what makes up your sale.',
        'Combined with more than 230 Google reviews and notarised sales, they give you the complete picture.',
      ],
    },
    proof: { title: 'Proof', linkLabel: 'View proof' },
    links: {
      title: 'Read on',
      items: [
        { label: 'Reviews', href: '/reviews' },
        { label: 'Who we are', href: '/about' },
        { label: 'Warning signs', href: '/sale-warning-signs' },
        { label: 'Free valuation', href: '/property-valuation' },
      ],
    },
  },
}

export function getAwardsPageCopy(locale: 'de' | 'en'): AwardsPageCopy {
  return COPY[locale]
}
