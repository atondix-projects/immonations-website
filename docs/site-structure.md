# Seitenstruktur

Diese Struktur ist German-first. Englische URLs und Inhalte bleiben bilingual erhalten, aber die primäre Informationsarchitektur orientiert sich an lokalen deutschen Such- und Conversion-Zielen.

## Navigationsprinzip

Die Hauptnavigation priorisiert Verkäufer und Vertrauen. Käufer, Ratgeber und Karriere sind sichtbar, aber dürfen die Eigentümerstrecke nicht überlagern.

Empfohlene Desktop-Navigation:

1. Verkaufen
2. Kaufen
3. Referenzen
4. Ratgeber
5. Karriere
6. Kontakt

Primärer CTA: `Kostenlose Bewertung starten`.
Sekundärer CTA je nach Kontext: `Erstgespräch anfragen`, `Immobilie suchen`, `Finanzierung prüfen`, `Rückruf anfordern`, `Telefon`, `E-Mail`.

## Hauptseiten

| Route DE | Route EN | Zweck | Priorität |
| --- | --- | --- | --- |
| `/de` | `/en` | Startseite, Verkäuferpositionierung, Trust, CTA | Hoch |
| `/de/immobilie-verkaufen` | `/en/sell-property` | Verkäufer-Hauptseite mit Prozess, Bewertung, Vermarktung | Hoch |
| `/de/immobilie-kaufen` | `/en/buy-property` | Käuferstrecke mit Suche, Finanzierung und Kontakt | Hoch |
| `/de/immobilienangebote` | `/en/properties` | Objektübersicht mit Filtern und OnOffice-Anbindung | Hoch |
| `/de/finanzierung` | `/en/financing` | Finanzierungsstrecke als Käufer- und Conversion-Seite | Hoch |
| `/de/referenzobjekte` | `/en/references` | Verkaufsreferenzen und Verkaufsstories | Hoch |
| `/de/ueber-uns` | `/en/about` | Unternehmen, Team, lokale Verankerung | Mittel |
| `/de/ratgeber` | `/en/guides` | Ratgeber-Hub für SEO/AEO/GEO | Hoch |
| `/de/news` | `/en/news` | Unternehmensnews und Marktupdates | Mittel |
| `/de/karriere` | `/en/careers` | Festangestellte, freie Partner, Vertrieb | Mittel |
| `/de/karriere/festangestellte` | `/en/careers/employees` | Karriere für Festangestellte | Mittel |
| `/de/karriere/freie-vertriebspartner` | `/en/careers/independent-agents` | Freie Vertriebspartner | Mittel |
| `/de/tippgeber` | `/en/referrers` | Tippgeber-Funnel | Mittel |
| `/de/immonation-assistent` | `/en/immonation-assistant` | Eigene Seite für KI-Assistenz und Orientierung | Mittel |
| `/de/kontakt` | `/en/contact` | Kontakt, Rückruf, Calendly, Standort | Hoch |

## Verkäuferstrecke

Die Verkäuferstrecke ist die wichtigste Conversion-Strecke.

Pflichtinhalte:

- Kostenlose Immobilienbewertung als Leadgen.
- Prozess: Onboarding-Call, Vor-Ort-Termin, Preis- und Vertriebsstrategie, Objektaufnahme, Vermarktung, Käuferqualifizierung und Finanzierung, Notar und Abschluss.
- Objektaufnahme: Fotos, Video, 360-Grad-Video und KI-/Video-Generierung, soweit sinnvoll.
- Vermarktung: Immobilienportale, Vorvermarktung, Suchkunden-Netzwerk, Social Media.
- Suchkunden-Netzwerk, lokale Marktkenntnis, feste Ansprechpartner.
- FAQ mit konkreten Fragen zu Kosten, Dauer, Unterlagen, Marktwert, Provision und Ablauf.
- CTAs: Bewertung starten, Erstgespräch buchen, Rückruf anfordern.
- Bewertung als Multi-Step-Wizard mit Lead-Erfassung und sinnvoller Progression.

Empfohlene Wizard-Felder:

- Immobilientyp.
- Adresse oder Ort/Stadtteil.
- Wohnfläche, Grundstücksfläche, Zimmer.
- Baujahr und Modernisierungsstand.
- Zustand und Ausstattung.
- Nutzung: selbst genutzt, mit bestehendem Mietverhältnis, leerstehend.
- Verkaufszeitpunkt.
- Ziel: verkaufen, bewerten, erben, finanzieren, anderes.
- Medien/Unterlagen optional hochladen.
- Kontakt: Name, E-Mail, Telefon, bevorzugter Rückrufzeitpunkt.

Empfohlene Unterseiten:

- `/de/immobilienbewertung`
- `/de/haus-verkaufen`
- `/de/wohnung-verkaufen`
- `/de/mehrfamilienhaus-verkaufen`
- `/de/gewerbeimmobilie-verkaufen`
- `/de/projektentwicklung`
- `/de/immobilienankauf`
- `/de/revitalisierung`

## Käuferstrecke

Die Käuferstrecke soll eigenständig sein, aber nicht zur Startseiten-Hauptbotschaft werden.

Pflichtinhalte:

- Objektübersicht mit Suchmaske: Ort, Immobilientyp, Wohnfläche, Baujahr, Preis.
- Kein klassischer selbstverwalteter Suchauftrag als Primärfunktion. (2026-10-23: `/suchauftrag`
  ist ein vom Team bearbeitetes Formular, kein selbstverwaltetes Profil; verlinkt aus `/angebote`
  und dem Menü „Ich will kaufen“.)
- Finanzierung als eigene Seite.
- Immonation-Assistent für Fragen, Vorauswahl, Objektorientierung und Lead-Erfassung.
- Lokale Käuferinformationen zu Nürnberg, Fürth, Erlangen und Zirndorf.

Empfohlene Unterseiten:

- `/de/immobilienangebote`
- `/de/finanzierung`
- `/de/kaufberatung`

## Referenzen & Case Studies

Referenzen sind Trust- und Conversion-Elemente, nicht nur Galerie.

Struktur pro Referenz:

- Objektart und Ort.
- Ausgangslage.
- Vermarktungsstrategie.
- Medien: Fotos, Video, 360-Grad, falls vorhanden.
- Ergebnis: Verkaufsdauer, Nachfrage, Preisentwicklung oder diskrete Story.
- Kundenstimme, wenn freigegeben.

Empfohlene Routen:

- `/de/referenzobjekte`
- `/de/referenzobjekte/[slug]`
- `/de/verkaufsstories`
- `/de/verkaufsstories/[slug]`

## Karriere & freie Partner

Zielgruppen:

- Festangestellte im Immobilien- und Backoffice-Bereich.
- Freie Vertriebspartner mit Vertriebs- oder Immobilienerfahrung.
- Tippgeber als eigene Strecke.

Kernbotschaft für freie Partner:

- Fokus auf Akquise und Vertrieb.
- Immonation übernimmt Administration, Branding, Papierkram und Vermarktungsstruktur.
- Provision: 20 Prozent, öffentlich nutzbar.
- Idealprofil: regional, vertriebsstark, Immobilienerfahrung oder eigene Kauf-/Verkaufserfahrung.
- Exaktes Partner-Modell bleibt offen und wird später ausformuliert.

Empfohlene Routen:

- `/de/karriere`
- `/de/karriere/stellenangebote`
- `/de/karriere/freie-vertriebspartner`
- `/de/tippgeber`

## Ressourcen

Ressourcen sollen SEO und Leadgen verbinden.

Empfohlene Formate:

- Immobilienwertrechner.
- Newsletter.
- Verkaufs-Checkliste als Download.
- Unterlagen-Checkliste.
- Ratgeberartikel.
- FAQ-Hub.
- Marktberichte für Nürnberg, Fürth, Erlangen, Zirndorf und relevante Stadtteile.
- Downloads mit E-Mail-Opt-in.

Neue, materialgestützte Kandidaten aus dem EK-Archiv:

- Übergabeprotokoll Hausverkauf.
- Übergabeprotokoll Wohnungsverkauf.
- Bodenrichtwert-Ratgeber mit offiziellen, datierten Quellen.
- Zentrale Immobilienverkaufs-FAQ als wiederverwendbare Antwortbank.
- Ratgeber zur Erkennung glaubwürdiger Online-Bewertungen ohne unbelegte Spitzenstellungswerbung.

## Situative Verkäuferthemen

Das EK-Archiv liefert Suchintentionen für Trennung, Erbfall, drohende Zwangsversteigerung, Immobilienverrentung, Pflegeheim/Verkauf im Alter, Sanierungsstau, Kapitalanlagen mit bestehenden Mietverhältnissen, beruflichen Umzug, Finanzierungsdruck, Verkauf mit Vollmacht/Betreuung, Gewerbe-/Praxisnachfolge sowie Leerstand/Doppelbelastung.

Nicht alle Themen sofort als Landingpages veröffentlichen. Erste Cluster mit vorhandener Referenz-/Testimonial-Evidenz:

1. Geerbte Immobilie verkaufen.
2. Sanierungsbedürftige Immobilie verkaufen.
3. Kapitalanlage mit bestehendem Mietverhältnis verkaufen.
4. Immobilie bei Trennung/Scheidung verkaufen.

Jede Seite braucht eigenständigen Nutzen, juristisch geprüfte Aussagen, sensible Sprache, lokale Relevanz, FAQ und einen Bewertungs- oder Beratungspfad.

## Technische Integrationen

- OnOffice API mit voll berechtigtem API-User für Immobilienangebote und Objektdaten.
- onOffice als Ziel aller Formulare (Kontakt, Bewertung, Suchauftrag, Tippgeber, Handbuch, Downloads).
- Erstgespräche per Anfrage über das Kontaktformular; kein Calendly.
- Google- und Trustpilot-Bewertungen, Google mit Consent.
- Social Media Links.
- Immonation-Assistent/KI-Assistenz für Fragen, Vorauswahl, Inhalte, Listings und CRM-/Lead-Kontext.
- GA4 und Meta Pixel mit Consent.

## Offene Fragen vor Umsetzung

- Welche Referenzobjekte und Testimonials sind rechtlich freigegeben?
- Referenzdetails bleiben fallabhängig: Adresse, Stadtteil, Preis, Timeline und Story je Objekt prüfen.
- Welche Stellen sind konkret offen?
- Wie genau ist das freie Partner-Modell formuliert?
- Welche rechtlichen Anforderungen gelten für Partner-, Tippgeber- und Provisionsclaims?
- Welche Logo-Variante aus `assets/media-library/brand/immonation/` ist die kanonische Primärmarke?
- Welche Award-Nutzungsrechte und Methodiknachweise liegen für F.A.Z. und Immowelt vor?
- Darf die EU-Markenregistrierung kommunikativ genutzt werden, und wenn ja nur textlich oder auch mit Zertifikatsabbildung?
