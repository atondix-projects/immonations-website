# Outstanding work

## Analytics und Betrieb · 25. Dezember 2026

- [x] Betriebsdateien mit der Produktion verglichen. Die Website prüft die Messkonfiguration
  und unterscheidet deaktivierten Versand von einem gemeinsam genutzten Postfach.
  Siehe [Betriebsanleitung](docs/operations/release-runbook.md#4-überwachung-und-alarm).
- [ ] Am **2. Januar 2027 ab 14:58 Uhr MEZ** die ersten 30 Tage seit Aktivierung am
  3. Dezember um 14:58 Uhr auswerten. Umami-Besuche, Einstiegsseiten, Quellen,
  Kampagnen, Formulararten und Kontaktklicks mit aggregierten onOffice-Anfragen und
  organischen Klicks der Search Console vergleichen. Für den Vergleich mit Tagesdaten
  nur gemeinsame vollständige Tage ausweisen, abweichende Zeitzonen und nachlaufende
  Daten kennzeichnen. Anteil der Besuche mit bestätigter Anfrage und absolute Zahlen
  angeben. Ergebnisse intern halten.
- [ ] In Cockpit einen kundenspezifischen Export mit serverseitiger Berechtigungsprüfung,
  Ablauf der Downloads und Tests zur Mandantentrennung planen.
- [ ] Nach zwei Wochen prüfen, ob die Warnschwellen von 24 und 48 Stunden zur
  tatsächlichen Messhäufigkeit passen. Wiederherstellung der Sicherung in einer
  isolierten Datenbank regelmäßig nachweisen.

### Datenschutz · Umsetzung vom 25. Dezember 2026

- [x] [ProvenExpert, Ziffern 3.5 und 4.3–4.7](https://www.provenexpert.com/de-de/nutzungsbedingungen/)
  geprüft. Profillink ohne externe Bildanfrage, unverändertes Originalsiegel erst nach
  Freigabe externer Medien im aktualisierten Dialog. Frühere Einwilligungen erweitern
  den Empfängerkreis nicht automatisch.
- [x] [onOffice, § 7 und § 9](https://onoffice.com/immobiliensoftware/nutzungsbedingungen/)
  und [API für veröffentlichte Bilder](https://apidoc.onoffice.de/actions/informationen-abfragen/auf-homepage-veroeffentlichte-objektbilder/)
  geprüft. Ausschließlich freigegebene Fotos über die eigene Domain ausliefern.
  Der Server prüft die Veröffentlichung gegen die bis zu 60 Sekunden alte Angebotsliste.
  Bei veralteten Ersatzdaten liefert er keine Fotos aus. Keine dauerhaften Bildkopien.
- [x] Tour-Zustand nur im Arbeitsspeicher. Entwurf ab Bearbeitung, ohne Kontaktfelder.
  Sprachpräferenz nur nach Sprachwechsel und bis zum Ende der Browsersitzung speichern.
  Datenschutzerklärungen und Medienhinweise in Deutsch und Englisch angepasst.
- [x] HTTP, HTTPS, www und Hauptdomain auf Zieladresse, Pfade, Parameter und
  Fehlerseiten geprüft. HTTP ohne www nutzt zwei permanente Weiterleitungen bis
  zur www-Adresse. Auf der Startseite folgt die sprachabhängige Weiterleitung.
- [ ] Bei einer Änderung der zentralen Domainverwaltung die HTTP-Weiterleitung
  für die Hauptdomain direkt auf HTTPS mit www zusammenfassen. Sprachwahl erhalten.

## SEO-Fixliste vom 23. Dezember 2026

Ausgangslage für die Freigabe. Der Live-Crawl bestätigt 312 indexierbare Sitemap-URLs mit HTTP 200,
passenden Canonicals und Sprachalternativen. Der Google-Sammelbericht vom 18. Dezember enthält nach
Abgleich mit der heutigen Sitemap 212 indexierte URLs, 97 mit „Gefunden – zurzeit nicht indexiert“
und `/de/marktdaten` mit „Gecrawlt – zurzeit nicht indexiert“. Weiherhof und St. Johannis fehlten in
diesem Bericht, sind laut neuerer Einzelprüfung aber indexiert. Zirndorf und das deutsche
Gründerprofil sind ebenfalls indexiert.
[Sitemap-Bericht](https://search.google.com/search-console/index?resource_id=sc-domain%3Aimmonationgmbh.de&pages=SITEMAP&sitemap=https%3A%2F%2Fwww.immonationgmbh.de%2Fsitemap.xml)

PR #63 wurde am 23. Dezember 2026 um 17:36 UTC auf dem Commit `9f8bf1b` bereitgestellt.
Der Produktionscrawl bestätigte 312 Sitemap-URLs und 194 weitere interne Linkziele mit HTTP 200.
Alle 14 Smoke-Checks bestanden. Die frühere Demo-Domain leitet mit HTTP 301 auf `/de` um.
Die Search Console meldete am 24. Dezember einen erfolgreichen Sitemap-Abruf mit 312 erkannten
URLs. Der am 24. Dezember geprüfte Sammelbericht hat den Datenstand 21. Dezember. Der Sitemap-Filter
zeigt 224 indexierte URLs und 94 mit „Gefunden – zurzeit nicht indexiert“. Google meldet dort
keinen Ausschluss durch `noindex`. Der Datenstand liegt vor den Releases vom 23. und 24. Dezember.
[PR #63](https://github.com/atondix-projects/immonations-website/pull/63)

PR #65 wurde am 24. Dezember 2026 um 09:43 UTC auf Commit `02016f2` bereitgestellt. Live:
312 Sitemap-URLs und 14 bestandene Smoke-Checks. Die neuen Referenzlinks für Forchheim und
Schwabach funktionieren in beiden Sprachen in beide Richtungen. Die geprüften Quell- und Zielseiten
liefern HTTP 200, stehen in der Sitemap und haben einen Canonical auf die eigene URL.
[PR #65](https://github.com/atondix-projects/immonations-website/pull/65)

PR #66 wurde am 24. Dezember 2026 um 14:51 UTC auf Commit `c09fbd1` bereitgestellt.
Beide Umzugsratgeber verlinken im Hauptinhalt auf „Haus verkaufen Erlangen“ in ihrer Sprache.
Die vier Quell- und Zielseiten antworten mit HTTP 200 und sind indexierbar. Die Sitemap enthält
312 URLs. Alle 14 Produktions-Smoke-Checks bestanden.
[PR #66](https://github.com/atondix-projects/immonations-website/pull/66)

### Batch 1 · Interne Routen, Weiterleitungen und Fehlerseiten

- [x] Die SEO-Prüfseite unter `/seo`, `/de/seo` und `/en/seo` aus der laufenden Website nehmen.
  `/seo` leitet auf `/de/seo` weiter. Beide lokalisierten URLs liefern 404 und fehlen in der
  Sitemap. Bestehende Cockpit-Inhalts-IDs bleiben reserviert.
- [x] Alle fünf domainweiten `noindex`-Beispiele im aktualisierten Google-Bericht einzeln geprüft.
  Sie gehören zur entfernten SEO-Prüfseite oder zur damals zurückgestellten Schwabacher Grundstücksseite
  samt Alias-URLs. Die kanonischen Grundstücksseiten sind seit Batch 6 freigegeben.
  [Google-Bericht zu noindex](https://search.google.com/search-console/index/drilldown?resource_id=sc-domain%3Aimmonationgmbh.de&item_key=CAMYCCAC)
- [x] Fehlende Stadt- und Objektart-URLs in beiden Sprachen als lesbare 404 bereits im ersten HTML
  ausliefern. Status 404, `noindex` und kein Canonical zur Startseite prüfen. Die globale
  zweisprachige 404 und gültige Routen mitprüfen.
  [Next.js-Randfall bei dynamischen 404](https://github.com/vercel/next.js/issues/99287)
- [x] Die fünf 404-Fälle im Google-Bericht und die alten Exposés mit der Produktion abgeglichen.
  Die Beispiele sind `/$`, `/&`, die abgeschirmte Mail-Vorschau und zwei Embed-Pfade auf der
  falschen Domain. Acht frühere DE-/EN-Exposé-URLs liefern aktuell 404. Unter den geprüften
  internen Linkzielen aktiver Sitemap-Seiten war kein defektes Ziel.
- [ ] Beim nächsten Google-Abruf prüfen, ob das Impressum aus den Suchergebnissen fällt.
  `/de/impressum` und `/en/imprint` bleiben im Footer erreichbar und tragen `noindex, follow`.
  Am 23. Dezember war das deutsche Impressum laut Einzelprüfung noch indexiert. Der gespeicherte
  Crawl vom 1. Dezember meldete noch „Indexierung zulässig“. Das englische Impressum war
  nicht indexiert. Am 24. Dezember bestätigte der Google-Live-Test das aktuelle `noindex` für das
  deutsche Impressum. Der gespeicherte Crawl blieb vom 1. Dezember. Die Mail-Vorschau bleibt in
  Produktion 404, die zwölf Formularbestätigungen bleiben bei `noindex`.
  [Prüfung DE](https://search.google.com/search-console/inspect?resource_id=sc-domain%3Aimmonationgmbh.de&id=9BJulgcgiMqSZBpKp-lA-g)
  · [Prüfung EN](https://search.google.com/search-console/inspect?resource_id=sc-domain%3Aimmonationgmbh.de&id=k4zfSa9p8R2lVZN5i-GJmg)

### Batch 2 · Stadtteile und lokale Landingpages

- [x] Die aus der Katalogreihenfolge abgeleiteten Nachbarschaftsangaben aus den Stadtteiltexten
  entfernen. Die neun betroffenen indexierbaren Seiten und die englischen Entwürfe mitprüfen.
- [x] Zabo und Zerzabelshof zusammenführen. Die alten deutschen und englischen Zabo-Pfade leiten
  direkt weiter. Stadtteilkatalog und Suchkundenprofil verwenden Zerzabelshof.
  [Stadt Nürnberg, Quartiersanalyse](https://www.nuernberg.de/imperia/md/seniorenamt/dokumente/fachliche_informationen/05_berichte_zur_quartiersarbeit_sozialraumanalyse_moegeldorf_zabo.pdf#page=8)
- [x] Auf Langwassers Stadtteilseite die vorhandenen Nord- und Süd-Preisspannen je Objektart
  eindeutig beschriften. Stichproben und Beträge mit dem Preisatlas abgleichen.
- [x] Passende veröffentlichte Zirndorfer Referenzen verlinken im Ortshinweis auf die Stadtseite.
  Der Bodenrichtwert-Ratgeber verlinkt in beiden Sprachen auf die Grundstücksseiten für
  Zirndorf, Nürnberg und Fürth.
- [ ] Für „immobilienmakler zirndorf“ die Impressionen und Klicks je Zielseite nach dem
  Rollout erneut vergleichen. Ausgangswert bis 21. Dezember sind 11 von 12 Klicks auf
  Startseiten-URLs und einer auf die Stadtseite. Die kanonische Stadtseite war bei der
  URL-Prüfung am 23. Dezember indexiert. Weitere Direktlinks aus Artikeln ergänzen, wenn sie
  eine konkrete Frage zur Stadt vertiefen.
  [Google-Prüfung der Stadtseite](https://search.google.com/search-console/inspect?resource_id=sc-domain%3Aimmonationgmbh.de&id=CvvHs5Yn6m_HJy2es3undw)
- [x] „Wohnung verkaufen Nürnberg“ und „Haus verkaufen Fürth“ am 23. Dezember per
  URL-Prüfung als indexiert bestätigt.
  [Prüfung Nürnberg](https://search.google.com/search-console/inspect?resource_id=sc-domain%3Aimmonationgmbh.de&id=lEmTGdsJs05-S0FN0usfiw)
  · [Prüfung Fürth](https://search.google.com/search-console/inspect?resource_id=sc-domain%3Aimmonationgmbh.de&id=18MY9bSiFRkojKldFyXzNw)
- [x] Die drei priorisierten Grundstücksseiten am 23. Dezember einzeln abgeglichen und zur
  Indexierung eingereicht. Vor der Einreichung meldete Google für Zirndorf und Nürnberg „URL ist
  Google nicht bekannt“, für Fürth „Gefunden – zurzeit nicht indexiert“. Google bestätigte für
  alle drei die Aufnahme in die Crawling-Warteschlange.
  [Prüfung Zirndorf](https://search.google.com/search-console/inspect?resource_id=sc-domain%3Aimmonationgmbh.de&id=6LLCQGuSnEW7Eafca7diYw)
  · [Prüfung Nürnberg](https://search.google.com/search-console/inspect?resource_id=sc-domain%3Aimmonationgmbh.de&id=WOi6yrXgy4pXXxnyrEMmTg)
  · [Prüfung Fürth](https://search.google.com/search-console/inspect?resource_id=sc-domain%3Aimmonationgmbh.de&id=8l66uXRCosD7idPtKrJkew)
- [x] Die drei Grundstücksseiten am 24. Dezember erneut geprüft. Google hat alle drei nach den
  Anträgen indexiert. Der letzte Abruf war für Fürth am 23. Dezember und für Zirndorf und Nürnberg
  am 24. Dezember.
  [Google-Prüfung Zirndorf](https://search.google.com/search-console/inspect?resource_id=sc-domain%3Aimmonationgmbh.de&id=k3LFQ55RAGcbtznX_OKbSA)
  · [Google-Prüfung Nürnberg](https://search.google.com/search-console/inspect?resource_id=sc-domain%3Aimmonationgmbh.de&id=xLZTsiCwZBtm2QWg2-SMng)
  · [Google-Prüfung Fürth](https://search.google.com/search-console/inspect?resource_id=sc-domain%3Aimmonationgmbh.de&id=psuWWFNyu4vqKUxYhsvFiQ)

### Batch 3 · Gründerprofil, Marktdaten und Ratgeber

- [x] Das Gründerprofil auf Engagement sowie den TSV- und Uganda-Artikeln
  in derselben Sprache verlinken. DE und EN verwenden eine gemeinsame `Person`-ID mit eigenen
  `ProfilePage`-URLs. Die Organisation verweist auf dieselbe Gründer-ID.
- [x] Zuordnung im Cockpit korrigiert. Der erste Live-Test fand fehlende Gründerlinks in den vier
  redaktionell verwalteten Artikeln. Die Zuordnung verwendet jetzt die aktuellen oder früheren
  Artikelslugs. PR #64 wurde am 23. Dezember um 17:50 UTC auf Commit `c462bac` bereitgestellt.
  Der Live-Test bestätigte alle vier Artikellinks, beide Engagement-Links und die gemeinsame
  strukturierte Gründer-ID in beiden Sprachfassungen.
  [PR #64](https://github.com/atondix-projects/immonations-website/pull/64)
- [x] Auf den Marktdaten-Seiten die Fallzahlen aus den Jahrestabellen sichtbar machen und die
  Stadtteilbeispiele davon abgrenzen. Marktüberblick und Preisatlas als eigene Auswertungen verlinken.
- [x] `/de/marktdaten` am 23. Dezember als indexiert bestätigt. Gespeicherter Googlebot-Abruf
  vom 19. Dezember. Die kanonische URL lautet `/de/marktdaten`. Der Live-Test nach dem Release
  bestätigte, dass Google die aktuelle URL abrufen und indexieren kann.
  [URL-Prüfung](https://search.google.com/search-console/inspect?resource_id=sc-domain%3Aimmonationgmbh.de&id=Vr1U9G0pAnl9tlDTLlIqAg)
- [ ] Beim nächsten Google-Crawl prüfen, ob der gespeicherte Abruf auf den Stand nach
  Veröffentlichung der neuen Marktdaten-Aufbereitung wechselt. Am 24. Dezember war die Seite
  weiterhin indexiert. Der gespeicherte Googlebot-Abruf stand noch auf dem 19. Dezember.
- [x] Die Käufer-FAQ in beiden Sprachen mit dem ausführlichen Kaufnebenkosten-Ratgeber
  verbunden. Die öffentliche Stichprobe zeigte die FAQ zu derselben Suchabsicht.
- [x] Den historischen Rückgang beim Kaufnebenkosten-Ratgeber eingegrenzt. Vom 14. bis 20. Dezember
  meldet Google 24 Impressionen und 0 Klicks, in der Vorwoche 796 Impressionen und 2 Klicks.
  „Kaufnebenkosten Bayern“ fiel von 104 auf 2 Impressionen und durchschnittlich von Position 8
  auf 21. „Grunderwerbsteuer Bayern“ fiel von 4 auf 2 Impressionen und von Position 17 auf 30.
  Für beide exakten Suchanfragen war in beiden Wochen ausschließlich der Kaufnebenkosten-Ratgeber
  im Seitenbericht sichtbar. Der Rückgang lässt sich für diese Suchanfragen nicht mit einem
  Wechsel der Landingpage erklären.
  [Kaufnebenkosten Bayern](https://search.google.com/search-console/performance/search-analytics?resource_id=sc-domain%3Aimmonationgmbh.de&breakdown=page&query=!kaufnebenkosten%20bayern&start_date=20261214&end_date=20261220&compare_start_date=20261207&compare_end_date=20261213)
  · [Grunderwerbsteuer Bayern](https://search.google.com/search-console/performance/search-analytics?resource_id=sc-domain%3Aimmonationgmbh.de&breakdown=page&query=!grunderwerbsteuer%20bayern&start_date=20261214&end_date=20261220&compare_start_date=20261207&compare_end_date=20261213)
- [ ] Die Wirkung des neuen FAQ-Links nach erneutem Crawling prüfen. In der nächsten vollständigen
  Woche Impressionen und Position der beiden Suchanfragen vergleichen, bevor Titel und Snippet
  anhand dieser Daten geändert werden.

### Batch 4 · Weitere Freigaben und Nachkontrolle

- [x] Die deutschen Entwürfe für Röthelheimpark, Mögeldorf, Maxfeld, Gostenhof und Banderbach
  um lokale Angaben mit städtischen Quellen ergänzt. Die Preisstichproben kommen aus dem Preisatlas.
- [ ] Vor Freigabe der fünf Entwürfe die dort angezeigten Suchkundenprofile mit onOffice
  abgleichen und die Texte fachlich gegenlesen. Konkret geht es um `ERL-02` (Röthelheimpark),
  `NUE-05` (Mögeldorf), `NUE-04` (Maxfeld), `NUE-03` (Gostenhof) und `ZIR-03` (Banderbach).
  Diese Website-Codes haben noch keine hinterlegte Zuordnung zu einzelnen onOffice-Datensätzen.
  Die fünf deutschen Entwürfe lieferten am 24. Dezember HTTP 200 mit `noindex` und fehlten in der
  Sitemap. Englische Entwürfe erst mit lokalem Inhalt öffnen.
- [x] Den Standorttext für Schwabach Grundstück in DE und EN ergänzt und den amtlichen
  Stichtag 1. Januar 2026 belegt.
  [Gutachterausschuss Schwabach](https://www.schwabach.de/de/politik/referate/referat-4-stadtplanung-und-bauwesen/796-bauordnungsamt/799-dienstleistungen-des-bauordnungsamtes/484-gutachterausschuss-stadt-schwabach.html)
- [x] Schwabach Grundstück mit den bestätigten Bestandsangaben freigeben. Siehe Batch 6.
  [BayernAtlas-Nutzungsbedingungen, Abschnitt 2.2](https://geodaten.bayern.de/bayernatlas/custom/content/bodenrichtwerte/nutzungsbedingungen_bodenrichtwerte.pdf#page=1)
- [x] Die 94 Beispiele mit Status „Gefunden“ aus dem Bericht vom 21. Dezember auf die aktuelle
  Sitemap abgeglichen. Davon sind 93 weiterhin enthalten, darunter 14 lokale Verkäuferseiten,
  33 Referenzen und zwölf Stellenanzeigen. Das frühere englische Exposé `/en/property/in-587-1885`
  fehlt erwartungsgemäß und liefert 404. Unter den Beispielen sind die beiden Verkäuferseiten
  und St. Johannis, die laut neuerer Einzelprüfung schon indexiert sind.
  [Google-Bericht der betroffenen URLs](https://search.google.com/search-console/index/drilldown?resource_id=sc-domain%3Aimmonationgmbh.de&item_key=CAESKWh0dHBzOi8vd3d3LmltbW9uYXRpb25nbWJoLmRlL3NpdGVtYXAueG1sGBYgAg)
- [x] Die 23 domainweiten Fälle „Gecrawlt – zurzeit nicht indexiert“ geprüft. 21 sind Bilder,
  Untertitel oder andere Assets. Die beiden URLs `/karriere` und `/immobilienverrentung-nuernberg`
  leiten live mit jeweils einem Sprung auf indexierbare Ziele unter `/de/`.
  [Google-Bericht zu gecrawlten URLs](https://search.google.com/search-console/index/drilldown?resource_id=sc-domain%3Aimmonationgmbh.de&item_key=CAMYFyAC)
- [ ] Die erneut gemeldeten lokalen Verkäuferseiten und wichtigen Referenzen mit dem ersten
  Google-Bericht nach dem Rollout abgleichen. Der am 24. Dezember nochmals geprüfte Sammelbericht
  steht weiter auf dem 21. Dezember. Die drei priorisierten Verkäuferseiten sind laut neuerer
  Einzelprüfung bereits indexiert.
- [x] Nach dem Live-Test von PR #65 die drei deutschen Verkäuferseiten in Forchheim, Schwabach
  und Erlangen am 24. Dezember zur Indexierung eingereicht. Google bestätigte alle drei Anträge
  und nahm die URLs in die Crawling-Warteschlange auf.
- [x] Nach PR #66 die Aufnahme aller drei Verkäuferseiten in den Google-Index bestätigt. Google
  wählte jeweils die geprüfte `/de/`-URL als Canonical und meldete für alle drei einen gespeicherten
  Abruf vom 24. Dezember.
  [Prüfung Erlangen](https://search.google.com/search-console/inspect?resource_id=sc-domain%3Aimmonationgmbh.de&id=R0aWN0c8tLti26h8hfAKhQ)
  · [Prüfung Forchheim](https://search.google.com/search-console/inspect?resource_id=sc-domain%3Aimmonationgmbh.de&id=ot4HwKsa2z10oZbUlMGuvA)
  · [Prüfung Schwabach](https://search.google.com/search-console/inspect?resource_id=sc-domain%3Aimmonationgmbh.de&id=CUnXw32QshPEaHpU4dXqxg)
- [x] Interne Links der drei Verkäuferseiten geprüft. Im Hauptinhalt der deutschen Sitemap-Seiten
  wurden vor dem Nachtrag zehn Quellseiten für Erlangen, zehn für Forchheim und neun für Schwabach
  gefunden. Darunter waren keine Referenzdetailseiten oder redaktionellen Ratgeber.
- [x] Die veröffentlichten Referenzen zum Forchheimer Reihenhaus und zur Schwabacher
  Eigentumswohnung mit den passenden Verkaufsseiten verknüpft. Alle vier neuen Referenzlinks und
  die Rücklinks von den Verkaufsseiten wurden nach dem Deployment live bestätigt. Die Erlanger
  Referenz belegt einen Wohnungsverkauf.
- [x] Für „Haus verkaufen Erlangen“ den Ratgeber „Immobilie verkaufen wegen Umzug“ verknüpft.
  Der Playwright-Test prüft beide Sprachen. Nach Veröffentlichung von PR #66 wurden die konkreten
  Linkziele im gerenderten Produktions-HTML bestätigt.
- [ ] Nach dem nächsten Crawl beide Ratgeberfassungen erneut prüfen. Der deutsche Umzugsratgeber
  ist indexiert, sein gespeicherter Crawl stammt vom 8. Dezember. Die englische Version meldete
  Google am 24. Dezember als unbekannt. Sie ist live indexierbar, in der XML-Sitemap enthalten und
  aus der englischen Verkaufsübersicht und HTML-Sitemap verlinkt. Die Sprachalternativen stimmen.
  [Google-Prüfung Ratgeber DE](https://search.google.com/search-console/inspect?resource_id=sc-domain%3Aimmonationgmbh.de&id=cKhy8fDOaV_yvMDJgS34dQ)
  · [Google-Prüfung Ratgeber EN](https://search.google.com/search-console/inspect?resource_id=sc-domain%3Aimmonationgmbh.de&id=sAbRQmcWKpOxgI3SGQHX3w)
- [ ] Crawl der beiden neuen Referenzquellen beobachten. Am 24. Dezember war die deutsche
  Schwabacher Referenz indexiert. Die Forchheimer Reihenhaus-Referenz meldete Google auch bei der
  Nachprüfung als unbekannt. Die Referenzen-Übersicht, die Hausverkaufsseite und die HTML-Sitemap
  verlinken bereits auf diese Referenz.
  [Google-Prüfung Referenz Schwabach](https://search.google.com/search-console/inspect?resource_id=sc-domain%3Aimmonationgmbh.de&id=qRU7SS3nGiUCsLnbo8iMhA)
  · [Google-Prüfung Referenz Forchheim](https://search.google.com/search-console/inspect?resource_id=sc-domain%3Aimmonationgmbh.de&id=ovoo0g_SUPPpl2FwzcLrqg)
- [x] Nach PR #63 alle Sitemap-URLs auf Status, Canonical, wechselseitiges hreflang, Robots und
  interne Erreichbarkeit geprüft. Die 14 Produktions-Smoke-Checks liefen ohne Testanfragen.
  Alle 312 Seiten hatten einen H1, eigene Titel und Beschreibungen sowie Social-Metadaten und
  lesbare strukturierte Daten.
- [x] Nach PR #64 alle 312 Sitemap-URLs und 228 weitere interne HTML-Linkziele frisch geprüft.
  Der Crawl fand keine Fehler. Zusätzlich bestanden alle 13 Live-SEO-Playwright-Tests und die
  14 Produktions-Smoke-Checks.
- [x] Umami und Search Console für dieselben Wochen abgeglichen (7.–13. und 14.–20. Dezember,
  Datumsgrenzen in Pacific Time). Google meldet 131 → 103 Klicks und 10.600 → 6.880 Impressionen.
  Umami erfasste nach Einwilligung 90 → 104 Besuche insgesamt und 26 → 44 Einstiege mit
  Google-Referrer außerhalb der gekennzeichneten Unternehmensprofil-Kampagne. Die Stadtseite
  Zirndorf hatte 0 → 2 gemessene Einstiege, der Kaufnebenkosten-Ratgeber in beiden Wochen 0.
  Je Woche wurde eine Formularbestätigung erfasst, Telefon 0 → 0 und E-Mail-Klicks 0 → 1.
  Search Console misst Suchklicks, Umami consentbasierte Besuche. Die Zahlen werden deshalb
  getrennt gelesen und ergeben keine Einwilligungsquote.
  [Domainweiter Wochenvergleich](https://search.google.com/search-console/performance/search-analytics?resource_id=sc-domain%3Aimmonationgmbh.de&start_date=20261214&end_date=20261220&compare_start_date=20261207&compare_end_date=20261213)
  · [Google zur Zeitzone](https://support.google.com/webmasters/answer/17011259)
- [ ] Core Web Vitals erneut prüfen, sobald Felddaten vorliegen. Am 24. Dezember lagen laut
  Search Console für Mobilgeräte und Desktop zu wenige Nutzungsdaten vor.
  [Core Web Vitals](https://search.google.com/search-console/core-web-vitals?resource_id=sc-domain%3Aimmonationgmbh.de)
- [x] Die HTTPS-, Maßnahmen- und Sicherheitsberichte am 24. Dezember geprüft. Google meldet in
  diesen Berichten keine Nicht-HTTPS-Beispiele, keine manuellen Maßnahmen und keine
  Sicherheitsprobleme. Die HTTP- und HTTPS-Varianten von Apex und `www` leiten live auf
  `https://www.immonationgmbh.de/de` weiter.
  [HTTPS-Bericht](https://search.google.com/search-console/https?resource_id=sc-domain%3Aimmonationgmbh.de)
  · [Manuelle Maßnahmen](https://search.google.com/search-console/manual-actions?resource_id=sc-domain%3Aimmonationgmbh.de)
  · [Sicherheitsprobleme](https://search.google.com/search-console/security-issues?resource_id=sc-domain%3Aimmonationgmbh.de)

### Batch 5 · Produktionsprüfung am 25. Dezember 2026

- [x] Google hat die Anträge für den [englischen Umzugsratgeber](https://search.google.com/search-console/inspect?resource_id=sc-domain%3Aimmonationgmbh.de&id=vp1zSxKQ0xnZ_Y_Cwmx2vA)
  und die [Forchheimer Reihenhaus-Referenz](https://search.google.com/search-console/inspect?resource_id=sc-domain%3Aimmonationgmbh.de&id=ryRdkSRYpgu29j_tMZuTHg)
  bestätigt. Vor dem Antrag war der Ratgeber gefunden, aber ohne Crawl. Die Referenz war unbekannt.
  Beide antworteten mit HTTP 200, eigenem Canonical und `index, follow`.
- [x] Neue Abrufe für den [deutschen Umzugsratgeber](https://search.google.com/search-console/inspect?resource_id=sc-domain%3Aimmonationgmbh.de&id=nMkVkcSXMW9mpOTgF_thbg)
  und die [Marktdaten](https://search.google.com/search-console/inspect?resource_id=sc-domain%3Aimmonationgmbh.de&id=coCaEHdZECMPhAK_msTb8w)
  beantragt und von Google bestätigt. Beide waren indexiert und kanonisch. Die gespeicherten
  Abrufe stammten weiter vom 8. bzw. 19. Dezember. Die Nachkontrolle in Batch 3 und 4 bleibt offen.
- [x] Der Sitemap-Bericht steht weiter auf dem 21. Dezember mit 224 indexierten und 94 gefundenen
  URLs. Kein Ausschluss wegen `noindex` in diesem Bericht. Das [Impressum](https://search.google.com/search-console/inspect?resource_id=sc-domain%3Aimmonationgmbh.de&id=lmQKTQzL9PqlyuwZ4uwD9w)
  lag noch im Index mit Abruf vom 1. Dezember. Die Live-Seite hat das gewünschte `noindex, follow`.
- [x] Die bestehende Montagsprüfung um 9 Uhr umfasst jetzt auch die obigen fünf URLs, Forchheim,
  den Gründernamen und beide Kaufnebenkosten-Suchanfragen. Sobald vollständig gemeldet, die erste
  ganze Woche nach dem Rollout (28. Dezember bis 3. Januar) mit 14. bis 20. Dezember vergleichen.
- [x] [Google-Test für Zirndorf](https://search.google.com/test/rich-results/result?id=2tQ_4Xn85A9xHAViC8-ceA)
  meldete drei gültige Elemente (Navigationspfade, lokales Unternehmen, Unternehmen).
  Das optionale Unternehmensbild fehlte. [PR #68](https://github.com/atondix-projects/immonations-website/pull/68)
  ergänzt das lokalisierte PNG und korrigiert die Überschriftenfolge im Neubauabschnitt.
- [x] Mobile PageSpeed-Messung mit Lighthouse 13.9 auf der Produktionsdomain vor PR #68.
  [Startseite](https://pagespeed.web.dev/analysis/https-www-immonationgmbh-de-de/im7v5qy2e97cfdsvh7pmbh?form_factor=mobile)
  98 Punkte, LCP 2,0 s, TBT 10 ms.
  [Haus verkaufen Nürnberg](https://pagespeed.web.dev/analysis/https-www-immonationgmbh-de-de-haus-verkaufen-nuernberg/6nack8oa40uug0smrw3pj5?form_factor=mobile)
  100 Punkte, LCP 1,5 s, TBT 0 ms.
  [Stadt Nürnberg](https://pagespeed.web.dev/analysis/https-www-immonationgmbh-de-de-stadt-nuernberg/b6t5jb13rmzsl8nwclhc6q?form_factor=mobile)
  100 Punkte, LCP 1,5 s, TBT 30 ms. Alle drei hatten CLS 0 und SEO 100. In der Search Console
  fehlen weiter Nutzungsdaten für beide Gerätetypen.
- [x] Bei der Live-Frage zum Hausverkauf in Erlangen fehlte die passende Seite in den acht
  Quellen der internen Suche. [PR #69](https://github.com/atondix-projects/immonations-website/pull/69)
  berücksichtigt zusammengesetzte Wörter und vollständige Titel. Im lokalen Seitenbestand trafen
  102 Varianten für 34 deutsche und englische Verkäuferseiten die gewünschte erste Zusatzquelle.
- [x] [Google Maps](https://www.google.com/maps?cid=3199252424447906498) bestätigt Adresse, Telefon,
  Website und 4,9 Sterne aus 246 Rezensionen. Hinterlegte Sonderzeiten am 25. Dezember geschlossen,
  am 26. Dezember 10:30–14:00 Uhr und am 31. Dezember 9–14 Uhr. Keine Änderung der Regelöffnungszeiten.
  [PR #70](https://github.com/atondix-projects/immonations-website/pull/70) aktualisiert die Angabe
  und bezieht das Bewertungssiegel aus derselben Quelle wie die Kennzahl auf der Startseite.
- [x] [Bing](https://www.bing.com/webmasters/sitemaps?siteUrl=https://www.immonationgmbh.de/)
  hat die Sitemap am 24. Dezember erfolgreich mit 312 URLs abgerufen. Der Site Explorer meldete
  am 25. Dezember für die Domain 306 indexierte URLs, 0 Fehler, 72 Warnungen und 27 Ausschlüsse.
  Der Filter für `noindex` hatte keine Treffer. Diese Zählung umfasst auch alte Pfade und Hosts.
  Neun alte Pfade, darunter `/unsere-partner`, `/impressum` und `/team`, leiten live mit 301 in
  einem Schritt auf erreichbare Ziele. Das alte Exposé `/de/objekt/in-389-1301` liefert 404 und
  gehört zu keinem der neun aktiven Angebote. Kein passendes Ersatzziel belegt.

This is the only active project TODO. Add new work here only after confirming that it is not
already implemented. Source records under `docs/source-material/` may describe historical gaps or
publication gates; they are evidence, not parallel backlogs.

### Batch 6 · Schwabach am 25. Dezember 2026

- [x] Immonation hat die vorhandenen Angaben bestätigt. Die Grundstücksseiten in DE und EN
  verwenden den Stichtag 1. Januar 2026 und verlinken die städtische Anleitung zum BayernAtlas.
  Keine Anfrage an die Stadt. Keine Übernahme der alten Platzhalter in die Preisauskunft.
- [x] Beide Seiten für die Sitemap und die internen Links freigeben. Tests für die Quelle,
  kanonischen URLs, Indexierbarkeit und den Ausschluss alter Platzhalter ergänzen.
- [x] Je vier direkte Links pro Sprache im Produktionsbuild geprüft, von der Stadtseite,
  den beiden weiteren Verkäuferseiten in Schwabach und der Fürther Grundstücksseite.
  Der interne Chat findet bei 108 Suchvarianten die jeweils richtige der 36 Verkäuferseiten.
- [x] Google-Status vor dem Deployment am 25. Dezember einzeln geprüft.
  [Wohnung Schwabach](https://search.google.com/search-console/inspect?resource_id=sc-domain%3Aimmonationgmbh.de&id=KHXeLIVqUA2av2SZr5Y3Dg)
  ist indexiert. [Grundstück DE](https://search.google.com/search-console/inspect?resource_id=sc-domain%3Aimmonationgmbh.de&id=PVBZAAFzS0p1mNZenGWUDg)
  war durch das bisherige `noindex` vom 3. Dezember ausgeschlossen.
  [Grundstück EN](https://search.google.com/search-console/inspect?resource_id=sc-domain%3Aimmonationgmbh.de&id=Z3yRZClQBARLX1G9YvlWcg)
  war Google noch unbekannt.
- [ ] Beim nächsten Crawl die Aufnahme beider Grundstücksseiten und die von Google gewählten
  Canonicals nachprüfen. Beide URLs sind Teil der laufenden Montagsprüfung.

### Batch 7 · Live-Nachprüfung am 25. Dezember 2026

- [x] [PR #72](https://github.com/atondix-projects/immonations-website/pull/72) um 01:48 UTC
  auf `790e3d1` veröffentlicht. 314 Sitemap-URLs und 226 zusätzliche interne Ziele waren erreichbar.
  Alle Sitemap-Seiten hatten eigene Titel, Beschreibungen, passende Canonicals und einen H1.
  Je zehn Seiten verlinkten die neuen Grundstücksseiten. Die 192 weiteren Ziele mit noindex
  waren die beiden Impressumsseiten und 190 Stadtteilfassungen. 34 Filter- und Kontaktvarianten
  verwiesen per Canonical auf die Grundseite. Alle 14 Smoke- und 13 Live-Katalogtests bestanden.
- [x] [Rich-Results-Test Zirndorf](https://search.google.com/test/rich-results/result?id=fsEY_ySUCwrvLjghMNYuzg)
  bestätigt drei gültige Elemente. Die Warnung zum Bild ist behoben. Die
  [Stadtseite](https://search.google.com/search-console/inspect?resource_id=sc-domain%3Aimmonationgmbh.de&id=DHFA8uVgkr29Sf_yKHEVLA) und der
  [englische Umzugsratgeber](https://search.google.com/search-console/inspect?resource_id=sc-domain%3Aimmonationgmbh.de&id=T5oZKDunbzLeV3M_HCqUxg)
  sind nach Abruf am 25. Dezember indexiert, jeweils mit eigenem Canonical.
  [Forchheim Reihenhaus](https://search.google.com/search-console/inspect?resource_id=sc-domain%3Aimmonationgmbh.de&id=uAzQ_QM9Ub3YGrfxYEodjg)
  ist inzwischen gefunden und noch nicht indexiert.
- [x] Die Jahresgruppen auf beiden Marktdaten-Seiten als H3 unter dem Stadtteilabschnitt
  auszeichnen. Die Überschriftenfolge über den gesamten indexierbaren Katalog prüfen.
  Aus dem Bodenrichtwert-Ratgeber direkt auf alle sechs freigegebenen Grundstücksseiten verlinken.

### Batch 8 · Immobilienmakler Zirndorf am 25. Dezember 2026

- [x] Die vier Ortsnamen auf der Startseite verlinken direkt auf die lokalisierten Stadtseiten.
  Zirndorf ist zusätzlich über die Büroadresse im Footer und die erste Menüebene auf Mobilgeräten
  erreichbar. Die Zirndorfer Stadtseite hat einen eigenen Titel und H1 in beiden Sprachen.
- [x] Das [Google-Unternehmensprofil](https://www.google.com/maps?cid=3199252424447906498)
  zeigt die Immonation GmbH, Nürnberger Str. 18 in Zirndorf, als Immobilienmakler.
  Das Website-Ziel ist die Hauptdomain mit Weiterleitung auf `/de` und wurde nur geprüft.
- [ ] Die exakte Suchanfrage „immobilienmakler zirndorf“ nach dem nächsten Google-Abruf je
  Gerät auswerten. Vorherige Woche vom 17. bis 23. Dezember, Google Web Deutschland.
  [Mobil](https://search.google.com/search-console/performance/search-analytics?resource_id=sc-domain%3Aimmonationgmbh.de&start_date=20261217&end_date=20261223&time_granularity=DAY&breakdown=page&query=!immobilienmakler%20zirndorf&country=deu&device=MOBILE&metrics=CLICKS%2CIMPRESSIONS%2CCTR%2CPOSITION) lag `/de` bei 7 Impressionen auf Ø Position 2,0 und
  `/de/stadt/zirndorf` bei 2 Impressionen auf 24,5. Beide URLs erhielten 0 Klicks.
  [Am Computer](https://search.google.com/search-console/performance/search-analytics?resource_id=sc-domain%3Aimmonationgmbh.de&start_date=20261217&end_date=20261223&time_granularity=DAY&breakdown=page&query=!immobilienmakler%20zirndorf&country=deu&device=DESKTOP&metrics=CLICKS%2CIMPRESSIONS%2CCTR%2CPOSITION) waren es 62 Impressionen auf 1,6 und 1 Klick
  gegenüber 22 Impressionen auf 19,9 und 0 Klicks. Die Gesamtklicks der Domain mitbeobachten.

## Release (Stand 2026-12-25)

**Website abgenommen, Release freigegeben** (Projektinhaber 2026-11-29). Die Hauptdomain ist
umgestellt. Die folgenden Staging- und DNS-Angaben dokumentieren den Zustand vor der Umstellung.

Vorab geprüft 2026-11-29:
- CI auf `main` (`a2064d2`) grün.
- `node scripts/smoke-test.mjs` gegen Staging: Health (`configComplete=true`), Sprachweiche,
  Sitemap (314 URLs), ALTCHA, Origin-Prüfung, llms.txt ok. Die Seitenprüfungen scheitern nur am
  hostgebundenen `X-Robots-Tag` der Demo (`next.config.ts`); auf `www.immonationgmbh.de` entfällt er.
- Canonical auf Staging zeigt bereits `https://www.immonationgmbh.de/…` (`NEXT_PUBLIC_SITE_URL` korrekt eingebacken).
- Alle 33 Zeilen in `docs/seo/weiterleitungen-altseite.csv` und alle 16 URLs der aktuellen
  Altseiten-Sitemap landen auf Staging am erwarteten Ziel (301, 410 bzw. 308→301 bei Schrägstrich).
- DNS heute: `immonationgmbh.de` A 88.198.22.168; `www` A 88.198.22.168 + 136.243.5.208 **und AAAA
  2a01:4f8:130:3181::2** (alter Host); Nameserver `ns1–3.resellerinterface.de`. Beim Umschalten
  auch den AAAA-Eintrag auf `2a01:4f8:10a:3b1b::2` (neuer Server) ändern, sonst landen IPv6-Besucher auf der Altseite.

Server geprüft 2026-11-29 (AtondixSSH, nur lesend):
- Alle Pflichtvariablen gesetzt, `LEAD_SMTP_PORT=587`, `LEAD_AUDIT_MAIL_TO` eigene Atondix-Adresse,
  `/api/health` meldet `configComplete=true`.
- Port 3000 nur an `127.0.0.1` gebunden, von außen nicht erreichbar.
- Container-Log der App enthält keine Besucher-IPs. Der 16-MB-Test gilt weiter: gleicher Caddy-Rand
  und gleicher Generator wie Staging; nach dem Umzug einmal auf `www` wiederholen.
- Chat akzeptiert jetzt Staging- und Hauptdomain gleichzeitig (vorher wäre er auf `www` mit 403
  blockiert worden, solange `NEXT_PUBLIC_SITE_URL` die Demo nennt).

- [x] Die beiden Caddy-Blöcke für die Produktionsdomain überschreiben `X-Real-IP` mit
  `{remote_host}`. Container-Port 3000 ist nur an Loopback gebunden. `TRUST_PROXY` und
  `CHAT_TRUST_PROXY` sind aktiv. Geprüft am 25. Dezember im laufenden System.
- [x] **14-Tage-Frist für Server-Logs am gemeinsamen Caddy** (2026-11-29): Datei-Log mit
  Größenrotation, 13 Tage Sicherungen, täglicher Timer `caddy-log-retention`, alte json-Logs
  geleert. Details Runbook § 3. Erfüllt zugleich „Rotate the server/proxy access logs" unten.
- [x] OpenRouter-Ausgabenlimit gesetzt; `ar@atondix.de` als getrenntes Audit-Postfach bestätigt
  (Projektinhaber 2026-11-29).
- [x] In Cockpit sind beide Prüfungen aktiv und gesund. Der Erreichbarkeitsmonitor prüft alle
  fünf Minuten mit Schwelle zwei. Der verwaltete Website-Monitor prüft jede Minute zusätzlich
  `"configComplete":true` mit Schwelle drei und zugewiesenem Betreuer. Auch Docker meldet
  `healthy`. Die Zustellung eines echten Alarms wurde nicht ausgelöst.
- [x] Nach der DNS-Umstellung `NEXT_PUBLIC_SITE_URL=https://www.immonationgmbh.de` im
  Produktionscontainer verifiziert (24. Dezember, Runbook § 7).
- [x] Die Domain-Property `immonationgmbh.de` in Google Search Console bestätigt. Die produktive
  Sitemap wurde am 2. Dezember eingereicht und am 24. Dezember erfolgreich mit 312 erkannten
  URLs gelesen. Der Bericht „Manuelle Maßnahmen“ meldete am 24. Dezember keine Probleme.
  [Sitemaps in Search Console](https://search.google.com/search-console/sitemaps?resource_id=sc-domain%3Aimmonationgmbh.de)

### Beim Abnahmetermin auf Staging

- [x] Startseite und zentrale Wege gemeinsam abnehmen (DE/EN, Mobil und Desktop). Ein Live-Angebot
  aus onOffice in der Übersicht öffnen und Details, Bilder und Anfrageweg prüfen.
- [x] Website-Anfragen demonstrieren (Testanfragen abgeschlossen, Projektinhaber 2026-11-26). Kontaktformular, Ablage in onOffice und Atondix-Audit-Mail
  wurden mit markierten Testdaten bereits geprüft. Beim Termin das Routing erklären und gemeinsam
  festlegen, welche weiteren Formulartypen vor dem Release einzeln getestet werden. Die öffentliche
  Staging-Seite benachrichtigt Immonations bei regulären Anfragen. Für Tests ohne diese Mail
  eine isolierte Instanz mit freigegebenen Testempfängern verwenden.
- [x] Bei der Bewertung die interne onOffice-Notiz und das Bewertungs-PDF unter „Dateien“ zeigen.
  Für die Immonations-Mail anhand einer Testanfrage prüfen, dass die Formulardaten vollständig sind.
- [x] KI-Assistent und Rückruf in DE/EN vorführen (mit der Abnahme 2026-11-29).
- [x] Rückrufe und Verantwortung für die Antwortqualität laut Entscheidung vom 27. November
  im Abschnitt P2 geklärt.
- [x] Handbuch-PDF vom Kunden erhalten (2026-11-27). Liegt als
  `content/handbook/immonation-handbuch-verkauf.pdf` (Quelle `assets/`) und hängt an der
  Eingangsbestätigung (Host-Europe-Postfach, nicht onOffice).
- [x] Abschließende Freigabe erteilt (2026-11-29).

### Zwischen Abnahme und Release

- [x] Abnahmekorrekturen auf Staging nachprüfen (mit der Abnahme 2026-11-29). Jeden relevanten Formularweg einschließlich
  Bewertung, Suchauftrag, Handbuch, Downloads, Tippgeber und KI-Rückruf mit markierten Daten
  prüfen. Vor einem Versand an Immonations den Test mit dem Team abstimmen.
- [x] Handbuch-Anhang auf Staging geprüft (2026-11-27): Handbuch-Anfrage WEB-70SZSPE0 kam mit
  `Immonation-Handbuch-Verkauf.pdf` (7,4 MB) im Postfach an, Text „im Anhang“.
- [x] **Mailversand über Host Europe — KIS eingerichtet** (2026-11-27): Postfach
  `anfrage@immonations.de` (Konto `wp13618943-anfrage`) mit Weiterleitung an info@, DKIM aktiv,
  DMARC `p=none` angelegt (Runbook § 1a).
- [x] **Mail-Variablen gesetzt:** `LEAD_SMTP_*` und `LEAD_CONFIRMATION_FROM` laut Runbook § 1a
  (Projektinhaber 2026-11-27).
- [x] **Mailversand auf Staging geprüft** (2026-11-27): Kontaktanfragen an Gmail und Outlook,
  Bestätigung, Team-Mail und Atondix-Hinweis kommen im Posteingang an (Logo, Absender
  anfrage@, Antwort an info@). Port 587 (STARTTLS), weil Hetzner 465 sperrt.
- [x] Produktionscontainer am 25. Dezember geprüft. SMTP-Variablen einschließlich Port 587,
  Bestätigungsabsender und getrennte Team- und Audit-Ziele sind gesetzt. Die lokale
  Serverkonfiguration bestand die SMTP-Anmeldung mit STARTTLS ohne Versand.
- [x] **info@ leitet an `mails.immonation@gmail.com` weiter** (gesehen im KIS 2026-11-27). Damit
  landen alle Website-Anfragen auch bei Google. Mit dem Kunden klären und in der
  Datenschutzprüfung berücksichtigen. Geklärt (Projektinhaber 2026-11-27).
- [x] USt-IdNr. DE341271393 im Impressum DE/EN und als `vatID` im Organization-JSON-LD
  ergänzt (Projektinhaber 2026-11-26, Prüfziffer gültig).
- [x] Externe Datenschutzprüfung zum Mailversand über Host Europe, zum Atondix-Referenzprotokoll und seiner
  Aufbewahrung, zum Kundendatenfluss in onOffice und zum Handbuchversand abschließen. Abgeschlossen (Projektinhaber 2026-11-27).
- [x] Produktionskonfiguration, Proxy, ALTCHA und Monitoring laut [Runbook](docs/operations/release-runbook.md)
  geprüft. Der Timer für die Log-Aufbewahrung ist aktiv. Rollback in Abschnitt 6 dokumentiert.
- [x] Auf der Hauptdomain bestanden am 25. Dezember alle 14 Smoke-Checks und 13 SEO-Tests.
  Der Assistent antwortete unter `/api/chat` mit HTTP 200. Angebotsabgleich siehe unten.
- [ ] Die Zuständigkeit für den laufenden Abrechnungsabgleich bestätigen und den Durchlauf
  vom Formular bis zum Posteingang mit freigegebenen Testzielen nachweisen.

Bis zur API-Freigabe bleiben die kuratierten Google-Bewertungen sichtbar.

Current baseline (2026-09-23): format check, lint, typecheck, all 285 unit/contract tests
(30 files), the production build (481 static pages) and the full Playwright suite (84 tests) pass,
locally and in CI (`.github/workflows/ci.yml`). Re-run 2026-10-28 locally: format check, lint,
typecheck, 400 unit/contract tests (42 files), the production build (519 static pages) and the full
Playwright suite (232 tests, including the per-route mobile layout guard) pass.
`python scripts/verify-ek-source-assets.py docs/source-material/asset-manifest.csv .` reconciles all
108 manifest rows and matches all 104 curated files by size and SHA-256.

> **Environment note (fresh clones).** `node_modules` is pnpm-managed and no lockfile is tracked:
> `pnpm-lock.yaml` was removed on request and is gitignored, so a fresh clone resolves transitive
> versions afresh and is not guaranteed to reproduce this tree. Install with pnpm only — an npm
> install recreates the split that previously pruned `node_modules` and broke `next build`.
>
> `assets/` is gitignored, so a clone never carries it. Without it, two contract suites fail —
> `tests/contracts/brand-assets.test.ts` (logo master) and `tests/contracts/reference-catalog.test.ts`
> (the 29 reference source folders) — and `pnpm brand:assets` / `pnpm references:derivatives`
> cannot run. Neither failure is a code regression. This is why the P1 item "Archive the library
> durably" below matters. CI (`.github/workflows/ci.yml`) therefore runs with
> `SKIP_ASSET_SUITES=1`, which `vitest.config.ts` uses to leave exactly those two suites out; locally
> they always run. Without a lockfile, CI resolves versions afresh: a clean clone on 2026-09-23
> picked up Playwright 1.63.0 where this tree has 1.62.1.

The repository ships a complete bilingual prototype, but it is not production-cleared while the
items below remain open.

## P0 — launch blockers

### Kundenbrief „Umsetzung vor dem Livegang" (Stand 17.11.2026, abgeglichen 2026-11-18/19)

19 Aufgaben (P0: 01–08, P1: 09–16, P2: 17–19). Umgesetzt am 2026-11-18/19 auf
`chore/todo-audit-2026-11-17` (inzwischen in `main`): 01, 02 (teilweise), 03, 07, 09–15; 06 vom
Projektinhaber abgenommen. Bereits vorhanden: 04 (keine Preisspanne im Browser, Spanne intern
in der onOffice-Notiz), 19 (Grundstück Forchheim in `ef84aeb` freigegeben; seit PR #27 in
`main`, ebenso die `/partner`-Weiterleitungen). Die Demo zeigt das erst nach dem nächsten
Deployment und sendet ohnehin für *jede* Seite den Header `X-Robots-Tag: noindex, nofollow`.

**Rückfragen — entschieden 2026-11-19** (Projektinhaber: „wie empfohlen", Siegeldatei
`assets/fürth-logo.png`):

1. Kleeblatt-Siegel: Datei = `assets/fürth-logo.png`; „Stadtseite Fürth" = Stadt-Hub
   `/de/stadt/fuerth`. ✔ umgesetzt (Kastentext siehe TASK-07).
2. `baseSalary` weglassen, bis echte Zahlen da sind. ✔
3. `/de/nische/erbfall` und `/en/selling-situation/inheritance` → 301 auf den Erb-Ratgeber. ✔
4. „Immonation Ratgeber" auf allen Nicht-Ratgeber-Seiten entfernt — in Ordnung. ✔
5. Website-Tour bleibt wie gebaut (3 Ereignisse, nach dem 2. Schließen dauerhaft weg). ✔
6. Mehrfamilienhaus-Leitfaden verlinkt die Stadt-Hubs. ✔ umgesetzt
7. Lead-Quelle: Notizzeile in onOffice reicht. ✔
8. Objektart bei Widerspruch: **der Referenztext geht vor** (2026-11-19). Gutenbergstraße →
   Maisonette-Wohnung, Homburger Str. → Neubau-Maisonette; beide mit Kundentext wieder indexiert.
   Für die Marienbader Straße bleibt die Objektart nach dem Abgleich der Bewertungsübersicht
   offen (siehe TASK-02).
9. Objektart-Leitfäden: H1 und Meta-Beschreibung ohne Städteliste („… in der Metropolregion
   Nürnberg"). ✔ umgesetzt

- [x] **TASK-02 · Drei Referenztexte** (2026-11-19): Adelsdorf Reuthseering, Schwabach Abenberger
  und Zirndorf Carl-Benz stehen mit eigener Ausgangslage und Herausforderung (DE/EN) in
  `CLIENT_CASE_TEXTS` und sind zur Indexierung freigegeben. Datensätze und Originalfotos wurden
  pro Objekt durch einen eigenen Copywriting-Subagenten abgeglichen.
- [x] **TASK-02 · Zirndorf Marienbader Straße = Referenztext Nr. 26** (Projektinhaber
  2026-11-20): Eigentumswohnung mit Wohnwintergarten und Terrasse (Fotos und
  Bewertungsübersicht „ETW – Marienbader Straße" stützen das), Falltext und Kennzahlen
  (56 Anfragen, 42 Besichtigungen, 12 Wochen, zum Marktpreis) aus Nr. 26, wieder indexiert.
  Damit trägt jede Referenz einen eigenen Text.
- [x] **TASK-03 Erbfall-Situation** (2026-11-19): Seite `situation:erbfall` entfernt,
  `/de/nische/erbfall`, `/de/nische/erbe` und `/en/selling-situation/inheritance` → 301 auf
  `/de/erbimmobilie-verkaufen` bzw. `/en/sell-inherited-property` (`MOVED_SITUATIONS` +
  `next.config.ts`).
- [x] **TASK-04/05 Lead-Mails und PDF** (Testanfragen abgeschlossen, Projektinhaber 2026-11-26) — onOffice und Resend sind auf Staging eingerichtet.
  Für die Abnahme und den späteren Release mit Erman je eine markierte
  Testanfrage pro Formulartyp (Kontakt, Erstgespräch, Bewertung inkl. Preisatlas-Einstieg,
  Suchauftrag, Neubau, Handbuch, Downloads, Tippgeber) senden und Eingang in Postfach und
  onOffice prüfen. Lead-Quelle bleibt in der onOffice-Notizzeile (entschieden 2026-11-19).
  Karriere hat bewusst kein Formular (Entscheidung 2026-10-22).
- [x] **TASK-06 Mobile-Test** — vom Projektinhaber als erledigt markiert (2026-11-19). Die
  Playwright-Suite prüft weiterhin horizontalen Overflow je Route; Website-Tour bleibt wie gebaut.
- [x] **TASK-07 Siegel „Kleeblatt Förderer"** (2026-11-19, nach Kundennachricht vom selben Tag
  korrigiert): `public/images/seals/sportfoerderung-fuerth.png` (Byte-Kopie von
  `assets/fürth-logo.png`, Zeile in `public-derivative-map.csv`), Komponenten in
  `src/components/site/kleeblatt/`. Siegelleiste: direkt nach dem Capital-Siegel, etwas kleiner
  (h-12/h-14 statt h-16/h-[72px]), Originalfarbe. Fürth-Kachel „Sportförderung in Fürth".
  Kasten (Siegel links, Text rechts, Überschrift „Sportförderung in Fürth · Saison 2026/27") mit
  dem Kundentext je Stelle: `/de/stadt/fuerth` unter den Objektart-Buttons, `/ueber` unter den
  Auszeichnungen mit Link „Unser Engagement", `/engagement` im TSV-Zirndorf-Block. Link immer
  `https://www.sgf1903.de` im neuen Tab, Alt-Text exakt „Siegel Kleeblatt Förderer", Vereinsbezug
  sonst nirgends, nicht in Anzeigen (Vertrag in `tests/contracts/client-brief-2026-11-17.test.ts`).
  Englische Kastentexte sind eigene Übersetzungen.
- [x] **TASK-08 Mobile PageSpeed ≥ 80** — gemessen 2026-11-18, 20:02 auf pagespeed.web.dev
  (Demo, Lighthouse 13.6, Moto G Power): Startseite `/de` **87** (FCP/LCP 2,3 s, TBT 10 ms,
  CLS 0, Speed Index 4,9 s); Stadtseite `/de/haus-verkaufen-nuernberg` **96** (LCP 1,1 s,
  TBT 20 ms, CLS 0); Stadt-Hub `/de/stadt/nuernberg` **100** (gemessen 2026-11-19, 10:42: FCP/LCP 1,2 s, TBT 10 ms, CLS 0 — die erste Messung vom 18.11. lief versehentlich gegen die 404-Adresse `/de/standorte/nuernberg`).
  Gemessen wurde der Stand vor den Änderungen vom 2026-11-18. Werte an Erman geben; nach dem Domainumzug auf der Produktionsdomain
  wiederholen (das neue Siegel in der Hero-Leiste ist ein zusätzliches Bild — mitmessen).
- [x] **Referenzdaten im Client-Bundle** (2026-11-19): Der Sprachumschalter zog über den
  Routenkatalog den gesamten Referenzbestand in einen 55.148 Byte großen Browser-Chunk. Der
  Routenkatalog importiert jetzt nur die Kennungen aus `reference-ids.ts`. Im neuen Turbopack-Build
  sind Falltexte und Quellordner weiterhin im Server-Bundle vorhanden, der alte Browser-Chunk
  entfällt. Ein Vertragstest prüft, dass Kennungen und Datensätze übereinstimmen.
- [x] **TASK-15** (2026-11-19): Meta-Titel ohne Städteliste, H1/Meta-Beschreibung „… in der
  Metropolregion Nürnberg", Linkleiste auf die lokalen Verkaufsseiten (Haus/Wohnung/Grundstück)
  bzw. auf die Stadt-Hubs (Mehrfamilienhaus).
- [x] **TASK-16 JobPosting `baseSalary`** — endgültig entschieden 2026-11-20 (Projektinhaber):
  keine Gehaltsangabe, weder im JobPosting noch im sichtbaren Text. Geprüft: `jobs.ts`,
  `jsonld.ts` und `messages/*.json` nennen kein Gehalt. Pflege bleibt: `datePosted` in
  `src/lib/content/jobs.ts` bei jeder echten Neuausschreibung, mindestens jährlich, hochsetzen.
- [ ] **TASK-17** Google-Bewertungen dynamisch: siehe „Live Google reviews via Business Profile
  API" unten (Zugang beantragt).
- [x] **TASK-18 Schwabach · Haus und Wohnung** sind zweisprachig im Routenkatalog zur
  Indexierung freigegeben. Geschätzter stadtweiter Kaufpreis zum 01.11.2026 beträgt für Häuser
  3.776 €/m² und für Wohnungen 3.300 €/m². Preisatlas-Stadtteilwerte fehlen für Schwabach weiterhin.
  Die lokalen Texte stützen sich auf eigene Suchprofile und die Verkaufsreferenz sowie die S2
  ab Limbach. [Immowelt](https://www.immowelt.de/immobilienpreise/bayern/schwabach-91126/ad08de7634)
  · [VGN](https://www.vgn.de/netz-fahrplaene/aushangfahrplaene/?dm=de%3A09565%3A4410)
- [x] **TASK-18 Schwabach · Grundstück** mit zonenbezogener Auskunft veröffentlicht (Batch 6).
  Die bisher auf `/bodenrichtwert` gezeigten 300–650 €/m² waren in der
  Kundenvorlage ausdrücklich als Platzhalter markiert und wurden in DE/EN entfernt.
  [Kundenvorlage](docs/source-material/customer-files/documents/bodenrichtwert-d707188c.md)
  · [Gutachterausschuss Schwabach](https://www.schwabach.de/de/bauordnungsamt/dienstleistungen-des-bauordnungsamts/484-gutachterausschuss-stadt-schwabach.html)
  · [Nutzungsbedingungen BORIS Bayern](https://www.geodaten.bayern.de/bayernatlas/custom/content/bodenrichtwerte/nutzungsbedingungen_bodenrichtwerte.pdf)


### SEO review, 2026-11-12

Performance-Fortsetzung 2026-11-14: Exakte Font-Dateien gezielt priorisiert und dekorativen Desktop-Effekt getrennt geladen; PR #23 nach vollständiger CI gemergt (`10a713e`), geprüften Stand `1c5c6cc` auf der Demo veröffentlicht und alle 276 Inhalte erneut online geprüft. [Aktuelle öffentliche Messwerte und verbleibende Grenzen](docs/seo-2026/PERFORMANCE-2026-11-14.md). Kein Hauptdomain-Launch. Umfangreiche Startseiten-Layoutarbeit und Feld-INP bleiben zu beobachten; lokale LCP-/CLS-Messungen allein ersetzen keine öffentliche bzw. Feldprüfung.

Fortsetzung 2026-11-13: Zielkeyword-Recherche und gezielte Optimierung des vorhandenen Inhalts abgeschlossen; 426 Tests, Build (521 Seiten/Endpunkte), 276-URL-HTTP-Korpus, strenger Link-/HTML-Audit und 16 HTTP-Prüfungen bestanden. Mietverwaltung ist auf Nutzerentscheidung kein SEO-Ziel; entfernte Endpunkte liefern 410. Aktuelle Abnahmegrenzen und Releasebelege: [Initial-Launch SEO](docs/seo-2026/LAUNCH-RESULT.md).

- [x] Commit, push, merge and deploy the initial-launch SEO changes to the customer demo. PR #19 merged; code d2fe32b deployed through the existing site service; CI (404 tests + 235 browser tests) and all 276 live canonical URLs verified. Demo stays noindex; unrelated local work preserved. See [release evidence](docs/seo-2026/LAUNCH-RESULT.md).
- [x] Checked apex and `www` on production on 2026-12-24. The listed archive cases return 301:
  `/neubauprojekt-brunn` → `/de#neubau`, `/partner` and `/unsere-partner` → `/de/ueber`.
  The production sitemap is submitted and processed in Google Search Console.
- [ ] Add the office Place ID to the directions link once verified. The Maps CID and public
  business data were verified in Batch 5. Repository policy forbids deploy keys. Configure an
  organization-approved GitHub authentication method for future unattended deploys. Publication
  evidence for eight videos remains necessary before restoring their VideoObject markup.

### Business, content, rights, and legal

- [x] Verify the public business data: legal/contact details, the `info@immonations.de` address,
  office hours, directions, phone number, service area (confirmed by owner, 2026-11-17).
  - [x] **VAT ID** — DE341271393 supplied by the project owner 2026-11-26; in `LegalImprint`
    (DE + EN, "Umsatzsteuer-ID" after the register entry), `SITE.vatId` and Organization `vatID`.
    Previously open (project owner, 2026-11-20). § 5 Abs. 1 Nr. 6 DDG asks for the
    USt-IdNr. in the imprint if one has been issued. The client supplies the real `DE…` number;
    then add a "Umsatzsteuer-ID" section to `LegalImprint` (DE + EN). The live site's
    "218/129/21891" is a tax number, not a VAT ID, and must not be used.
  - [x] **Imprint filled from the live imprint on immonationgmbh.de** (2026-09-23): managing
    director Erman Karabacak, HRB 19278, § 34c permit and supervisory authority IHK für München und
    Oberbayern. The VAT-ID section is removed (owner, 2026-09-23): the live site's
    "Ust-Id-Nr: 218/129/21891" is a tax-number format, not a `DE…` VAT ID. Add it back once the
    real VAT ID is supplied. The register court "Amtsgericht Fürth" is not stated on the live
    imprint; it is the court for the Fürth district, where Zirndorf lies. The link to the EU
    online-dispute-resolution platform is removed: the platform was shut down on 20 July 2025
    (Regulation (EU) 2024/3228). The VSBG statement stays.
- [x] **Privacy policy rewritten by us** (2026-11-20; the owner reversed the 2026-10-27 rule
  "legal texts come from the client"). `LegalPrivacy` (DE + EN) now matches the shipped site:
  Hetzner hosting and access logs, onOffice + lead mail to `info@immonations.de` (no visitor
  confirmation mail), referral consent, ALTCHA and rate limiting, retention (3 years without
  contract, § 257 HGB / § 147 AO, 5 years GwG), applications (6 months), no analytics or
  advertising cookies, localStorage consent key, external embeds, Google reviews (true with and
  without the live API), AI assistant on consent incl. third-country transfer, rights incl.
  Art. 21 and BayLDA. The internal "vor Launch juristisch geprüft" note and the GA4/Meta-Pixel
  claim are gone. Imprint, terms and withdrawal text re-read the same day: no change needed. Not
  lawyer-reviewed — the owner accepts that. Operational promises the text now makes:
  - [x] **Hetzner and onOffice AVV** — both in place (project owner, 2026-11-20), matching the
    privacy text that both process on our behalf.
  - [x] **Rotate the server/proxy access logs at ≤ 14 days** (2026-11-29, runbook § 3) on the production host — the text
    promises it.
  - [ ] **Apply the retention rule in onOffice** (delete enquiries without contract three years
    after the year of last contact; applications after six months).
  Facts that were handed over for the text (kept for reference):
  - **Hosting:** Hetzner Online GmbH, Industriestr. 25, 91710 Gunzenhausen. A root/dedicated
    server in the Falkenstein data centre (Saxony, Germany). Checked 2026-10-27: atondix.de
    resolves to 88.99.210.22, which is AS24940 Hetzner, Falkenstein. The server keeps access logs
    (IP, time, URL, user agent). Hetzner AVV in place (owner, 2026-11-20).
  - **Forms:** every form (contact, valuation, search request, referrer, handbook, downloads)
    writes to onOffice GmbH, Charlottenburger Allee 5, 52068 Aachen (onoffice.com/impressum).
    From 2026-11-27 the mails go out via the immonations.de mailbox at Host Europe GmbH
    (AVV with Host Europe to be confirmed by the client). The Atondix audit
    mail carries the website reference and initial billing status. The external privacy review
    is open. onOffice AVV in place
    (owner, 2026-11-20).
  - **Spam protection:** self-hosted proof-of-work (ALTCHA, open source). The browser does a short
    calculation; no third party, no cookies, no tracking. The client IP is kept in memory for
    10 minutes for rate limiting and is not stored.
  - **Dr. Klein embeds** on `/financing`: see the Dr. Klein item below; the paragraph we drafted
    on 2026-09-23 should be reviewed and taken over by the client.
- [x] Reconcile and date every numerical claim, especially the Google rating/review count, 8,000+
  buyer network, 30 million euro transaction volume, marketing duration, and reference outcomes.
  Remove any claim that cannot be evidenced. Audited 2026-09-23 against every user-facing string
  (`messages/*.json`, `src/content/**`, `src/lib/content/**`, the 16 guides, the 14 local texts and
  the `llms` files); what is left:
  - [x] **Google review count unified on 230** (owner, 2026-10-23; was 223 on 2026-09-23). `src/lib/content/google-rating.ts`
    holds the figure, `provenance.ts` dates it, the menu derives it, and
    `tests/contracts/google-rating.test.ts` fails if any message, FAQ, market report, guide or
    `llms` file names a different count or rating. The homepage as-of date now reads September 2026,
    matching `checkedAt`.
  - [x] **360°-Rundgang is now stated as possible for every property** (owner, 2026-09-23) in
    `Home.virtualTour.p1`, `Home.virtualTour.stats[0]` and `PartnerAgentsPage.package.items[0]`
    (DE + EN), which no longer contradicts "wo sinnvoll — Video und 360°-Rundgang" on the local sale
    pages and `/verkaufen`.
  - [x] **Every Google figure now renders from `getGoogleRatingSummary()`** (2026-09-23).
    `Home.proof.items[0]`, `AboutPage.companyProfile.stats[2]`, `Home.reviews.portals[0]` and
    `ReviewsPage.metadata.description` carry `{rating}`/`{count}` placeholders, and the "Stand …"
    line derives from `checkedAt` in `provenance.ts` (it reads "live von Google" as soon as the API
    answers). `tests/contracts/google-rating.test.ts` fails if a figure is typed back into the copy;
    an e2e test checks the visible text on `/de`, `/en`, `/de/ueber` and `/de/bewertungen`.
    Still literal by design: the menu teaser in `src/content/navigation.ts`, which is bundled for
    the client and would otherwise make every page dynamic; it derives from the published constant.
  - [x] **`FinancingPage.appraisal` stays as written** — "Jede unserer Immobilien ist vorab von der
    Bank bewertet" / "Every property we market is appraised by the bank beforehand" holds for every
    property (owner, 2026-09-23).
  - [x] **Claims with no external source**, knowingly published: 8.000+ Suchkunden
    (`trust:buyer-network`), 60+ Verkäufe and 30 Mio. € Volumen (`trust:annual-sales`,
    `trust:transaction-volume`), "fast jede zweite Immobilie" (`FloorPlansPage.problem.title`,
    `trust:floor-area-statistic`), "sechs bis zwölf Wochen" (FAQ, `/social` stat). All are the
    client's own statements; the owner confirmed on 2026-09-23 that the client's word is the source.
    Since 2026-10-27 they are `provisional` with owner `management`, source "Immonation GmbH
    (Eigenangabe)" and `expiresAt: 2027-04-30` — re-confirm the figures with the client then.
  - [x] Settled since `docs/requirements-decisions.md` was written (2026-07-05): "40 versus 60+"
    (no `40` claim remains anywhere), the in-house engineer (confirmed, and no contradicting
    "Spezialistennetzwerk" string survives), the group companies incl. "IN Beteiligungs GmbH"
    (owner, 2026-09-22), and the awards, which each carry issuer, year and method on `/auszeichnungen`
    (F.A.Z. names the supplement of 11 March 2026 with QuantiQuest; Capital names the IIB Institut).
    Award **logo rights** closed with the blanket publication clearance below (2026-10-27).
- [ ] Keep the 36 buyer search profiles on `/suchkunden` and the district pages current
  (`src/lib/content/buyer-profile-records/`). Published as real profiles on the project owner's
  confirmation (2026-09-11), not traced to individual OnOffice records; `buyer-search:profiles` in
  `provenance.ts` expires 2026-12-31. Refresh from OnOffice search requests once that integration
  lands, and keep every district covered (`tests/contracts/buyer-profiles.test.ts`).
- [x] Obtain written publication permission for every testimonial, review screenshot, customer or
  property image/video, sold-property case, partner logo, award, athlete/child image, and AI
  visualization. Record approved location precision and metrics per reference.
  **Blanket clearance (owner, 2026-10-27):** everything currently on the site and all data
  provided for it may be used as published. No further per-asset seller/partner releases required
  for the shipped set.
  - [x] **Uganda donation photos — written releases filed 2026-09-03.** All seven photos under
    `public/images/engagement/` render on `/engagement` and in both articles.
  - [x] **TSV Zirndorf sponsorship media — written releases filed 2026-09-03.** Covers both
    athletes' likeness (including Amelie Giese as a minor), Marcus Grun's on-camera statement,
    and both films, for the public site in DE + EN.
  - [x] **TSV videos — audio reviewed 2026-09-03.** Nothing said in either film contradicts the
    confidentiality agreement or the claims on the page.
  - [x] **Objektvideo Wörnitzstraße — approved as it stands by the project owner (2026-09-22).** The 38 s property tour on
    `/social` (`public/videos/property-tours/nuernberg-woernitzstrasse.mp4`) carries a burnt-in
    title card naming Großreuth bei Schweinau, and the house number is briefly legible in the
    opening shot. The reference record publishes at `city-area`, and the page copy stays at
    "Nürnberg". Covered by the 2026-10-27 blanket clearance.
  - [x] **YouTube-Shorts — street names in the linked titles.** `/social` and the homepage now
    link four Shorts on `@immonationgmbh4352`. Their YouTube titles name the street
    (Bürgermeister-Keckl-Straße, Seidelbastweg, An den Hausäckern, Wörnitzstraße); our own copy
    stays at city precision, as `references.ts` requires. Cleared with the 2026-10-27 blanket
    publication permission — no re-cut required before the site links to them.
- [x] **Instagram bringt im Player Beitrags-Chrome mit.** Akzeptiert (2026-10-27): Die
  Beitrags-Einbettung bleibt, weil sie der echte Plattformbeitrag ist. TikTok läuft über den offiziellen
  *Embed Player* (`tiktok.com/player/v1/<id>`, rund 10 KB) und YouTube über
  `youtube-nocookie.com/embed/` — beides reine Videoplayer ohne Kanalkopf, Beschreibung oder
  Videovorschläge. Instagram bietet keinen entsprechenden Player an: Die einzige unterstützte
  Einbettung ist die Beitrags-Einbettung (`/p/<shortcode>/embed/`), die Profilkopf und Fußzeile
  mitbringt. `captioned` ist bereits weggelassen. Falls das stört, bleibt nur, das Original-MP4
  des Reels vom Kunden zu holen und selbst auszuliefern — dann ist es aber kein echter
  Plattformbeitrag mehr, sondern wieder eine eigene Kopie.
- [ ] **Reichweitenstärkere Beiträge für die letzten drei Plätze.** Die Wand führt 16 Beiträge.
  Die Plätze 14–16 sind reguläre YouTube-Kanalvideos mit 143, 107 und 103 Aufrufen — die
  nächsten Objektvideos unterhalb der drei Shorts und die stärksten, die sich ohne Kanalzugang
  belegen ließen. Auf TikTok und Instagram liegen mit Sicherheit stärkere Beiträge, aber beide
  Plattformen liefern ihre Beitragslisten nicht ohne Anmeldung aus: TikTok rendert das
  Profilraster ausschließlich clientseitig hinter Consent- und Bot-Prüfung, Instagram verlangt
  für Profilinhalte ein Login. Wenn Beiträge mit mehr Reichweite gewünscht sind, genügen
  URL + Aufrufzahl je Beitrag — Eintrag in `POSTS` und `pnpm social:thumbnails`, fertig.
  Der vierte YouTube-Short (`qx4Q31CrpM0`, 147 Aufrufe, Reihenmittelhaus Nürnberg) steht seit
  2026-10-27 auf der Wand, mit eigenem Vorschaubild.
- [ ] **Stichtag der Aufrufzahlen vereinheitlichen.** `SOCIAL_METRICS_CAPTURED_ON` steht auf
  2026-09-04 und wird an der Wand als „Stand" ausgewiesen. Die Zahlen der drei zuletzt
  aufgenommenen YouTube-Videos wurden am 2026-09-05 abgelesen. Die Angabe ist damit
  konservativ — nie frischer als behauptet — aber beim nächsten Abgleich alle Zahlen an einem
  Tag erheben und das Datum hochsetzen.
- [ ] **Vorschaubilder der Social-Beiträge auffrischen.** `public/images/social/*.jpg` sind die
  echten Startbilder der Beiträge, geholt von `pnpm social:thumbnails`
  (`scripts/fetch-social-thumbnails.mjs`, Stand in
  `src/lib/content/social-thumbnails.generated.json`). Sie liegen lokal, weil die CDN-Links der
  Plattformen signiert ablaufen (TikTok `x-expires`, Instagram `oe=`) und ein Hotlink die IP
  jedes Besuchers vor der Einwilligung übertragen würde. Wird ein Beitrag ausgetauscht oder das
  Titelbild geändert, das Skript erneut laufen lassen. Instagram wird darin über `curl` geholt:
  Nodes `fetch` wird als Bot erkannt und bekommt ein leeres Dokument.
- [x] **Freigabe für die Standbilder der Objekte bestätigt (owner, 2026-10-27).** Die Vorschaubilder zeigen die
  Objekte so, wie sie öffentlich auf den Kanälen stehen — auf
  `tiktok-nuernberg-gaulnhofen.jpg` ist die Hausnummer am Eingang schwach lesbar. Das ist
  Immonations eigene Veröffentlichung; unsere Beschriftung bleibt bei Ortsteil-Genauigkeit.
  Covered by the blanket publication clearance together with the YouTube street-name titles.
- [ ] **Refresh the social view counts.** Deferred (owner, 2026-09-23) until all three platforms
  can be read on the same day — only YouTube is readable without a login.
  `src/lib/content/social-channels.ts` holds a hand-taken
  snapshot from 2026-09-04 (`SOCIAL_METRICS_CAPTURED_ON`, rendered as an as-of date on both the
  homepage teaser and `/social`). Numbers go stale; agree a refresh cadence, or replace the file
  with a fetch. Two open product decisions recorded there: only property videos are listed (the
  highest-reach Instagram posts are the TSV sponsorship reel and a partner post), and follower or
  subscriber counts are deliberately not published (Instagram 477, TikTok 874, YouTube 5).
- [x] **Verify the live YouTube channel link.** On 2026-12-24 both `/de/social` and `/en/social`
  linked to `https://www.youtube.com/@immonationgmbh4352`. The old single-video target
  `watch?v=6YEjaovRBFk` was absent from the checked home and social pages.
- [x] Dr. Klein relationship, wording and linking confirmed as currently published (owner,
  2026-11-17).
- [x] Employee versus independent-agent model, vacancies and referral terms stay as published on
  `/karriere` and `/partnermakler` (owner, 2026-11-17).
- [x] **Auto-Höhe der Dr. Klein Module — erledigt (owner, 2026-11-17): Dr. Klein stellt kein
  Parent-Skript bereit.** Die gemessenen Festhöhen in `src/lib/content/drklein-tools.ts` sind damit
  die dauerhafte Lösung; bei Layoutänderungen der Module neu messen. Hintergrund: Der iframe-Schnipsel aus dem
  Partnerportal setzt `min-height: 900px` und erwartet die echte Höhe per `postMessage`
  (`drk-rechner.iframe.resized`). Diese Nachricht kommt nie: Das eingebettete Dokument ist ein
  iframe-resizer-Kind (v5.5.9) und meldet Größen erst nach dem `[iFrameSizer]`-Handshake, den
  Dr. Klein parentseitig nicht ausliefert. Nachgemessen am 2026-09-05 mit dem unveränderten
  Schnipsel auf einer nackten HTML-Seite: 24 Sekunden, vier Module, genau eine Nachricht
  (`[iFrameResizerChild]Ready`). Mit dem Original-Schnipsel schneidet jeder Rechner ab — der
  Bauzinsrechner braucht 3357 px statt 900 px. Wir setzen deshalb gemessene Festhöhen
  (`src/lib/content/drklein-tools.ts`); der Listener bleibt bestehen und übernimmt automatisch,
  sobald Dr. Klein die Gegenstelle nachliefert. Bei Dr. Klein anfragen, ob sie das Parent-Skript
  bereitstellen — dann fallen die Festhöhen weg.
- [x] **Datenschutzerklärung um Dr. Klein ergänzen** (2026-09-23). `LegalPrivacy` nennt im
  Abschnitt „Externe Inhalte“ (DE + EN) die Dr. Klein Privatkunden AG (Hansestraße 14, 23558 Lübeck,
  laut drklein.de/impressum), die vier Module auf `/financing`, das Laden erst nach Einwilligung
  oder Einzelfreigabe, die übertragenen Daten, die Rechtsgrundlage und den Link zur Dr. Klein
  Datenschutzerklärung. Muss mit in die nächste juristische Prüfung (die letzte ist von 2026-09-03).
- [x] **Platz des Partner-Logins prüfen.** Erledigt: Ein Login-Link existiert im Code nicht mehr
  (geprüft 2026-10-27). Weiterhin bewusst nicht genutzt: das von Dr. Klein angebotene
  einbettbare Login-Formular — es würde ein Passwortfeld auf immonation.de rendern, das quer
  nach `id.drklein-plattform.de` sendet.
- [x] Complete legal review of imprint, privacy, terms, cookies, forms, tracking, financing,
  commission/tax/energy-certificate language, downloads, awards, and sensitive seller guidance.
  Approved 2026-09-03.

### Production data and conversions

- [x] **onOffice inventory on production.** On 25 December the provider returned nine published
  listings with photos. Both live catalogues included all nine slugs. The XML sitemap contained
  the corresponding 18 localized property URLs with no missing or extra records.
- [ ] **Lead operations for every form.** All six forms now post to server routes that validate,
  check origin, rate-limit and write an onOffice address record (`/api/contact`,
  `/api/valuation`, `/api/search-request`, `/api/referrals`, `/api/handbook`, `/api/downloads`;
  tests in `tests/contracts/lead-routes*.test.ts`). Success is shown only after onOffice returns
  a record id. Decided 2026-11-17: `info@immonations.de` receives every lead, and the site
  promises no response time — every "innerhalb eines Werktags" now reads "zeitnah". Retention
  decided 2026-11-20 and published in `LegalPrivacy` (see the privacy item above; applying it in
  onOffice is an open sub-item there). Staging contact submissions and the Atondix audit
  notification were verified. The three marked contacts (7807, 7809, 7811) are archived.
  The remaining form-by-form checks are listed above.
- [ ] **Activate and verify lead mails.** SMTP (from 2026-11-27: the anfrage@immonations.de
  mailbox at Host Europe instead of Resend) sends the form details and reference to
  Immonations (`LEAD_MAIL_TO`) and the reference and billing status to Atondix
  (`LEAD_AUDIT_MAIL_TO`) after onOffice accepts the lead. Public staging currently uses the
  same recipient routing.
  For tests without notification to Immonations, use approved test destinations in an isolated
  staging instance. Valuation details are stored in the onOffice note and the generated PDF
  is attached to the address under Files.
- [ ] **Live Google reviews via Business Profile API** (found 2026-11-17). API access requested
  2026-11-17 (request 6-1069000042352, Google quotes 7–10 business days); refresh token and OAuth
  client are in `.env.local`. After approval: fetch `GOOGLE_BUSINESS_ACCOUNT_ID`, verify the first
  real payload, set all five `GOOGLE_BUSINESS_*` vars on the production host. Until then the
  curated reviews remain visible. On 25 December OAuth worked, but the accounts endpoint
  returned HTTP 429 (`RESOURCE_EXHAUSTED`). Check the account API quota and request status
  before configuring production. The Cloud project hangs on a personal account;
  consider adding an Immonation owner.
- [x] Connect the contact form and download gate to approved destinations (2026-10-27). Contact
  posts to onOffice; the download gate now asks for privacy consent and unlocks only after
  `/api/downloads` filed the address (`Kennzeichnung: DOWNLOAD-VORLAGEN`).
- [x] Build the backend for the handbook request form (2026-10-27). `/api/handbook` files the
  request in onOffice (`Kennzeichnung: HANDBUCH`) before the thank-you page shows.
- [x] **Send the handbook automatically by email** (built 2026-11-27) — re-planned 2026-11-26 (project owner:
  all mail goes through the mail service, onOffice only receives the data). The handbook
  request already gets the confirmation mail ("Ihr Verkaufshandbuch ist vorgemerkt … Wir
  senden es Ihnen per E-Mail zu"). Done: `sendConfirmation` attaches
  `content/handbook/immonation-handbuch-verkauf.pdf` (outside `public/`, traced into the
  standalone build via `outputFileTracingIncludes`); the copy now says "im Anhang". If the file
  cannot be read, no confirmation goes out (`failed`) rather than one promising a missing PDF.
- [x] **Spam protection on every form** (2026-10-27). All six form endpoints go through
  `readGuardedJson` (`src/lib/forms/request-guard.ts`): same-origin check, 5 submissions per IP
  per 10 minutes, 64 KB body limit, honeypot field, and a self-hosted ALTCHA proof-of-work token
  (`src/lib/forms/spam-guard.ts`, challenges from `/api/challenge`). A token is single-use,
  expires after 30 minutes and is rejected if the form was sent less than 3 s after the challenge
  was issued. The browser solves it invisibly once a form gets focus (`use-spam-guard.ts`).
  - [x] WebKit form submissions use the browser SHA-256 implementation without one WebCrypto
    round trip per candidate. The local contact test reached the API in 4.5 s with a valid
    proof after previously reaching the 90-second solver limit. The work factor and server
    verification are the same.
  Name fields reject URLs and free text rejects link markup or more than two URLs
  (`content-filter.ts`). Tests: `tests/contracts/spam-guard.test.ts`. Set `ALTCHA_HMAC_SECRET`
  in production; without it the secret changes on every restart and open forms need a reload.
- [ ] **Suchauftrag backend (`/suchauftrag`, added 2026-10-23).** The form posts to
  `/api/search-request`, which validates every field (`src/lib/forms/search-request.ts`) and hands
  the request to onOffice as a plain lead with one note line per criterion (`Kennzeichnung:
  SUCHAUFTRAG`). **Decided 2026-11-20:** the field mapping is the form as built (Objektart,
  Orte/Stadtteile, Budget, Fläche, Zimmer, Nutzung, Finanzierung → one note line each); the
  Immonation team turns each `SUCHAUFTRAG` lead into an onOffice Suchprofil in its normal lead
  handling, with no promised turnaround (the site says "zeitnah"); no automatic match emails at
  launch (they would need a double opt-in). The [field inventory](https://apidoc.onoffice.de/actions/informationen-abfragen/suchkriterienfelder/)
  on 25 December confirmed 13 criteria for category, living area, rooms, price and radius.
  There is no field for the website profile code, financing or a district list. Agree how to
  preserve multi-district requests before automating profile creation. Keep the manual process.
  Without `ONOFFICE_*` configured the endpoint answers 503 and the form shows its error state.
- [x] Referrer flow moved from Resend to onOffice (2026-10-27): `/api/referrals` files a
  `TIPPGEBER` lead; no confirmation email is sent any more, and the success text and FAQ say so.
  Endpoint tests cover validation, origin checks, honeypot, provider failure and success.
- [x] **Rate limiting in production.** The limiter in `src/lib/forms/request-guard.ts` is
  in-memory and scoped to one server process — **accepted 2026-11-20**: the site runs as one
  container, and a restart costing a bot one fresh ten-minute window is harmless next to ALTCHA.
  - [x] Locally cap the map at 10,000 entries, replace raw IPs with keyed hashes and purge expired
    entries every minute. Counters expire after 10 minutes.
  - [x] **Spoof-proof visitor key and shared ceiling** (2026-11-20). `x-forwarded-for` is no
    longer read (its first entry is client-chosen behind an appending proxy, so a bot could get a
    fresh bucket per request). The per-visitor limit (5 / 10 min) uses `x-real-ip` only when
    `TRUST_PROXY=true` and the value is a valid IP; `CHAT_TRUST_PROXY=true` counts too. Every
    scope also has one bucket for all visitors (12 × the per-visitor limit: 60 form submissions,
    360 challenges per 10 min), which also is the only limit while the proxy is untrusted.
    Production logs an error if `ALTCHA_HMAC_SECRET` is missing. Tests in `spam-guard.test.ts`.
  - [x] **Production host checked on 25 December.** ALTCHA secret configured, trusted
    proxy settings enabled, both Caddy blocks overwrite the header, app port bound to loopback.
- [x] Booking promises removed (2026-10-27, no Calendly). Every "Erstgespräch buchen" / "Book …"
  now reads "anfragen" / "Request …", and `/termin` no longer promises an online slot picker —
  it promises a prompt ("zeitnah") reply with a suggested time.
- [x] **Analytics.** The site launched without tracking. The December comparison in Batch 4
  uses consent-based visits from the self-hosted Umami instance.

### Release engineering

- [x] Add CI for format check, lint, typecheck, unit tests, production build, and the Playwright suite.
  `.github/workflows/ci.yml` runs on every PR and on `main` (2026-09-23). It skips the two
  `assets/` suites (see the environment note). Verified in a fresh clone without `assets/`,
  lockfile or `node_modules`, and green on GitHub. The runner (`ubuntu-24.04`) and
  `@playwright/test` (1.62.1, exact) are pinned so the `*-chromium-linux.png` screenshot baselines
  stay valid without a lockfile — bump both deliberately and regenerate the Linux baselines from a
  CI run. The no-JavaScript glossary test now waits for `domcontentloaded`: with JS off, Chromium
  loads lazy images eagerly and the `load` event intermittently timed out (a CI probe showed
  `/_next/image` answering normally on Linux, so visitors are not affected).
- [x] Complete WCAG 2.2 AA review with keyboard, screen-reader, zoom, reduced-motion, and form-error
  checks; resolve all findings (2026-11-20).
  - [x] Fix 320 CSS px reflow on the contact page in Firefox and make the skip-link target
    focusable. The skip link honors reduced motion. Mark an invalid valuation radio group at
    the fieldset and retain its link to the error text.
  - [x] Assistive-technology testing with a screen reader and the listening review of the videos —
    done manually by the project owner (2026-11-20).
  - [x] **Automated axe-core audit** (2026-11-20, axe 4.13, tags WCAG 2.0–2.2 A/AA, 98 routes —
    every top-level DE route, one page per dynamic template, five EN pages and the 404 — at
    1366 px and 375 px with reduced motion, against the production build). First run: about
    2,500 failing nodes. Fixed: `brand-600` (#117fa8 → #10769c) and `neutral-500`
    (#817a72 → #736d66) now reach 4.5:1 on every cream surface; footer and cookie note text;
    white text on `brand-500` buttons and badges moved to `brand-600`; `aria-label` on role-less
    elements (ratings, animated numbers, land values, valuation progress → `progressbar`);
    invalid `<dl>` nesting (career facts, homepage trust grid); 24 px targets for slideshow,
    testimonial and flipbook dots. Re-run after the fixes: 196 of 196 page × viewport checks
    without a single violation. Re-run: `node scripts/a11y-audit.mjs <origin> [paths…]` (all sitemap URLs without paths).
- [x] Local production regression (2026-11-19): Chromium, Firefox and WebKit on desktop, plus
  emulated Android and iPhone profiles. The strict audit of 508 rendered HTML pages found zero
  metadata, JSON-LD, hreflang, broken-link or orphan-page issues. Twenty HTTP checks passed
  for canonical responses, Open Graph images, sitemap, robots, redirects and both `llms` files.
  Lint, formatting, TypeScript, 484 contract tests and 242 Playwright tests passed. The build
  generated 525 pages and endpoints. The sitemap and chat corpus contain 280 canonical URLs.
  The historical keyword map remains a snapshot of the November 12 audit.
- [ ] Complete performance/Core Web Vitals work, especially the large video/image payloads; define
  CDN/transcoding/poster/lazy-load policies and performance budgets.
  - [x] **Budgets and media policy decided 2026-11-20.** Field targets (p75, mobile): LCP ≤ 2.5 s,
    INP ≤ 200 ms, CLS ≤ 0.1; lab gate: PageSpeed mobile ≥ 80 on `/de`, a city page and a city hub
    (met 2026-11-18/19: 87 / 96 / 100). Media: posters load eagerly only above the fold, every
    film loads on visibility and never under reduced motion or Save-Data (as on the homepage),
    new images go through `next/image`; no CDN at launch — the single Hetzner host serves
    everything. On 25 December a JS chunk had a one-year immutable cache policy. The home film
    and a social image had a one-day cache lifetime and seven-day stale-while-revalidate window.
    Production lab scores are in Batch 5. Field metrics remain pending.
  - [x] **Startseitenfilm erst bei Sichtbarkeit laden** (2026-11-19). Das Poster lädt weiter
    sofort, der Film reagiert nach der bisherigen Startverzögerung auf Sichtbarkeit. Die bisherige
    Startseite forderte den Film auch außerhalb des Viewports an. Im lokalen Chromium-A/B mit den
    Originaldateien sinkt die Videoübertragung bis zur ersten Sichtbarkeit von 2.532.512 Byte auf 0.
    Der Film startet beim Zurückscrollen. Bei reduzierter Bewegung oder Datensparmodus bleibt das
    Poster allein. Öffentliche CWV-Nachmessung und die übrigen Medienbudgets bleiben offen.
  - [x] **Media caching and the heaviest file** (2026-11-20). `/videos/*` and `/images/*` now go
    out with `Cache-Control: public, max-age=86400, stale-while-revalidate=604800` (hashed covers
    and fonts stay `immutable`), so repeat visits stop re-requesting media. The presentation film
    behind the Premium-Vermarktung dialog was a 25.4 MB 1080p copy of a 16-second clip; it is now
    a 1280×720 H.264 transcode of 4.9 MB with no visible difference.
- [ ] Complete security/privacy review of the API and third parties, then add production logging,
  error tracking, uptime checks, alert ownership, backups/rollback, and incident procedures.
  - [x] Form handlers enforce the 64 KiB body limit while reading the request, with a five-second
    deadline. The existing invalid-request response and spam checks still apply.
  - [x] Compare the registry audit with the production standalone trace (2026-11-19). None of
    the 15 flagged package names appears in the standalone trace. They are in shadcn CLI/build
    dependencies, unused ALTCHA framework adapters and Next.js CSS build dependencies. Keep
    dependency maintenance and operational security checks open before launch.
  - [x] **Operations readiness in the repository** (2026-11-20).
    `docs/operations/release-runbook.md` covers environment variables, the reverse-proxy rules
    for `TRUST_PROXY`, 14-day log retention, monitoring and alert owners, backup scope (the
    site is stateless), rollback, the release sequence and the data-breach path (Art. 33).
    Code: `src/instrumentation.ts` logs every missing production variable at start
    (`[config] …`, from `src/lib/ops/runtime-config.ts`); `/api/health` answers 200 with
    `configComplete` for the uptime monitor and the new Docker `HEALTHCHECK`; failed onOffice
    submissions are now logged (kind and error text, no contact data);
    `node scripts/smoke-test.mjs <origin>` checks a deployment read-only. Error tracking via a
    third-party service is deliberately not added (another processor for a low-volume site).
  - [x] Host configuration and monitoring verified in the Release section. The owner
    confirmed the OpenRouter spending cap on 29 November.
- [x] Production domain and environment configured. Approval recorded on 29 November.
  Production smoke tests passed on 25 December.

## P1 — content and operational follow-through

The machinery for these landed on 2026-09-03. What remains under each item is the part only a
person can close. Run `python scripts/content-governance-report.py` for the current list.

- [x] Establish content owners, review cadence, source links, checked-at dates, and expiry rules.
  `src/lib/content/provenance.ts` holds the typed `Provenance` record and the `CLAIM_REGISTRY`;
  `tests/contracts/provenance.test.ts` asserts the fields are present and coherent — deliberately
  not that a claim is true, so honest gaps stay recorded instead of being papered over.
  - [x] **Assign real owners** (2026-10-27). No claim reads `owner: 'unassigned'` any more: the
    four trust figures and the two founder figures are `management` / `provisional`, expiring
    2027-04-30. `tests/contracts/provenance.test.ts` pins that.
- [x] Validate local city/district content; noindex or consolidate thin/duplicated pages.
  The 103 district pages originally used `noindex`. Twelve German district pages were then
  approved for indexing, nine with price-atlas figures and three with sourced valuation copy.
  The five city hub pages remain indexed. Their hand-written local sections and focus areas
  are recorded as `provisional` under `locations:city-hubs`.
  `isRouteNoindex()` is now the single path from the route catalog to the robots tag; the
  district route and the generic catalog route previously branched on different fields.
  - [x] **Write real local content** for the five city hubs (2026-09-23). Sections and FAQs are
    hand-written per city in `src/content/locations/copy.ts`, built only from the price atlas,
    buyer profiles, references and testimonials; `tests/contracts/location-hubs.test.ts` fails if
    two cities share a heading or question again. Title, description and the answer line are
    still one sentence pattern. `locations:city-hubs` stays `provisional` until the client has
    read the copy.
- [x] Replace provisional ground-value and price-atlas data with dated sources and visible
  methodology. `/land-value` no longer ships its internal to-do note or "Entwurf" badges to
  visitors, `/market` no longer calls its own figures "aus dem Prototyp", and the previously
  dead `MarketCity.source` field now renders. All four data pages carry a shared
  `<DataProvenance>` block with `Stand: September 2026` and a named source.
- [x] Provide captions, text alternatives, and AI labels. `VideoDialog` renders
  `<track kind="captions">`, and every registry behind a video with sound (testimonials, TSV,
  bell, presentation, notary) carries an optional `captions` field that is passed at the call
  site — so a supplied WebVTT file renders with no code change. Alt text was already systematic,
  and AI visualizations were already labelled with the label baked into the image.
  - [x] **Supply WebVTT caption files** (2026-11-20). The listening review of the machine
    drafts in `assets/caption-review-2026-11-19/` was completed by the project owner and the
    eight German speech tracks are published next to their clips: six bell clips
    (`public/videos/bell/bell-0N.de.vtt`), Marcus Grun
    (`public/videos/engagement/tsv-marcus-grun-feedback.de.vtt`) and the website intro
    (`public/videos/home/website-intro.de.vtt`), wired through `germanCaptionsFor`
    (`src/lib/content/caption-tracks.ts`) and guarded by `tests/contracts/video-captions.test.ts`.
    The presentation, TSV signing and notary clips carry no speech, and the Wörnitzstraße tour
    only a song, so they get no speech captions (confirmed in the same review).
  - [x] **Transcripts for the four testimonial videos.** On expanding the disclosure in
    either site language, `VideoDialog` reads the existing German VTT and presents the
    transcript with `lang="de"`. Approved future tracks can use the same disclosure.
- [x] Measure which situational seller topics warrant distinct pages. The governance report
  compares the 12 situational routes against the article library and the guides they defer to
  (`CANONICAL_TARGETS`): four are covered by a guide, eight have neither.
  - [x] **Situational topics covered** — the governance report shows 0 open topics (2026-11-17).
  - [x] **Magazine and newsletter** — `/magazine` stays a single issue, no newsletter (owner,
    2026-11-17).
  - [x] **Staging page decisions** (owner, 2026-11-17): the "Innenarchitektin" exists and is named
    again in `StagingPage.honesty` (DE + EN); the three held-back clips (Vogelherdstraße, An den
    Hausäckern, Carl-Benz-Straße) stay out; "Entenberg" is correct.
  - [x] **Notary letterhead in the proof clip** — legible for ~0.3 s at 12.0 s in
    `videos/notary/notarial-records.mp4`; accepted as it is (owner, 2026-11-17).
  - [x] **Bylines stay editorial** — "Immonation Redaktion" / "Immonation Editorial" is the decided
    byline (owner, 2026-09-23); the governance report now only flags a missing author.
- [x] Reconcile the source asset manifest with `assets/media-library/`. The governance report
  checks every curated destination; all 104 are present on this checkout.
  - [x] Archived all 104 verified files, manifest and verification script on a second local disk
    in `EK-Quellen-2026-12-25.zip`. This is a local copy.

## Client change rounds 3–5 + 7 guide pages (received 2026-09-21)

Full plan with the status of each item, the registration recipe, verification and the asset brief:
`assets/new-plan/IMPLEMENTATION_PLAN.md` (gitignored, like all of `assets/`). Decisions taken
2026-09-21: the 7 pages ship in DE **and** EN; the missing table columns (Makler, Bedarfsausweis) come verbatim from
the updated `assets/Immonation_Master_Prototyp.html` (2026-09-21); the price atlas + valuation tool counts as done; keep
"eigener Architekt" (client confirmation); the review figures on `/immonation-erfahrungen` use the
PDF as written (4,9/230, 300+ on 10 portals); confirmed 2026-09-22: the company is
"IN Beteiligungs GmbH", the English translations are approved, and the legal facts in the guides
have been checked; Runde 3 Teil B stays a roadmap. Assets resolved:
group logos come from `assets/Logos Unternehnemensgruppe/`; `/reviews` reuses an existing
testimonial video; `/video` reuses `nuernberg-woernitzstrasse.mp4` (approved); the engagement
image stays a placeholder. Awards, "rund 60 Exemplare" and the new-build figures are confirmed as
written.

- [x] Commit the current WIP (price atlas valuation and the intro video are both done, company-group rename, live review figures).
- [x] **Company group:** remove Dream Living completely (`company-group.tsx`, `messages/*`,
  `public/images/group/dream-living.webp`, `/group`, `llms*.txt`, JSON-LD). Put in the three
  Runde 4 texts (DE + EN). Make the homepage graphic an org chart.
- [x] **`/reviews` in the new order:** customer video → portal profiles → overview block (300+ · 10 portals ·
  5,0 · Maklersieger) → Google reviews. Remove `ReviewScreenshotGallery`.
- [x] **`/ai` (Immobilien-KI):** expand with the core message and the disclaimer from Runde 4, plus FAQ.
- [x] **7 guide pages** (DE slug → content from the PDF, no menu entry, own meta, `FAQPage` +
  `BreadcrumbList`): `/spekulationssteuer-immobilie`, `/immobilie-verkaufen-ohne-makler`,
  `/immobilienpreise-nuernberg-2026` (table from `price-atlas-data.ts`),
  `/energieausweis-pflicht-kosten`, `/immobilie-verkaufen-checkliste-unterlagen`,
  `/sanierungsbeduerftige-immobilie-verkaufen`, `/immonation-erfahrungen`. Register them in
  `pathnames.ts` + `route-catalog.ts`, and add them to `llms.txt` / `llms-full.txt`.
- [x] **Homepage guide section** „Ratgeber – Antworten für Ihren Verkauf" with 7 cards, right after
  the new-build section (as in the prototype), plus contextual links (prices ↔ price atlas,
  renovation ↔ staging, Erfahrungen ↔ reviews).
- [x] **Homepage new-build section** "Neubau – exklusiver Vertriebszugang" (Runde 5; never name a
  developer, no menu entry).
- [x] **Homepage:** a more visual KPI strip, a calmer background for "Darum Immonation", and the financing block cut down to a teaser.
- [x] **Navigation:** "Nachfrage nach Stadtteil / Suchprofile" as item 03 in the Immonation menu, above Partnermakler.
- [x] **References:** Herzogenaurach Schützengraben → apartment, Zirndorf Carl-Benz-Straße → commercial.
  - [x] Zirndorf Gutenbergstraße (mid-terrace) and Marienbader Str. (single-family home) confirmed as
    filed by the project owner (2026-09-22).
- [x] **`/video`:** expanded, with the Wörnitzstraße tour as the reference video.
- [x] **Selling situations (Runde 3):** the 12 situation pages have their copy (owner, 2026-11-17).
- [x] Tests in the existing `PDF-*` scheme (`PDF-R3-…`, `PDF-R4-…`, `PDF-R5-…`, `PDF-G-…`) in
  `tests/e2e/andreas-pdf.spec.ts` / `tests/contracts/andreas-pdf.test.ts`. Also a contract test
  asserting that the `/immonation-erfahrungen` figures match the `google-reviews.ts` fallback.
- [ ] **Roadmap (Runde 3 Teil B)** — plan: `assets/new-plan/PLAN_money-pages-and-guides.md`.
  - [x] Phase A: 15 local sale pages (5 cities × Haus/Wohnung/Grundstück) with data gate, hidden.
  - [x] Phase B draft: local texts for 14 pages (Grundstück Forchheim has no land values).
  - [x] Phase B review → publish: 14 pages live (sitemap, `llms.txt`, city-hub and cross-city
    links); review fixes 2026-09-22 (15 static pathnames, texts server-only, three unbacked
    claims removed, land-specific process/CTA).
  - [x] Grundstück Forchheim published (2026-11-17). Range 240–1,115 €/m² for Wohnbauland in the
    Stadt Forchheim from the official list of the Gutachterausschuss Landkreis Forchheim
    (Stichtag 01.01.2026, lra-fo.de), now also a row on `/bodenrichtwert`; local text in
    `src/content/local-sales/copy.ts`. The list reserves publication, even of excerpts, to the
    committee's written consent; the owner chose to show the min–max range with the source, as
    for the other cities (2026-11-17). Re-check at the next Stichtag (01.01.2028).
  - [x] Phase C: 9 cornerstone guides (G1–G9) live, byline "Immonation Redaktion" on all 16 guides;
    `/nische/erbfall`, `/nische/trennung`, `/nische/kapitalanlage` defer to their guides (canonical,
    guide link, no Service schema) and the situations hub links the guides directly.
  - Dropped 2026-09-23: G10 "Wie lange dauert ein Immobilienverkauf?" was not on the client's
    topic list (Runde 3 names 11 topics, three of which already existed) — it was a proposal of
    ours to reach the lower end of the requested "10–15 Cornerstone-Artikel". The 6–12 weeks
    figure is the client's own claim, not a measurement, and stays where it already is (FAQ,
    homepage figure) rather than carrying a page of its own.
  - [ ] Not scheduled: individual text for the 119 district pages, annual market report,
    `RealEstateAgent`/`RealEstateListing` schema, (VideoObject: done; per-person bylines decided against, 2026-09-23.)

## Founder page Erman Karabacak (received 2026-10-22)

Built at `/ueber/erman-karabacak` · `/about/erman-karabacak` from the client's HTML draft;
copy in `FounderPage`, non-text facts in `src/lib/content/founder.ts`.

- [x] **LinkedIn profile URL** → `FOUNDER.linkedinUrl` (supplied 2026-10-22); drives both
  LinkedIn buttons and the Person `sameAs`.
- Dropped 2026-10-23: the practice story „Aus reinem Boden wurde ein Zuhause" (the brief's
  11th H2, with before/after photos). Its town and unit count were placeholders in the brief
  and public research found neither, so the page ships with 10 H2. Re-adding it needs the
  client's facts plus the copy from the original brief.
- [x] Client claims in `provenance.ts`: ≈120 own residential units, 1,000+ LinkedIn contacts —
  `management` / `provisional` since 2026-10-27, re-check by 2027-04-30.
- Deliberate deviations: the four-seal JPG is not used (F.A.Z./Capital seals are licensed, the
  Capital seal reads „gültig bis 10/25") — the awards are a text list linking to
  `/auszeichnungen`; the Google figure is the live/confirmed value (230 · 4,9), not „über 230";
  the meta title ends „· Immonation" via the layout template instead of „| Immonation".

## Karriere / Stellenangebote (received 2026-10-22, docx dated 2026-10-05)

Hub `/karriere` · `/careers` plus seven job pages under `/karriere/[slug]` · `/careers/[slug]`
with `JobPosting` JSON-LD; copy in `CareersPage`, records in `src/lib/content/jobs.ts`.

- [x] **Dauerhaft ausgeschriebene Stellen ohne künstliche Frist** (abgeglichen 2026-11-19).
  Das im Backlog überholte Datum 2030-12-31 wurde bereits bei der SEO-Abnahme aus dem
  `JobPosting` entfernt. `validThrough` nur bei einer tatsächlichen Bewerbungsfrist angeben.
- [ ] Bei einer Besetzung den Status der betroffenen Stelle in `jobs.ts` auf `filled` setzen.
- [x] **No WhatsApp** (owner, 2026-10-27) — not for applications and nowhere else on the site.
  Removed from the CTA lists in `docs/`; the code never had it.
- [x] **Bewerbungsformular** (Kundenwunsch 2026-11-22) auf `/karriere` (Initiativbewerbung
  vorausgewählt) und jeder Stellenanzeige (Stelle vorausgewählt). `POST /api/application`
  schickt alle Angaben samt PDFs per Mail an `LEAD_MAIL_TO` (sonst info@immonations.de), bewusst
  nicht nach onOffice; danach der Atondix-Abrechnungshinweis an `LEAD_AUDIT_MAIL_TO` wie bei
  den anderen Formularen (nur Referenz, Entscheidung 2026-11-22). Weiter auf `/danke/karriere`.
  Datenschutz-Abschnitt „Bewerbungen" DE/EN angepasst.
- [x] **Eingangsbestätigung an Besucher und Bewerber** (Kundenwunsch, umgesetzt 2026-11-26):
  Nach angenommener Anfrage geht über das Postfach von immonations.de eine Bestätigung mit Anfragenummer an die
  angegebene Adresse (Kontakt, Neubau, Bewertung, Suchauftrag, Tippgeber, Handbuch, KI-Rückruf
  mit E-Mail, Bewerbung; nicht bei Downloads), höchstens drei pro Adresse und Tag. onOffice
  bekommt weiterhin nur die Anfrage. Datenschutz DE/EN angepasst. Code in
  `src/lib/leads/confirmation-mail/`, Tests in `tests/contracts/confirmation-send.test.ts`.
  Offen nur noch die Einrichtung (siehe „Zwischen Abnahme und Release“).
- [x] Größenlimits für Bewerbungen geprüft (2026-11-27). 15 MB Anhänge ergeben kodiert ca.
  21 MB. Das passt auf dem ganzen Weg: Host Europe erlaubt 50 MB je Mail beim Senden über
  `anfrage@` und beim Empfang in info@ ([FAQ](https://www.hosteurope.de/faq/e-mail/hinweise-zu-fehlern/groesse-emailkonten-und-emails)),
  und die Weiterleitung an Gmail nimmt bis 50 MB an. Der Proxy der Demo lässt 16 MB durch: Ein
  16-MB-POST auf `/api/application` endet mit 403 aus der Origin-Prüfung der App, nicht mit 413.
  Das Limit von 15 MB bleibt.
- [x] Am 25. Dezember den 16-MiB-POST auf `/api/application` mit ungültiger Herkunft
  wiederholt. Die App antwortete mit 403 und `blocked`. Die Anfrage enthielt keine
  Bewerberdaten. Der Test belegt die Reaktion auf die angegebene Größe bis zur Origin-Prüfung.
- [ ] Testbewerbung mit mehreren PDFs an einen freigegebenen Testempfänger abschließen.
- Decided 2026-10-22 by the user: no Ansprechpartner block. (The „no upload form" part of
  that decision was superseded by the client on 2026-11-22, see above.) „Zertifizierte Wohnflächen" (Bauzeichner)
  stays as the client wrote it. The old „Freie Vertriebspartner / 20 %
  Provision" section was replaced by the docx copy, only the `/partnermakler` teaser remains.

## P2 — product decisions (taken 2026-09-03)

All four were decided on 2026-09-03. They are now scoped work, not open questions. None should
start before the P0 blockers they depend on are closed. 2026-11-17: deferred for now; whether
each one has to ship before launch is to be decided before launch (owner).

- [x] **Release the Immonation Assistant with callback capture.** The guarded assistant is built
  (`/api/chat`, `src/lib/chat/`, `docs/chatbot-operations.md`) and available with OpenRouter on
  staging. Before launch, configure `OPENROUTER_API_KEY` on the production host and confirm the
  spending cap in the OpenRouter dashboard.
  **Launch gate (2026-09-21):** `/ki` and the
  homepage teaser now describe the assistant as a finished product (no "preview"/"demo" wording), on
  the owner's word that it ships before the site is released. Do not release the site with the
  demo still behind that copy. Answers grounded in the
  approved corpus only (FAQ registries, the 77-entry glossary, catalog pages, `llms-full.txt`),
  with an explicit refusal boundary outside it, plus qualification and routing into the existing
  valuation and contact flows.
  - Prerequisites decided 2026-11-20: retention (3 years, `LegalPrivacy`), recipient
    (`info@immonations.de` + onOffice) and response wording ("zeitnah"). Failure recovery and
    logging now match the other forms (`deliverLead`).
  - [x] Contact step inside the chat (2026-11-21): "Rückruf anfordern" in the panel footer opens
    a plain form outside the model (name, phone or e-mail, optional message, consent, ALTCHA)
    posting to `/api/chat-lead` (`readGuardedJson` + `deliverLead`, `Kennzeichnung: KI-ASSISTENT`).
    Decided "ohne Verlauf": no transcript or summary is sent. `LegalPrivacy` (KI section, DE + EN)
    and `docs/chatbot-operations.md` updated; contract tests and an e2e test cover it.
  - Decided (owner, 2026-11-27): escalation, answer-quality ownership, `OPENROUTER_API_KEY` and spending cap are settled.
  - Live prerequisites: onOffice credentials, `OPENROUTER_API_KEY` and a spending cap.
- [ ] **Build the market heatmap, gated on a sample threshold.** Render only districts whose
  sample count clears a stated minimum; grey out the rest and name the threshold on the page,
  consistent with the price atlas's existing "Dünne Datenlage wird benannt" methodology card.
  - Label the greyed-out districts explicitly as *no data*, not as *no market* — an unlabelled
    gap on a map reads as the latter.
  - Reassess coverage once OnOffice inventory lands (P0); the current 38–85 samples per district
    are first-party only.
- [ ] **Email-based saved searches. No accounts.** Alerts by email with no login, no password
  storage, no account recovery, no session security. Explicitly rules out favorites and buyer
  profiles.
  - Needs a real submission and consent flow — the current download gate validates an address
    and transmits nothing (see P0). Reuse whatever that gap is closed with.
- [x] **Dropped (owner, 2026-11-17): the homepage stays as it is** — the link to `/engagement`
  is enough. Original plan: **Give community content a full homepage section.** Same weight as the marketing and
  testimonial sections, drawing on `/engagement` (Uganda donation, TSV Zirndorf sponsorship —
  releases filed 2026-09-03).
  - Watch the conversion path: the homepage already runs long, so verify the valuation
    call-to-action is still reachable without excessive scrolling after this lands.
