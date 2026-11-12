# Keyword-Recherche für den Erststart, 13. November 2026

Die neue Website braucht vor dem Start eine klare Zuordnung kaufnaher Suchanfragen. Dafür wurden Projektvorgaben, die noch erreichbare Altwebsite, alle 276 vorhandenen kanonischen URLs und 20 repräsentative Websuchanfragen abgeglichen. Das Ergebnis ergänzt die bisherige Überschneidungsprüfung um konkrete Optimierungen für Verkäufer, Bewertung und Käufer. Fehlende Search-Console-Daten verhindern diese Arbeit nicht.

Die vollständige Zuordnung je URL und die Abdeckung der sechs Zielstädte stehen in [launch-keyword-targets.json](launch-keyword-targets.json). Die genaue Liste der in diesem Arbeitsstrang geänderten Übersetzungsschlüssel samt Vorher/Nachher steht in [launch-keyword-copy-edits.json](launch-keyword-copy-edits.json). Die ursprüngliche Bestandsaufnahme bleibt [keyword-map.json](keyword-map.json).

## Erkenntnis und belastbare Grenzen

- Die bisherigen Hauptziele waren beabsichtigt, nicht nachweislich erfolgreich: Die alte Startseite nennt Nürnberg als Maklerziel und Fürth, Erlangen und Zirndorf als Gebiet; die Verkaufsseite nennt zusätzlich Schwabach. Daraus lassen sich Zielbegriffe rekonstruieren, keine bestehenden Positionen oder Besucherzahlen. Quellen: [alte Startseite](https://www.immonationgmbh.de/), [alte Verkaufsseite](https://www.immonationgmbh.de/immobilienverkauf-mit-der-immonation-gmbh).
- `assets/new-plan/Immonation_Aenderungen_Andreas_Runde3.docx.md`, B2/B3, fordert ausdrücklich Objektart × Stadt sowie individuelle Metadaten und interne Cluster. `PLAN_money-pages-and-guides.md` konkretisiert fünf Städte × drei Objektarten. 14 dieser 15 Seiten sind veröffentlicht. Die zwölf ausdrücklich gewünschten Grundlagenratgeber sind inhaltlich abgedeckt; es fehlt kein komplettes Grundlagen-Cluster.
- Die Suchstichprobe zeigt passende Seitentypen: lokale Maklerseiten, Verkäuferleistungen, Objektart×Stadt, Bewertungsanfragen und einzelne Spezialleistungen. Sie ist kein standardisierter Google-/Maps-Rankingscan. Einige kurzen Suchanfragen lieferten auch Käuferangebote und Verzeichnisse. Deshalb werden weder Suchvolumen noch Rangpositionen, Wettbewerbsstärke oder Erfolgschancen quantifiziert.
- Alle 276 bestehenden URLs bleiben berücksichtigt. Es wurden nicht 276 einzelne SERPs untersucht. Die übrigen Detailziele stammen aus dem vollständigen Inhaltsabgleich; diese unterschiedliche Evidenzstufe ist in JSON ausdrücklich vermerkt.

## Klare Eigentümer der wichtigsten Suchintentionen

| Suchanfrage / Aufgabe | Bestehendes Hauptziel | Entscheidung zum Start |
|---|---|---|
| Immobilienmakler Nürnberg, Makler Nürnberg | `/de` | Allgemeine lokale Maklersuche; Startseite bleibt Hauptziel. |
| Immobilie verkaufen Nürnberg, Immobilienverkauf Nürnberg | `/de/verkaufen` | Verkäuferleistung mit Region im Metatitel; erzählerische H1 bleibt. |
| Immobilienbewertung Nürnberg, kostenlos, vor Ort | `/de/bewertung` | Bewertungsanfrage; Fürth/Erlangen/Zirndorf bleiben regionale Nebenbegriffe derselben echten Leistung. |
| Nürnberg Stadtteile, Immobilienmarkt, lokale Lagen | `/de/stadt/nuernberg` | Unterstützender Stadt-/Marktüberblick, kein zweiter allgemeiner Makler- oder Verkäufer-Einstieg. |
| Haus/Wohnung/Grundstück verkaufen + einzelne Stadt | jeweilige veröffentlichte lokale Verkaufsseite | Lokalen Seitentitel und eigene Daten behalten. Regionale Objektart-Ratgeber liefern Vorbereitung und Unterlagen. |
| Immobilie diskret verkaufen Nürnberg, Off-Market | `/de/suchkunden` | Vorhandene qualifizierte Käuferprofile und diskrete Ansprache nutzen; keine zusätzliche ähnliche Off-Market-Seite. |
| Immobilien kaufen Nürnberg | `/de/angebote` | Kaufinteresse sichtbar in der Käufer-H1; Suchauftrag bleibt eine eigene Aufgabe. |
| Wohnflächenberechnung Nürnberg, Grundrisse | `/de/wohnflaeche` | Ort im Metatitel; vorhandenen Ingenieur-/Verkaufsbezug erhalten. |
| Mehrfamilienhaus, Zinshaus, Anlageobjekt verkaufen | `/de/objektart/mehrfamilienhaus` | Ein gemeinsames regionales Leistungsziel; ein natürlicher deutscher Synonymhinweis genügt. |
| Baufinanzierung, Immobilienfinanzierung Nürnberg | `/de/finanzierung` | Beide Begriffe natürlich abdecken; benannten Partner beibehalten. |

Englisch verwendet die tatsächlichen Entsprechungen, etwa `estate agent Nuremberg`, `sell property Nuremberg`, `property valuation Nuremberg` und `property for sale Nuremberg`. Eine englische lokale Maklerseite ist ein beobachteter Seitentyp, keine belegte Nachfragegröße. Keine Behauptung eines nicht bestätigten Expat-, Vollmachts- oder Rundumservices allein aus Wettbewerbertexten ableiten. Beispiel: [Engel & Völkers Nuremberg, Englisch](https://www.engelvoelkers.com/de/en/shops/nuernberg-zentrum).

## Abdeckung der sechs Zielstädte

| Stadt | Allgemeine Maklersuche | Haus / Wohnung verkaufen | Grundstück verkaufen | Bewertung |
|---|---|---|---|---|
| Nürnberg | Startseite | zwei lokale Zielseiten | lokale Zielseite | zentrale Bewertungsseite |
| Fürth | Stadtseite | zwei lokale Zielseiten | lokale Zielseite | zentrale Seite + regionaler Kontext |
| Erlangen | Stadtseite | zwei lokale Zielseiten | lokale Zielseite | zentrale Seite + regionaler Kontext |
| Zirndorf | Stadtseite, tatsächlicher Firmensitz | zwei lokale Zielseiten | lokale Zielseite | zentrale Seite + regionaler Kontext |
| Schwabach | Stadtseite | bereits sekundär im lokalen Inhalt; keine eigenen Typ-URLs | Stadtseite + regionaler Grundstücksratgeber | zentrale Seite + Stadtseiten-Verweis |
| Forchheim | kein eigenständiger Stadt-/Makler-Hub | zwei lokale Zielseiten vorhanden | lokale Seite zurückgestellt | regionale Anfrage-/Verkaufsstrecke, keine eigene Bewertungs-URL |

Fürth, Erlangen, Zirndorf und Schwabach dürfen auf ihrer bestehenden Makler-Stadtseite auch den allgemeinen Immobilienverkauf der Stadt erklären. Eine eigene zusätzliche URL für jede Formulierung ist nicht notwendig. Die Nürnberger Stadtseite hat wegen der stärkeren Start- und Verkäuferseite ausdrücklich eine unterstützende Rolle.

**Bestätigte Lücken, deren Ausbau nicht Teil dieser Runde ist:** Forchheim hat keinen allgemeinen lokalen Makler-Hub; das wurde im September ausdrücklich so entschieden. Die bestehenden Forchheimer Haus-/Wohnungsseiten und passende Markt-/Regionlinks können bereits gestärkt werden. Eine neue Stadtseite wäre ein späterer, eigener Inhaltsauftrag. Schwabach hat keine Haus-/Wohnung-Landingpages und keine Stadtteilwerte im Preisatlas; vorhandene Vergleichsverkäufe, Suchprofile und Stadtseiteninhalte bleiben der ehrliche Ausgangspunkt. Keine neuen Ortsseiten aus bloß getauschten Städtenamen erzeugen.

Grundstück Forchheim bleibt bis zur Erfüllung seiner bestehenden Daten-/Freigabeschranke zurückgestellt. Eine allgemeine Websuche nach Grundstücken ersetzt keinen verlässlich belegten Bodenrichtwert und keine passende lokale Leistung. Auch nicht veröffentlichte Stadtteilseiten werden durch diese Recherche nicht freigegeben.

## Konkrete kleine Änderungen

In diesem Arbeitsstrang umgesetzt:

- Verkäufer-Metatitel: **Immobilie verkaufen Nürnberg & Region**; Englisch entsprechend. Die bisherige Beschreibung und erzählerische H1 bleiben.
- Bewertungs-Metatitel: **Immobilienbewertung Nürnberg – kostenlos & vor Ort**; Englisch entsprechend. Keine Behauptung eines Verkehrswertgutachtens, einer Zertifizierung oder einer sofortigen verbindlichen Bewertung ergänzt.
- Käufer-H1: **Immobilien kaufen in Nürnberg & der Region**; Englisch entsprechend. Die vorhandene Angebotsübersicht bleibt ihr Ziel.
- Wohnflächen-Metatitel: **Wohnflächenberechnung Nürnberg & professionelle Grundrisse**; Englisch entsprechend. H1, Ingenieurbezug und Leistungsbeschreibung bleiben.
- Die deutsche Finanzierungsbeschreibung enthält jetzt natürlich **Immobilienfinanzierung**; der Titel behält **Baufinanzierung**. Englisch war mit `property financing` bereits passend.
- Nürnberg-Stadtseite: Metatitel **Nürnberg: Stadtteile, Immobilienmarkt & Verkauf**, H1 **Immobilien in Nürnberg: Stadtteile & Verkauf**. Englisch entsprechend. Die Überschriften benennen die bereits vorhandene lokale Einordnung.
- Auf der Mehrfamilienhausseite ergänzt eine bestehende deutsche Abschnittsüberschrift einmal **Zinshaus**. Keine eigene Synonymseite und keine künstliche englische Übertragung.
- Übersetzungsschlüssel für die vom Hauptarbeitsstrang ergänzten Footerlinks: Sitemap, Suchauftrag und REVIER Magazin in beiden Sprachen.

Mit dem Hauptarbeitsstrang abgestimmt: `/suchkunden` erhält einen erklärenden Metatitel für diskreten Verkauf und Käuferprofile; die bestehende erzählerische H1 bleibt. Die Quelle ist bereits inhaltlich passend: qualifizierte Profile, kontrollierte Ansprache und Verkauf ohne öffentliches Inserat werden erklärt. Die Metadaten sollten diese Leistung ausdrücklich nennen. Ein beobachtetes lokales Beispiel ist [Immopartner: diskreter Wohnungsverkauf](https://www.immopartner.de/eigentuemer/verkaufen/wohnung/diskreter-verkauf/).

## Was die Suchstichprobe tatsächlich belegt

| Queries | Beobachtung und Konsequenz |
|---|---|
| Q01–Q04: Makler/Verkauf Nürnberg, Fürth, Erlangen, Zirndorf | Passende lokale Anbieter- und Leistungsseiten beobachtet. Lokale Makler- und Verkäuferziele sind mit dem Geschäftsmodell vereinbar. Beispiele: [ImmoNürnberg Verkäuferleistung](https://www.immonuernberg.de/immobilie-verkaufen/), [ASS Erlangen](https://www.assmakler.com/immobilie-verkaufen-erlangen.xhtml), [BDZ Zirndorf](https://www.bdz-zirndorf.de/leistungen/immobilie-verkaufen/). |
| Q05–Q06: Makler Schwabach, Forchheim | Lokale Makleraufgabe vorhanden; Forchheim fehlt im neuen Bestand als allgemeiner Hub. Beispiele: [Silbernest Schwabach](https://www.silbernest-nuernberg.de/immobilienmakler/schwabach), [Rössler Forchheim](https://immo-roessler.de/). |
| Q07–Q08: Bewertung Nürnberg / Region | Bewertungsanfragen werden als eigene Service-/Anfragestrecke bedient; die bestehende Bewertung sollte diese Sprache im Metatitel tragen. Beispiel: [myhome](https://my-home.de/). Dessen eigene Ergebnis- und Zeitversprechen werden nicht übernommen. |
| Q09–Q12: Haus Nürnberg/Erlangen, Wohnung Fürth/Zirndorf | Gemischte Treffer aus Verkauf und Käuferangeboten. Wo passend, eigene Objektart×Stadt-Seiten beobachtet; das bestätigt die vorhandene Seitenart, keine Nachfragezahl. Beispiel: [Maja Prenzel, Wohnung Fürth](https://www.maja-prenzel.immobilien/wohnung-verkaufen-fuerth/). |
| Q13–Q15: Haus Schwabach, Wohnung/Grundstück Forchheim | Unterschiedlich brauchbare Treffer. Wohnung Forchheim hat passende Verkäuferseiten; Grundstücktreffer liefern keinen Grund, die lokale Freigabeschranke aufzuheben. Beispiel: [Sandy Hellrung, Wohnung Forchheim](https://sandyhellrung-immobilien.de/regionen/immobilienmaklerin-forchheim/wohnung-verkaufen-forchheim/). |
| Q16: Mehrfamilienhaus verkaufen Nürnberg | Spezifische Anleger-/Off-Market-Seiten beobachtet; regionale MFH-Seite ausbauen statt Synonymseiten anzulegen. Beispiel: [Sedatum](https://sedatum.com/mehrfamilienhaus-verkaufen-nuernberg.html). |
| Q17–Q18: Wohnflächenberechnung / diskreter Verkauf Nürnberg | Eigenständige Serviceintentionen beobachtet; bestehende Seiten sind passend. Beispiel: [Bauexperts Nürnberg](https://www.bauexperts-nuernberg.de/beratung-und-begutachtung/wohnflaechenberechnung). Dessen eigenständiges Gutachterangebot wird nicht als Immonation-Leistung unterstellt. |
| Q19–Q20: englischer Makler Nürnberg / Hausverkauf Erlangen mit Makler | Passende Sprach-/Leistungsseiten beobachtet; lokalisierte Begriffe und Erlanger Hausseite sind sinnvoll. Beispiel: [Ulrichs Hausverkauf](https://www.ulrichs-immobilien.de/hausverkauf/). |

Die exakten 20 Suchformulierungen und Quellenbezüge stehen in JSON. Eine Quelle kann einen passenden Seitentyp illustrieren, ohne das Ergebnis jedes verwandten Queries abzubilden. Q11, Q12 und Q15 wurden ausdrücklich als gemischte/unzureichende Stichproben bewertet. Aus diesen Stichproben entstehen keine zusätzlichen Seitenaufträge.

## Historischer Leistungsumfang und Migration

Die Altseite bietet **Mietverwaltung** als eigenständige Leistung mit Neuvermietung, Mietverträgen, Mieterkommunikation und laufender Betreuung an. Die neue Gruppenseite erklärt Gesellschaften und Tätigkeitsbereiche und ist dafür kein gleichwertiger Ersatz. Ob diese Dienstleistung weiterhin vermarktet wird, ist eine Geschäftsumfangsfrage. Bei Bestätigung wäre eine eigene passende Leistungsseite später sinnvoll; ohne Bestätigung keinen neuen Service versprechen und die offene Alt-URL-Zuordnung nicht als erledigt ausgeben. Quelle: [alte Mietverwaltungsseite](https://www.immonationgmbh.de/mietverwaltung). Das ist eine Migrations-/Angebotslücke, kein Beweis verlorener Rankings.

Die alte Preisübersicht richtet sich an mehrere Städte. Ihr spätes Redirectziel sollte entsprechend die passende regionale Markt-/Atlasaufgabe abbilden; der ausschließlich Nürnberger Jahresratgeber ist keine automatische Gleichwertigkeit für Fürth und Erlangen. Details bleiben im Migrationsarbeitsstrang. Quelle: [alte regionale Preisübersicht](https://www.immonationgmbh.de/immobilienpreise-nuernberg-furth-erlangen).

## Prüfgrenze

Diese Recherche liefert umsetzbare Erststart-Ziele ohne historische Rankings. Neue Messdaten dienen nach Veröffentlichung der Feinsteuerung, nicht als Vorbedingung für klare Titel, passende Inhalte und eine funktionierende interne Verlinkung. Keine neue Seite, Canonical-Umstellung, Veröffentlichung oder behauptete Positionsverbesserung ist aus dieser Recherche allein erfolgt. Den abschließenden integrierten Build und die Metadatenkontrolle führt der Hauptarbeitsstrang aus.
