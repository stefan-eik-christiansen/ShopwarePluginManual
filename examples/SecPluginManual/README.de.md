# SecPluginManual

Dieses Test-Plugin bindet die Referenzimplementierung **Plugin Manual for Shopware**
in die Administration ein. Die Anleitung erklärt die Testeingabe und den Reiterwechsel.

[English](README.md)

## Beschreibung

Unter **Einstellungen → Erweiterungen → Anleitung testen** öffnet sich die
Testseite. Das Eingabefeld hält seinen Wert nur im aktuellen Tab. Die
Erweiterung speichert keine Eingaben und ändert den Storefront nicht.

## Optionaler Test in Shopware 6.6

Führe im Repository `npm run build:prepare` aus. Kopiere den erzeugten Ordner
`dist/SecPluginManual/` in das Verzeichnis `custom/plugins/` eines Testshops.
Installiere und aktiviere das Beispiel und führe den üblichen Admin-Build aus.

## Test

Lade die Administration neu. Gib einen Text ein, öffne **Anleitung** und wechsle im Inhaltsverzeichnis die Sprache. Unter **Einstellungen** muss die Eingabe erhalten bleiben.

## Lizenz

MIT
