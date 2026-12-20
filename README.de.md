# Plugin Manual for Shopware

[English](README.md) · **Deutsch**

Erstelle die Anleitung einer Shopware-Erweiterung aus Markdown.
Diese frühe Referenzimplementierung orientiert sich am [unabhängigen Entwurf 0.1.0](https://github.com/stefan-eik-christiansen/ShopwarePluginManualSpecification/tree/v0.1.0).
Das Beispiel enthält einen Build und ein Modul zum Einbetten in eine bestehende Erweiterung. Es ist kein eigenständig installierbares Plugin.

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

Für die Übernahme in eine Erweiterung kopierst du `docs/` sowie das Verzeichnis `scripts/`.
Ergänze die npm-Skripte und Entwicklungsabhängigkeiten in deiner vorhandenen package.json und aktualisiere die Lockdatei.
Für die Tests mit den unveränderten Beispielen kopierst du zusätzlich `tests/manual.test.mjs`.

Unterstützt werden Markdown-Dateien, interne Dokumentlinks und externe HTTPS-Links.
HTML erscheint als Text. Bilder folgen später.
Ein erfolgreicher Build belegt keine Konformität.

## Administration in Shopware 6.6

Das Beispiel in `src/Resources/app/administration/src/main.js` lädt das Modul
`sec-pluginmanual`. Sein Namenspräfix `sec.plugin` ergibt die Routen
`sec.plugin.index` und `sec.plugin.manual`. Die Beispielseite ist nach der
Integration unter `#/sec/pluginmanual/index` erreichbar. Der Button öffnet
die Anleitung in einem neuen Tab. Der vorherige Tab behält die Eingaben.

Für den Test in einer Erweiterung ohne eigenes Admin-Modul kopierst du zusätzlich
den Inhalt von `src/Resources/app/administration/src/` in das entsprechende
Verzeichnis. Führe zuerst den Manual-Build und danach den Administration-Build
der Shopware-Installation aus.

Bei einem bestehenden Modul übernimmst du nur `plugin-manual/` und ergänzt deine
Modulregistrierung wie im Beispiel `sec-pluginmanual/index.js`. Behalte den
vorhandenen Modulnamen und das bisherige Routenpräfix. Übernimm Button, ACL-Prüfung
und Methode in die vorhandene Seite. Passe den Snippet-Schlüssel und
`administration.route` im Manifest an. Setze bei Bedarf `privilege` auf das
vorhandene Leserecht und `parentRoute` auf eine dafür zugängliche Ansicht.
Das Beispiel verwendet kein zusätzliches Recht. Inhalte sind als statische
Dateien öffentlich und dürfen keine vertraulichen Daten enthalten.

## Sprachwahl

Die automatische Auswahl folgt der Sprache der Administration. Die Anleitung
bevorzugt eine exakte Übereinstimmung, dann Schriftvariante und Basissprache,
danach passende regionale Varianten. Erst dann folgen die Herstellerpräferenzen
und die Standardsprache. Die manuelle Auswahl gilt nur in der geöffneten
Anleitung. Mit **Automatisch** wechselst du zurück. Die angezeigte Sprache
und ihr Sprachcode bleiben sichtbar.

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
