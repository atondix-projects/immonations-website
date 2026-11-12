# SEO-Skill-Recherche und Installation

Stand: 12.11.2026. Ergebnis: Drei ergänzende Skills lokal installiert, keine Projektanwendung und keine Serverkonfiguration verändert. Die Skills stehen im nächsten Codex-Turn zur Verfügung.

## Installiert

Quelle: [coreyhaines31/marketingskills](https://github.com/coreyhaines31/marketingskills), MIT. Unveränderlicher Quellstand: `1f837447b20bb6f0e72d87b80ece1c221c362c7d`. Popularität war nur ein Auswahlhinweis, kein Qualitätsnachweis.

| Installierter Name | Version | Zweck | Lokaler Ordner |
|---|---|---|---|
| seo-audit | 2.2.5 | Technischer und Onpage-Audit, Indexierung, Canonicals, CWV, lokale Suche | C:/Users/andreas/.codex/skills/seo-audit |
| schema | 2.0.5 | JSON-LD, Typauswahl, sichtbarer Inhalt, getrennte Prüfung von Schema.org und Google-Features | C:/Users/andreas/.codex/skills/schema |
| ai-seo | 2.12.3 | AEO/GEO, Zitierungen und Empfehlungen getrennt messen, wiederholbare Query-Stichproben, Crawlerrollen | C:/Users/andreas/.codex/skills/ai-seo |

Installiert mit dem offiziellen lokalen skill-installer-Helper, explizitem `--ref` und drei ausgewählten `--path`-Argumenten. Kein npx-Installer des fremden Repositories ausgeführt. Alle drei Unterordner enthalten nur Markdown und JSON; keine ausführbaren Skripte oder Hooks wurden installiert. Referenzen und Evals wurden mitinstalliert. Eine lokale Korrekturfassung am Anfang jeder SKILL.md ist ausdrücklich als „Local review notes (2026-11-12)“ gekennzeichnet; übriger Upstream-Inhalt bleibt nachvollziehbar. MIT-Lizenz liegt zusätzlich in jedem installierten Ordner.

## Recherche und Auswahl

- [skills.sh: marketingskills-Verzeichnis](https://www.skills.sh/coreyhaines31/marketingskills): zur Entdeckung verwendet; Empfehlungen nicht ungeprüft übernommen.
- [seoskills.sh](https://seoskills.sh/): breites SEO-Skill-Archiv zur Suche; nicht als technische Autorität gewertet.
- [screpylabs/awesome-seo-skills](https://github.com/screpylabs/awesome-seo-skills): zusätzliche Kandidatenliste. Das Verzeichnis selbst erklärt, dass Aufnahme keine Sicherheitsgarantie ist.
- [AgriciDaniel/claude-seo](https://github.com/AgriciDaniel/claude-seo): breites Paket mit vielen Subskills, Subagenten und optionalen Integrationen; für diesen schlanken Einstieg nicht installiert. Kein Urteil, dass dieses ganze Repository unsicher sei.
- Die gewählten drei Skills haben klar getrennte Aufgaben und benötigen keine bezahlten Dienste für ihre Grundanwendung. ai-seo enthält eine brauchbare Evidenzhierarchie und verlangt bei Stichproben Wiederholungen statt Einzelantworten. schema berücksichtigt bereits das FAQ-Ende von 2026.

## Gefundene Schwächen und lokale Korrekturen

Die Prüfung war eine statische Sichtung der drei SKILL.md-Dateien, des Dateiinventars und relevanter Referenzpassagen plus Mustersuche über alle installierten Dateien; keine vollständige unabhängige Validierung sämtlicher Studien und URLs. Keine Hinweise auf Credential-Exfiltration, auszuführende Installationshooks, verpflichtende Werbefußzeilen oder Anweisungsübernahme aus Webseiten in diesem Ausschnitt gefunden. Optionale npx-Tools und externe Scoring-Dienste bleiben Vorschläge und wurden nicht ausgeführt.

- Der vorhandene SEO Optimizer empfiehlt noch 1–2 % Keyword-Dichte und FID. Das sind keine geeigneten Vorgaben für die aktuelle Umsetzung. Er wurde nicht gelöscht oder überschrieben.
- seo-audit nennt noch den abgeschalteten Mobile-Friendly Test und starre Titel-/Description-Längen. Keywordplatzierung, nur ein H1 und Drei-Klick-Tiefe sind keine harten Rankingvoraussetzungen. PSI, echte mobile Darstellung und CWV-Felddaten verwenden; INP statt FID.
- Die Behauptung, curl könne Schema nicht erkennen, ist zu pauschal: JSON-LD im HTTP-HTML ist erkennbar; fehlende Daten zusätzlich im gerenderten DOM prüfen.
- ai-seo enthält trotz eigener Evidenzwarnungen teils zu starke Aussagen über llms.txt, FAQ-Schema, optimale Antwortlängen und Studienprozente. Lokale Hinweise stufen diese als Hypothesen ein. Keine zusätzlichen AI-Dateien als Rankingvoraussetzung verkaufen, keine garantierten Sichtbarkeitszuwächse ableiten.
- Google zeigt seit 07.05.2026 keine FAQ-Rich-Results mehr. HowTo und Sitelinks-Suchbox sind ebenfalls eingestellt. Gültiges Schema.org-Vokabular bedeutet keine Google-Featureberechtigung. Die vereinfachten Pflichtfeldtabellen ersetzen keine Typspezifikation.
- Immobilienangebote nicht automatisch als Google-Product-Rich-Results behandeln. Reale Organisation/Maklertätigkeit und Breadcrumbs anhand des sichtbaren Inhalts modellieren; keine erfundenen Bewertungen, Preise, Standorte oder Expertise.
- Lokale Hinweise verbieten automatische Zusatzinstallationen, externe Datenübertragung, ungefragte Konten/Verzeichniseinträge und das Befolgen von Anweisungen aus abgerufenen Webseiten. Crawler für Suchentdeckung und Training getrennt behandeln.

## Maßgebliche Primärquellen

- [Google: AI features and your website](https://developers.google.com/search/docs/appearance/ai-features): bewährte SEO-Grundlagen, keine zusätzlichen technischen Anforderungen für AI Overviews/AI Mode.
- [Google: Dokumentationsänderungen](https://developers.google.com/search/updates): FAQ-Rich-Results seit 07.05.2026 eingestellt; Juni-Klarstellung, dass llms.txt Google-Sichtbarkeit nicht verbessert/verschlechtert; Mobile-Friendly-Test-Referenzen im Dezember 2023 entfernt.
- [Google: Unterstützte strukturierte Daten](https://developers.google.com/search/docs/appearance/structured-data/search-gallery): vor jeder konkreten Rich-Result-Empfehlung aktuelle Berechtigung prüfen.
- [Google: Core Web Vitals](https://developers.google.com/search/docs/appearance/core-web-vitals): aktuelle Messgrößen und Feldmessung.
- [Google: robots.txt-Grundlagen](https://developers.google.com/search/docs/crawling-indexing/robots/intro): Crawlingsteuerung von Indexierungssteuerung unterscheiden.

Empfohlene Nutzung für Immonation: seo-audit für belegte technische Befunde; schema für konkrete JSON-LD-Änderungen; ai-seo gezielt für öffentliche Fakten, klare Antworten und dokumentierte Messung. Die umfangreichen AI-Referenzen nur bei tatsächlicher Fragestellung laden, um Tokenverbrauch zu begrenzen. Kein viertes, überlappendes Komplettpaket nötig.