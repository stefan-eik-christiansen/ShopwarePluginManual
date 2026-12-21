# SecPluginManual

Dieses Test-Plugin bindet die Referenzimplementierung **Plugin Manual for Shopware**
0.1.6 in die Administration ein. Die Abholhinweise in der Anleitung sind Beispieldaten.

[English](README.md)

## Beschreibung

Unter **Einstellungen → Erweiterungen → Anleitung testen** öffnet sich die
Testseite. Das Eingabefeld hält seinen Wert nur im aktuellen Tab. Die
Erweiterung speichert keine Eingaben und ändert den Storefront nicht.

## Voraussetzungen

Shopware 6.6.x mit Admin-Build, Node.js 24 und npm.

## Installation

Der Beispielordner enthält nur den Plugin-Teil. Für eine neue lokale Kopie im Stammverzeichnis von ShopwarePluginManual ausführen. Der Vorgang stoppt, wenn das Ziel bereits existiert.

```bash
(
    set -eu
    npm ci --include=dev --ignore-scripts
    npm run build:manual
    out=dist/SecPluginManual
    mkdir -p dist
    mkdir "$out"
    cp -R examples/SecPluginManual/. "$out/"
    cp -R docs "$out/"
    cp -R src/Resources/app/administration/src/plugin-manual "$out/src/Resources/app/administration/src/"
)
```

Kopiere `dist/SecPluginManual` nach `custom/plugins/SecPluginManual` einer Testinstallation. Führe im Shopware-Stammverzeichnis folgende Befehle aus.

```bash
bin/console plugin:refresh &&
bin/console plugin:install --activate SecPluginManual &&
bin/console cache:clear &&
bin/build-js.sh &&
bin/console assets:install
```

## Test

Lade die Administration neu. Gib einen Text ein, öffne **Anleitung** und wechsle im Inhaltsverzeichnis die Sprache. Unter **Einstellungen** muss die Eingabe erhalten bleiben.

## Lizenz

MIT
