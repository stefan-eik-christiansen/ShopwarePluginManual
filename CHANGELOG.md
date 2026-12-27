# Changelog

## Unveröffentlicht

- Die Selbsterklärung für SecPluginManual 0.1.8 mit Badge, Prüfumfang und Abweichungen von Empfehlungen dokumentiert.
- Den gewählten Sprachtext bei vergrößerter Schrift mehrzeilig angezeigt.
- Durchstreichungen mit einer oder zwei Tilden unterstützt und die Kapitelhierarchie als verschachtelte Listen ausgezeichnet.
- Tastaturfokus bei überlagerndem Inhaltsverzeichnis im sichtbaren Bereich gehalten und Linkkontrast erhöht.
- Beide Beispielgrafiken zum Reiterwechsel im Stil der Spezifikationswebsite gestaltet.
- Abweichende Inhaltssprache auch bei geschlossenem Inhaltsverzeichnis angezeigt und französische Bedienelemente ergänzt.
- Nicht unterstützte Spezifikationsversionen vor der Schemaprüfung mit Versionsangabe gemeldet.

- SecPluginManual übernimmt beim Zusammenstellen die Version der Referenzimplementierung. Separates Plugin-Archiv und eigenes Changelog entfallen.

## [0.1.8] - 2026-12-26

- Lokale Bilder in WebP, PNG und JPEG mit relativen Pfaden und verzögertem Laden ergänzt.
- Beispielanleitung durch eine zweisprachige Anleitung zum Testplugin mit lokalisierten Abbildungen ersetzt.

## [0.1.7] - 2026-12-26

- Native Reiter und Ausrichtung in die gemeinsame Anleitungskomponente verschoben. Modulbezogene IDs, versionsgebundene Styles und Versionsdaten ergänzt.
- Vorbereitung und Verpackung getrennt. Die Administration wird mit dem bestehenden Shopware-Build kompiliert.
- ZIP-Build mit kompilierten Admin-Dateien für das Beispielplugin ergänzt.
- Beispielplugin unter `examples/SecPluginManual` integriert. Anleitung und Beispieldokumente bleiben zentral im Repository.
- Admin-Dateien unter `Resources/public/administration/` abgelegt und beide Einstiegspunkte im ZIP geprüft.

## [0.1.6] - 2026-12-20

- Sprachauswahl ins hellgraue Inhaltsverzeichnis verschoben und den Hintergrund der Anleitung auf Weiß gesetzt.

## [0.1.5] - 2026-12-20

- Reiter und Sprachauswahl an der Kopfzeile ausgerichtet und zusätzliche Sprachdetails entfernt.
- Schalter zum Ein- und Ausblenden in den Verzeichniskopf integriert.
- Linke Textkante beim Ausblenden des Inhaltsverzeichnisses beibehalten.

## [0.1.4] - 2026-12-20

- Einstellungen und Anleitung als native Shopware-Reiter integriert.
- Ungespeicherte Eingaben, Kapitel und Sprache beim Reiterwechsel erhalten.

## [0.1.3] - 2026-12-20

- Einklappbares Inhaltsverzeichnis rechts mit Kapitelhierarchie und automatischer Gliederung ergänzt.
- Lokale Markdown-Links und Sprungmarken geprüft und Kapitelwechsel über die Route unterstützt.

## [0.1.2] - 2026-12-20

- Sprachwahl mit regionalen Varianten, Schriftvarianten und konfigurierbaren Fallbacks ergänzt.
- Aktive Sprache und Leserichtung am Inhalt ausgewiesen.

## [0.1.1] - 2026-12-20

- Admin-Beispiel für SecPluginManual mit eigener Route, neuem Tab und optionalem Leserecht hinzugefügt.
- Seitenkomponente und Sprachmodule über dynamische Imports angebunden.

## [0.1.0] - 2026-12-20

- Markdown-Build und Aktualitätsprüfung aus SecIp2Location übernommen.
- Lokale Manifestprüfung und getrennt ladbare Sprachmodule ergänzt.
- Zweisprachiges Beispiel und automatisierte Build-Tests hinzugefügt.
