# SecPluginManual

Dieses Test-Plugin bindet die Referenzimplementierung **Plugin Manual for Shopware**
0.1.6 in die Administration ein. Die Abholhinweise in der Anleitung sind Beispieldaten.

[English](README.md)

## Beschreibung

Unter **Einstellungen → Erweiterungen → Anleitung testen** öffnet sich die
Testseite. Das Eingabefeld hält seinen Wert nur im aktuellen Tab. Die
Erweiterung speichert keine Eingaben und ändert den Storefront nicht.

## Voraussetzungen

Shopware 6.6.x mit Zugriff auf die Erweiterungsverwaltung.

## Installation

Lade das fertige Archiv `SecPluginManual-<Version>.zip` in einer Testinstallation unter
**Erweiterungen → Meine Erweiterungen** hoch. Installiere und aktiviere das Plugin.
Die Admin-Dateien sind bereits kompiliert.

Um das ZIP selbst zu bauen, im Git-Checkout von ShopwarePluginManual mit Node.js 24,
npm, Git, zip und unzip ausführen.

```bash
npm ci --include=dev --ignore-scripts &&
npm run build:release
```

Das Archiv liegt in `dist/`.

## Test

Lade die Administration neu. Gib einen Text ein, öffne **Anleitung** und wechsle im Inhaltsverzeichnis die Sprache. Unter **Einstellungen** muss die Eingabe erhalten bleiben.

## Lizenz

MIT
