# Performance-Nachtrag — 14. November 2026

## Änderung und Schutz des bestehenden Auftritts

Jost und Source Serif 4 werden mit denselben unveränderten WOFF2-Dateien weiter selbst gehostet. Alle bisherigen Unicode-Teilmengen, echten normalen und kursiven Schnitte sowie die metrisch angepassten Ersatzschriften bleiben erhalten. Nur die beiden normalen Latin-Dateien werden früh priorisiert; kursive Dateien laden bei Bedarf. Das vermeidet rund 82 KB unnötig priorisierte Font-Daten, ohne den normalen Schriftaufbau zu verzögern. Versionierte, gehashte Pfade erhalten langfristige Cache-Header. Lizenzen und SHA-256-Manifeste sind beigefügt.

Der bereits auf Touch-Geräten deaktivierte dekorative Maus-Bildeffekt der Belegkarten wird zusätzlich als eigenes JavaScript-Paket geladen. Statistiken und Belegbeschreibungen bleiben serverseitig vorhanden; der Desktop-Effekt erhält dieselben Bilder, Einstellungen und Gestaltung.

Texte, Bilder, Hauptdomain, Canonicals und Design wurden nicht geändert. Die serverseitigen Texte aller 14 Startseitenkapitel stimmen in DE und EN exakt mit dem vorherigen Build überein. Ein Versuch mit Suspense um ganze Kapitel wurde vorab verworfen, weil er Teile des HTML zunächst in versteckte Streaming-Container verschob. Diese Änderung wird nicht veröffentlicht.

## Lokale Vergleichsmessung

Lighthouse 13.6.0 / Chrome 157, kalter Cache, tatsächlich gedrosselter Browser (DevTools), dieselbe lokale Origin. Vergleichswerte nicht mit öffentlichen HTTP/2-Zeiten vermischen.

| Vorlage | Vorher LCP | Nachher LCP | Nachher CLS |
| --- | ---: | ---: | ---: |
| Startseite DE | 2,66 / 2,69 s | 2,14 / 2,16 / 2,16 s | 0 |
| Startseite EN | — | 2,10 s | 0 |
| Bewertung | 2,50 s | 2,07 s | 0 |
| Referenz | 2,91 s | 2,40 s | 0 |
| Artikel | 2,67 s | 2,14 s | 0,0603 |
| Startseite Desktop | 0,46 s | 0,43 s | 0,00038 |

Alle nachher geprüften LCP- und CLS-Werte liegen damit lokal unter 2,5 s bzw. 0,1. Die mobile Startseite überträgt etwa 666 statt 753 KB. Das TBT bleibt durch die umfangreiche Seite erhöht; diese Optimierung beseitigt nicht die gesamte Layout-/Hydrationsarbeit. TBT ist keine Feld-INP-Messung.

## Verifikation

- Browser bestätigt je Familie einen einzigen normalen initialen Download, keine initiale kursive Datei, echte normale/kursive PostScript-Fonts und unveränderte Font-Binärdaten.
- Browser bestätigt langfristige unveränderliche Cache-Header, keinen Effekt-Code auf Touch und vier funktionierende Desktop-Effektbereiche.
- Lokale DE/EN-Startup-Interaktionen bei 4-fach verlangsamter CPU und gedrosseltem Netz: 48–88 ms, ohne Laufzeitfehler. Die früheren vereinzelten Tastaturspitzen wurden in diesem begrenzten Nachtest nicht reproduziert.
- Vollständiger Produktionsbuild: 521 Routen/Endpunkte, 276 öffentliche Chat-Dokumente. Kein Startseitenkapitel fehlt im vollständigen SSR-HTML.
- Lokale Vertrags-, Format-, Typ- und Browserprüfungen sowie CI und öffentliche Nachmessung sind die Freigabeschritte. Eine reale CWV-/INP-Bestätigung bleibt erst mit Felddaten möglich.

## Release-Stand

PR [#23](https://github.com/atondix-projects/immonations-website/pull/23) wurde nach vollständiger erfolgreicher CI (Format, Lint, Typen, Vertragstests, Build und Browserprüfungen) am 14. November nach main gemergt: `10a713e0f107e7a35159c011468942fe4b91f2c7`. Lokal bestehen 422 Vertragstests. Das geprüfte inkrementelle Deployment-Bundle liegt bereit.

Das anschließende Demo-Deployment ist noch ausstehend: Die neue AtondixSSH-Anfrage wurde mit `APPROVAL_DENIED` abgelehnt. Eine erneute Anfrage wurde dem Nutzer zur Entscheidung gestellt; die Ablehnung wird nicht umgangen. Öffentliche Nachmessungen des neuen Codes dürfen erst nach dessen Deployment als Ergebnis bezeichnet werden.

Öffentlich ist bis zum abgeschlossenen Deployment weiterhin der im [vorigen Ergebnisbericht](PRELAUNCH-RESULT.md) dokumentierte Stand maßgeblich. Die frische öffentliche Kontrollmessung vom 14. November ergibt Startseiten-LCP 2,538 / 2,484 / 2,498 s und Referenz-LCP 2,793 s, jeweils CLS 0. Die Hauptdomain bleibt während dieser Arbeit unverändert; die Demo bleibt noindex.
