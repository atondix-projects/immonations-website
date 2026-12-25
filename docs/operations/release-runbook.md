# Release- und Betriebs-Runbook

Betrieb geprüft am 25. Dezember 2026. Gilt für die Produktion auf `www.immonationgmbh.de` (Hetzner, ein
Container aus dem `Dockerfile`, Deployment über den Site-Service im Cockpit-Kundenpanel).
Die bisherige Demo `immonationgmbh.sites.atondix.de` leitet öffentliche Seiten per 301
auf die Hauptdomain um.

Vollständige Anfragen liegen in onOffice. Die E-Mail an Immonations enthält die
Formulardaten. atondix erhält die onOffice-Datensatznummer, die kurze Website-Anfragenummer
und den initialen Abrechnungsstatus. Die Anfragenummer steht auch in der onOffice-Notiz.
Anrede, Vor- und Nachname sind in jedem Formular Pflicht und werden in getrennte
onOffice-Felder geschrieben. Die PDFs für Bewertung und Suchauftrag liegen unter „Dateien“
im onOffice-Adressdatensatz. Die Suchkriterien stehen auch in der Notiz.
Bei einem PDF-Fehler bleibt die Anfrage gespeichert. Im Log steht `Lead attachment failed`.
Das Staging-Protokoll liegt außerhalb des zustandslosen Website-Containers (Abschnitt 3).
Die öffentliche Staging-Seite benachrichtigt bei regulären Anfragen Immonations und atondix.
Für Versandtests ohne Immonations-Mail eine isolierte Instanz mit explizit gesetzten,
freigegebenen Zielen in `LEAD_MAIL_TO` und `LEAD_AUDIT_MAIL_TO` verwenden. Ohne
`LEAD_MAIL_TO` verwendet die App die Immonations-Adresse aus dem Impressum.

## 1. Umgebungsvariablen (vor dem ersten Start)

Vorlage: `.env.example`. Fehlt eine Pflichtvariable, schreibt der Server beim Start eine
Zeile `[config] NAME: …` ins Log, und `/api/health` meldet `configComplete: false`.

| Variable | Pflicht | Wert / Herkunft |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | ja | Adresse, unter der der Container gerade erreichbar ist, ohne Schrägstrich am Ende. Nur zur Laufzeit gelesen: Herkunft der Logos in Bestätigungsmails und eine der zwei zulässigen Chat-Origins (die andere ist immer `https://www.immonationgmbh.de`). Canonical, Sitemap und OG-Bilder kommen fest aus `SITE.url` (`src/lib/seo/site.ts`); kein Rebuild nötig. Auf Staging `https://immonationgmbh.sites.atondix.de`, nach dem Domainwechsel `https://www.immonationgmbh.de` (Abschnitt 7). |
| `ONOFFICE_API_TOKEN`, `ONOFFICE_API_SECRET` | ja | onOffice → Extras → Einstellungen → API-User. Ohne sie antwortet jedes Formular mit 503. |
| `ALTCHA_HMAC_SECRET` | ja | `openssl rand -hex 32`, einmal erzeugen und behalten. |
| `LEAD_SMTP_HOST`, `_PORT`, `_USER`, `_PASSWORD` (`_FROM`) | ja | Postfach `anfrage@immonations.de` bei Host Europe (Abschnitt 1a). Port 587 (STARTTLS); 465 ist am Hetzner-Server ausgehend gesperrt. |
| `LEAD_MAIL_TO` | nein | Standard ist die Impressums-Adresse. |
| `LEAD_AUDIT_MAIL_TO` | ja | Internes atondix-Zielpostfach für Datensatznummer, Anfragenummer und Abrechnungsstatus. |
| `LEAD_CONFIRMATION_FROM` | ja | Absender der Eingangsbestätigung an Besucher, z. B. `Immonation <anfrage@immonations.de>`. Gleiches Postfach wie `LEAD_SMTP_FROM` (Abschnitt 1a). Leer = keine Bestätigung. |
| `OPENROUTER_API_KEY` | ja, solange `/ki` online ist | Zusätzlich im OpenRouter-Dashboard ein **Ausgabenlimit** setzen. |
| `TRUST_PROXY` | ja, nach Prüfung | `true` erst, wenn Abschnitt 2 erfüllt ist. |
| `ANALYTICS_ENABLED` | ja | `true` für die Statistik nach Zustimmung, `false` für eine bewusste Pause. |
| `ANALYTICS_ORIGIN` | bei aktiver Statistik | Muss exakt der öffentlichen Website-Adresse entsprechen, ohne Pfad oder abschließenden Schrägstrich. |
| `ANALYTICS_UMAMI_URL`, `ANALYTICS_UMAMI_WEBSITE_ID` | bei aktiver Statistik | Interne HTTP(S)-Adresse ohne Pfad oder Zugangsdaten und UUID der richtigen Umami-Website. |
| `ANALYTICS_TRUST_CADDY`, `ANALYTICS_IP_KEY` | bei aktiver Statistik | Proxy-Vertrauen ausdrücklich setzen. Nur bei geprüftem, privatem App-Port auf `true` stellen. Dann ist ein separater geheimer Schlüssel erforderlich. |
| `GOOGLE_BUSINESS_*` | nein | Erst nach Freigabe der Business-Profile-API; bis dahin kuratierte Bewertungen. |

Secrets nur im Site-Service hinterlegen, nie im Repository oder in Tickets.

## 1a. E-Mail-Versand über das Postfach von immonations.de (Host Europe)

Entscheidung 2026-11-27 (Projektinhaber): Alle Mails der Website gehen über den bestehenden
Mailserver von immonations.de bei Host Europe (WebPack, MX `mx0.immonations.de` =
`mx0.webpack.hosteurope.de`). Es gibt keinen zusätzlichen Versanddienst und keine
Übermittlung in die USA. onOffice erhält nur die Anfrage. Über diesen Zugang laufen:

- die Team-Mail an info@ (`LEAD_MAIL_TO`),
- der Abrechnungshinweis an atondix (`LEAD_AUDIT_MAIL_TO`),
- die Eingangsbestätigung an den Besucher (`LEAD_CONFIRMATION_FROM`). Sie geht raus bei
  Kontakt, Neubau, Bewertung, Suchauftrag, Tippgeber, Handbuch, KI-Rückruf mit E-Mail und
  Bewerbung, nicht bei Vorlagen-Downloads. Je Empfängeradresse höchstens drei in 24 Stunden.
  Antworten gehen an info@.

Stand der Einrichtung (2026-11-27, im KIS erledigt):

- Postfach angelegt: Konto `wp13618943-anfrage`, Adresse `anfrage@immonations.de`, Viren- und
  Spamschutz an. Eingehende Mails an anfrage@ werden an info@immonations.de weitergeleitet.
- Postausgang: `wp13618943.mailout.server-he.de`, Port 587 (STARTTLS), vom Server aus geprüft (Login `235`, Zertifikat gültig für `*.mailout.server-he.de`). Port 465 und 25 sperrt Hetzner ausgehend. Früher lokal geprüft mit gültigem
  Zertifikat (Gegenstelle `wp630.webpack.hosteurope.de`).
- DKIM ist aktiv und veröffentlicht (`he244126._domainkey.immonations.de`).
- SPF unverändert (`v=spf1 a mx include:spf.server-he.de -all`).
- DMARC angelegt: `_dmarc.immonations.de` TXT `v=DMARC1; p=none` (bewusst ohne `rua` — keine Berichte an info@).
- DNS-Verwaltung: KIS → Domainservices → „DNS bearbeiten“ (Nameserver ns25/ns26.domaincontrol.com).

Noch offen:

1. Auf Staging und Produktion setzen (Passwort hat nur der Projektinhaber):

   | Variable | Wert |
   |---|---|
   | `LEAD_SMTP_HOST` | `wp13618943.mailout.server-he.de` |
   | `LEAD_SMTP_PORT` | `587` |
   | `LEAD_SMTP_USER` | `wp13618943-anfrage` (Kontoname, nicht die Adresse) |
   | `LEAD_SMTP_PASSWORD` | Passwort des Kontos |
   | `LEAD_SMTP_FROM` | `anfrage@immonations.de` |
   | `LEAD_CONFIRMATION_FROM` | `Immonation <anfrage@immonations.de>` |

2. Testen: markierte Anfrage an ein eigenes Gmail- und ein Outlook-Postfach. Prüfen: Eingang im
   Posteingang (nicht Spam), `spf=pass`, `dkim=pass` und `dmarc=pass` im Header, Logo sichtbar,
   Antwort geht an info@. Im Log stehen `"channel":"visitor","status":"accepted"` und dieselben
   Werte für `immonation` und `atondix`.
3. Nach zwei Wochen ohne Zustellprobleme DMARC auf `p=quarantine` anheben.
4. Bei Engpässen im Versandlimit des Pakets auf einen EU-Versanddienst mit AVV wechseln (nur die
   `LEAD_SMTP_*`-Werte ändern).

Vorschau aller Vorlagen: `/de/mail-vorschau` (nur Demo und lokal).

## 2. Reverse-Proxy

Der Container lauscht auf Port 3000. Der Proxy davor muss:

1. **`X-Real-IP` überschreiben**, nicht durchreichen. nginx: `proxy_set_header X-Real-IP $remote_addr;`
   Traefik/Caddy setzen den Header ebenfalls nur, wenn er nicht vom Client übernommen wird — prüfen.
2. **Port 3000 nicht öffentlich erreichbar** machen (nur im Docker-Netz oder an `127.0.0.1` gebunden).
3. `Host` bzw. `X-Forwarded-Host` korrekt setzen — die Formulare vergleichen `Origin` mit dem Host.
4. HTTP direkt auf HTTPS mit www leiten (308). HTTPS ohne www wechselt per 301 auf www.

Am 25. Dezember 2026 war Container-Port 3000 nur an `127.0.0.1:32794` gebunden.
Die App ist über den stabilen Containernamen `atondix-immonationgmbh:3000`
erreichbar. Bei einem Wechsel des Namens oder des internen Ports auch die
Proxy-Datei anpassen. Komprimierung, Sicherheitsheader und das Überschreiben
von `X-Real-IP` mit der Adresse der Gegenstelle beibehalten.

### Direkte Weiterleitungen

[immonation-redirects.caddy](immonation-redirects.caddy) separat neben der generierten
`/etc/caddy/dickpit/sites.caddy` im Proxy-Container bereitstellen. Der Deploy-Agent
erkennt die beiden öffentlichen Hosts in der eigenen Datei und lässt sie bei der
Synchronisierung aus dem generierten Block heraus. Die Vorschau bleibt in Cockpit.
Das App-Deployment installiert diese Datei nicht. Bei einem Umzug die Datei in
die neue Proxy-Konfiguration übernehmen und den Upstream prüfen.

Die Sprachwahl für `/` bleibt bei der App. Die vier Altpfade mit und ohne Schrägstrich
führen direkt zum endgültigen Ziel. Bei Änderungen die Zieladressen mit `next.config.ts`
und der [Weiterleitungsliste](../seo/weiterleitungen-altseite.csv) abgleichen.

Vor der Umstellung beide Dateien sichern. Beim ersten Einrichten oder Entfernen die
Cockpit-Domains synchronisieren, damit beide Hosts genau einmal für HTTPS definiert
sind. Vor dem Reload die vollständige Konfiguration mit `caddy validate` prüfen.
Mit `caddy reload` aktivieren und `node scripts/check-redirects.mjs` gegen die
Live-Domain ausführen. Für einen Rollback die vorherige Zuordnung der beiden Hosts
wiederherstellen und die Konfiguration erneut validieren und laden. Die bisherigen
Weiterleitungen der App bleiben als Rückfallebene bestehen.

Nur bei erfüllten Punkten 1 und 2 dürfen `TRUST_PROXY` und `CHAT_TRUST_PROXY` aktiv sein.
Beide waren am Prüftag aktiv. Pro Formular gelten fünf Anfragen je Besucher und 60 Anfragen
insgesamt in zehn Minuten. Ohne vertrauenswürdigen Proxy gilt nur das gemeinsame Limit.

Prüfen von außen (nicht vom Server selbst): `curl -sI --max-time 5 http://<Server-IP>:3000/` muss
mit Zeitüberschreitung oder „Connection refused“ scheitern. Über `https://…:3000` scheitert der
Aufruf immer (kein TLS auf dem Port) und beweist deshalb nichts.

### Komprimierung am Rand-Proxy

Am 25. Dezember 2026 lieferte `/de` je nach Anfrage sowohl `zstd` als auch `gzip`.
Text-Antworten (HTML, JS, CSS, JSON) komprimiert der gemeinsame Caddy mit `encode zstd gzip`.
Den Seitenblock erzeugt der Cockpit-deploy-agent (`apps/deploy-agent/src/ingress-config.ts`).
Die App setzt dafür `compress: false` in `next.config.ts`, denn Caddy überspringt Antworten,
die schon kodiert sind. Reihenfolge beim Einführen:

1. Generator-Änderung in Dickpit mergen und ausrollen.
2. Prüfen: `curl -s -o /dev/null -w '%{size_download}
' -H 'Accept-Encoding: gzip' <URL>/de` und
   `curl -sI -H 'Accept-Encoding: zstd' <URL>/de | grep -i content-encoding` → `zstd`.
3. Erst dann den App-Branch mit `compress: false` mergen und neu deployen; danach Schritt 2
   wiederholen. Ohne Schritt 1 gingen Seiten unkomprimiert raus.

Safari bekommt gzip (kein zstd). Brotli bräuchte ein eigenes Caddy-Image (`xcaddy` +
`caddy-brotli`) und einen Neustart aller Kundenseiten — bewusst zurückgestellt.

## 3. Server-Logs: höchstens 14 Tage

Die Datenschutzerklärung sagt: Server-Protokolle (IP, Zeitpunkt, Seite) werden nach
14 Tagen gelöscht. Das muss auf dem Host eingestellt sein, für **Proxy und Container**:

- **nginx**: `/etc/logrotate.d/nginx` → `daily`, `rotate 14`, `maxage 14`, `compress`, `missingok`.
- **Docker** (`json-file`) kennt kein Höchstalter, nur Größe. Entweder in `/etc/docker/daemon.json`
  auf `journald` umstellen und in `/etc/systemd/journald.conf` `MaxRetentionSec=14day` setzen,
  oder `json-file` mit `max-size`/`max-file` so klein wählen, dass 14 Tage nie überschritten
  werden, und das stichprobenartig prüfen.

**Eingerichtet 2026-11-29** (Hetzner-Host, gemeinsamer Rand-Proxy `infra_caddy_1`, Caddy 2.9.1; ein
nginx davor gibt es nicht):

- `/home/immo/immonations/infra/Caddyfile.prod` (kein Git-Repo; Sicherung
  `Caddyfile.prod.bak-20261129-logs`): globales `log default` schreibt nach
  `/data/logs/caddy.log` (Volume `infra_caddy_data`), rollt ab 1 MiB (~täglich), Sicherungen
  13 Tage, höchstens 10 Dateien. Caddy-Zugriffslogs sind nicht aktiviert; es fallen nur
  Fehlerzeilen mit `remote_ip` an. Datei **immer in place** schreiben (`cat neu > Caddyfile.prod`),
  sonst sieht der Container über den Einzeldatei-Bind-Mount die alte Fassung.
- Caddy 2.9 ignoriert unbekannte Optionen ohne Fehler (`roll_interval` wird stillschweigend
  verworfen; prüfen mit `caddy adapt … | grep writer`). Deshalb erzwingt
  `caddy-log-retention.timer` (täglich 03:30, Skript `/usr/local/sbin/caddy-log-retention`) die
  Grenze auch für die aktive Datei und das Docker-json-Log des Containers.
- Alte json-Logs bis 2026-09-27 am selben Tag geleert (Freigabe Projektinhaber).
- Website-Container: json-file 20 MB × 3; die App schreibt keine Besucher-IPs ins Log (geprüft).

Fehlerzeilen der Formulare enthalten keine Provider-Antworten. Nach erfolgreicher Anlage
in onOffice protokolliert die App die zufällige Referenz und den Status je Kanal.

Auf Staging übernimmt der Dienst `immonation-staging-lead-audit` die erlaubten Ereignisse
aus den Docker-Logs in `/var/lib/immonation-staging-lead-audit/events.sqlite3`. Die Datenbank
enthält Referenz, Kanal, Status und UTC-Kalendertag. Der Kanal `visitor` (Eingangsbestätigung,
zusätzlich `throttled` und `no-address`) wird nicht abgerechnet und nicht übernommen. `accepted` bedeutet SMTP-Annahme, `failed`
einen Versandfehler und `disabled` fehlende Versandkonfiguration. `shared` kennzeichnet die
bewusst unterdrückte zweite Nachricht bei identischen Team- und Abrechnungsadressen.
Für die Zustellung zählt dann der Status des Abrechnungskanals. Die Aufbewahrung für die
Abrechnung wird separat festgelegt.

## 4. Überwachung und Alarm

Der private Betrieb prüft alle fünf Minuten die öffentliche Konfiguration aus Amsterdam
und Wien, die Zustellung der letzten zehn Minuten und den tatsächlichen Dateneingang
in Umami. Nur zwei gültige, erfolgreiche Standorte ergeben einen vollständigen Erfolg.
Bei einer unvollständigen Messung zuerst das verfügbare Ergebnis und den nächsten Lauf
prüfen. Bei zwei negativen Antworten die Website und ihre Konfiguration prüfen.
Fehlende Prüfdaten eines Kanals dürfen die übrigen Prüfungen nicht blockieren.

Bei `Lead attachment failed` zuerst die gespeicherte Anfrage in onOffice prüfen.
Die PDF-Erstellung kann unabhängig von der Annahme der Anfrage fehlschlagen.
Bei `failed` oder `disabled` den betroffenen Mailkanal und seine Konfiguration prüfen.
Die Überwachung erhält nur Zähler, keine Formulardaten oder Anfragekennungen.

### Statistik prüfen und pausieren

Der Browser sendet nach Zustimmung an `/api/analytics`. Ein HTTP 204 allein bestätigt
keine Speicherung. Auch verworfene Ereignisse erhalten diese Antwort. Ein gesunder
Dashboard-Prozess bestätigt ebenfalls keinen Dateneingang. Deshalb das Alter des
letzten echten Seitenaufrufs der Produktionswebsite prüfen. Ab 24 Stunden ohne Aufruf
die Besucherzahlen und die Einwilligung berücksichtigen, ab 48 Stunden die gesamte
Kette von der Website bis zur Datenbank untersuchen. Wenig Traffic allein belegt
keinen Ausfall. Keine Testanfragen oder künstlichen Besuche in Produktion erzeugen.

Für eine Pause `ANALYTICS_ENABLED=false` setzen und über Cockpit neu bereitstellen.
Zur Wiederaufnahme die Zuordnung zur Produktionswebsite prüfen, aktivieren und nach
dem Deployment zuerst `configComplete`, danach den nächsten echten Eingang prüfen.
Die Umami-Datenbank bleibt während der Pause in Betrieb. Interne Adressen, Betrieb,
Auswertung, Sicherung und Wiederanlauf stehen im privaten Betriebsrepository.

| Was | Wie | Wer reagiert |
|---|---|---|
| Erreichbarkeit | Uptime-Monitor im Cockpit-Monitoring auf `https://www.immonationgmbh.de/api/health`, Intervall 5 min, Alarm bei 2 Fehlschlägen | technischer Betreuer (atondix) |
| Konfiguration | Separater verwalteter Website-Monitor auf derselben URL prüft `"configComplete":true` jede Minute. Vorfall nach drei Fehlschlägen. | in Cockpit zugewiesener Betreuer |
| Container | Docker-`HEALTHCHECK` meldet `unhealthy`. Bei anhaltendem Fehler Logs prüfen und über Cockpit wiederherstellen. | technischer Betreuer |
| Formularfehler | Log-Zeilen `Lead failed`, `Lead rejected` und Ereignisse `website_lead` mit Status `failed` | technischer Betreuer, bei onOffice-Störung Rückmeldung an Immonation |
| KI-Kosten | Ausgabenlimit und E-Mail-Warnung im OpenRouter-Dashboard | technischer Betreuer |

Eine Fehlertracking-Plattform (Sentry o. ä.) ist bewusst **nicht** eingebaut: Sie wäre ein
weiterer Auftragsverarbeiter mit eigener AVV und eigenem Absatz in der Datenschutzerklärung.
Für ein Formular-Backend mit wenigen Anfragen am Tag reichen Log und Uptime-Monitor.

## 5. Sicherung und Wiederherstellung

- **Code**: GitHub `atondix-projects/immonations-website`, Branch `main`. Jeder Release ist ein
  Merge-Commit; seine SHA notieren (Abschnitt 7).
- **Medien**: Alles, was ausgeliefert wird, liegt unter `public/` im Repository. Die
  Originalbibliothek `assets/` liegt außerhalb des Repositorys. Das lokale Archiv
  `EK-Quellen-2026-12-25.zip` auf einem zweiten Laufwerk enthält die 104 geprüften
  Quelldateien, das Manifest und das Prüfskript.
- **Secrets**: Kopie der Umgebungsvariablen im Passwortmanager des Betreuers, nicht auf dem Server allein.
- **Anfragen**: liegen in onOffice und werden dort gesichert. Das Staging-Referenzprotokoll
  bleibt beim Austausch des Website-Containers auf dem Host erhalten.

## 6. Rollback

1. Im Cockpit-Kundenpanel den Site-Service auf die **vorherige Release-SHA** stellen und neu
   deployen — oder auf GitHub den Merge-Commit per `git revert -m 1 <sha>` zurücknehmen und
   `main` neu deployen.
2. `node scripts/smoke-test.mjs https://www.immonationgmbh.de` muss danach grün sein.
3. Ursache im Repository beheben, nicht auf dem Server.

## 7. Release-Ablauf

1. CI auf `main` grün (Lint, Format, Typen, Contract-Tests, Build, Playwright).
2. Abschnitte 1–3 auf dem Host erledigt.
3. Deployment im Cockpit; SHA notieren. Nach der DNS-Umstellung (A **und** AAAA auf den neuen
   Server: 88.99.210.22 / 2a01:4f8:10a:3b1b::2) und sobald das Zertifikat für `www` ausgestellt ist:
   `NEXT_PUBLIC_SITE_URL=https://www.immonationgmbh.de` setzen und neu starten (Abschnitt 1).
4. `node scripts/smoke-test.mjs https://www.immonationgmbh.de` — alle Prüfungen grün.
   Gegen die bisherige Demo den HTTP-Status 301 und das Ziel auf der Hauptdomain prüfen.
5. Je Formular eine **markierte Testanfrage** („TEST – bitte löschen“) senden: Kontakt,
   Erstgespräch, Bewertung, Suchauftrag, Neubau, Handbuch, Downloads, Tippgeber, KI-Assistent
   („Rückruf anfordern“, Kennzeichnung `KI-ASSISTENT`). Eingang in
   onOffice **und** in den freigegebenen Postfächern prüfen, danach die Testdatensätze in
   onOffice archivieren. Versandtests an das Immonations-Postfach vorab mit dem Team abstimmen.
6. KI-Assistent auf `/de/ki` mit einer Frage testen.
7. In Search Console und Bing Webmaster Tools die Sitemap und den letzten Abruf prüfen.
   Einen Adresswechsel nur bei einem tatsächlichen Domainwechsel melden.
8. Weiterleitungen der Altseite stichprobenartig prüfen (`docs/seo/weiterleitungen-altseite.csv`).

## 8. Störung und Datenpanne

- **Formulare liefern Fehler**: Log nach `Lead failed` durchsuchen. onOffice nicht erreichbar →
  Immonation informieren; Besucher sehen eine Fehlermeldung mit der Bitte, es erneut zu
  versuchen oder anzurufen. Was als „angekommen“ bestätigt wurde, liegt in onOffice.
- **Seite nicht erreichbar**: Container-Status und Log prüfen, sonst Rollback (Abschnitt 6).
- **Verdacht auf Datenpanne** (z. B. offengelegte Secrets, fremder Zugriff): Secrets sofort
  wechseln (onOffice-API-User, SMTP-Passwort, `ALTCHA_HMAC_SECRET`, OpenRouter-Key), Immonation
  als Verantwortlichen informieren. Meldung an das BayLDA **binnen 72 Stunden** nach
  Bekanntwerden (Art. 33 DSGVO) entscheidet Immonation; der Betreuer liefert Zeitpunkt,
  betroffene Systeme und Maßnahmen.
