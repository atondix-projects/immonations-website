# Referenz-LCP und Startseiten-Interaktionen

## Auftrag und Abnahme

Referenzseiten möglichst unter 2,5 s LCP bringen; Startseiten-Interaktionen möglichst unter 200 ms. Hauptdomain, Texte, Motive und Gestaltung erhalten. Keine Indexierungsfreigabe oder Hauptdomain-Umschaltung. Bestehende serverseitige Inhalte, Modalität, Fokusführung und Consent erhalten. Der Nutzer hat die Umsetzung und das Demo-Deployment autorisiert; nur wesentliche Entscheidungen zurückfragen.

## Vorgehen

1. Aktuellen Stand fa1284d/öffentlich 1c5c6cc als Kontrolle festhalten. Startup-Probe um Event-Timings und Long-Animation-Frame-Daten ergänzen; Handlerlaufzeit von Warteschlange und Darstellung unterscheiden. Messungen ohne Builds, Bildkodierung oder parallele Browserläufe.
2. Referenzbilder: vorab erzeugte responsive AVIF-Varianten mit unveränderter WebP-Rückfallebene testen. Die bestehenden Traces zeigen, dass die letzten etwa 6,6 KB des Titelbilds erst nach dem ersten großen Layout verarbeitet werden. Eine kleinere fertige Datei kann diesen zweiten Paint vermeiden. Kein globaler Runtime-Formatwechsel; kein doppelter Preload. Alle vorhandenen Cover reproduzierbar verarbeiten, Manifest und Eigentumszuordnung erhalten.
3. Startseite: anhand der neuen Event-Probe gezielte Rendering-/Layout-Begrenzung prüfen. Menüzustand ist bereits lokal; kein unbelegter State-Refactor. CSS-Layout-Containment wäre nur ein kontrollierter Versuch ohne Größen-/Paint-Containment und mit Prüfung von Stapelreihenfolge, Sticky-Elementen und überstehenden Effekten. Bei fehlendem Nutzen oder Gestaltungsschaden verwerfen.
4. Produktionsbuild, lokale A/B-Messung, exakter SSR-Textvergleich, responsive Browser-/Tastaturprüfung und angemessene Vertragstests. Bei neuen Bildvarianten zusätzlich optische und Format-/Fallback-Prüfung.
5. Vollständige CI, Merge, Demo-Deployment über bestehenden Site-Service und aktiven AtondixSSH-Grant. Danach Referenzen und Interaktionen öffentlich wiederholen sowie SEO-/Consent-Verträge kontrollieren. Repräsentative Labormessungen nicht als Feld-CWV oder Garantie für jede Sitzung darstellen.

## Alternativen und Grenzen

Ein globales AVIF-Runtime-Encoding verschiebt Arbeit in den ersten Bildabruf; reine Qualitätsreduktion oder kleinere Auflösung könnten die Bildwirkung verschlechtern. Daher zuerst unveränderte Motive in vorab erzeugten Varianten. Ganze Startseitenkapitel per Suspense oder display:none zu verstecken wurde bereits verworfen. Modalität oder Scroll-Lock zur Beschleunigung abzuschalten ist keine akzeptierte Lösung.
