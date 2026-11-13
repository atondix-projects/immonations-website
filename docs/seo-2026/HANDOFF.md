# SEO / AEO / GEO — Arbeitsstand 12. November 2026

**Aktueller Performance-/Local-SEO-Stand:** [PRELAUNCH-RESULT.md](PRELAUNCH-RESULT.md) und [Fortsetzungsbriefing](PRELAUNCH-HANDOFF.md). Release `b2fbc4f` ist auf der noindex-Demo veröffentlicht; die Hauptdomain ist unverändert. Die folgenden Abschnitte dokumentieren frühere Auditphasen.

**Abschluss am 13. November:** Demo erfolgreich deployed und alle 276 URLs online geprüft; Release-Details und verbleibende Launch-/Wartungspunkte stehen im folgenden Ergebnisbericht. Die alten Shell-Fortsetzungsschritte sind erledigt.

**Fortsetzung am 13. November:** Die nachträglich ausdrücklich bestätigte Keyword-Optimierung wurde recherchiert, umgesetzt und erneut geprüft. Maßgeblicher aktueller Ergebnis-/Releasebericht: [LAUNCH-RESULT.md](LAUNCH-RESULT.md). Der folgende Text dokumentiert den ersten technischen Durchlauf; dessen offene Schritte wurden teilweise bereits erledigt.

Projekt: `E:/atondix/projekte/immonation`, Repository `atondix-projects/immonations-website`.
Auftrag: gesamten bestehenden Inhalt prüfen, Keywords/Intents trennen, technische SEO priorisieren, Texte möglichst erhalten. Keine Veröffentlichung des neuen Auftritts auf der Hauptdomain beauftragt. Alle fremden uncommitteten Änderungen an Bewertung, FAQ und Tour erhalten.

**Nutzerpräzisierung am 12. November:** Die aktuelle Demo dient ausschließlich der laufenden Kundenabnahme. Der neue Next.js-Auftritt ersetzt nach Fertigstellung die Altseite und soll danach nur auf Hauptdomain und WWW-Subdomain verfügbar sein. Demo nicht zur Hauptdomain machen, keine SEO-Arbeit mehr in die Altseite investieren. Demo-noindex ist beabsichtigt. Das im Projekt bereits bestätigte kanonische Ziel bleibt `https://www.immonationgmbh.de`; Apex beim Launch entsprechend weiterleiten. Demo-Host nach Abnahme abschalten oder auf die Hauptdomain weiterleiten. Altseiten-Audit ist nur historische Migrationsgrundlage.

## Bestand und Ergebnisse

- Vollständige Keyword-Zuordnung: **276 kanonische URLs**, DE/EN, in `keyword-map.json` und `keyword-map.md`; 13 Überschneidungsgruppen. Das sind 274 gerenderte kanonische URLs und zwei dynamische Angebotsübersichten. Der historische Build enthält 504 lokalisierte HTML-Dateien, davon 282 indexierbare Dateien einschließlich acht kanonisch zusammengefasster Situations-Aliase. Phasen-/Dankeseiten bleiben ausgeschlossen.
- Die online bereitgestellte Vorschau-Sitemap umfasst ebenfalls 276 URLs; jede ist in der Keyword-Map vorhanden. Aktuell keine zusätzlichen onOffice-Objekt-Detailseiten in dieser Sitemap. Keine Zugänge zu Search Console/Rankings vorhanden; Kannibalisierungsrisiken sind aus Intent/Inhalt abgeleitet, keine behaupteten Rankingverluste oder Suchvolumina.
- Nürnberg-Standortseite, regionale Abschlussdaten und Video-Kundenstimmen haben klarere Metatitel in beiden Sprachen. Bestehende Fließtexte/H1 weitgehend erhalten. Doppelte Referenz-Metatitel erhalten das bereits sichtbare Objektmerkmal; englischer deutscher Forchheim-Titel korrigiert.
- Schema: echte gemeinsame Firmenidentität/Logo, RealEstateAgent-Untertyp, falsche Suchfunktion entfernt, Redaktion als Organization, absolute Artikelbilder, keine erfundenen Änderungsdaten. Fremde Google-Ratings nicht als eigenes aggregateRating ausgezeichnet; sichtbare Bewertungen erhalten. Quellen und genaue Entscheidungen: `schema-audit.md`.
- Metadaten: Article-Open-Graph mit echten Publikationsdaten, nur vorhandene Übersetzungen als hreflang, absolute Social-Bilder ohne erfundene Bildmaße, Bildalternativtexte, unbestätigtes X-Handle entfernt, große Vorschauen erlaubt.
- AEO-Dateien und Projektleitfäden präzisiert; keine Garantie durch FAQ oder llms-Dateien. Links gegen Katalog geprüft. Siehe `aeo-audit.md`.
- Skills `seo-audit`, `schema`, `ai-seo` installiert, geprüfter gepinnter Stand, lokale Korrekturen dokumentiert in `skill-research.md`. Ab nächstem Turn verfügbar.

## Online-Bestand und Serveränderung

Die Hauptdomain `https://www.immonationgmbh.de` liefert **die alte Baukasten-Seite**, nicht diesen Next.js-Stand. `live-baseline.json` prüft alle 16 URLs ihrer Sitemap: 15 ohne Meta-Description und JSON-LD, 16 ohne Twitter-Card; H1-Auffälligkeiten sind technische Hinweise, kein isolierter Rankingnachweis. Diese Altseite wurde nicht geändert.

Die Next.js-Vorschau läuft unter `https://immonationgmbh.sites.atondix.de`, Container `atondix-immonationgmbh`, durch Caddy geroutet. AtondixSSH-Zugang nach erneuter ausdrücklicher Nutzerfreigabe erhalten. Keine Secrets ausgelesen, keine App-Deployments/Restarts.

Die Vorschau war indexierbar. **Live behoben:** nur in ihrem Hostblock `X-Robots-Tag: noindex, nofollow` ergänzt, Caddy validiert und neu geladen. DE/EN von außen HTTP 200 plus Header bestätigt; Hauptdomain ohne diesen Header. Beleg: `preview-indexing-verification.json`.

- Serverdatei: `/var/lib/atondix-sites/caddy/sites.caddy`
- Sicherung: `/var/lib/atondix-sites/caddy/sites.caddy.seo-20261112.bak`
- ACHTUNG: Datei wird vom Kundenpanel generiert; eine spätere Neuerzeugung kann die Änderung überschreiben. Dieselbe hostabhängige Regel ist deshalb zusätzlich in `next.config.ts` hinterlegt und wird beim nächsten App-Deployment dauerhaft wirksam. Bis dahin nach Panel-Regenerierung Header erneut prüfen.
- Kein pauschales Wiederherstellen der gesamten Caddy-Sicherung bei späteren Fremdänderungen. Nur den Immonation-Header gezielt zurücknehmen.

## Verifikation

Einzelne Checks vor der Paketstörung: fünf neue Schema-Tests bestanden; 23/24 Metadaten-/Sitemap-/Katalogtests bestanden, ein Quellscan überschritt bei hoher IO-Last sein 5-Sekunden-Limit. Spätere Agent-Tests scheiterten schon beim Import von `next-intl`.

Ursache: `pnpm exec` startete bei inkonsistenten Paket-/Lockständen automatisch eine Installation; deren Abbruch entfernte Paketverknüpfungen. `package.json` wurde nicht geändert. Der ignorierte Lockfile war noch auf Next 16.3.8, während package.json bereits 16.4.5 verlangt. Die geordnete Wiederherstellung mit `pnpm install --ignore-scripts --no-frozen-lockfile` ist abgeschlossen. Sicherung des vorherigen ignorierten Locks: `tmp/seo-lock-before-repair.yaml`.

**Nach der Wiederherstellung erfolgreich:** Typecheck; 424 Tests in 45 Dateien (vollständiger Vertragstestlauf mit zwei Workern und 60 Sekunden IO-Timeout); ESLint und Prettier für alle geänderten ausführbaren SEO-Dateien; `git diff --check`. Next 16.4.5 hat den abschließenden Produktionsbuild erfolgreich beendet und alle 519 Seiten erzeugt. Buildlog: `output/seo-final-build.log` (ignoriertes lokales Artefakt).

Für Wiederholungen lokale Binaries direkt verwenden, nicht `pnpm exec`:

```powershell
.\node_modules\.bin\prettier.cmd --check <nur geänderte SEO-Dateien>
.\node_modules\.bin\tsc.cmd --noEmit
.\node_modules\.bin\vitest.cmd run --maxWorkers=2 --testTimeout=60000
.\node_modules\.bin\next.cmd build
node scripts/generate-chat-corpus.mjs
node scripts/audit-seo.mjs --output docs/seo-2026/final-rendered.json --strict
node scripts/verify-seo-http.mjs
```

`baseline-rendered.json` stammt ausdrücklich aus dem **vorhandenen Build vom 28. Oktober**. `final-rendered.json` stammt aus dem abschließenden neuen Build: 504 lokalisierte HTML-Dateien, keine Fehler in den geprüften Metadaten, Canonicals, hreflang, Social-Bilddateien oder JSON-LD-Parsing; keine doppelten Titel/Beschreibungen und keine ungelösten internen Links. Ein veralteter Blog-Link zur Bewertung wurde auf `/de/bewertung` korrigiert und danach erneut gebaut. Wiederholte H1 für verschiedene Referenzobjekte desselben Typs/Orts sind bewusst erhalten; deren Metatitel sind jetzt eindeutig. Gleiches H1 „Sitemap“ in zwei Sprachen ist unkritisch.

Der generierte serverseitige Chat-Korpus hat alle 276 veröffentlichten Inhalte über HTTP erfolgreich eingelesen, inklusive Inhalts-/Noindex-Prüfung. `http-verification.json` belegt zusätzlich 12 erfolgreiche Produktions-HTTP-Checks: Startseiten und dynamische Angebotsübersichten beider Sprachen, beide OG-Bilder, robots/sitemap, Bewertungsziel und hostabhängige Indexierungsheader. Die Sitemap entspricht exakt der Keyword-Map. Der Hosttest verwendet node:http, da Node 24 fetch den manuell gesetzten Host-Header verwirft (durch lokalen Echo-Server unabhängig reproduziert).

Offizielle Rich Results Tests, Browser-Layout-E2E und GSC-Indexprüfung wurden in dieser SEO-Runde nicht als erledigt ausgegeben. Bestehende fachliche/rechtliche Projekt-TODOs bleiben gültig. Keine Änderungen des neuen SEO-Codes auf die laufende Demo oder Hauptdomain deployed; nur deren oben dokumentierter Demo-Indexierungsheader ist live geändert.

## Nächste Schritte in Reihenfolge

1. Den jetzt lokal geprüften SEO-Stand über den bestehenden Kundenpanel-Deploymentweg auf die Kunden-Demo bringen. Es wurde kein neuer oder improvisierter Container-Deploymentweg eingeführt. Dort Sitemap, Header und exemplarische Rich Results erneut kontrollieren.
2. Vor dem Austausch der Hauptdomain den Launch abstimmen; vorhandene fachliche/rechtliche TODOs gelten weiter. Hauptdomain/WWW auf einheitliches kanonisches Ziel ausrichten; Demo anschließend abschalten oder weiterleiten.
3. Bei Launch offene Alt-URL-Zuordnungen in `docs/seo/weiterleitungen-altseite.csv` klären, Redirects prüfen, GSC/Bing-Sitemaps und exemplarische Rich Results/URL-Inspection durchführen. Kein künstliches Umdatieren der 2026-Marktdaten.
4. Ranking-/Query-Paare nach Veröffentlichung beobachten, bevor weitere Canonicals/Weiterleitungen gesetzt oder Inhalte zusammengelegt werden. Bestehende eigene Suchintentionen erhalten.

Die kanonische Aufgabenliste bleibt `TODO.md`; dieses Dokument ist der Wiederaufnahmestand mit Belegen, keine zweite unabhängige Projektplanung.
