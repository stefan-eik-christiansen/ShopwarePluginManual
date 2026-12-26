# SecPluginManual

Dieses Test-Plugin bindet die Referenzimplementierung **Plugin Manual for Shopware**
0.1.8 in die Administration ein. Die Anleitung erklärt die Testeingabe und den Reiterwechsel.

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

Die Anleitung zum Bauen mit Shopware 6.6 steht in der deutschen README des Repositorys ShopwarePluginManual.

## Test

Lade die Administration neu. Gib einen Text ein, öffne **Anleitung** und wechsle im Inhaltsverzeichnis die Sprache. Unter **Einstellungen** muss die Eingabe erhalten bleiben.

## Lizenz

MIT
