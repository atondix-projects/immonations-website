# Fortsetzung Immonation — Performance / Local SEO

> Fortsetzung 14. November: Performance-PR #23 mit vollständiger erfolgreicher CI nach main gemergt (`10a713e0f107e7a35159c011468942fe4b91f2c7`), aber noch nicht deployed. AtondixSSH-Anfrage `APPROVAL_DENIED`; Nutzer wurde um Entscheidung zur erneuten Anfrage gebeten. Nicht umgehen. [Aktueller Bericht](PERFORMANCE-2026-11-14.md). Die folgenden Deployment-Werte beschreiben weiterhin den öffentlichen Stand vom 13. November.

Für die Fortsetzung liegen im eigenen Arbeitsbaum ignoriert `output/immonation-prelaunch-vitals-20261114.bundle` (geprüft; Basis b2fbc4f), `output/deploy-vitals.py` (erwarteter Source-HEAD b2fbc4f), `output/verify-vitals-release.mjs` (neuer Nachweisname), `output/run-public-vitals-validation.mjs` und `output/run-startup-interactions.mjs` bereit. Nach neuer freigegebener SSH-Anfrage zuerst aktuellen Serverplan lesen, Main-CI prüfen, Bundle und Wrapper an eindeutige temporäre Pfade übertragen, nur die Demo mit dem bestehenden Site-Service deployen. Danach alle 276 URLs und alle 15 öffentlichen Lighthouse-Fälle mit DevTools-Drosselung prüfen; öffentliche Kontrollmessung liegt in `performance-vitals-public-before-20261114.json`. Lokale Ergebnisse sind kein öffentlicher Deployment-Nachweis.

## Verbindlicher Stand

- Kunden-Demo: https://immonationgmbh.sites.atondix.de, weiterhin `noindex, nofollow`.
- Unveränderte Hauptdomain: https://www.immonationgmbh.de. Kein Domainwechsel und kein Hauptdomain-Launch ausgeführt.
- Veröffentlichter Anwendungscode: `b2fbc4f610d970e65b31bced61c674e84aad3255`, PRs #21 und #22, jeweils vollständige CI einschließlich 235 Browsertests bestanden. Deployment-Operation `cmwf3l7k30001z6nv9grf4z55` erfolgreich. Node vor/nach dem Deploy 22.23.5.
- Alle 276 kanonischen Inhalte nach dem Deploy online geprüft; Footer-NAP, Schema, Canonicals, Titel, Sitemap, frühes Consent-HTML, OG-Bilder und Mietverwaltung-410 korrekt.
- Messwerte und Grenzen: [PRELAUNCH-RESULT.md](PRELAUNCH-RESULT.md). Die mobile Startseite ist deutlich schneller; tatsächlicher gedrosselter LCP 2,63 s liegt noch knapp über 2,5 s. Layout-/Hydrationsarbeit bleibt ein Optimierungspunkt. Keine pauschale CWV-/INP- oder Ranking-Garantie abgeben.

## Arbeitsumgebung und Schutz bestehender Arbeit

Eigener Arbeitsbaum: `E:/atondix/projekte/immonation-prelaunch-perf`. Der ursprüngliche Arbeitsbaum `E:/atondix/projekte/immonation` enthält umfangreiche fremde, noch uncommittete Änderungen. Diese niemals zurücksetzen, überschreiben oder mit unseren Änderungen pauschal committen. `assets` im eigenen Arbeitsbaum ist eine Junction auf die Originalbibliothek; Originaldateien nicht ändern.

Rohmessungen und isoliertes Lighthouse 13.6.0 liegen ignoriert unter `E:/atondix/projekte/immonation/output/performance` und `output/perf-tools`. Kompakte, nachvollziehbare Ergebnisse stehen in diesem Dokumentationsordner. Lokale und öffentliche Zeitwerte nicht als direkten Vorher-/Nachher-Beweis vermischen (HTTP/1.1 gegenüber HTTP/2). Öffentliche Vergleiche müssen dieselbe Origin, Geräte- und Drosselungseinstellung verwenden. Standard-Lighthouse verwendet Simulation; DevTools-Drosselung misst den gedrosselten Browser direkt.

## Gezielte weitere Arbeit

1. Die lokale Variante ohne globales Serif-Preload wurde geprüft und **verworfen**: LCP 2,14/2,18 s, aber in beiden mobilen Läufen CLS 0,201 statt 0. Die ursprüngliche Konfigurationszeile ist wiederhergestellt, die Variante wurde weder committed noch veröffentlicht. Der stabile veröffentlichte Stand bleibt gültig. Für weitere Arbeit kein experimentelles Framework-Feature einsetzen und keine Inhalte ausblenden, um Messwerte zu verbessern.
2. Falls weiterer Performance-Eingriff sinnvoll ist: zuerst die gespeicherten Traces auswerten. Die Startseite umfasst etwa 3220 Layout-Objekte. Die frühe FCP lässt bereits vorhandene Layoutarbeit in das TBT-Fenster fallen; das größere TBT allein beweist keine neue JavaScript-Regression. Keine Animationen oder Inhalte ohne kausalen Nachweis großflächig umbauen.
3. Google Business Profile benötigt Eigentümerzugriff für Verifizierungsstatus, realen Pin, Kategorien und Sonderöffnungszeiten. Öffentliche Fakten und Kontaktdaten sind konsistent dokumentiert. Keine neuen Ortsbüros, Profile, Bewertungen oder Koordinaten erfinden. Externe Verzeichnisse wurden nicht verändert.
4. Nach separat autorisiertem Hauptdomain-Launch: Root/WWW, HTTPS, alle Weiterleitungen, Indexierung, Sitemap und Search Console prüfen. Reale CWV-/Suchdaten beobachten. Jetzt keine Sitemap mit noch nicht veröffentlichten Hauptdomain-Seiten einreichen und keine Domainumschaltung vornehmen.

## Erneutes Demo-Deployment

Serverzugriff ausschließlich über AtondixSSH; bei `BROKER_UNAVAILABLE` installierte App öffnen und erneut anfragen. Abgelehnte/widerrufene Grants nicht umgehen. Temporäre Grants nur verwenden, wenn sie aktuell aktiv sind; keine alten IDs blind wiederverwenden.

Die private GitHub-Quelle kann der Deployment-Agent nicht selbst authentifiziert abrufen; Deploy-Keys sind durch die Organisationsrichtlinie gesperrt. Keine persönlichen GitHub-Tokens übertragen. Bewährter Weg: ein Git-Bundle des exakt geprüften main-Commits übertragen, den vorhandenen Bare-Mirror aktualisieren, Source-Origin nur für den normalen Site-Service vorübergehend darauf setzen und danach den ursprünglichen HTTPS-Origin wiederherstellen. Vor jedem Schritt Source-SHA, sauberen Arbeitsbaum und ausschließliche Demo-Domain prüfen. Der nächste erwartete Source-SHA ist jetzt `b2fbc4f`, nicht mehr `d2fe32b`.

Site-ID `cmr9obzl80203v53zgx9hi9bg`; Container `atondix-immonationgmbh`; Source `/var/lib/atondix-sites/sources/immonationgmbh`. Serverkontext nach einem neuen Grant erneut lesen. Die zuletzt aktualisierte Node-Laufzeit nicht durch einen veralteten Docker-Buildcache zurückstufen; frische Basis und Runtime vor/nach dem Build vergleichen. Vorhandenen Deploymentdienst nutzen, keinen Container improvisiert ersetzen und keine Datenbank-/fremden Dienste ändern. Beispielhelfer und Nachweisgeneratoren liegen lokal ignoriert unter `output/` des eigenen Arbeitsbaums. Erwartete SHAs und eindeutige temporäre Dateinamen vor Wiederverwendung anpassen.

## Fachliche Entscheidungen erhalten

Mietverwaltung bleibt ausdrücklich kein SEO-Ziel. Die Hauptdomain bleibt unverändert. Alle genutzten Assets sind laut Nutzer Eigentum von Immonation; dies belegt keine unbekannten Erstveröffentlichungsdaten für VideoObject. Die bestehenden Texte möglichst wenig ändern. Keyword-Intentionen und Kannibalisierungszuordnung aus `keyword-map.json` / `launch-keyword-targets.json` erhalten.
