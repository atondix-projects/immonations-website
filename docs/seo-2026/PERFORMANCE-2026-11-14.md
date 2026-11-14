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
- Lokal bestehen 422 Vertragsprüfungen. Die vollständige CI besteht Format, Lint, Typen, 409 Tests (zwei nur lokal verfügbare Asset-Suiten ausgenommen), Produktionsbuild und 235 Browserprüfungen. Eine reale CWV-/INP-Bestätigung bleibt erst mit Felddaten möglich.

## Release-Stand

PR [#23](https://github.com/atondix-projects/immonations-website/pull/23) wurde nach vollständiger erfolgreicher CI am 14. November nach main gemergt: `10a713e0f107e7a35159c011468942fe4b91f2c7`. Der anschließende Dokumentationsstand `1c5c6ccd57511943fd552c088b86ee029564e9bc` besteht ebenfalls die vollständige CI und wurde auf der Demo veröffentlicht.

Das Demo-Deployment über den bestehenden Site-Service wurde mit Operation `cmwg7e72f0001qc13xs75yhna` erfolgreich abgeschlossen. Der temporär verwendete lokale Git-Mirror wurde anschließend wieder durch den ursprünglichen GitHub-Origin ersetzt; die eigenen Staging-Dateien wurden entfernt. Node bleibt vor, in der frisch geprüften Build-Basis und nach dem Deploy bei 22.23.5.

Alle 276 kanonischen Inhalte, Sitemap, Titel, Canonicals, Local-Business-Angaben, frühes Consent-HTML, OG-Bilder und Mietverwaltungs-410 wurden nach dem Deploy erneut online geprüft. Der öffentliche Browser bestätigt genau zwei normale initiale Font-Downloads, echte kursive Schnitte bei Bedarf, langfristige Cache-Header, keinen Touch-Effektcode und vier funktionierende Desktop-Effekte. Consent einschließlich blockiertem Storage, mobile Menüs und Formularbedienung funktionieren ohne Laufzeitfehler.

Die frische öffentliche Kontrollmessung vor dem Deploy vom 14. November ergibt Startseiten-LCP 2,538 / 2,484 / 2,498 s und Referenz-LCP 2,793 s, jeweils CLS 0. Die Hauptdomain bleibt während dieser Arbeit unverändert; die Demo bleibt noindex.

## Öffentliche Nachmessung

Dieselbe Demo-Origin, Lighthouse 13.6.0 / Chrome 157, kalter Cache, DevTools-Drosselung. 15 Fälle einschließlich drei DE-Startseitenläufen und zwei Desktop-Vorlagen. Die Zeitwerte sind echte gedrosselte Labormessungen, keine CrUX-Felddaten.

| Vorlage | LCP nachher | CLS nachher |
| --- | ---: | ---: |
| Startseite DE | 2,256 / 2,193 / 2,182 s | 0 |
| Startseite EN | 2,145 s | 0 |
| Bewertung | 2,288 s | 0 |
| Verkaufen | 2,219 s | 0 |
| Angebote | 2,366 s | 0 |
| Stadt Nürnberg | 2,266 s | 0 |
| Objektart Haus | 2,190 s | 0 |
| Kontakt | 2,208 s | 0 |
| Artikel | 2,231 s | 0,06034 |
| Referenz | 2,567 s | 0 |
| Preisatlas | 2,152 s | 0 |
| Startseite Desktop | 0,465 s | 0,00038 |
| Bewertung Desktop | 1,547 s | 0,00031 |

Der mobile Startseiten-Median sinkt gegenüber der frischen Kontrolle von 2,498 auf **2,193 s** (−12,2 %). Die Übertragung sinkt von etwa 741 auf 655 KB (−11,6 %). 14 der 15 initialen LCP-Messfälle und alle CLS-Werte liegen innerhalb der Zielgrenzen. Die Referenz ist schneller als vorher, liegt im ersten Lauf aber noch 67 ms über 2,5 s; ergänzende Wiederholungen werden separat erhalten.

Zwei ergänzende Referenzläufe ergeben 2,577 und 2,662 s, jeweils CLS 0. Einschließlich des ersten Laufs beträgt der Median **2,577 s**: weiterhin knapp über dem Ziel, etwa 7,7 % schneller als die frische Kontrolle. Der LCP-Auslöser ist das bereits im initialen HTML entdeckbare, hoch priorisierte Titelbild (750 px, rund 43 KB). Ein isolierter AVIF-Encodingversuch derselben Bilddatei ergab etwa 32,6 statt 42,6 KB, aber lokal etwa 393 statt 84 ms Encodierzeit. Die geringere Dateigröße rechtfertigt hier keinen globalen Formatwechsel mit zusätzlicher Verzögerung beim ersten Cache-Miss; die Variante wurde nicht eingebaut oder deployed.

Die zusätzliche Standard-Lighthouse-Simulation der Startseite ergibt mobil 98 / 93 / 89 Punkte, LCP 1,802 / 1,738 / 1,761 s, CLS 0; Desktop 100 Punkte und LCP 0,432 s. Der Median-Score 93 ist niedriger als die frühere 97er-Stichprobe; ein pauschaler Score-Gewinn wird ausdrücklich nicht behauptet. Die strengere DevTools-Messung und die unten dokumentierten Layout-/Interaktionsgrenzen bleiben für diese Abnahme maßgeblich.

Weil der lokale Encodingversuch zeitlich in der Nähe dieser ergänzenden Simulation lag und CPU-Einfluss möglich war, wurde die komplette Standard-Serie ohne Encoding wiederholt: mobil 97 / 99 / 98 Punkte (Median 98), LCP 1,735 / 1,744 / 1,746 s und CLS 0. Beide Serien bleiben im Nachweis erhalten; keine Läufe wurden gelöscht. Die erste Serie dient nicht als kontrollierter Vorher-/Nachher-Vergleich. Die DevTools-Hauptserie fand vollständig vor dem Encodingversuch statt und ist hiervon nicht betroffen.

## Verbleibende Performance-Grenzen

Die mobile Startseite erreicht unter realer CPU-Drosselung weiterhin TBT 885–1470 ms (Median 1038 ms; Kontrolle 780 ms). Die unabhängige Trace-Prüfung findet im größten neuen Task 670 ms Style/Layout von insgesamt 702 ms, darunter ein Layout von 467 ms. Die frühere FCP öffnet das TBT-Fenster früher; ein vereinheitlichter Start ab 2700 ms ergibt näherungsweise 632/641 ms vorher und 1026/720 ms nachher. Das erklärt einen Teil des Unterschieds und zeigt einen zusätzlichen Layout-Ausreißer, beweist aber keine pauschale Verbesserung der blockierenden Arbeit. Der ausgelagerte Effekt-Chunk trägt im ersten Lauf nur etwa 3,7 ms Blocking Time bei. Es wurde kein weiterer kleiner, kausal belegter Fix ohne Text-, Design- oder SSR-Änderung gefunden.

Öffentliche Startup-Interaktionen mit kaltem Cache, 4-facher CPU-Drosselung und gedrosseltem Netz: Klicks 96–112 ms, DE-Tastaturereignisse bis 256 ms (Keyup 216 ms), EN-Tastatur 32–64 ms. Ohne Laufzeitfehler. Diese begrenzte Stichprobe ist keine INP-Zertifizierung und bestätigt keine durchgehend grünen Interaktionszeiten. Reale CWV/INP nach dem separat freigegebenen Hauptdomain-Launch beobachten.

## Nachweise

- [Öffentliche Kontrolle](performance-vitals-public-before-20261114.json), [15 öffentliche Nachmessungen](performance-vitals-public-after-20261114.json)
- [Referenz-Wiederholungen und Standard-Simulation](performance-vitals-public-extra-20261114.json)
- [Deployment-Beleg](vitals-deployment-receipt.json), [276 geprüfte Inhalts-URLs](vitals-deployed-verification.json)
- [Font- und Effektprüfung](vitals-public-font-browser.json), [Consent und Bedienbarkeit](vitals-public-browser-verification.json), [Startup-Interaktionen](vitals-public-interactions.json)
