# Technische Prüfung · immonations-website

Stand [main · 68b82e1a35](https://github.com/atondix-projects/immonations-website/commit/68b82e1a35073cdb7fb50fa464dfea5d57a3638e) · 7 Aufgaben · rund 21 Stunden

Die zweisprachige Next.js-Website kombiniert einen Routenkatalog, lokalisierte Sitemaps, verwaltete Artikel und Immobilien aus onOffice. Ein Build-Schritt prüft den öffentlichen Chat-Korpus in begrenzten Vierergruppen.

## Erste Schritte

Den Regressionstest für die erste Aufgabe in die bestehende Prüfstrecke aufnehmen.

**Wiederverwendung** · Die Erzeugung wechselseitiger hreflang-Links einschließlich x-default und der Filter für unveröffentlichte Seiten eignen sich als Muster für weitere zweisprachige Projekte.

## Aufgaben nach Priorität

### P2 · Redaktionsfehler beim Laden lokaler Artikel sichtbar machen

[src/lib/content/blog.ts:145](https://github.com/atondix-projects/immonations-website/blob/68b82e1a35073cdb7fb50fa464dfea5d57a3638e/src/lib/content/blog.ts#L145) · ca. 3 h

Beim Rückgriff auf lokale MDX-Dateien umfasst derselbe catch das Lesen und die Auswertung der Metadaten. Eine defekte Datei liefert wie ein fehlender Artikel null. Auch die Verzeichnisabfrage in Zeile 85 liefert bei jedem Fehler eine leere Liste.

**Umsetzung und Prüfung** · Nur tatsächlich fehlende optionale Dateien und Verzeichnisse als leer behandeln. Andere Fehler mit Pfad melden. Fehlende Datei, fehlerhaftes Frontmatter und einen Lesefehler separat testen.

### P2 · Unabhängige Referenz- und Bildprüfungen in CI aktivieren

[vitest.config.ts:22](https://github.com/atondix-projects/immonations-website/blob/68b82e1a35073cdb7fb50fa464dfea5d57a3638e/vitest.config.ts#L22) · ca. 3 h

SKIP_ASSET_SUITES schließt zwei vollständige Dateien aus. Damit entfallen auch die Favicon-Prüfung in brand-assets.test.ts ab Zeile 77 und die Prüfung auf ungeklärte Kennzahlen in reference-catalog.test.ts ab Zeile 64. Diese Fälle benötigen die lokale Quelldatenbibliothek nicht.

**Umsetzung und Prüfung** · Unabhängige Fälle in eigene Testdateien verschieben. brand-assets.test.ts liest schon bei der Testregistrierung in Zeile 25 ein lokales Original. Mit aktivem CI-Flag prüfen, dass Favicon, Apple-Icon und veröffentlichte Kennzahlen weiterhin getestet werden.

### P2 · Kartendatei im Auslieferungsartefakt prüfen

[tests/contracts/property-map.test.ts:116](https://github.com/atondix-projects/immonations-website/blob/68b82e1a35073cdb7fb50fa464dfea5d57a3638e/tests/contracts/property-map.test.ts#L116) · ca. 4 h

Im lokalen Checkout enthält die in src/lib/property-search/map.ts verwendete Datei nur einen 133-Byte-LFS-Verweis auf 33.933.560 Byte. In CI überspringt der Vertrag genau diesen Fall. Laut .gitattributes lädt der Sites-Checkout die Binärdateien nicht nach. Gelangt der Verweis in das Docker-Image, fehlen die Kartendaten.

**Umsetzung und Prüfung** · Die Binärdatei vor dem Build bereitstellen. Im fertigen Image den PMTiles-Header und die Version ohne CI-Ausnahme prüfen. Zusätzlich einen lokalen Kartenaufruf mit Bereichsanfrage und sichtbaren Kacheln testen.

### P2 · MP4-Verweise vor der Freigabe auflösen

[src/components/site/sold/sold-video-tile.tsx:108](https://github.com/atondix-projects/immonations-website/blob/68b82e1a35073cdb7fb50fa464dfea5d57a3638e/src/components/site/sold/sold-video-tile.tsx#L108) · ca. 5 h

39 von 40 MP4-Dateien im untersuchten Checkout sind Git-LFS-Verweise auf insgesamt 69.748.238 Byte. Nur die Introdatei ist in .gitattributes explizit ausgenommen. Ohne abweichende Medienkonfiguration nutzt die Kachel etwa für Oberasbach den lokalen Verweis. Auch der MP4-Ersatz für den WebM-Hintergrund ist betroffen. Der Livebetrieb wurde nicht geprüft.

**Umsetzung und Prüfung** · Für die im Release aktiven Medien echte Dateien oder feste Medien-URLs bereitstellen. Den Build bei verbliebenen Verweisen auf verwendete Clips stoppen. Einen Verkaufsclip und die MP4-Alternative ohne WebM lokal bis zum ersten Bild prüfen.

### P2 · Sitemap auch bei ungültigem Objektdatum ausgeben

[src/app/sitemap.ts:102](https://github.com/atondix-projects/immonations-website/blob/68b82e1a35073cdb7fb50fa464dfea5d57a3638e/src/app/sitemap.ts#L102) · ca. 2 h

Der onOffice-Adapter übernimmt das Änderungsdatum als Text. Ein ungültiger, aber nicht leerer Wert führt zu einem ungültigen Date-Objekt. Der Fehler tritt bei der späteren XML-Ausgabe außerhalb des catch-Blocks auf. Im isolierten Test mit „0000-00-00 00:00:00“ brach die gesamte Sitemap mit „Invalid time value“ ab.

**Umsetzung und Prüfung** · Den Zeitwert des Datums vor der Ausgabe auf Gültigkeit prüfen und nur das ungültige lastModified auslassen. Den XML-Export mit gültigem Datum, leerem Wert und Nulldatum testen und auch die übrigen URLs prüfen.

### P3 · Änderungsdatum je Sprachfassung führen

[src/app/sitemap.ts:78](https://github.com/atondix-projects/immonations-website/blob/68b82e1a35073cdb7fb50fa464dfea5d57a3638e/src/app/sitemap.ts#L78) · ca. 2 h

Die Sitemap berechnet das höchste Publikationsdatum einer Übersetzungsgruppe und trägt es für alle Sprachfassungen als lastModified ein. Eine spätere Übersetzung lässt dadurch auch das unveränderte Original neuer erscheinen.

**Umsetzung und Prüfung** · Je URL ein eigenes Änderungsdatum aus den redaktionellen Daten übernehmen oder den Wert ohne belastbares Datum weglassen. Zwei Übersetzungen mit unterschiedlichen Terminen in einem Sitemap-Test vergleichen.

### P3 · Bei der HTML-Suche nach dem ersten Treffer abbrechen

[scripts/chat-html.mjs:8](https://github.com/atondix-projects/immonations-website/blob/68b82e1a35073cdb7fb50fa464dfea5d57a3638e/scripts/chat-html.mjs#L8) · ca. 2 h

Der rekursive Aufruf über map berechnet alle Teilbäume, bevor find den ersten Treffer auswählt. Die Suche nach main und h1 durchläuft damit auch nachfolgende Abschnitte jeder Korpusseite.

**Umsetzung und Prüfung** · Mit einer Schleife beim ersten Treffer zurückkehren. Die identische Ausgabe für mehrsprachige Testseiten prüfen und die besuchten Knoten bei einer Seite mit großem Footer vergleichen.

## Prüfnachweis

Ein isolierter Aufruf der Sitemap-Funktion mit zwei Übersetzungen vom 1. Januar und 1. März 2020 lieferte für beide URLs den 1. März als lastModified. Im lokalen Lauf mit CI-Ausnahmen bestanden 670 von 671 Tests. Zwei Durchläufe überschritten bei verschiedenen Spamfilter-Tests die Frist von 5 Sekunden. Im separaten Lauf mit längerer Testfrist bestanden alle 9 Tests dieser Datei. Sechs unabhängige Prüfungen aus den ausgeschlossenen Asset-Dateien bestanden nach Trennung vom lokalen Originalmaterial. Ohne CI-Ausnahme scheiterte die Kartenprüfung am LFS-Verweis. Next 16.4.5 brach bei einem simulierten Nulldatum den XML-Export ab. Kein Live-Dienst beteiligt.

Die Ergebnisse stammen aus einer gezielten Quellcodeprüfung und den hier genannten Prüfungen. Sie belegen keine Vorfälle im Produktivbetrieb.

## Technischer Bestand

- 679 Quelldateien, 96.176 Zeilen einschließlich Kommentaren und Tests, 86 erkannte Testdateien
- 70 Markdown-Dateien im Inventar. README im Stammverzeichnis vorhanden.
- next 16.4.5, react 19.2.4, typescript ^5
- 39 direkt deklarierte externe npm-Paketnamen inklusive Entwicklungswerkzeugen. Keine JavaScript-Sperrdatei im Inventar.
- .github/workflows/ci.yml.

Beispiele für Testdateien · [tests/contracts/analytics.test.ts](https://github.com/atondix-projects/immonations-website/blob/68b82e1a35073cdb7fb50fa464dfea5d57a3638e/tests/contracts/analytics.test.ts), [tests/contracts/andreas-pdf.test.ts](https://github.com/atondix-projects/immonations-website/blob/68b82e1a35073cdb7fb50fa464dfea5d57a3638e/tests/contracts/andreas-pdf.test.ts), [tests/contracts/application-route.test.ts](https://github.com/atondix-projects/immonations-website/blob/68b82e1a35073cdb7fb50fa464dfea5d57a3638e/tests/contracts/application-route.test.ts)

## Einordnung

P1 vor dem nächsten betroffenen Produktivlauf prüfen · P2 im nächsten Sprint einplanen · P3 bei der nächsten passenden Änderung berücksichtigen. Die Stunden sind grobe Planwerte inklusive der jeweiligen Prüfschritte. Gemeinsame Änderungen können den Gesamtaufwand reduzieren.

Das Inventar basiert auf versionierten Dateien der verlinkten Revision. Testdateien sind an üblichen Dateinamen, Testverzeichnissen und Rust-Testmarkierungen erkennbar. Daraus lässt sich keine prozentuale Testabdeckung ableiten. Paketversionen sind Deklarationen aus den Manifesten. Weitere externe Prüfstrecken können existieren.
