# Plugin Manual for Shopware

[English](README.md) · **Deutsch**

Erstelle die Anleitung einer Shopware-Erweiterung aus Markdown.
Diese frühe Referenzimplementierung orientiert sich am [unabhängigen Entwurf 0.1.0](https://github.com/stefan-eik-christiansen/ShopwarePluginManualSpecification/tree/v0.1.0).
[Beispielplugin ausprobieren](examples/SecPluginManual/README.de.md) · [Spezifikation](https://stefan-eik-christiansen.github.io/ShopwarePluginManualSpecification/de/)

## Voraussetzungen

Node.js 24 und npm. Zielplattform für die spätere Integration ist Shopware 6.6.x.

## Installation und Build

Im Stammverzeichnis des Repositorys ausführen.

```bash
npm ci --include=dev --ignore-scripts
npm run build:manual
npm run check:manual
npm test
```

## ZIP-Archive bauen

Im Git-Checkout mit Node.js 24, npm, Git, zip und unzip ausführen.

```bash
npm ci --include=dev --ignore-scripts &&
npm run build:release
```

Der Build prüft die Anleitung, führt die Tests aus und erstellt unter `dist/` zwei ZIPs.
`ShopwarePluginManual` enthält die Quellen für Entwickler. `SecPluginManual` enthält das
Beispielplugin mit kompilierten Admin-Dateien für Shopware 6.6. Die Versionen stammen aus
`package.json` und der `composer.json` des Beispiels. Gleichnamige Archive werden ersetzt.
Der Build liest die aktuellen Inhalte der von Git erfassten Dateien. Neue Dateien vorab
mit `git add` aufnehmen. Vor der Veröffentlichung den Upload in einem Testshop prüfen.

## Verwendung

Passe das Beispiel in `docs/manual.json` und die Markdown-Datei je Sprache an.
Der Build prüft das Manifest anhand des mitgelieferten JSON-Schemas und erzeugt
`src/Resources/app/administration/src/plugin-manual/generated/index.generated.js`.
Das Modul exportiert `defaultLocale` und unter `manuals` eine asynchrone Ladefunktion je Sprache.
Führe den Build vor der Kompilierung der Administration aus. Git ignoriert die generierten Dateien.

Für die Übernahme in eine Erweiterung kopierst du `docs/` sowie das Verzeichnis `scripts/`.
Ergänze die npm-Skripte und Entwicklungsabhängigkeiten in deiner vorhandenen package.json und aktualisiere die Lockdatei.
Für die Tests mit den unveränderten Beispielen kopierst du zusätzlich `tests/manual.test.mjs`.

Unterstützt werden Markdown-Dateien, interne Dokumentlinks und externe HTTPS-Links.
HTML erscheint als Text. Bilder folgen später.
Ein erfolgreicher Build belegt keine Konformität.

## Administration in Shopware 6.6

Das Beispiel in `examples/SecPluginManual/src/Resources/app/administration/src/sec-pluginmanual/` verwendet
Shopwares native `mt-tabs`. Unter `#/sec/pluginmanual/index` öffnet sich
**Einstellungen**. **Anleitung** lädt den Inhalt beim ersten Aufruf.
Beide Ansichten bleiben beim Wechsel erhalten. Ein Neuladen der Seite verwirft
ungespeicherte Eingaben. Direktlinks öffnen den Reiter **Anleitung**.

Übernimm für ein bestehendes Modul `plugin-manual/` und ergänze die vorhandenen
Tabs anhand der Beispieldateien. Verwende den eigenen Modulnamen, den passenden
Snippet-Schlüssel und eine eindeutige `position-identifier`. Passe die Referenz
auf die Komponente im Template und `administration.route` im Manifest an.
Setze `hostComponent` auf die Komponente mit den Tabs, falls ihr Name von
`<modul>-index` abweicht. Übernimm die Zugriffskontrolle für beide Routen.
`privilege` kann das Leserecht für die Anleitung einschränken.
Statische Anleitungen dürfen keine vertraulichen Daten enthalten.

## Sprachwahl

Bei mehrsprachigen Anleitungen findest du die Sprachwahl im Inhaltsverzeichnis. Fehlt das Verzeichnis, erscheint die Auswahl über der Anleitung.

Die automatische Auswahl folgt der Sprache der Administration. Die Anleitung
bevorzugt eine exakte Übereinstimmung, dann Schriftvariante und Basissprache,
danach passende regionale Varianten. Erst dann folgen die Herstellerpräferenzen
und die Standardsprache. Die manuelle Auswahl gilt nur in der geöffneten
Anleitung. Mit **Automatisch** wechselst du zurück.

Optional kannst du im Beispielmanifest mit englischer Standardsprache auf
oberster Ebene `"fallbackLocales": ["de-DE", "en-GB"]` ergänzen.
Bei `nl-NL` erscheint dann Deutsch, bei `en-US` Englisch.
Jede Alternative muss in `manuals` vorhanden sein. Die Standardsprache
darf nur am Ende stehen oder entfallen.

## Kapitel und Sprungmarken

Unter `manuals.<locale>.chapters` definieren `id`, `title`, `entry`, optional
`anchor` und `children` das Verzeichnis. Verwende dieselbe ID in allen Sprachen.
Das Beispiel öffnet die Fehlerbehebung über
`#/sec/pluginmanual/manual?chapter=help`. Der Sprachwechsel behält die Kapitel-ID.
Fehlende Übersetzungen folgen der Sprachreihenfolge. Zusätzliche Kapitel der
gewählten Sprache stehen in einer eigenen Gruppe.

Ohne Kapitel erzeugen mindestens zwei H2/H3-Überschriften ein Verzeichnis.
Die Sprungmarke von „Größe & Maße“ lautet `größe--maße`, beim zweiten Auftreten
`größe--maße-1`. Lokale Links wie `[Hilfe](chapters/settings.md#fehlerbehebung)`
sind relativ zur aktuellen Datei. Der Build prüft Ziele und Sprungmarken.

## Lizenz

[MIT](LICENSE) · Stefan Eik Christiansen · [Changelog](CHANGELOG.md)
