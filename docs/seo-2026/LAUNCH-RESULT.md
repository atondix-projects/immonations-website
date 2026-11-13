# Initial-Launch SEO — 13. November 2026

Nachträgliche Performance-/Local-SEO-Verbesserungen und aktuelle Messwerte: [PRELAUNCH-RESULT.md](PRELAUNCH-RESULT.md). Dieser Bericht bleibt der Nachweis der Keyword-/Schema-Grundüberarbeitung.

**Abgeschlossen:** Keyword- und technische Änderungen sind committed, nach main gemergt, auf der Demo deployed und online geprüft. Der Hauptdomain-Launch bleibt gesondert. Aktuelle Release-Belege stehen unten.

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
- ESLint und Formatprüfung der geänderten Dateien bestanden. Die CI des isolierten Commits bestand mit 404 Tests (ohne gitignorierte Assets) und 235 Browser-Tests; fremde Bewertungs-/Tour-Änderungen sind nicht Teil des Releases.

Belege: `final-rendered.summary.json`, `http-verification.json`, `keyword-map.json`, `launch-keyword-targets.json`, `launch-keyword-copy-edits.json`, `legacy-keyword-coverage.json`, `independent-launch-review.md`. Die großen Roh-HTML-Auditdatensätze sind reproduzierbare, gitignorierte lokale Dateien; Build-/Testlogs liegen unter `output/`.

## Abnahmegrenzen und spätere Arbeit

Die Keyword- und technische Vorbereitung des bestehenden Inhalts ist damit anhand der vorhandenen Quellen umgesetzt. Rankings, Traffic, AI-Zitate oder eine Bewertung „sehr gut“ durch Suchmaschinen sind nicht garantiert. Forchheim-Stadthub und weitere örtliche Kombinationen bleiben mögliche spätere Erweiterungen mit eigenem belegtem Inhalt, keine Voraussetzung, um die bereits vorhandenen Inhalte zu optimieren.

Die neue Demo-Ausgabe ist online geprüft und bleibt auf noindex. Die tatsächliche Rich-Results-Berechtigung im offiziellen Test gehört zur späteren Launch-Abnahme; lokale Schema- und Richtlinienprüfungen ersetzen keine Suchmaschinen-Freigabe. Beim später gesondert freizugebenden Launch auf Hauptdomain/WWW: konsistentes kanonisches Ziel, Domain-Redirects, offene Alt-Archiventscheidungen (Neubauprojekt/Partner), Sitemap-Einreichung und URL Inspection. Nach Livegang verfügbare Suchanfragen und Landingpages beobachten und anhand echter Daten nachjustieren. Belege zur Erstveröffentlichung der acht Videos nachreichen, bevor deren VideoObject wieder aktiviert wird.

## Release — abgeschlossen

- [PR #19](https://github.com/atondix-projects/immonations-website/pull/19) gemergt; geprüfter und tatsächlich deployter Code-Commit: `d2fe32b512ccf251d71700d44bf0808c62df9ab3`.
- [CI-Run 43333708131](https://github.com/atondix-projects/immonations-website/actions/runs/43333708131): Format, Lint, Typen, 404 Tests und 235 Browser-Tests erfolgreich. Lokal 426 Tests einschließlich der Quellassets.
- Regulärer Demo-Redeploy `cmwe83n7y0001oxe2f0lskfqq`: SUCCESS. Site `cmr9obzl80203v53zgx9hi9bg`, Status RUNNING, lastDeployCommitSha stimmt exakt.
- [Demo](https://immonationgmbh.sites.atondix.de/de) am 13.11.2026 online vollständig geprüft: alle 276 kanonischen Inhalts-URLs HTTP 200 mit korrektem Titel, Canonical, JSON-LD und noindex; Sitemap exakt gleich der Keyword-Map; entfernte Mietverwaltung 410; beide OG-Bilder erreichbar. Beleg: `deployed-verification.json`.
- Ausschließlich Demo-Domain am Projekt registriert. Hauptdomain/WWW und DNS wurden nicht umgestellt.
- Die vorher offenen Bewertungs-/Tour-Änderungen und später hinzugekommene fremde Bild-/Layout-Arbeit blieben außerhalb dieses Releases und unangetastet.

### Deployment-Wartung

Der erste Versuch scheiterte am privaten GitHub-Clone ohne Serverauthentifizierung. Ein verifiziertes Git-Bundle des geprüften Commits wurde ausschließlich über AtondixSSH bereitgestellt; der normale Kundenpanel-Deploymentdienst baute daraus den Source-Checkout und ersetzte den Container. Es wurde kein manueller Container-Deploy eingeführt. Der Source-Origin wurde nach Erfolg wieder auf die echte GitHub-URL zurückgesetzt und der Source-SHA geprüft. Es wird nicht unbemerkt aus einem alten Offline-Mirror weiterdeployt.

Die Repository-Richtlinie deaktiviert Deploy-Keys (GitHub API 422). Sie wurde nicht umgangen oder geändert. Ein unregistrierter Testschlüssel wurde vollständig entfernt; persönliche GitHub-Tokens wurden weder übertragen noch dauerhaft hinterlegt. Für künftige unbeaufsichtigte Deployments braucht der bestehende Dienst eine von der Organisation erlaubte Repository-Authentifizierung, etwa eine GitHub App. Bis dahin ist die dokumentierte Bundle-Übergabe eine explizite Ausnahme, kein automatisches Aktualisieren des Mirrors.

Die ursprünglichen fehlgeschlagenen Schritte und temporären Shell-Sessions sind erledigt; nicht erneut aus dem alten Handoff ausführen. Nächster fachlicher Schritt ist die gesonderte Hauptdomain-Launch-Abnahme und spätere Beobachtung anhand echter Suchdaten.
