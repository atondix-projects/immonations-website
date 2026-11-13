# Altseiten-Keywords und Launch-Abdeckung

Stand: 13.11.2026. Die 276-URL-Map bleibt das zentrale Inventar. Dieser Bericht ergänzt eine gezielte Altseiten- und Intentprüfung; er behauptet keine historischen Rankings, Suchvolumina oder gemessene Kannibalisierung. Es wurden keine Anwendungsdateien geändert.

## Wesentliche Entscheidung

Finanzierung, Käufer, Haus-, Wohnungs- und Grundstücksverkauf sind bereits vorhanden. Der größte kurzfristige Nutzen liegt in präziseren Titeln und einer eindeutigen Käuferüberschrift, nicht in zusätzlichen URL-Varianten. Der echte frühere Leistungsbereich Mietverwaltung braucht eine Geschäftsentscheidung; Forchheim ist eine mögliche zusätzliche Stadt-Hub-Aufgabe mit eigener Evidenz.

## 16 Altseiten: erschlossene Ziele

| Altpfad | Erschlossene Zielbegriffe | Neues Ziel / Lücke |
|---|---|---|
| / | Immobilienmakler Nürnberg, Immobilienmakler Fürth, Immobilienmakler Erlangen, Immobilienmakler Zirndorf | /de |
| /immobilien-angebote | Immobilienangebote Nürnberg, Immobilien kaufen Fürth, Immobilien kaufen Erlangen, Immobilien kaufen Zirndorf | /de/angebote |
| /referenzobjekte | Referenzobjekte, verkaufte Immobilien | /de/referenzen |
| /mietverwaltung | Mietverwaltung, professionelle Mietverwaltung | /de/gruppe – Leistungsumfang offen |
| /suchauftrag | Immobilien Suchauftrag | /de/suchauftrag |
| /jobs | Jobs Immobilienmakler, Arbeitsplatz Immonation | /de/karriere |
| /unternehmen | Immonation Unternehmensgruppe | /de/gruppe |
| /immobilienpreise-nuernberg-furth-erlangen | Immobilienpreise Nürnberg, Immobilienpreise Fürth, Immobilienpreise Erlangen | /de/immobilienpreise-nuernberg-2026 |
| /immobilienverkauf-mit-der-immonation-gmbh | Immobilienverkauf, Immobilie verkaufen | /de/verkaufen |
| /immobilienmakler-nuernberg-das-sind-wir | Immobilienmakler Nürnberg, Immonation Team | /de/ueber |
| /virtuelle-immobilienbesichtigung | virtuelle Immobilienbesichtigung, 360 Grad Rundgang | /de/virtuell |
| /finanzierung | Immobilienfinanzierung Nürnberg, Immonation Dr. Klein | /de/finanzierung |
| /impressum | Immonation Impressum | /de/impressum |
| /agb | Immonation AGB | /de/agb |
| /datenschutz | Immonation Datenschutz | /de/datenschutz |
| /faq | FAQ Immobilienmakler Nürnberg, Immobilienverkauf Fragen | /de/faq |

Quelle: [gesicherter Live-Baseline](./live-baseline.json), 12.11.2026, und [Altseiten-Zuordnung](../seo/weiterleitungen-altseite.csv). Die Begriffe sind aus Titel, H1, URL und ergänzend öffentlichem Seitentext erschlossen. Ein vorhandener Titel beweist weder Indexierung noch Ranking.

## Umsetzbare Empfehlungen mit Quellfeldern

### L01 · P1 · sell

DE: Immobilie verkaufen in Nürnberg & Region; EN: Sell property in Nuremberg & the region. Preserve existing seller body and independent canonical.

Mapped launch intent and real regional service already exist; title currently only Immobilie verkaufen.

Quellfelder: `messages/de.json#SellerHubPage.metadata.title`; `messages/en.json#SellerHubPage.metadata.title`.

### L02 · P1 · valuation

DE: Kostenlose Immobilienbewertung in Nürnberg & Region; EN equivalent. No unverified valuation guarantees.

Mapped local lead intent already exists in description, hero and source; metadata lacks regional qualifier.

Quellfelder: `messages/de.json#ValuationPage.metadata.title`; `messages/en.json#ValuationPage.metadata.title`.

### L03 · P1 · properties

Prefer a clear buyer H1 such as Immobilien kaufen in Nürnberg & Region; retain emotional line as supporting copy if desired. Use real onOffice inventory and search request fallback. Do not create indexable city/type result pages with empty stock.

276 map currentHeading reads Home.buy.title; actual H1 comes from shared Hero mode buyer and Home.hero.buyer.title. Correct map evidence after implementation.

Quellfelder: `messages/de.json#Home.hero.buyer.title`; `messages/en.json#Home.hero.buyer.title`; `src/components/site/home/hero.tsx#Hero`; `src/app/[locale]/buy/page.tsx#BuyPage`.

### L04 · P1 · buyer-search, video

Use descriptive titles/H1s such as Käufer für Ihre Immobilie in Nürnberg & Region finden and Immobilienvideo: Vermarktung in Nürnberg & Region, with translated equivalents. content.title currently supplies BOTH metadata and H1; avoid accidental design changes.

Generic questions/slogans leave a strong service topic implicit; no new content needed.

Quellfelder: `src/content/safe-catalog-pages.ts#SAFE_CATALOG_OVERRIDES[buyer-search].de.title`; `src/content/safe-catalog-pages.ts#SAFE_CATALOG_OVERRIDES[video].de.title`; `src/lib/content/catalog-page-route.tsx#createCatalogMetadata`.

### L05 · P2 · financing

Keep one financing destination and explicit Dr. Klein partner role. Optional shorter title Baufinanzierung Nürnberg & Region – Partner Dr. Klein; synonym Immobilienfinanzierung can appear naturally in description. No new finance-city clones or unverified bank-comparison claims.

Legacy public H2 explicitly targets Immobilienfinanzierung in Nürnberg. Current synonym already appears in server-rendered partner-tool copy; primary Baufinanzierung is already strongly covered, not a gap.

Quellfelder: `messages/de.json#FinancingPage.metadata`; `messages/de.json#FinancingPage.hero`; `messages/de.json#FinancingPage.answer`; `src/lib/content/drklein-tools.ts#TOOLS[id=interest-tableau|interest-calculator|mortgage-calculator].quote`; `src/app/[locale]/financing/page.tsx`.

### L06 · P2 · property-type:mehrfamilienhaus

One natural explanation of vermietetes Mehrfamilienhaus (Zinshaus) in existing MFH answer/body. Keep Anlageobjekt and earnings-based evidence; no additional Zinshaus landing page.

Explicit draft target Zinshaus verkaufen is absent from public editorial copy; backend enum zinshaus_renditeobjekt is not visible coverage.

Quellfelder: `src/lib/content/seller-guides.ts#guides.de[translationKey=sell-apartment-building].answer`; `docs/source-material/customer-files/documents/mehrfamilienhaus-verkaufen-a5da4240.md:33`.

### L07 · P2 · property-type:haus, property-type:wohnung, property-type:grundstueck

Keep distinct type pages and existing local sale destinations. If shortening repeated city lists to Metropolregion Nürnberg, note guide.title also renders H1; add a separate metadata field only if preserving H1 is required. Treat ETW and Einfamilienhaus as natural variants, not mandatory exact matches or new pages.

True property-type content differentiates land/boundaries, house/energy, flat/WEG; overlap is editorial ownership issue, not proven cannibalization.

Quellfelder: `src/lib/content/seller-guides.ts#guides[locale].title`; `src/app/[locale]/sell/[slug]/page.tsx#generateMetadata title guide.title`; `docs/source-material/customer-files/documents/haus-verkaufen-88d17d63.md:33`; `docs/source-material/customer-files/documents/wohnung-verkaufen-e5d582a0.md:33`.

### L08 · P2 · group

Confirm whether third-party rental management remains an offered service. If yes, add an accurately scoped service page/module with deliverables/contact; if discontinued, communicate service change at the nearest relevant page. Do not equate own-portfolio Vermögensverwaltung with third-party Mietverwaltung.

Old sitemap contains dedicated Mietverwaltung page; new group describes own holdings. A redirect alone does not preserve that service intent. No assumption of current offer.

Quellfelder: `docs/seo/weiterleitungen-altseite.csv#row4`; `src/content/group-page.ts#COPY.de.structure.companies`; `src/content/safe-catalog-pages.ts#SAFE_CATALOG_OVERRIDES[group]`.

### L09 · P2 · local-sale:house-forchheim, local-sale:apartment-forchheim

Existing Forchheim type pages and reference stories already cover sales. Consider one city hub only with factual city context, approved cases, service area and links, not copied city text; no implication of a physical Forchheim office.

Forchheim appears in public service footprint and archived focus terms but is absent from five-city hub registry. This is a real information-architecture opportunity; no ranking demand quantified.

Quellfelder: `src/lib/content/locations.ts#cityFacts`; `src/content/locations/copy.ts#LocationHubSlug`; `src/lib/routing/route-catalog.ts#CITIES`; `docs/source-material/customer-files/documents/immonation-referenztexte-94c5ebd5.md:133`.

### L10 · P3 · city:schwabach

Use current Schwabach city hub and approved reference; do not invent price atlas coverage or publish 103 district pages to fill query permutations. New type pages require unique practical content and evidence.

City hub already covers service intent. Draft district inventory and search-profile counts do not prove unique local SEO value.

Quellfelder: `src/content/locations/copy.ts#schwabach`; `src/lib/routing/route-catalog.ts#PUBLISHED_LOCAL_SALES`.

## Stichprobe aktueller Suchergebnisse

Fünf begrenzte Intentabfragen am 13.11.2026, keine kontrollierte Google-Ortsmessung und keine Positionsaussage. Die verlinkten Primärseiten stützen nur das beobachtete Angebotsformat, keine Prognose für Immonation.

- `Baufinanzierung Nürnberg Immobilienfinanzierung`: local financing advice/provider pages; transparent partner/service role and calculators. Beispiele: [Anbieterseite](https://www.interhyp.de/standorte/nuernberg/), [Anbieterseite](https://www.baufi24.de/standorte/baufi24-baufinanzierung-in-nuernberg).
- `Haus verkaufen Fürth Grundstück verkaufen Erlangen`: seller brokerage and developer direct-purchase are distinct intents. Beispiele: [Anbieterseite](https://bwp-wohnbau.de/ankauf), [Anbieterseite](https://www.schultheiss-wohnbau.de/ankauf).
- `"Haus verkaufen" "Fürth" Makler`: local seller service, valuation, process and documents. Beispiele: [Anbieterseite](https://www.bohngmbh.de/leistungen/immobilienverkauf), [Anbieterseite](https://www.assmakler.com/immobilie-verkaufen.xhtml).
- `"Wohnung kaufen" "Zirndorf" Immobilienmakler`: real inventory and listing filters, not generic seller guides. Beispiele: [Anbieterseite](https://www.immobilie1.de/immobilien/bayern/zirndorf/wohnung/kaufen).
- `"Immobilienmakler" "Forchheim"`: local-agent selection and local service proof. Beispiele: [Anbieterseite](https://immo-roessler.de/).

Zusätzlich direkt abgerufen: [Alt-Finanzierung](https://www.immonationgmbh.de/finanzierung) nennt Immobilienfinanzierung in Nürnberg und Dr. Klein; [Alt-Angebote](https://www.immonationgmbh.de/immobilien-angebote) nennt Nürnberg, Fürth, Erlangen und Zirndorf sowie onOffice; [Alt-Mietverwaltung](https://www.immonationgmbh.de/mietverwaltung) enthält eine eigenständige Verwaltungsleistung; [Alt-Preisseite](https://www.immonationgmbh.de/immobilienpreise-nuernberg-furth-erlangen) adressiert drei Städte.

## Archivierte Fokusbegriffe und Grenzen

33 Fokus-Keyword-Gruppen aus Kundenentwürfen sind mit Dateipfad und Zeilennummer in der JSON-Begleitdatei extrahiert. Haus-, Wohnungs-, MFH- und Bodenrichtwert-Briefs sowie Referenzentwürfe sind Zielvorstellungen, keine freigegebenen Zahlen oder Rankingdaten. Nicht jede Referenz-Zielphrase braucht eine eigene Service-URL.

Finanzierung: Immobilienfinanzierung ist bereits in `src/lib/content/drklein-tools.ts` sichtbar erläuternd enthalten. ETW ist eine Variante von Eigentumswohnung. Zinshaus ist derzeit im Backend-Vokabular vorhanden, jedoch kein erklärter öffentlicher Begriff. Keine Dichtevorgabe und keine Pflicht, jede Variante wortgleich in Überschriften zu wiederholen.

Die Immobilienpreis-Altseite deckte Nürnberg, Fürth und Erlangen ab. Ein Redirect auf den Nürnberg-Jahresratgeber allein ist enger; Atlas/Marktübersicht müssen die übrigen Städte direkt sichtbar verlinken. Keine pauschale Redirect-Änderung ohne Abgleich der bestehenden Migration.

Die JSON-Datei enthält maschinenlesbare Empfehlungen, vollständige 16-URL-Rekonstruktion und Quellfelder. Keine Tests nötig, da reine Dokumentationsanalyse; JSON wurde beim Schreiben serialisiert.
