# Keyword- und Intent-Mapping, 12. November 2026

276 kanonische URLs aus dem Quellbestand geprüft: 132 veröffentlichte kanonische Katalogeinträge in DE und EN (264 URLs) plus 12 Blogartikel. Jede URL steht in der Tabelle und maschinenlesbar in [keyword-map.json](keyword-map.json). Alle Schlüsselwörter sind redaktionelle Zuordnungen; keine erfundenen Suchvolumina, Rankings oder Schwierigkeiten. Eine tatsächliche Ranking-Kannibalisierung ist ohne Search-Console-Daten nicht nachgewiesen.

## Umfang und Grenzen

- Der Katalog umfasst 247 Einträge. 115 werden nicht als eigenständige kanonische Suchziele behandelt: 103 zurückgestellte Stadtteilseiten, eine Grundstücksseite Forchheim ohne Freigabe, vier kanonisch konsolidierte Situationsseiten, die SEO-Seite und Dankeseiten. Die genaue Liste samt Status/Pfaden steht in JSON.
- 14 von 15 lokalen Objektart×Stadt-Seiten sind veröffentlicht. Forchheim Grundstück bleibt gesperrt, bis Daten und lokale Freigabe vorliegen.
- Der Preisatlas umfasst 119 Stadtteile; dies ist keine Zahl veröffentlichter Stadtteil-URLs. Der Katalog enthält 103 Stadtteil-Routen.
- Abgleich mit baseline-rendered.json: 282 indexierbare HTML-Dateien ergeben 274 eindeutige kanonische URLs; acht Dateien sind die schon konsolidierten Situation-Aliase. Alle 274 sind erfasst. Die zwei zusätzlichen Quell-URLs sind die dynamischen Angebotsübersichten /de/angebote und /en/properties, die nicht als statische HTML-Dateien vorliegen.
- Aktive Immobilienangebote aus onOffice entstehen zur Laufzeit. Keine vollständige Bestandsbehauptung für diese externen Objekt-URLs: hierfür Produktionssitemap und Providerbestand ergänzen. Die Angebotsübersicht selbst ist erfasst.
- DE und EN bleiben eigene kanonische Sprachvarianten. Übersetzung ist kein Anlass, EN pauschal nach DE zu kanonisieren.
- Es wurden nur drei Metatitel je Sprache differenziert (Stadt Nürnberg, Marktdaten, Kundenstimmen). H1, Fließtext und FAQ bleiben erhalten; fremde vorhandene Änderungen in messages wurden bewahrt.

## Vorrangige kleine Eingriffe

Die wichtigsten Prüfgruppen sind Startseite/Nürnberg-Stadtseite, die vier Markt-/Preisseiten und die drei Vertrauensseiten. Die JSON-Felder currentTitle/currentHeading geben Quellwerte wieder (bei dynamischen Seiten aus Daten zusammengesetzt); ein Layout kann den Markensuffix ergänzen. primaryKeyword bezeichnet die gewünschte Zuordnung, keine Behauptung über vorhandene Rankings.

### K01 · P1 · Überschneidungsrisiko hoch

Seiten: `home`, `city:nuernberg`.

Startseite als primäre URL für die allgemeine Maklersuche Nürnberg festhalten; Stadtseite als lokaler Service-/Lagenüberblick behalten. Lokale Stadtteil-Anker und Breadcrumb-Kontext gezielt zur Stadtseite, generische Makler-Anker zur Startseite. Erst bei GSC-Nachweis gleicher Queries und wechselseitiger Rankings über Zusammenführung entscheiden.

**Minimalmaßnahme:** Umgesetzt: nur Metatitel der Stadtseite, DE „Immobilien in Nürnberg: Stadtteile & Verkauf“, EN „Property in Nuremberg: districts & selling“. H1 und Fließtext bleiben erhalten.

### K02 · P1 · Überschneidungsrisiko hoch

Seiten: `market`, `market-data`, `price-atlas`, `guide:property-prices-nuremberg-2026`.

2026-Nürnberg-Preissuche dem datierten Ratgeber zuordnen; Atlas besitzt Stadtteil-/Objektart-Vergleich, Marktdaten abgeschlossene Transaktionen und Zeitreihen, Markt den regionalen Überblick. Unabhängige Inhalte behalten selbstreferenzielle Canonicals.

**Minimalmaßnahme:** Umgesetzt: nur Metatitel von Marktdaten, DE „Immobilienmarktdaten Nürnberg & Region: beurkundete Kaufpreise“, EN „Nuremberg property market data: completed sales“. Weiterhin: Anker auf den Jahresratgeber mit Jahr, zum Atlas mit Stadtteil-Vergleich formulieren.

### K03 · P1 · Überschneidungsrisiko mittel

Seiten: `reviews`, `testimonials`, `guide:immonation-experiences`.

Erfahrungen-Ratgeber als breiten Vertrauens-Einstieg, Bewertungsseite als Quellen-/Portaldirectory, Kundenstimmen als Video- und Einzelfall-Sammlung behandeln. Keine pauschale kanonische Zusammenlegung von verschiedenen Medien und Aufgaben.

**Minimalmaßnahme:** Umgesetzt: nur Metatitel Kundenstimmen, DE „Immonation Kundenstimmen: Videos & Verkaufserfahrungen“, EN „Immonation client testimonials: videos & sale stories“. Fließtext bleibt erhalten. Links zu Portalen explizit „Bewertungsportale“ nennen.

### K04 · P2 · Überschneidungsrisiko mittel

Seiten: `property-type:haus`, `property-type:wohnung`, `property-type:grundstueck`.

Objektartseiten besitzen die regionale Vorbereitung und Unterlagen je Objektart; konkrete Stadt×Objektart-Suchanfragen gehören den freigegebenen lokalen Verkaufsseiten. Bestehende LocalSaleLinks und eigene lokale Daten beibehalten.

**Minimalmaßnahme:** Optional nur regionale Objektart-Metatitel ohne vier konkurrierende Stadtlisten: „Haus verkaufen in der Metropolregion Nürnberg“, analog Wohnung/Grundstück; EN „Sell a house in the Nuremberg region“. Lokale Seiten behalten Stadt im Titel.

### K05 · P2 · Überschneidungsrisiko gering; bereits abgegrenzt

Seiten: `guide:documents-checklist`, `blog:verkauf-vorbereiten-unterlagen`.

Checklisten-Ratgeber besitzt vollständige Liste je Objektart; Blog die Reihenfolge, Prüfung und Beschaffung. Blog verlinkt diese Abgrenzung bereits ausdrücklich. Selbst-Canonicals erhalten.

**Minimalmaßnahme:** Keine Textänderung erforderlich; bestehende Passage „vollständige Liste … dieser Beitrag zeigt … Reihenfolge“ und den Link behalten.

### K06 · P2 · Überschneidungsrisiko gering

Seiten: `valuation`, `guide:valuation-methods`, `blog:angebotspreis-einordnen`.

Bewertung ist die Anfrage-/Service-Seite, Verfahren erklärt die Methoden, der Blog erklärt Angebotspreis und Preisstrategie. Themenverwandtschaft allein rechtfertigt keine Canonical-Änderung.

**Minimalmaßnahme:** Keine Umschreibung nötig; Links mit „kostenlose Bewertung“, „Bewertungsverfahren“ bzw. „Angebotspreis einordnen“ differenzieren.

### K07 · P2 · Überschneidungsrisiko gering bis mittel

Seiten: `references`, `sold`, `magazine`.

Referenzen = konkrete Fallstudien und Objektdetails; Verkauft = Video-/Abschlussarchiv; Magazin = REVIER-Ausgabe. Medien-spezifische Linktexte und Breadcrumbs erhalten.

**Minimalmaßnahme:** Keine Fließtextänderung. Generischen Link „Referenzen“ nur für den Referenz-Hub verwenden; für andere Ziele „Verkauft-Videos“ bzw. „REVIER Magazin“.

### K08 · P2 · Überschneidungsrisiko mittel

Seiten: `guide:sell-in-insolvency`, `guide:sell-in-financial-distress`, `guide:early-repayment-penalty`.

Vor gerichtlicher Insolvenz/bei finanzieller Belastung, eröffnetes Insolvenzverfahren und Kreditablöse sind unterschiedliche Verfahrensstände. Auf jeder Seite zur jeweils passenden Nachbarseite verweisen; keine pauschale Zusammenlegung.

**Minimalmaßnahme:** Keine Textänderung ohne konkrete Unklarheit im Einstieg; Anker „vor einer Insolvenz“, „Verkauf im Insolvenzverfahren“, „Kreditablöse“ wählen.

### K09 · P2 · Überschneidungsrisiko mittel

Seiten: `guide:sell-for-care-home`, `guide:property-annuity`, `guide:sell-with-power-of-attorney`.

Pflegefinanzierung, Kapitalfreisetzung bei weiterem Wohnen und rechtliche Vertretung bleiben eigenständige Intents. Crosslinks am Entscheidungsbedarf ausrichten.

**Minimalmaßnahme:** Vorhandene Inhalte behalten; Anker mit jeweiligem Anlass statt generisch „Verkauf im Alter“.

### K10 · P2 · Überschneidungsrisiko gering

Seiten: `staging`, `virtual-tour`, `video`, `ai`.

Visualisierung geplanter Zustände, 360°-Bestandsrundgang, Immobilienvideo und Frageassistent erfüllen unterschiedliche Aufgaben. Eigenständige Canonicals behalten; KI-Bild und KI-Chat klar beschriften.

**Minimalmaßnahme:** Keine Textänderung nötig; interne Links ausdrücklich „KI-Visualisierung“, „360°-Rundgang“, „Immobilienvideo“ und „Immobilien-KI“ nennen.

### K11 · P2 · Überschneidungsrisiko gering bis mittel

Seiten: `selling-situations`, `faq`, `news`.

Hubseiten decken die Auswahl und Orientierung ab; einzelne Ratgeber besitzen ihre Detailfragen. Verlinkungen zu den Vollratgebern ausbauen, ohne lange gleiche Antworten mehrfach einzubauen.

**Minimalmaßnahme:** Keine globale Kürzung oder neue Keyword-Absätze. Bestehende konkrete Ratgeber-Anker bevorzugen.

### K12 · P2 · Überschneidungsrisiko gering

Seiten: `engagement`, `blog:bildungsspende-uganda`, `blog:sponsoring-tsv-zirndorf`.

Engagement-Seite bleibt Überblick, Blogberichte besitzen Empfänger, Sportverein, Datum und Einzelnachweise. Branded Longtails dem jeweiligen Bericht zuordnen.

**Minimalmaßnahme:** Keine Umschreibung erforderlich; direkte Links nach Partner/Projekt benennen.

### K13 · P2 · Überschneidungsrisiko gering

Seiten: `contact`, `directions`, `appointment`.

Kontakt = Erreichbarkeit; Anfahrt = Weg/Adresse; Termin = Beratungsanfrage. Selbst-Canonicals und aufgabenspezifische Anker erhalten.

**Minimalmaßnahme:** Keine Textänderung erforderlich.

## Bereits bestehende Konsolidierung erhalten

Die vier kurzen Situationsseiten erben Canonical und hreflang der ausführlichen Hauptseite und fehlen zu Recht in listIndexableRoutes. Das betrifft jeweils DE und EN:

| Alte interne Situationsseite | Hauptseite |
|---|---|
| situation:sanierung | /sell-renovation-property |
| situation:erbfall | /sell-inherited-property |
| situation:trennung | /sell-in-divorce |
| situation:kapitalanlage | /sell-rented-apartment |

Die acht weiteren umgezogenen Situationen sind 301-Ziele eigener Ratgeber (MOVED_SITUATIONS); dafür keine zusätzlichen Konkurrenzseiten anlegen. Zurückgestellte Stadtteilseiten nicht allein wegen vorhandener Preiswerte indexieren: eindeutiger lokaler Nutzen und redaktionelle Freigabe bleiben Voraussetzung.

## Vollständige URL-Zuordnung

Das primäre Keyword enthält bei Referenzen/Kundenstimmen bewusst Marke und konkreten Fall. Diese Seiten sind Nachweise; sie sollen nicht sämtlich dieselbe allgemeine Makleranfrage übernehmen. Die Intent-Bezeichnung ist eine Audit-Klassifikation. K-Nummern verweisen auf die konkreten Minimalmaßnahmen oben. Bei „beibehalten“ ist keine Umschreibung erforderlich.

| URL | Primäres Keyword / Thema | Intent | Cluster | Überschneidung / Maßnahme |
|---|---|---|---|---|
| [/de](https://www.immonationgmbh.de/de) | Immobilienmakler Nürnberg | commercial / service evaluation | local-agent | K01 |
| [/en](https://www.immonationgmbh.de/en) | estate agent Nuremberg | commercial / service evaluation | local-agent | K01 |
| [/de/bewertung](https://www.immonationgmbh.de/de/bewertung) | kostenlose Immobilienbewertung Nürnberg | commercial / service evaluation | service | K06 |
| [/en/valuation](https://www.immonationgmbh.de/en/valuation) | free property valuation Nuremberg | commercial / service evaluation | service | K06 |
| [/de/preisatlas](https://www.immonationgmbh.de/de/preisatlas) | Immobilien Preisatlas Nürnberg Stadtteile | informational / data lookup | market | K02 |
| [/en/price-atlas](https://www.immonationgmbh.de/en/price-atlas) | Nuremberg district property price atlas | informational / data lookup | market | K02 |
| [/de/verkaufen](https://www.immonationgmbh.de/de/verkaufen) | Immobilie verkaufen Nürnberg | commercial / service evaluation | service | beibehalten |
| [/en/sell](https://www.immonationgmbh.de/en/sell) | sell property Nuremberg | commercial / service evaluation | service | beibehalten |
| [/de/nischen](https://www.immonationgmbh.de/de/nischen) | Immobilie verkaufen besondere Situationen | informational / topic navigation | information-hub | K11 |
| [/en/selling-situations](https://www.immonationgmbh.de/en/selling-situations) | property selling situations | informational / topic navigation | information-hub | K11 |
| [/de/wohnflaeche](https://www.immonationgmbh.de/de/wohnflaeche) | Wohnflächenberechnung Nürnberg | commercial / service evaluation | service | beibehalten |
| [/en/living-area](https://www.immonationgmbh.de/en/living-area) | floor area measurement Nuremberg | commercial / service evaluation | service | beibehalten |
| [/de/suchkunden](https://www.immonationgmbh.de/de/suchkunden) | Käufer für Immobilie finden Nürnberg | commercial / service evaluation | service | beibehalten |
| [/en/active-buyers](https://www.immonationgmbh.de/en/active-buyers) | find buyers for property Nuremberg | commercial / service evaluation | service | beibehalten |
| [/de/virtuell](https://www.immonationgmbh.de/de/virtuell) | 360 Grad Rundgang Immobilie Nürnberg | commercial / service evaluation | service | K10 |
| [/en/virtual-viewing](https://www.immonationgmbh.de/en/virtual-viewing) | 360 virtual property tour Nuremberg | commercial / service evaluation | service | K10 |
| [/de/ki](https://www.immonationgmbh.de/de/ki) | Immonation Immobilien KI | commercial / service evaluation | service | K10 |
| [/en/ai](https://www.immonationgmbh.de/en/ai) | Immonation property AI | commercial / service evaluation | service | K10 |
| [/de/warnsignale-immobilienverkauf](https://www.immonationgmbh.de/de/warnsignale-immobilienverkauf) | unseriöse Immobilienmakler erkennen | commercial / service evaluation | service | beibehalten |
| [/en/property-sale-warning-signs](https://www.immonationgmbh.de/en/property-sale-warning-signs) | unreliable estate agent warning signs | commercial / service evaluation | service | beibehalten |
| [/de/tippgeber](https://www.immonationgmbh.de/de/tippgeber) | Immobilien Tippgeber Nürnberg | commercial / service evaluation | service | beibehalten |
| [/en/referrers](https://www.immonationgmbh.de/en/referrers) | property referral Nuremberg | commercial / service evaluation | service | beibehalten |
| [/de/termin](https://www.immonationgmbh.de/de/termin) | Immonation Beratungstermin | transactional / contact or appointment | contact | K13 |
| [/en/appointment](https://www.immonationgmbh.de/en/appointment) | Immonation consultation appointment | transactional / contact or appointment | contact | K13 |
| [/de/angebote](https://www.immonationgmbh.de/de/angebote) | Immobilien kaufen Nürnberg | transactional / property search | buyers | beibehalten |
| [/en/properties](https://www.immonationgmbh.de/en/properties) | property for sale Nuremberg | transactional / property search | buyers | beibehalten |
| [/de/suchauftrag](https://www.immonationgmbh.de/de/suchauftrag) | Immobilien Suchauftrag Nürnberg | transactional / property search | buyers | beibehalten |
| [/en/search-request](https://www.immonationgmbh.de/en/search-request) | property search request Nuremberg | transactional / property search | buyers | beibehalten |
| [/de/finanzierung](https://www.immonationgmbh.de/de/finanzierung) | Baufinanzierung Nürnberg | commercial / service evaluation | service | beibehalten |
| [/en/financing](https://www.immonationgmbh.de/en/financing) | property financing Nuremberg | commercial / service evaluation | service | beibehalten |
| [/de/marktdaten](https://www.immonationgmbh.de/de/marktdaten) | Immobilienmarktdaten beurkundete Kaufpreise Region Nürnberg | informational / data lookup | market | K02 |
| [/en/market-data](https://www.immonationgmbh.de/en/market-data) | Nuremberg region completed property sale data | informational / data lookup | market | K02 |
| [/de/markt](https://www.immonationgmbh.de/de/markt) | Immobilienmarkt Metropolregion Nürnberg | informational / data lookup | market | K02 |
| [/en/property-market](https://www.immonationgmbh.de/en/property-market) | Nuremberg region property market overview | informational / data lookup | market | K02 |
| [/de/staedte](https://www.immonationgmbh.de/de/staedte) | Immobilienmakler Metropolregion Nürnberg Standorte | commercial / service evaluation | local-agent | beibehalten |
| [/en/cities](https://www.immonationgmbh.de/en/cities) | Nuremberg region estate agent service areas | commercial / service evaluation | local-agent | beibehalten |
| [/de/bodenrichtwert](https://www.immonationgmbh.de/de/bodenrichtwert) | Bodenrichtwert Nürnberg | informational / data lookup | market | beibehalten |
| [/en/land-value](https://www.immonationgmbh.de/en/land-value) | standard land value Nuremberg | informational / data lookup | market | beibehalten |
| [/de/news](https://www.immonationgmbh.de/de/news) | Immobilien Ratgeber Immonation | informational / topic navigation | information-hub | K11 |
| [/en/news](https://www.immonationgmbh.de/en/news) | Immonation property guides and news | informational / topic navigation | information-hub | K11 |
| [/de/lexikon](https://www.immonationgmbh.de/de/lexikon) | Immobilienlexikon | informational / topic navigation | information-hub | beibehalten |
| [/en/glossary](https://www.immonationgmbh.de/en/glossary) | property glossary Germany | informational / topic navigation | information-hub | beibehalten |
| [/de/faq](https://www.immonationgmbh.de/de/faq) | Immobilienverkauf häufige Fragen | informational / topic navigation | information-hub | K11 |
| [/en/faq](https://www.immonationgmbh.de/en/faq) | property sale frequently asked questions Germany | informational / topic navigation | information-hub | K11 |
| [/de/downloads](https://www.immonationgmbh.de/de/downloads) | Immobilien Dokumente Vorlagen Download | informational / topic navigation | information-hub | beibehalten |
| [/en/downloads](https://www.immonationgmbh.de/en/downloads) | property document templates download | informational / topic navigation | information-hub | beibehalten |
| [/de/ueber](https://www.immonationgmbh.de/de/ueber) | Immonation GmbH Unternehmen | navigational / branded information | trust | beibehalten |
| [/en/about](https://www.immonationgmbh.de/en/about) | about Immonation GmbH | navigational / branded information | trust | beibehalten |
| [/de/ueber/erman-karabacak](https://www.immonationgmbh.de/de/ueber/erman-karabacak) | Erman Karabacak Immonation | navigational / branded information | trust | beibehalten |
| [/en/about/erman-karabacak](https://www.immonationgmbh.de/en/about/erman-karabacak) | Erman Karabacak Immonation | navigational / branded information | trust | beibehalten |
| [/de/magazin](https://www.immonationgmbh.de/de/magazin) | REVIER Immobilienmagazin Nürnberg | navigational / branded information | trust | K07 |
| [/en/magazine](https://www.immonationgmbh.de/en/magazine) | REVIER property magazine Nuremberg | navigational / branded information | trust | K07 |
| [/de/referenzen](https://www.immonationgmbh.de/de/referenzen) | Immonation Referenzimmobilien | commercial / sale evidence | sale-evidence | K07 |
| [/en/references](https://www.immonationgmbh.de/en/references) | Immonation property sale references | commercial / sale evidence | sale-evidence | K07 |
| [/de/verkauft](https://www.immonationgmbh.de/de/verkauft) | Immonation verkaufte Immobilien | commercial / sale evidence | sale-evidence | K07 |
| [/en/sold-properties](https://www.immonationgmbh.de/en/sold-properties) | Immonation sold properties | commercial / sale evidence | sale-evidence | K07 |
| [/de/bewertungen](https://www.immonationgmbh.de/de/bewertungen) | Immonation Bewertungen Portale | navigational / branded information | trust | K03 |
| [/en/reviews](https://www.immonationgmbh.de/en/reviews) | Immonation ratings review platforms | navigational / branded information | trust | K03 |
| [/de/kundenstimmen](https://www.immonationgmbh.de/de/kundenstimmen) | Immonation Kundenstimmen Videos | navigational / branded information | trust | K03 |
| [/en/testimonials](https://www.immonationgmbh.de/en/testimonials) | Immonation client video testimonials | navigational / branded information | trust | K03 |
| [/de/auszeichnungen](https://www.immonationgmbh.de/de/auszeichnungen) | Immonation Auszeichnungen | navigational / branded information | trust | beibehalten |
| [/en/awards](https://www.immonationgmbh.de/en/awards) | Immonation awards | navigational / branded information | trust | beibehalten |
| [/de/engagement](https://www.immonationgmbh.de/de/engagement) | Immonation Engagement Sponsoring | navigational / branded information | trust | K12 |
| [/en/engagement](https://www.immonationgmbh.de/en/engagement) | Immonation community engagement sponsorship | navigational / branded information | trust | K12 |
| [/de/gruppe](https://www.immonationgmbh.de/de/gruppe) | Immonation Unternehmensgruppe | navigational / branded information | trust | beibehalten |
| [/en/group](https://www.immonationgmbh.de/en/group) | Immonation group companies | navigational / branded information | trust | beibehalten |
| [/de/karriere](https://www.immonationgmbh.de/de/karriere) | Immonation Stellenangebote Zirndorf | transactional / job search | careers | beibehalten |
| [/en/careers](https://www.immonationgmbh.de/en/careers) | Immonation jobs Zirndorf | transactional / job search | careers | beibehalten |
| [/de/partnermakler](https://www.immonationgmbh.de/de/partnermakler) | Partnermakler werden Nürnberg | commercial / service evaluation | service | beibehalten |
| [/en/partner-agents](https://www.immonationgmbh.de/en/partner-agents) | partner estate agent Nuremberg | commercial / service evaluation | service | beibehalten |
| [/de/kontakt](https://www.immonationgmbh.de/de/kontakt) | Immonation Kontakt | transactional / contact or appointment | contact | K13 |
| [/en/contact](https://www.immonationgmbh.de/en/contact) | Immonation contact | transactional / contact or appointment | contact | K13 |
| [/de/impressum](https://www.immonationgmbh.de/de/impressum) | Immonation Impressum | navigational / legal information | legal | beibehalten |
| [/en/imprint](https://www.immonationgmbh.de/en/imprint) | Immonation legal notice | navigational / legal information | legal | beibehalten |
| [/de/datenschutz](https://www.immonationgmbh.de/de/datenschutz) | Immonation Datenschutz | navigational / legal information | legal | beibehalten |
| [/en/privacy](https://www.immonationgmbh.de/en/privacy) | Immonation privacy policy | navigational / legal information | legal | beibehalten |
| [/de/agb](https://www.immonationgmbh.de/de/agb) | Immonation AGB | navigational / legal information | legal | beibehalten |
| [/en/terms](https://www.immonationgmbh.de/en/terms) | Immonation terms and conditions | navigational / legal information | legal | beibehalten |
| [/de/widerruf](https://www.immonationgmbh.de/de/widerruf) | Immonation Widerruf | navigational / legal information | legal | beibehalten |
| [/en/withdrawal](https://www.immonationgmbh.de/en/withdrawal) | Immonation right of withdrawal | navigational / legal information | legal | beibehalten |
| [/de/anfahrt](https://www.immonationgmbh.de/de/anfahrt) | Immonation Anfahrt Zirndorf | transactional / contact or appointment | contact | K13 |
| [/en/directions](https://www.immonationgmbh.de/en/directions) | Immonation office directions Zirndorf | transactional / contact or appointment | contact | K13 |
| [/de/ki-visualisierung-home-staging](https://www.immonationgmbh.de/de/ki-visualisierung-home-staging) | KI Home Staging Nürnberg | commercial / service evaluation | service | K10 |
| [/en/ai-visualisation-home-staging](https://www.immonationgmbh.de/en/ai-visualisation-home-staging) | AI home staging Nuremberg | commercial / service evaluation | service | K10 |
| [/de/video](https://www.immonationgmbh.de/de/video) | Immobilienvideo Nürnberg | commercial / service evaluation | service | K10 |
| [/en/video](https://www.immonationgmbh.de/en/video) | property video marketing Nuremberg | commercial / service evaluation | service | K10 |
| [/de/social](https://www.immonationgmbh.de/de/social) | Immonation Social Media | navigational / branded information | trust | beibehalten |
| [/en/social](https://www.immonationgmbh.de/en/social) | Immonation social media | navigational / branded information | trust | beibehalten |
| [/de/sitemap](https://www.immonationgmbh.de/de/sitemap) | Immonation Seitenübersicht | informational / topic navigation | information-hub | beibehalten |
| [/en/sitemap](https://www.immonationgmbh.de/en/sitemap) | Immonation sitemap | informational / topic navigation | information-hub | beibehalten |
| [/de/spekulationssteuer-immobilie](https://www.immonationgmbh.de/de/spekulationssteuer-immobilie) | Spekulationssteuer Immobilie | informational / specific question | seller-guides | beibehalten |
| [/en/speculation-tax-property](https://www.immonationgmbh.de/en/speculation-tax-property) | property speculation tax Germany | informational / specific question | seller-guides | beibehalten |
| [/de/immobilie-verkaufen-ohne-makler](https://www.immonationgmbh.de/de/immobilie-verkaufen-ohne-makler) | Immobilie verkaufen ohne Makler | informational + commercial / situation decision | seller-guides | beibehalten |
| [/en/sell-property-without-agent](https://www.immonationgmbh.de/en/sell-property-without-agent) | sell property without estate agent Germany | informational + commercial / situation decision | seller-guides | beibehalten |
| [/de/immobilienpreise-nuernberg-2026](https://www.immonationgmbh.de/de/immobilienpreise-nuernberg-2026) | Immobilienpreise Nürnberg 2026 | informational / specific question | market | K02 |
| [/en/property-prices-nuremberg-2026](https://www.immonationgmbh.de/en/property-prices-nuremberg-2026) | property prices Nuremberg 2026 | informational / specific question | market | K02 |
| [/de/energieausweis-pflicht-kosten](https://www.immonationgmbh.de/de/energieausweis-pflicht-kosten) | Energieausweis Pflicht Kosten | informational / specific question | seller-guides | beibehalten |
| [/en/energy-certificate-requirements-cost](https://www.immonationgmbh.de/en/energy-certificate-requirements-cost) | energy certificate requirements cost Germany | informational / specific question | seller-guides | beibehalten |
| [/de/immobilie-verkaufen-checkliste-unterlagen](https://www.immonationgmbh.de/de/immobilie-verkaufen-checkliste-unterlagen) | Immobilie verkaufen Unterlagen Checkliste | informational / specific question | seller-guides | K05 |
| [/en/sell-property-documents-checklist](https://www.immonationgmbh.de/en/sell-property-documents-checklist) | property sale documents checklist Germany | informational / specific question | seller-guides | K05 |
| [/de/sanierungsbeduerftige-immobilie-verkaufen](https://www.immonationgmbh.de/de/sanierungsbeduerftige-immobilie-verkaufen) | sanierungsbedürftige Immobilie verkaufen | informational + commercial / situation decision | seller-guides | beibehalten |
| [/en/sell-property-in-need-of-renovation](https://www.immonationgmbh.de/en/sell-property-in-need-of-renovation) | sell property needing renovation Germany | informational + commercial / situation decision | seller-guides | beibehalten |
| [/de/immonation-erfahrungen](https://www.immonationgmbh.de/de/immonation-erfahrungen) | Immonation Erfahrungen | commercial / branded trust evaluation | trust | K03 |
| [/en/immonation-reviews-experiences](https://www.immonationgmbh.de/en/immonation-reviews-experiences) | Immonation reviews and experiences | commercial / branded trust evaluation | trust | K03 |
| [/de/ablauf-immobilienverkauf](https://www.immonationgmbh.de/de/ablauf-immobilienverkauf) | Ablauf Hausverkauf | informational / specific question | seller-guides | beibehalten |
| [/en/property-sale-process](https://www.immonationgmbh.de/en/property-sale-process) | house sale process Germany | informational / specific question | seller-guides | beibehalten |
| [/de/immobilie-bewerten-verfahren](https://www.immonationgmbh.de/de/immobilie-bewerten-verfahren) | Immobilie bewerten Verfahren | informational / specific question | seller-guides | K06 |
| [/en/property-valuation-methods](https://www.immonationgmbh.de/en/property-valuation-methods) | property valuation methods Germany | informational / specific question | seller-guides | K06 |
| [/de/maklerprovision-bayern](https://www.immonationgmbh.de/de/maklerprovision-bayern) | Maklerprovision Bayern | informational / specific question | seller-guides | beibehalten |
| [/en/estate-agent-commission-bavaria](https://www.immonationgmbh.de/en/estate-agent-commission-bavaria) | estate agent commission Bavaria | informational / specific question | seller-guides | beibehalten |
| [/de/erbimmobilie-verkaufen](https://www.immonationgmbh.de/de/erbimmobilie-verkaufen) | Erbimmobilie verkaufen | informational + commercial / situation decision | seller-guides | beibehalten |
| [/en/sell-inherited-property](https://www.immonationgmbh.de/en/sell-inherited-property) | sell inherited property Germany | informational + commercial / situation decision | seller-guides | beibehalten |
| [/de/immobilie-verkaufen-scheidung](https://www.immonationgmbh.de/de/immobilie-verkaufen-scheidung) | Immobilie verkaufen Scheidung | informational + commercial / situation decision | seller-guides | beibehalten |
| [/en/sell-property-divorce](https://www.immonationgmbh.de/en/sell-property-divorce) | sell property divorce Germany | informational + commercial / situation decision | seller-guides | beibehalten |
| [/de/vorfaelligkeitsentschaedigung](https://www.immonationgmbh.de/de/vorfaelligkeitsentschaedigung) | Vorfälligkeitsentschädigung Hausverkauf | informational / specific question | seller-guides | K08 |
| [/en/early-repayment-penalty-property-sale](https://www.immonationgmbh.de/en/early-repayment-penalty-property-sale) | early mortgage repayment penalty Germany property sale | informational / specific question | seller-guides | K08 |
| [/de/notartermin-kaufvertrag](https://www.immonationgmbh.de/de/notartermin-kaufvertrag) | Notartermin Immobilienverkauf Ablauf | informational / specific question | seller-guides | beibehalten |
| [/en/notary-appointment-purchase-contract](https://www.immonationgmbh.de/en/notary-appointment-purchase-contract) | notary appointment property sale Germany | informational / specific question | seller-guides | beibehalten |
| [/de/vermietete-wohnung-verkaufen](https://www.immonationgmbh.de/de/vermietete-wohnung-verkaufen) | vermietete Wohnung verkaufen | informational + commercial / situation decision | seller-guides | beibehalten |
| [/en/sell-rented-apartment](https://www.immonationgmbh.de/en/sell-rented-apartment) | sell rented apartment Germany | informational + commercial / situation decision | seller-guides | beibehalten |
| [/de/kaufnebenkosten-grunderwerbsteuer](https://www.immonationgmbh.de/de/kaufnebenkosten-grunderwerbsteuer) | Kaufnebenkosten Bayern Grunderwerbsteuer | informational / specific question | seller-guides | beibehalten |
| [/en/purchase-costs-property-transfer-tax](https://www.immonationgmbh.de/en/purchase-costs-property-transfer-tax) | property purchase costs transfer tax Bavaria | informational / specific question | seller-guides | beibehalten |
| [/de/immobilie-verkaufen-insolvenz](https://www.immonationgmbh.de/de/immobilie-verkaufen-insolvenz) | Immobilie verkaufen Insolvenz | informational + commercial / situation decision | seller-guides | K08 |
| [/en/sell-property-insolvency](https://www.immonationgmbh.de/en/sell-property-insolvency) | sell property insolvency Germany | informational + commercial / situation decision | seller-guides | K08 |
| [/de/immobilienverrentung-nuernberg](https://www.immonationgmbh.de/de/immobilienverrentung-nuernberg) | Immobilienverrentung Nürnberg | informational + commercial / situation decision | seller-guides | K09 |
| [/en/property-annuity-nuremberg](https://www.immonationgmbh.de/en/property-annuity-nuremberg) | property annuity Nuremberg | informational + commercial / situation decision | seller-guides | K09 |
| [/de/immobilie-verkaufen-pflegeheim](https://www.immonationgmbh.de/de/immobilie-verkaufen-pflegeheim) | Haus verkaufen Pflegeheim | informational + commercial / situation decision | seller-guides | K09 |
| [/en/sell-property-care-home](https://www.immonationgmbh.de/en/sell-property-care-home) | sell house to pay for care home Germany | informational + commercial / situation decision | seller-guides | K09 |
| [/de/immobilie-verkaufen-umzug](https://www.immonationgmbh.de/de/immobilie-verkaufen-umzug) | Immobilie verkaufen Umzug | informational + commercial / situation decision | seller-guides | beibehalten |
| [/en/sell-property-relocation](https://www.immonationgmbh.de/en/sell-property-relocation) | sell property relocation Germany | informational + commercial / situation decision | seller-guides | beibehalten |
| [/de/immobilie-verkaufen-finanzielle-notlage](https://www.immonationgmbh.de/de/immobilie-verkaufen-finanzielle-notlage) | Immobilie verkaufen finanzielle Notlage | informational + commercial / situation decision | seller-guides | K08 |
| [/en/sell-property-financial-distress](https://www.immonationgmbh.de/en/sell-property-financial-distress) | sell property financial distress Germany | informational + commercial / situation decision | seller-guides | K08 |
| [/de/immobilie-verkaufen-mit-vollmacht](https://www.immonationgmbh.de/de/immobilie-verkaufen-mit-vollmacht) | Immobilie verkaufen mit Vollmacht | informational + commercial / situation decision | seller-guides | K09 |
| [/en/sell-property-power-of-attorney](https://www.immonationgmbh.de/en/sell-property-power-of-attorney) | sell property power of attorney Germany | informational + commercial / situation decision | seller-guides | K09 |
| [/de/gewerbeimmobilie-verkaufen-nuernberg](https://www.immonationgmbh.de/de/gewerbeimmobilie-verkaufen-nuernberg) | Gewerbeimmobilie verkaufen Nürnberg | informational + commercial / situation decision | seller-guides | beibehalten |
| [/en/sell-commercial-property-nuremberg](https://www.immonationgmbh.de/en/sell-commercial-property-nuremberg) | sell commercial property Nuremberg | informational + commercial / situation decision | seller-guides | beibehalten |
| [/de/leerstehende-immobilie-verkaufen](https://www.immonationgmbh.de/de/leerstehende-immobilie-verkaufen) | leerstehende Immobilie verkaufen | informational + commercial / situation decision | seller-guides | beibehalten |
| [/en/sell-vacant-property](https://www.immonationgmbh.de/en/sell-vacant-property) | sell vacant property Germany | informational + commercial / situation decision | seller-guides | beibehalten |
| [/de/haus-verkaufen-nuernberg](https://www.immonationgmbh.de/de/haus-verkaufen-nuernberg) | Haus verkaufen Nürnberg | commercial / service evaluation | local-sales | K04 |
| [/en/sell-house-nuremberg](https://www.immonationgmbh.de/en/sell-house-nuremberg) | sell house Nuremberg | commercial / service evaluation | local-sales | K04 |
| [/de/wohnung-verkaufen-nuernberg](https://www.immonationgmbh.de/de/wohnung-verkaufen-nuernberg) | Wohnung verkaufen Nürnberg | commercial / service evaluation | local-sales | K04 |
| [/en/sell-apartment-nuremberg](https://www.immonationgmbh.de/en/sell-apartment-nuremberg) | sell apartment Nuremberg | commercial / service evaluation | local-sales | K04 |
| [/de/grundstueck-verkaufen-nuernberg](https://www.immonationgmbh.de/de/grundstueck-verkaufen-nuernberg) | Grundstück verkaufen Nürnberg | commercial / service evaluation | local-sales | K04 |
| [/en/sell-land-nuremberg](https://www.immonationgmbh.de/en/sell-land-nuremberg) | sell land Nuremberg | commercial / service evaluation | local-sales | K04 |
| [/de/haus-verkaufen-fuerth](https://www.immonationgmbh.de/de/haus-verkaufen-fuerth) | Haus verkaufen Fürth | commercial / service evaluation | local-sales | K04 |
| [/en/sell-house-fuerth](https://www.immonationgmbh.de/en/sell-house-fuerth) | sell house Fürth | commercial / service evaluation | local-sales | K04 |
| [/de/wohnung-verkaufen-fuerth](https://www.immonationgmbh.de/de/wohnung-verkaufen-fuerth) | Wohnung verkaufen Fürth | commercial / service evaluation | local-sales | K04 |
| [/en/sell-apartment-fuerth](https://www.immonationgmbh.de/en/sell-apartment-fuerth) | sell apartment Fürth | commercial / service evaluation | local-sales | K04 |
| [/de/grundstueck-verkaufen-fuerth](https://www.immonationgmbh.de/de/grundstueck-verkaufen-fuerth) | Grundstück verkaufen Fürth | commercial / service evaluation | local-sales | K04 |
| [/en/sell-land-fuerth](https://www.immonationgmbh.de/en/sell-land-fuerth) | sell land Fürth | commercial / service evaluation | local-sales | K04 |
| [/de/haus-verkaufen-erlangen](https://www.immonationgmbh.de/de/haus-verkaufen-erlangen) | Haus verkaufen Erlangen | commercial / service evaluation | local-sales | K04 |
| [/en/sell-house-erlangen](https://www.immonationgmbh.de/en/sell-house-erlangen) | sell house Erlangen | commercial / service evaluation | local-sales | K04 |
| [/de/wohnung-verkaufen-erlangen](https://www.immonationgmbh.de/de/wohnung-verkaufen-erlangen) | Wohnung verkaufen Erlangen | commercial / service evaluation | local-sales | K04 |
| [/en/sell-apartment-erlangen](https://www.immonationgmbh.de/en/sell-apartment-erlangen) | sell apartment Erlangen | commercial / service evaluation | local-sales | K04 |
| [/de/grundstueck-verkaufen-erlangen](https://www.immonationgmbh.de/de/grundstueck-verkaufen-erlangen) | Grundstück verkaufen Erlangen | commercial / service evaluation | local-sales | K04 |
| [/en/sell-land-erlangen](https://www.immonationgmbh.de/en/sell-land-erlangen) | sell land Erlangen | commercial / service evaluation | local-sales | K04 |
| [/de/haus-verkaufen-zirndorf](https://www.immonationgmbh.de/de/haus-verkaufen-zirndorf) | Haus verkaufen Zirndorf | commercial / service evaluation | local-sales | K04 |
| [/en/sell-house-zirndorf](https://www.immonationgmbh.de/en/sell-house-zirndorf) | sell house Zirndorf | commercial / service evaluation | local-sales | K04 |
| [/de/wohnung-verkaufen-zirndorf](https://www.immonationgmbh.de/de/wohnung-verkaufen-zirndorf) | Wohnung verkaufen Zirndorf | commercial / service evaluation | local-sales | K04 |
| [/en/sell-apartment-zirndorf](https://www.immonationgmbh.de/en/sell-apartment-zirndorf) | sell apartment Zirndorf | commercial / service evaluation | local-sales | K04 |
| [/de/grundstueck-verkaufen-zirndorf](https://www.immonationgmbh.de/de/grundstueck-verkaufen-zirndorf) | Grundstück verkaufen Zirndorf | commercial / service evaluation | local-sales | K04 |
| [/en/sell-land-zirndorf](https://www.immonationgmbh.de/en/sell-land-zirndorf) | sell land Zirndorf | commercial / service evaluation | local-sales | K04 |
| [/de/haus-verkaufen-forchheim](https://www.immonationgmbh.de/de/haus-verkaufen-forchheim) | Haus verkaufen Forchheim | commercial / service evaluation | local-sales | K04 |
| [/en/sell-house-forchheim](https://www.immonationgmbh.de/en/sell-house-forchheim) | sell house Forchheim | commercial / service evaluation | local-sales | K04 |
| [/de/wohnung-verkaufen-forchheim](https://www.immonationgmbh.de/de/wohnung-verkaufen-forchheim) | Wohnung verkaufen Forchheim | commercial / service evaluation | local-sales | K04 |
| [/en/sell-apartment-forchheim](https://www.immonationgmbh.de/en/sell-apartment-forchheim) | sell apartment Forchheim | commercial / service evaluation | local-sales | K04 |
| [/de/objektart/haus](https://www.immonationgmbh.de/de/objektart/haus) | Haus verkaufen Metropolregion Nürnberg | commercial / service evaluation | property-type | K04 |
| [/en/property-type/house](https://www.immonationgmbh.de/en/property-type/house) | sell house Nuremberg region | commercial / service evaluation | property-type | K04 |
| [/de/objektart/wohnung](https://www.immonationgmbh.de/de/objektart/wohnung) | Wohnung verkaufen Metropolregion Nürnberg | commercial / service evaluation | property-type | K04 |
| [/en/property-type/apartment](https://www.immonationgmbh.de/en/property-type/apartment) | sell apartment Nuremberg region | commercial / service evaluation | property-type | K04 |
| [/de/objektart/grundstueck](https://www.immonationgmbh.de/de/objektart/grundstueck) | Grundstück verkaufen Metropolregion Nürnberg | commercial / service evaluation | property-type | K04 |
| [/en/property-type/land](https://www.immonationgmbh.de/en/property-type/land) | sell land Nuremberg region | commercial / service evaluation | property-type | K04 |
| [/de/objektart/mehrfamilienhaus](https://www.immonationgmbh.de/de/objektart/mehrfamilienhaus) | Mehrfamilienhaus verkaufen Nürnberg | commercial / service evaluation | property-type | beibehalten |
| [/en/property-type/apartment-building](https://www.immonationgmbh.de/en/property-type/apartment-building) | sell apartment building Nuremberg | commercial / service evaluation | property-type | beibehalten |
| [/de/stadt/nuernberg](https://www.immonationgmbh.de/de/stadt/nuernberg) | Immobilien Nürnberg Stadtteile Verkauf | commercial / service evaluation | local-agent | K01 |
| [/en/city/nuernberg](https://www.immonationgmbh.de/en/city/nuernberg) | Nuremberg property districts selling | commercial / service evaluation | local-agent | K01 |
| [/de/stadt/fuerth](https://www.immonationgmbh.de/de/stadt/fuerth) | Immobilienmakler Fürth | commercial / service evaluation | local-agent | beibehalten |
| [/en/city/fuerth](https://www.immonationgmbh.de/en/city/fuerth) | estate agent Fürth | commercial / service evaluation | local-agent | beibehalten |
| [/de/stadt/erlangen](https://www.immonationgmbh.de/de/stadt/erlangen) | Immobilienmakler Erlangen | commercial / service evaluation | local-agent | beibehalten |
| [/en/city/erlangen](https://www.immonationgmbh.de/en/city/erlangen) | estate agent Erlangen | commercial / service evaluation | local-agent | beibehalten |
| [/de/stadt/zirndorf](https://www.immonationgmbh.de/de/stadt/zirndorf) | Immobilienmakler Zirndorf | commercial / service evaluation | local-agent | beibehalten |
| [/en/city/zirndorf](https://www.immonationgmbh.de/en/city/zirndorf) | estate agent Zirndorf | commercial / service evaluation | local-agent | beibehalten |
| [/de/stadt/schwabach](https://www.immonationgmbh.de/de/stadt/schwabach) | Immobilienmakler Schwabach | commercial / service evaluation | local-agent | beibehalten |
| [/en/city/schwabach](https://www.immonationgmbh.de/en/city/schwabach) | estate agent Schwabach | commercial / service evaluation | local-agent | beibehalten |
| [/de/stimme/carmen-verwold](https://www.immonationgmbh.de/de/stimme/carmen-verwold) | Immonation Erfahrung Carmen Verwold | commercial / specific client evidence | trust | beibehalten |
| [/en/testimonial/carmen-verwold](https://www.immonationgmbh.de/en/testimonial/carmen-verwold) | Immonation testimonial Carmen Verwold | commercial / specific client evidence | trust | beibehalten |
| [/de/stimme/golocal-nutzer-2022](https://www.immonationgmbh.de/de/stimme/golocal-nutzer-2022) | Immonation Erfahrung golocal-Nutzer | commercial / specific client evidence | trust | beibehalten |
| [/en/testimonial/golocal-nutzer-2022](https://www.immonationgmbh.de/en/testimonial/golocal-nutzer-2022) | Immonation testimonial golocal-Nutzer | commercial / specific client evidence | trust | beibehalten |
| [/de/referenzen/deining-neubauwohnung](https://www.immonationgmbh.de/de/referenzen/deining-neubauwohnung) | Immonation Referenz Neubauwohnung in Deining | commercial / specific case evidence | sale-evidence | beibehalten |
| [/en/references/deining-neubauwohnung](https://www.immonationgmbh.de/en/references/deining-neubauwohnung) | Immonation sale reference New-build apartment in Deining | commercial / specific case evidence | sale-evidence | beibehalten |
| [/de/referenzen/erlangen-eigentumswohnung](https://www.immonationgmbh.de/de/referenzen/erlangen-eigentumswohnung) | Immonation Referenz Eigentumswohnung in Erlangen | commercial / specific case evidence | sale-evidence | beibehalten |
| [/en/references/erlangen-eigentumswohnung](https://www.immonationgmbh.de/en/references/erlangen-eigentumswohnung) | Immonation sale reference Condominium in Erlangen | commercial / specific case evidence | sale-evidence | beibehalten |
| [/de/referenzen/forchheim-eigentumswohnung](https://www.immonationgmbh.de/de/referenzen/forchheim-eigentumswohnung) | Immonation Referenz Eigentumswohnung in Forchheim | commercial / specific case evidence | sale-evidence | beibehalten |
| [/en/references/forchheim-eigentumswohnung](https://www.immonationgmbh.de/en/references/forchheim-eigentumswohnung) | Immonation sale reference Condominium in Forchheim | commercial / specific case evidence | sale-evidence | beibehalten |
| [/de/referenzen/forchheim-reihenhaus](https://www.immonationgmbh.de/de/referenzen/forchheim-reihenhaus) | Immonation Referenz Reihenhaus in Forchheim | commercial / specific case evidence | sale-evidence | beibehalten |
| [/en/references/forchheim-reihenhaus](https://www.immonationgmbh.de/en/references/forchheim-reihenhaus) | Immonation sale reference Townhouse in Forchheim | commercial / specific case evidence | sale-evidence | beibehalten |
| [/de/referenzen/fuerth-altbauwohnung](https://www.immonationgmbh.de/de/referenzen/fuerth-altbauwohnung) | Immonation Referenz Altbauwohnung in Fürth | commercial / specific case evidence | sale-evidence | beibehalten |
| [/en/references/fuerth-altbauwohnung](https://www.immonationgmbh.de/en/references/fuerth-altbauwohnung) | Immonation sale reference Period apartment in Fürth | commercial / specific case evidence | sale-evidence | beibehalten |
| [/de/referenzen/fuerth-renovierte-wohnung](https://www.immonationgmbh.de/de/referenzen/fuerth-renovierte-wohnung) | Immonation Referenz Renovierte Wohnung in Fürth | commercial / specific case evidence | sale-evidence | beibehalten |
| [/en/references/fuerth-renovierte-wohnung](https://www.immonationgmbh.de/en/references/fuerth-renovierte-wohnung) | Immonation sale reference Renovated apartment in Fürth | commercial / specific case evidence | sale-evidence | beibehalten |
| [/de/referenzen/fuerth-versorgungszentrum](https://www.immonationgmbh.de/de/referenzen/fuerth-versorgungszentrum) | Immonation Referenz Medizinisches Versorgungszentrum in Fürth | commercial / specific case evidence | sale-evidence | beibehalten |
| [/en/references/fuerth-versorgungszentrum](https://www.immonationgmbh.de/en/references/fuerth-versorgungszentrum) | Immonation sale reference Medical centre in Fürth | commercial / specific case evidence | sale-evidence | beibehalten |
| [/de/referenzen/fuerth-mehrfamilienhaus](https://www.immonationgmbh.de/de/referenzen/fuerth-mehrfamilienhaus) | Immonation Referenz Mehrfamilienhaus in Fürth | commercial / specific case evidence | sale-evidence | beibehalten |
| [/en/references/fuerth-mehrfamilienhaus](https://www.immonationgmbh.de/en/references/fuerth-mehrfamilienhaus) | Immonation sale reference Apartment building in Fürth | commercial / specific case evidence | sale-evidence | beibehalten |
| [/de/referenzen/heroldsbach-mehrfamilienhaus](https://www.immonationgmbh.de/de/referenzen/heroldsbach-mehrfamilienhaus) | Immonation Referenz Zweifamilienhaus in Heroldsbach | commercial / specific case evidence | sale-evidence | beibehalten |
| [/en/references/heroldsbach-mehrfamilienhaus](https://www.immonationgmbh.de/en/references/heroldsbach-mehrfamilienhaus) | Immonation sale reference Two-family home in Heroldsbach | commercial / specific case evidence | sale-evidence | beibehalten |
| [/de/referenzen/langenzenn-terrassenwohnung](https://www.immonationgmbh.de/de/referenzen/langenzenn-terrassenwohnung) | Immonation Referenz Terrassenwohnung in Langenzenn | commercial / specific case evidence | sale-evidence | beibehalten |
| [/en/references/langenzenn-terrassenwohnung](https://www.immonationgmbh.de/en/references/langenzenn-terrassenwohnung) | Immonation sale reference Terrace apartment in Langenzenn | commercial / specific case evidence | sale-evidence | beibehalten |
| [/de/referenzen/nuernberg-einfamilienhaus](https://www.immonationgmbh.de/de/referenzen/nuernberg-einfamilienhaus) | Immonation Referenz Einfamilienhaus in Nürnberg | commercial / specific case evidence | sale-evidence | beibehalten |
| [/en/references/nuernberg-einfamilienhaus](https://www.immonationgmbh.de/en/references/nuernberg-einfamilienhaus) | Immonation sale reference Single-family home in Nuremberg | commercial / specific case evidence | sale-evidence | beibehalten |
| [/de/referenzen/nuernberg-eigentumswohnung](https://www.immonationgmbh.de/de/referenzen/nuernberg-eigentumswohnung) | Immonation Referenz Eigentumswohnung in Nürnberg | commercial / specific case evidence | sale-evidence | beibehalten |
| [/en/references/nuernberg-eigentumswohnung](https://www.immonationgmbh.de/en/references/nuernberg-eigentumswohnung) | Immonation sale reference Condominium in Nuremberg | commercial / specific case evidence | sale-evidence | beibehalten |
| [/de/referenzen/nuernberg-reihenendhaus](https://www.immonationgmbh.de/de/referenzen/nuernberg-reihenendhaus) | Immonation Referenz Reihenendhaus in Nürnberg | commercial / specific case evidence | sale-evidence | beibehalten |
| [/en/references/nuernberg-reihenendhaus](https://www.immonationgmbh.de/en/references/nuernberg-reihenendhaus) | Immonation sale reference End-of-terrace home in Nuremberg | commercial / specific case evidence | sale-evidence | beibehalten |
| [/de/referenzen/oberasbach-einfamilienhaus](https://www.immonationgmbh.de/de/referenzen/oberasbach-einfamilienhaus) | Immonation Referenz Einfamilienhaus in Oberasbach | commercial / specific case evidence | sale-evidence | beibehalten |
| [/en/references/oberasbach-einfamilienhaus](https://www.immonationgmbh.de/en/references/oberasbach-einfamilienhaus) | Immonation sale reference Single-family home in Oberasbach | commercial / specific case evidence | sale-evidence | beibehalten |
| [/de/referenzen/zirndorf-gartenwohnung](https://www.immonationgmbh.de/de/referenzen/zirndorf-gartenwohnung) | Immonation Referenz Gartenwohnung in Zirndorf | commercial / specific case evidence | sale-evidence | beibehalten |
| [/en/references/zirndorf-gartenwohnung](https://www.immonationgmbh.de/en/references/zirndorf-gartenwohnung) | Immonation sale reference Garden apartment in Zirndorf | commercial / specific case evidence | sale-evidence | beibehalten |
| [/de/referenzen/adelsdorf-reuthseering](https://www.immonationgmbh.de/de/referenzen/adelsdorf-reuthseering) | Immonation Referenz Reihenmittelhaus in Adelsdorf | commercial / specific case evidence | sale-evidence | beibehalten |
| [/en/references/adelsdorf-reuthseering](https://www.immonationgmbh.de/en/references/adelsdorf-reuthseering) | Immonation sale reference Mid-terrace home in Adelsdorf | commercial / specific case evidence | sale-evidence | beibehalten |
| [/de/referenzen/nuernberg-willy-wunder](https://www.immonationgmbh.de/de/referenzen/nuernberg-willy-wunder) | Immonation Referenz Doppelhaushälfte in Nürnberg | commercial / specific case evidence | sale-evidence | beibehalten |
| [/en/references/nuernberg-willy-wunder](https://www.immonationgmbh.de/en/references/nuernberg-willy-wunder) | Immonation sale reference Semi-detached home in Nuremberg | commercial / specific case evidence | sale-evidence | beibehalten |
| [/de/referenzen/nuernberg-neutrograben](https://www.immonationgmbh.de/de/referenzen/nuernberg-neutrograben) | Immonation Referenz Eigentumswohnung in Nürnbergs Altstadt | commercial / specific case evidence | sale-evidence | beibehalten |
| [/en/references/nuernberg-neutrograben](https://www.immonationgmbh.de/en/references/nuernberg-neutrograben) | Immonation sale reference Condominium in Nuremberg Old Town | commercial / specific case evidence | sale-evidence | beibehalten |
| [/de/referenzen/nuernberg-zuericher-52](https://www.immonationgmbh.de/de/referenzen/nuernberg-zuericher-52) | Immonation Referenz Eigentumswohnung in Nürnberg Südost | commercial / specific case evidence | sale-evidence | beibehalten |
| [/en/references/nuernberg-zuericher-52](https://www.immonationgmbh.de/en/references/nuernberg-zuericher-52) | Immonation sale reference Condominium in southeast Nuremberg | commercial / specific case evidence | sale-evidence | beibehalten |
| [/de/referenzen/nuernberg-zuericher-40](https://www.immonationgmbh.de/de/referenzen/nuernberg-zuericher-40) | Immonation Referenz Eigentumswohnung in Nürnberg Südost | commercial / specific case evidence | sale-evidence | beibehalten |
| [/en/references/nuernberg-zuericher-40](https://www.immonationgmbh.de/en/references/nuernberg-zuericher-40) | Immonation sale reference Condominium in southeast Nuremberg | commercial / specific case evidence | sale-evidence | beibehalten |
| [/de/referenzen/nuernberg-haderastrasse](https://www.immonationgmbh.de/de/referenzen/nuernberg-haderastrasse) | Immonation Referenz Reihenmittelhaus in Nürnberg | commercial / specific case evidence | sale-evidence | beibehalten |
| [/en/references/nuernberg-haderastrasse](https://www.immonationgmbh.de/en/references/nuernberg-haderastrasse) | Immonation sale reference Mid-terrace home in Nuremberg | commercial / specific case evidence | sale-evidence | beibehalten |
| [/de/referenzen/nuernberg-woernitzstrasse](https://www.immonationgmbh.de/de/referenzen/nuernberg-woernitzstrasse) | Immonation Referenz Reihenmittelhaus in Nürnberg | commercial / specific case evidence | sale-evidence | beibehalten |
| [/en/references/nuernberg-woernitzstrasse](https://www.immonationgmbh.de/en/references/nuernberg-woernitzstrasse) | Immonation sale reference Mid-terrace home in Nuremberg | commercial / specific case evidence | sale-evidence | beibehalten |
| [/de/referenzen/schwabach-abenberger](https://www.immonationgmbh.de/de/referenzen/schwabach-abenberger) | Immonation Referenz Eigentumswohnung in Schwabach | commercial / specific case evidence | sale-evidence | beibehalten |
| [/en/references/schwabach-abenberger](https://www.immonationgmbh.de/en/references/schwabach-abenberger) | Immonation sale reference Condominium in Schwabach | commercial / specific case evidence | sale-evidence | beibehalten |
| [/de/referenzen/zirndorf-carl-benz](https://www.immonationgmbh.de/de/referenzen/zirndorf-carl-benz) | Immonation Referenz Gewerbeimmobilie in Zirndorf | commercial / specific case evidence | sale-evidence | beibehalten |
| [/en/references/zirndorf-carl-benz](https://www.immonationgmbh.de/en/references/zirndorf-carl-benz) | Immonation sale reference Commercial property in Zirndorf | commercial / specific case evidence | sale-evidence | beibehalten |
| [/de/referenzen/zirndorf-gutenbergstrasse](https://www.immonationgmbh.de/de/referenzen/zirndorf-gutenbergstrasse) | Immonation Referenz Reihenmittelhaus in Zirndorf | commercial / specific case evidence | sale-evidence | beibehalten |
| [/en/references/zirndorf-gutenbergstrasse](https://www.immonationgmbh.de/en/references/zirndorf-gutenbergstrasse) | Immonation sale reference Mid-terrace home in Zirndorf | commercial / specific case evidence | sale-evidence | beibehalten |
| [/de/referenzen/zirndorf-homburger](https://www.immonationgmbh.de/de/referenzen/zirndorf-homburger) | Immonation Referenz Einfamilienhaus in Zirndorf | commercial / specific case evidence | sale-evidence | beibehalten |
| [/en/references/zirndorf-homburger](https://www.immonationgmbh.de/en/references/zirndorf-homburger) | Immonation sale reference Single-family home in Zirndorf | commercial / specific case evidence | sale-evidence | beibehalten |
| [/de/referenzen/zirndorf-marienbader](https://www.immonationgmbh.de/de/referenzen/zirndorf-marienbader) | Immonation Referenz Einfamilienhaus in Zirndorf | commercial / specific case evidence | sale-evidence | beibehalten |
| [/en/references/zirndorf-marienbader](https://www.immonationgmbh.de/en/references/zirndorf-marienbader) | Immonation sale reference Single-family home in Zirndorf | commercial / specific case evidence | sale-evidence | beibehalten |
| [/de/referenzen/herzogenaurach-schuetzengraben](https://www.immonationgmbh.de/de/referenzen/herzogenaurach-schuetzengraben) | Immonation Referenz Eigentumswohnung in Herzogenaurach | commercial / specific case evidence | sale-evidence | beibehalten |
| [/en/references/herzogenaurach-schuetzengraben](https://www.immonationgmbh.de/en/references/herzogenaurach-schuetzengraben) | Immonation sale reference Condominium in Herzogenaurach | commercial / specific case evidence | sale-evidence | beibehalten |
| [/de/referenzen/hagenbuechach-hausaeckern](https://www.immonationgmbh.de/de/referenzen/hagenbuechach-hausaeckern) | Immonation Referenz Einfamilienhaus in Hagenbüchach | commercial / specific case evidence | sale-evidence | beibehalten |
| [/en/references/hagenbuechach-hausaeckern](https://www.immonationgmbh.de/en/references/hagenbuechach-hausaeckern) | Immonation sale reference Single-family home in Hagenbüchach | commercial / specific case evidence | sale-evidence | beibehalten |
| [/de/referenzen/zirndorf-einfamilienhaus](https://www.immonationgmbh.de/de/referenzen/zirndorf-einfamilienhaus) | Immonation Referenz Einfamilienhaus in Zirndorf | commercial / specific case evidence | sale-evidence | beibehalten |
| [/en/references/zirndorf-einfamilienhaus](https://www.immonationgmbh.de/en/references/zirndorf-einfamilienhaus) | Immonation sale reference Single-family home in Zirndorf | commercial / specific case evidence | sale-evidence | beibehalten |
| [/de/referenzen/nuernberg-loft](https://www.immonationgmbh.de/de/referenzen/nuernberg-loft) | Immonation Referenz Loft in Nürnberg | commercial / specific case evidence | sale-evidence | beibehalten |
| [/en/references/nuernberg-loft](https://www.immonationgmbh.de/en/references/nuernberg-loft) | Immonation sale reference Loft in Nuremberg | commercial / specific case evidence | sale-evidence | beibehalten |
| [/de/karriere/immobilienmakler-nuernberg](https://www.immonationgmbh.de/de/karriere/immobilienmakler-nuernberg) | Immobilienmakler (m/w/d) Stelle Zirndorf | transactional / job application | careers | beibehalten |
| [/en/careers/real-estate-agent-nuremberg](https://www.immonationgmbh.de/en/careers/real-estate-agent-nuremberg) | Real Estate Agent (m/f/d) job Zirndorf | transactional / job application | careers | beibehalten |
| [/de/karriere/vertriebsassistenz-zirndorf](https://www.immonationgmbh.de/de/karriere/vertriebsassistenz-zirndorf) | Vertriebsassistenz Immobilien (m/w/d) Stelle Zirndorf | transactional / job application | careers | beibehalten |
| [/en/careers/sales-assistant-zirndorf](https://www.immonationgmbh.de/en/careers/sales-assistant-zirndorf) | Real Estate Sales Assistant (m/f/d) job Zirndorf | transactional / job application | careers | beibehalten |
| [/de/karriere/marketing-manager-immobilien](https://www.immonationgmbh.de/de/karriere/marketing-manager-immobilien) | Marketing Manager Immobilien (m/w/d) Stelle Zirndorf | transactional / job application | careers | beibehalten |
| [/en/careers/real-estate-marketing-manager](https://www.immonationgmbh.de/en/careers/real-estate-marketing-manager) | Real Estate Marketing Manager (m/f/d) job Zirndorf | transactional / job application | careers | beibehalten |
| [/de/karriere/buchhalter-zirndorf](https://www.immonationgmbh.de/de/karriere/buchhalter-zirndorf) | Buchhalter (m/w/d) Stelle Zirndorf | transactional / job application | careers | beibehalten |
| [/en/careers/accountant-zirndorf](https://www.immonationgmbh.de/en/careers/accountant-zirndorf) | Accountant (m/f/d) job Zirndorf | transactional / job application | careers | beibehalten |
| [/de/karriere/ausbildung-immobilienkaufmann](https://www.immonationgmbh.de/de/karriere/ausbildung-immobilienkaufmann) | Ausbildung Immobilienkaufmann/-frau (m/w/d) Stelle Zirndorf | transactional / job application | careers | beibehalten |
| [/en/careers/real-estate-apprenticeship](https://www.immonationgmbh.de/en/careers/real-estate-apprenticeship) | Apprenticeship as a Real Estate Specialist (m/f/d) job Zirndorf | transactional / job application | careers | beibehalten |
| [/de/karriere/content-creator-foto-video](https://www.immonationgmbh.de/de/karriere/content-creator-foto-video) | Content Creator Foto & Video (m/w/d) Stelle Zirndorf | transactional / job application | careers | beibehalten |
| [/en/careers/content-creator-photo-video](https://www.immonationgmbh.de/en/careers/content-creator-photo-video) | Content Creator Photo & Video (m/f/d) job Zirndorf | transactional / job application | careers | beibehalten |
| [/de/karriere/bauzeichner-grundrisse](https://www.immonationgmbh.de/de/karriere/bauzeichner-grundrisse) | Bauzeichner / Technischer Zeichner (m/w/d) Stelle Zirndorf | transactional / job application | careers | beibehalten |
| [/en/careers/draughtsperson-floor-plans](https://www.immonationgmbh.de/en/careers/draughtsperson-floor-plans) | Draughtsperson / Technical Draughtsperson (m/f/d) job Zirndorf | transactional / job application | careers | beibehalten |
| [/de/news/angebotspreis-richtig-einordnen](https://www.immonationgmbh.de/de/news/angebotspreis-richtig-einordnen) | Angebotspreis Immobilie richtig einschätzen | informational / specific question or documented event | seller-guides | K06 |
| [/de/news/bildungsspende-uganda](https://www.immonationgmbh.de/de/news/bildungsspende-uganda) | Immonation Pateka Bildungsspende Uganda | informational / specific question or documented event | trust | K12 |
| [/de/news/echte-bewertungen-immobilienmakler](https://www.immonationgmbh.de/de/news/echte-bewertungen-immobilienmakler) | echte Google Bewertungen Immobilienmakler erkennen | informational / specific question or documented event | trust | beibehalten |
| [/de/news/immobilienverkauf-vorbereiten-unterlagen](https://www.immonationgmbh.de/de/news/immobilienverkauf-vorbereiten-unterlagen) | Immobilienverkauf Unterlagen vorbereiten | informational / specific question or documented event | seller-guides | K05 |
| [/de/news/sponsoring-tsv-zirndorf-leichtathletik](https://www.immonationgmbh.de/de/news/sponsoring-tsv-zirndorf-leichtathletik) | Immonation TSV Zirndorf Leichtathletik Sponsoring | informational / specific question or documented event | trust | K12 |
| [/de/news/willkommen](https://www.immonationgmbh.de/de/news/willkommen) | Immonation Journal Willkommen | navigational / journal introduction | seller-guides | beibehalten |
| [/en/news/prepare-property-sale-documents](https://www.immonationgmbh.de/en/news/prepare-property-sale-documents) | prepare property sale documents | informational / specific question or documented event | seller-guides | K05 |
| [/en/news/real-google-reviews-real-estate-agents](https://www.immonationgmbh.de/en/news/real-google-reviews-real-estate-agents) | spot fake estate agent Google reviews | informational / specific question or documented event | trust | beibehalten |
| [/en/news/tsv-zirndorf-athletics-sponsorship](https://www.immonationgmbh.de/en/news/tsv-zirndorf-athletics-sponsorship) | Immonation TSV Zirndorf athletics sponsorship | informational / specific question or documented event | trust | K12 |
| [/en/news/uganda-education-donation](https://www.immonationgmbh.de/en/news/uganda-education-donation) | Immonation Pateka Uganda education donation | informational / specific question or documented event | trust | K12 |
| [/en/news/understand-property-asking-price](https://www.immonationgmbh.de/en/news/understand-property-asking-price) | understand property asking price | informational / specific question or documented event | seller-guides | K06 |
| [/en/news/welcome](https://www.immonationgmbh.de/en/news/welcome) | Immonation journal welcome | navigational / journal introduction | seller-guides | beibehalten |

## Umsetzung und Kontrolle

1. Technische Indexierung, Erreichbarkeit, Canonicals, hreflang und Sitemap vor größeren Textänderungen verifizieren. Interne Links auf die kanonischen Hauptziele richten.
2. K01–K03 wurden mit jeweils einem Metatitel in DE/EN umgesetzt; die zugehörigen Fließtexte und H1 bleiben erhalten. K04 ist ein optionaler späterer Vorschlag und wurde nicht umgesetzt.
3. Nach Deployment in Search Console je Locale die URL-/Query-Paare der Prüfgruppen auswerten. Unterschiedliche Rankings allein sind keine Kannibalisierung. Konkurrieren wiederholt dieselben Seiten um denselben Intent, Hauptziel und Linksignale prüfen; nur bei wirklicher inhaltlicher Dublette zusammenführen.
4. Den Jahrgang 2026 nicht durch pauschales Umdatieren „aktualisieren“. Erst bei neuen belegten Daten eine Aktualisierung oder Nachfolge samt Redirect-/Canonical-Entscheidung planen.
5. Laufende onOffice-Objekte aus der Produktionssitemap ergänzen: primärer Intent „[Objektart] kaufen [Ort/Lage] [objektspezifisches Merkmal]“, eindeutige Objekt-ID/Slug, eigenes Canonical. Auf archivierte Referenzen den Nachweisintent belassen.

Google empfiehlt konsistente kanonische Ziele für Dubletten und eine passende kanonische URL derselben Sprache, wenn hreflang verwendet wird. Das trägt die bestehenden Situation-Ziele und eigenständigen Übersetzungen. Siehe [Canonical-Dokumentation](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls) und [Sprachvarianten](https://developers.google.com/search/docs/specialty/international/localized-versions). Die Zurückhaltung bei austauschbaren Ortsseiten folgt der [Doorway-Abuse-Regel](https://developers.google.com/search/docs/essentials/spam-policies); der Audit stellt keinen Spamverstoß fest.


## Aktualisierung zum Initial Launch — 13.11.2026

Die vollständige aktuelle Keyword-Zuordnung und die tatsächlich gerenderten Titel/H1 stehen in `keyword-map.json`; die erste Tabellenfassung oben dokumentiert den Ausgangsaudit. `launch-keyword-targets.json` ergänzt die recherchierten Haupt- und Nebenbegriffe, Eigentümerschaft und SERP-Belege. Verkaufs-/Bewertungsseite, Käufer-H1, Wohnflächenservice und die Metadaten für diskreten Verkauf und Immobilienvideos wurden geschärft. Nürnberg bleibt als Stadtteil-/Markt-Unterstützungsseite von der Makler-Startseite und dem Verkaufshub abgegrenzt. Mietverwaltung ist laut Nutzerentscheidung kein SEO-Ziel mehr; die Alt-URLs liefern 410. Die abschließende HTML-Linkgraphprüfung findet keine unerreichbaren kanonischen Inhaltsseiten.
