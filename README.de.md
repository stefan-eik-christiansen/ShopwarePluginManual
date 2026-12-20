# Plugin Manual for Shopware

[English](README.md) · **Deutsch**

Erstelle die Anleitung einer Shopware-Erweiterung aus Markdown.
Diese frühe Referenzimplementierung orientiert sich am [unabhängigen Entwurf 0.1.0](https://github.com/stefan-eik-christiansen/ShopwarePluginManualSpecification/tree/v0.1.0).
Sie enthält bisher den Build. Eine Seite in der Administration ist noch nicht enthalten.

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

## Verwendung

Passe das Beispiel in `docs/manual.json` und die Markdown-Datei je Sprache an.
Der Build prüft das Manifest anhand des mitgelieferten JSON-Schemas und erzeugt
`src/Resources/app/administration/src/plugin-manual/generated/index.generated.js`.
Das Modul exportiert `defaultLocale` und unter `manuals` eine asynchrone Ladefunktion je Sprache.
Führe den Build vor der Kompilierung der Administration aus. Git ignoriert die generierten Dateien.

Für die Übernahme in eine Erweiterung kopierst du `docs/` sowie das Build-Skript und das Schema aus `scripts/`.
Ergänze die npm-Skripte und Entwicklungsabhängigkeiten in deiner vorhandenen package.json und aktualisiere die Lockdatei.
Für die Tests mit den unveränderten Beispielen kopierst du zusätzlich `tests/manual.test.mjs`.

Unterstützt werden eine Markdown-Datei je Sprache und externe HTTPS-Links.
HTML erscheint als Text. Kapitel, eigene Fallback-Listen, interne Links und Bilder folgen später.
Ein erfolgreicher Build belegt keine Konformität.

## Lizenz

[MIT](LICENSE) · Stefan Eik Christiansen · [Changelog](CHANGELOG.md)
