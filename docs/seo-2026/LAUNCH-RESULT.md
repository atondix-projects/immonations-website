# Initial-Launch SEO — 13. November 2026

Dieser Stand ergänzt und ersetzt die offenen Keyword-Aufgaben des ersten technischen Audits in `HANDOFF.md`.

## Umfang und Entscheidungen

Die bestehenden 276 kanonischen DE/EN-Inhalte wurden auf ihre angestrebten Haupt-/Nebenbegriffe und Suchintentionen geprüft. Ausgangspunkt sind die öffentlich sichtbare Altseite, 33 Keywordgruppen aus den gelieferten Projektvorlagen und 20 begrenzte aktuelle Suchabfragen. Es liegen keine historischen Leistungsdaten, belastbaren Suchvolumina oder positionsgenauen Rankingmessungen vor. Die Recherche rekonstruiert Zielbegriffe und Suchintentionen; sie behauptet keine vorhandenen Rankings.

- Startseite: Immobilienmakler Nürnberg. Verkaufshub: Immobilie verkaufen Nürnberg/Region. Bewertung: Immobilienbewertung Nürnberg. Nürnberger Stadtseite: ergänzende Stadtteil-/Immobilienmarkt-Orientierung; andere Stadthubs behalten ihre lokalen Makler-/Verkaufsintentionen.
- Verkaufs-/Bewertungs-Metatitel, Käufer-H1, Wohnflächenservice, Immobilienfinanzierung, diskreter Verkauf über Suchkunden und Immobilienvideos gezielt nachgeschärft. Im Mehrfamilienhaus-Ratgeber einmal das belegte Synonym Zinshaus ergänzt. Keine zusätzlichen austauschbaren Ortsseiten veröffentlicht, keine Fließtext-Umschreibung oder Keyworddichte-Vorgabe.
- Suchkundenseite und Video-Service haben eigene sachliche Metatitel; freigegebene werbliche H1 bleiben erhalten. Die bisherigen 14 lokalen Objektart×Stadt-Seiten und übrigen eigenständigen Ratgeber behalten ihre Canonicals.
- Mietverwaltung ist laut ausdrücklicher Nutzerentscheidung **kein SEO-Ziel mehr**. Beide alten Endpunkte liefern 410/noindex mit Kontaktverweis. Keine fachlich falsche Weiterleitung zur vermögensverwaltenden Gruppengesellschaft. Unternehmen verweist auf die neue Gruppe, regionaler Alt-Preisvergleich auf den Preisatlas.
- Footer verlinkt HTML-Sitemap, Suchauftrag und REVIER Magazin; Kundenstimmen-Hub verlinkt die beiden vorhandenen Detailgeschichten. Die Prüfung des gerenderten Linkgraphen findet keine unerreichbaren kanonischen Inhaltsseiten.
- Nicht belegte Video-Aufzeichnungs-/Lieferdaten werden nicht länger als Erstveröffentlichung ausgezeichnet. Acht Videos bleiben vollständig abspielbar; VideoObject wird erst nach belegtem Veröffentlichungsdatum plus Quelle ausgegeben. Stellen erhalten kein erfundenes Ablaufdatum für dauerhaft offene Ausschreibungen. Übrige technische Korrekturen aus dem ersten Audit bleiben bestehen.

## Verifikation

- Typecheck erfolgreich; vollständige 426 Tests in 45 Dateien bestanden.
- Frischer Next.js-16.4.5-Produktionsbuild mit 521 generierten Seiten/Endpunkten erfolgreich.
- Alle 276 veröffentlichten Inhalts-URLs für den serverseitigen Chat-Korpus per HTTP erfolgreich abgerufen.
- Strenger HTML-Audit von 504 lokalisierten HTML-Dateien: keine fehlenden geprüften Metadaten/Canonicals/hreflang, keine ungültigen JSON-LD-Blöcke, fehlenden Social-Bilddateien, doppelten Titeln/Beschreibungen, ungelösten internen Links oder unerreichbaren kanonischen Inhalten. Wiederholte H1 verschiedener Referenzobjekte bleiben bewusst erhalten; ihre Metatitel sind eindeutig.
- 16 zusätzliche HTTP-Prüfungen erfolgreich: Sprach-/Angebotsseiten, OG-Bilder, robots/sitemap, Bewertungsziel, Hostheader sowie neue 301- und 410-Antworten.
- ESLint und Formatprüfung der geänderten Dateien erfolgen vor Commit; CI prüft anschließend den isoliert committed Stand ohne fremde Bewertungs-/Tour-Änderungen.

Belege: `final-rendered.summary.json`, `http-verification.json`, `keyword-map.json`, `launch-keyword-targets.json`, `launch-keyword-copy-edits.json`, `legacy-keyword-coverage.json`, `independent-launch-review.md`. Die großen Roh-HTML-Auditdatensätze sind reproduzierbare, gitignorierte lokale Dateien; Build-/Testlogs liegen unter `output/`.

## Abnahmegrenzen und spätere Arbeit

Die Keyword- und technische Vorbereitung des bestehenden Inhalts ist damit anhand der vorhandenen Quellen umgesetzt. Rankings, Traffic, AI-Zitate oder eine Bewertung „sehr gut“ durch Suchmaschinen sind nicht garantiert. Forchheim-Stadthub und weitere örtliche Kombinationen bleiben mögliche spätere Erweiterungen mit eigenem belegtem Inhalt, keine Voraussetzung, um die bereits vorhandenen Inhalte zu optimieren.

Nach Deployment: neue Demo-Ausgabe prüfen, tatsächliche Rich-Results-Berechtigung exemplarisch im offiziellen Test kontrollieren und Demo-noindex erhalten. Beim später gesondert freizugebenden Launch auf Hauptdomain/WWW: konsistentes kanonisches Ziel, Domain-Redirects, offene Alt-Archiventscheidungen (Neubauprojekt/Partner), Sitemap-Einreichung und URL Inspection. Nach Livegang verfügbare Suchanfragen und Landingpages beobachten und anhand echter Daten nachjustieren. Belege zur Erstveröffentlichung der acht Videos nachreichen, bevor deren VideoObject wieder aktiviert wird.

## Release

Commit, Push, CI und Demo-Deployment werden nach ihrem tatsächlichen Abschluss hier protokolliert. Die Hauptdomain bleibt bis zum gesonderten Launch unverändert.
