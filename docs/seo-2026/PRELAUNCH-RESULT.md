# Performance und Local SEO — Abschlussstand 13. November 2026

> Historischer Vergleichsbericht. Die ergänzende Performance-Optimierung wurde am 14. November mit PR #23 veröffentlicht; verbindlicher aktueller Stand: [Performance-Nachtrag](PERFORMANCE-2026-11-14.md). Die hier genannten offenen LCP-Werte beziehen sich auf den vorherigen Release.

Implementiert, geprüft, nach main gemergt und auf der Kunden-Demo veröffentlicht: Commit `b2fbc4f610d970e65b31bced61c674e84aad3255`. Die Hauptdomain bleibt unverändert; die Demo bleibt noindex.

## Ergebnis

| Mobile Startseite, Median aus drei Läufen auf derselben Demo | Vorher | Nachher |
| --- | ---: | ---: |
| Lighthouse-Performance, Standard-Simulation | 74 | 97 |
| LCP, Standard-Simulation | 6,04 s | 1,77 s |
| LCP, tatsächlich gedrosselter Browser | 7,39 s | 2,63 s |
| Übertragene Daten, gedrosselter Browser | 1,149 MB | 0,742 MB |
| CLS, gedrosselter Browser | 0,0034 | 0,0000 |

Die Datenmenge sinkt um **35,4 %**. Auf der veröffentlichten Version wurden 15 repräsentative Standard-Lighthouse-Fälle und fünf zusätzliche gedrosselte Fälle geprüft. Die beiden Messmethoden sind getrennt dokumentiert. Alle 276 kanonischen Inhalts-URLs bestehen die erneute Online-Prüfung einschließlich Titel, Canonicals, Sitemap, Schema, Büroangaben und frühem Consent-HTML. Die früheren Mietverwaltungs-URLs bleiben 410; Social-Bilder sind erreichbar.

Zwei zusätzliche Desktop-Wiederholungen erreichen 99/100 Punkte und jeweils CLS 0,00038. Der erste Desktop-Lauf mit CLS 0,08665 bleibt im Messprotokoll enthalten; sämtliche veröffentlichten Stichproben bleiben unter 0,1. Die veröffentlichte Version wurde außerdem unter gedrosseltem Netz und 4-fach verlangsamter CPU bedient: DE/EN-Klicks 56–88 ms, keine Laufzeitfehler, einzelne Tastaturereignisse bis 272 ms. Die begrenzten Labordaten ersetzen keine Feldmessung.

Ein abschließender lokaler Versuch ohne Serif-Preload wurde verworfen: Der LCP sinkt zwar auf 2,14/2,18 s, der CLS steigt in beiden mobilen Läufen auf 0,201. Die stabile Schriftpriorisierung bleibt erhalten; die Variante wurde nicht veröffentlicht. Damit ist auch der verbleibende Zielkonflikt messtechnisch dokumentiert.

## Grenzen und noch offene Aufgaben

- **Keine vollständige CWV-Freigabe:** Der tatsächlich gedrosselte mobile LCP liegt mit 2,63 s knapp oberhalb des Zielwerts 2,5 s; das Referenzbeispiel liegt bei 2,89 s. Die Werte sind deutlich besser, aber die strengere Messung ist nicht durchgehend grün.
- Die lange Startseite enthält weiterhin relevante Layout-/Hydrationsarbeit. Gedrosseltes TBT streut stark; sein Messfenster beginnt nach der früheren ersten Darstellung ebenfalls früher. Die unabhängige Trace-Prüfung findet im gleichen Zeitfenster etwa 1995 ms blockierende Arbeit vor und 2004 ms nach der Änderung. Das belegt keinen vergleichbaren neuen JavaScript-Rückschritt, beseitigt aber die bestehende Arbeit nicht. Nicht behaupten, alle Performance-Aufgaben oder INP seien vollständig erledigt.
- Lokale Interaktionstests mit 4-fach verlangsamter CPU und kaltem, gedrosseltem Netz: Klicks 80–96 ms; ein englisches Escape-Keyup erreicht 256 ms. Das sind begrenzte Labordaten, keine Felddaten. Echte LCP-/INP-/CLS-Werte nach dem Livegang über Search Console/CrUX bzw. eine ausdrücklich eingerichtete datensparsame Messung beobachten.
- Local SEO: ein reales Büro in Zirndorf, konsistente sichtbare Kontaktdaten und Öffnungszeiten sowie das vorhandene Google-Profil in den strukturierten Daten. Keine erfundenen Außenstellen, Koordinaten oder Bewertungen. Eigentümerzugang zu Google Business Profile ist für Verifizierung, Kartenpin, Kategorien und Sonderöffnungszeiten erforderlich. Es wurden keine externen Profile verändert.
- Hauptdomain-Launch, Root/WWW-Weiterleitung, Abschalten der Demo, Freigabe der Indexierung und Search-Console-Prüfung erst im separat autorisierten Livegang ausführen.

## Nachweise

- [Implementierung, Messmethodik und Trace-Auswertung](performance-prelaunch.md)
- [Deployment-Beleg](prelaunch-deployment-receipt.json), [276 geprüfte URLs](prelaunch-deployed-verification.json)
- [Standard vorher](performance-baseline.json), [Standard nachher](performance-after.json)
- [Gedrosselt vorher](performance-baseline-devtools.json), [gedrosselt nachher](performance-after-devtools.json)
- [Browser-/Consent-Prüfung](prelaunch-browser-verification.json), [statischer SEO-Audit](prelaunch-source-audit.json)
- [Local-SEO-Fakten und Kontoprüfungen](local-seo-prelaunch.md), [Asset-Bestätigung](../source-material/asset-ownership-confirmation.md)

Release-CI für beide PRs bestand jeweils alle 235 Browserprüfungen, Format, Lint, Typen, Vertragstests und Produktionsbuild. Lokal bestanden 420 Vertragstests; CI lässt die beiden nur lokal verfügbaren Asset-Suiten aus. Alle 521 Routen/Endpunkte und 276 öffentlichen Chat-Dokumente wurden erzeugt. Node blieb vor/nach dem Deployment bei 22.23.5. Der ursprüngliche GitHub-Origin ist wiederhergestellt; private Repository-Inhalte wurden über ein geprüftes Git-Bundle an den bestehenden Deploymentdienst übergeben. Für spätere Deployments ist weiterhin dieser dokumentierte Weg oder eine freigegebene Repository-Authentifizierung nötig. Keine persönlichen GitHub-Tokens übertragen.
