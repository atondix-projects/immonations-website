# Fortsetzung Immonation — Performance / Local SEO

## Verbindlicher Stand, 14. November 2026

- Kunden-Demo: https://immonationgmbh.sites.atondix.de, weiterhin noindex.
- Hauptdomain unverändert: https://www.immonationgmbh.de. Kein Hauptdomain-Launch ausgeführt.
- Performance-PR #23 nach vollständiger CI gemergt: `10a713e0f107e7a35159c011468942fe4b91f2c7`. Mit ebenfalls geprüftem Dokumentationsstand `1c5c6ccd57511943fd552c088b86ee029564e9bc` auf der Demo veröffentlicht.
- Deployment-Operation `cmwg7e72f0001qc13xs75yhna` erfolgreich. Node vor/frische Basis/nachher 22.23.5. Ursprünglicher GitHub-Origin wiederhergestellt, eigene temporäre Staging-Dateien entfernt.
- 276 kanonische Inhalte nach Deployment erneut online geprüft: Titel, Canonicals, Schema, Local-Business-/Footer-Angaben, Sitemap, frühes Consent-HTML, OG-Bilder und Mietverwaltung-410 korrekt.
- CI: Format, Lint, Typen, 409 Tests (lokal 422 einschließlich Asset-Suiten), Build und 235 Browsertests bestanden.
- Neue Fonts sind byte-identisch zu den bisherigen. Alle Unicode-Teilmengen, echte Kursivschnitte und Ersatzschriftmetriken erhalten. Zwei normale Latin-Faces werden priorisiert; kursiv bei Bedarf. Dekorativer Desktop-Mauseffekt separat geladen; auf Touch weder sichtbar noch im initialen JavaScript. Texte/Design/Canonicals unverändert.

## Messwerte und verbleibende Grenzen

[Aktueller Ergebnisbericht und Belege](PERFORMANCE-2026-11-14.md) sind maßgeblich. Die Berichte vom 13. November beschreiben den früheren Release.

Öffentliche DevTools-Drosselung, kalter Cache, gleiche Demo-Origin: Startseiten-LCP-Median 2,498 → 2,193 s, CLS 0, Transfer ca. 741 → 655 KB. 14 von 15 initialen LCP-Fällen und alle CLS-Werte innerhalb 2,5 s / 0,1. Referenz auch nach zwei Wiederholungen knapp darüber: Median 2,577 s gegenüber vorher 2,793 s. Desktop-Startseite 100 Performance-Punkte.

Startseiten-TBT bleibt unter realer CPU-Drosselung erhöht (Median 1038 ms). Trace zeigt überwiegend bestehende Style-/Layout-Arbeit; früheres FCP verschiebt das TBT-Fenster. Öffentliche Klicks 96–112 ms, einzelne DE-Tastaturereignisse bis 256 ms. Keine durchgehend grüne INP-/CWV-Freigabe oder Ranking-Garantie behaupten. Die abschließende Standard-Lighthouse-Serie erreicht 97–99 Punkte, ersetzt diese strengere Messung aber nicht. Eine frühere ergänzende Serie mit möglichem Encoding-CPU-Einfluss bleibt separat erhalten.

Nicht erneut blind versuchen: globales Serif-Preload entfernen (alter Versuch verursachte CLS 0,201); Suspense um ganze Kapitel (verstecktes initiales Streaming-HTML); globaler AVIF-Wechsel nur für diesen kleinen Referenz-Rest (isolierter Versuch spart ca. 10 KB, erhöht erste Encodierung deutlich). Keine Inhalte/Animationen für bessere Zahlen ohne kausalen Nachweis ausblenden. Weitere Layout-/Hydrationsänderungen benötigen ein eigenes kontrolliertes Experiment und unverändertes SSR-/Design-Ergebnis.

## Arbeitsumgebung

Eigener Arbeitsbaum: `E:/atondix/projekte/immonation-prelaunch-perf`. Der ursprüngliche Arbeitsbaum `E:/atondix/projekte/immonation` enthält umfangreiche fremde Änderungen: nicht zurücksetzen, überschreiben oder pauschal committen. `assets` ist eine Junction auf die Originalbibliothek; Originale unverändert lassen.

Rohmessungen und isoliertes Lighthouse 13.6.0: `E:/atondix/projekte/immonation/output/performance` und `output/perf-tools`. Öffentliche Phasen: `vitals-public-before`, `vitals-public-after`, `vitals-reference-repeat-1`, `vitals-reference-repeat-2`, `vitals-public-standard`. Lokale und öffentliche Messungen nicht direkt vermischen. Keine Builds oder Browserprüfungen parallel zu Benchmarks.

## Erneutes Demo-Deployment

Serverzugriff ausschließlich über AtondixSSH; bei BROKER_UNAVAILABLE installierte App öffnen und erneut anfragen. Abgelehnte/widerrufene Grants nicht umgehen; keine alten IDs wiederverwenden. Nach neuem Grant aktuellen Serverplan lesen.

Die private GitHub-Quelle kann der Deployment-Agent nicht selbst authentifiziert abrufen; Organisationsrichtlinie verbietet Deploy-Keys. Keine persönlichen GitHub-Tokens übertragen. Bewährter Weg: inkrementelles Git-Bundle des exakt geprüften main-Commits, vorhandenen Bare-Mirror aktualisieren, Source-Origin nur für den normalen Site-Service vorübergehend auf Mirror setzen und anschließend wiederherstellen. Helfer liegen lokal ignoriert unter `output/` (u.a. `deploy-vitals.py`, `verify-vitals-release.mjs`, Browser-Runner, `collect-vitals-evidence.mjs`). Erwartete SHAs, Berichtsnamen und eindeutige temporäre Pfade vor Wiederverwendung anpassen. Aktuell erwarteter Remote-Source-HEAD: `1c5c6cc`, nicht b2fbc4f oder d2fe32b. Kein erneutes Deployment für reine Nachweis-Dokumentation notwendig.

Site-ID `cmr9obzl80203v53zgx9hi9bg`; Container `atondix-immonationgmbh`; Source `/var/lib/atondix-sites/sources/immonationgmbh`; vorhandener Mirror `/var/lib/atondix-sites/mirrors/immonationgmbh-d2fe32b.git`. Zuerst saubere Source, tatsächliche SHA und ausschließliche Demo-Domain prüfen. Aktuellen Node-Sicherheitsstand nicht durch Buildcache zurückstufen. Bestehenden Site-Service nutzen; keine Container improvisiert ersetzen und keine fremden Dienste ändern. Eigenes Staging danach gezielt entfernen.

## Noch separat zu erledigen

- Google Business Profile: Eigentümerzugriff für Verifizierung, Pin, Kategorien und Sonderöffnungszeiten. Ein reales Büro in Zirndorf; keine erfundenen Außenstellen oder Bewertungen.
- Hauptdomain-Launch nur nach gesonderter Freigabe: Root/WWW, HTTPS, Weiterleitungen, Indexierungsfreigabe, Demo-Abschaltung und Search Console/Bing prüfen; anschließend reale CWV-/Suchdaten beobachten. Jetzt keine unveröffentlichten Hauptdomain-Seiten zur Indexierung einreichen.
- Mietverwaltung bleibt kein SEO-Ziel. VideoObject nur mit belegter Erstveröffentlichung; Asset-Eigentum ersetzt uploadDate nicht. Bestehende Keyword-Zuordnung und Kannibalisierungsprüfung erhalten.
