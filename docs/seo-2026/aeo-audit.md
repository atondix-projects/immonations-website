# AEO/GEO-Referenzen und Authoring-Regeln

Stand: 12.11.2026. Geprüft und gezielt geändert: `public/llms.txt`, `public/llms-full.txt`, `docs/seo-aeo-geo-plan.md` sowie ausschließlich SEO/AEO/GEO-Passagen in `AGENTS.md` und `CLAUDE.md`. Keine Keywordmap dupliziert, keine Produktdaten oder Routinglogik verändert.

## Befunde und Änderungen

- Beide Agentenleitfäden bezeichneten FAQ-JSON-LD als „the AEO win“. Ersetzt durch eine überprüfbare Regel: sichtbare echte FAQ und exakt passende Fragen/Antworten im Markup; keine Garantie für Zitierung oder Ranking. Google-FAQ-Rich-Results endeten am 07.05.2026.
- `llms.txt` und `llms-full.txt` als optionale Referenzen eingeordnet. Für Google AI Overviews/AI Mode sind weder diese Dateien noch ein spezielles AI-Schema nötig. Schema.org-Semantik und Google-Featureberechtigung sind getrennt zu prüfen.
- Canonical- und Veröffentlichungsregel konkretisiert: nur aktuelle indexierbare Ziele aufnehmen; keine phased/noindex-Seiten, umgezogenen Pfade oder kanonisch zusammengeführten Kurzfassungen als zusätzliche Inhaltsquellen.
- Im kurzen Index fünf bereits veröffentlichte, belegte Hub-Paare ergänzt: aktive Suchkunden, Wohnfläche/Grundrisse, virtuelle Besichtigung, Downloads und REVIER Magazin. Die angebotenen Leistungen werden dadurch besser auffindbar; keine unbelegten Leistungsversprechen ergänzt.
- Im kurzen Index die direkten Pfadtemplates für ungeprüfte Stadtteilseiten und duplizierende Situations-Kurzseiten entfernt. Der Volltext beschrieb Stadtteilseiten pauschal als veröffentlichte Quellen; nun steht ihr tatsächlicher Status (vorbereitet, noindex, individuelle Prüfung ausstehend) dort.
- Im Volltext auf den aktuellen Index und den Quellenstand veränderlicher Angaben verwiesen; fehlenden vorhandenen Wohnflächen-Einstieg ergänzt.
- Im SEO-Plan den veralteten Registry-Pfad korrigiert. Die ursprünglichen Zieltabellen sind ausdrücklich als Planungsstand gekennzeichnet; `pathnames.ts`, Routenkatalog und `listIndexableRoutes()` sind die aktuelle URL-/Publikationsautorität. Historische Keywordziele wurden nicht großflächig umgeschrieben.

## Validierung

Die TypeScript-Quelldateien wurden für die read-only Prüfung im Speicher transpiliert und der tatsächliche `ROUTE_CATALOG` einschließlich `getCanonicalTarget()` ausgewertet. Kein Hilfscode in der Anwendung abgelegt.

- Vor Änderung: 143 konkrete absolute lokalisierte Links im kurzen Index, keine nicht freigegebenen oder fremdkanonischen Katalogziele.
- Nach Änderung: 155 unterschiedliche konkrete lokalisierte Pfade im kurzen Index einschließlich Strukturhinweisen; keine unbekannten, phased/noindex- oder fremdkanonischen Ziele.
- Volltext: 93 konkrete lokale Pfade nach Ausschluss des externen Pateka-Quelllinks; Katalogziele sind veröffentlicht und indexierbar. Die vier News-Pfade sind zusätzlich anhand vorhandener bilingualer MDX-Dateien bestätigt. Pfadtemplates sind nicht als konkrete URLs gewertet.
- Diese Prüfung belegt Konsistenz zum aktuellen Repository, nicht den Live-Deploymentstand oder die aktuelle Erreichbarkeit externer Quellen. Unternehmenszahlen und juristische Zusammenfassungen im bestehenden Volltext wurden nicht neu fachlich geprüft.
- Bestehende Contracts mit direktem `node node_modules/vitest/vitest.mjs run … --maxWorkers=1 --pool=threads`: 2 Dateien bestanden (Local Sales und Routenkatalog), 19 Tests bestanden. Guides, Google Rating und Andreas-PDF konnten wegen fehlender Auflösung von `next-intl` bzw. `next-intl/routing` nicht importiert werden (3 fehlgeschlagene Suites, 0 ausgeführte Tests darin). Die abschließende Prüfung erfolgt im konsolidierten Hauptlauf. Ein vorheriger `pnpm exec`-Aufruf begann unerwartet eine Paketauflösung und wurde abgebrochen; `package.json` und `pnpm-lock.yaml` blieben unverändert.

## Primärquellen

- [Google AI features](https://developers.google.com/search/docs/appearance/ai-features): SEO-Grundlagen gelten weiterhin; keine zusätzlichen technischen Anforderungen für die AI-Features.
- [Google-Dokumentationsänderungen](https://developers.google.com/search/updates): Ende der FAQ-Rich-Results am 07.05.2026 und Klarstellung im Juni 2026, dass llms.txt Google-Sichtbarkeit und Rankings nicht beeinflusst.
- [Google Structured Data Gallery](https://developers.google.com/search/docs/appearance/structured-data/search-gallery): aktuelle Google-Features getrennt von allgemeiner Schema.org-Gültigkeit prüfen.
