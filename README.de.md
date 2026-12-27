# Plugin Manual for Shopware

[English](README.md) · **Deutsch**

Erstelle die Anleitung einer Shopware-Erweiterung aus Markdown.
Diese frühe Referenzimplementierung orientiert sich am [unabhängigen Entwurf 0.1.0](https://github.com/stefan-eik-christiansen/ShopwarePluginManualSpecification/tree/v0.1.0).
[Beispielplugin ausprobieren](examples/SecPluginManual/README.de.md) · [Spezifikation](https://stefan-eik-christiansen.github.io/ShopwarePluginManualSpecification/de/)

[Geprüftes Beispiel · SecPluginManual 0.1.8](examples/SecPluginManual/README.de.md#konformität)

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

## Entwicklerarchiv und Beispiel

Im Git-Checkout mit installierten npm-Abhängigkeiten, zip und unzip erzeugt
`npm run build:prepare` das Entwicklerarchiv und den Quellordner
`dist/SecPluginManual/`. Neue Dateien vorher mit `git add` aufnehmen.
Das Beispiel übernimmt die Version aus `package.json`. Es hat kein eigenes
Release. Die Installation ist optional und für die Tests nicht erforderlich.
Vorherige Beispielordner bleiben unter `dist/previous-*/` erhalten.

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
HTML erscheint als Text.
Ein erfolgreicher Build belegt keine Konformität.

### Lokale Bilder

Speichere gemeinsam genutzte PNG-, WebP- und JPEG-Dateien in `docs/assets/`.
Für sprachabhängige Bilder verwende `docs/{locale}/assets/`. Gib den Pfad relativ
zur aktuellen Markdown-Datei an. Beispiel für `docs/de-DE/manual.md`:

```markdown
![Wechsel zwischen Einstellungen und Anleitung](assets/tab-test.png "Reiterwechsel")
```

Der Titel ist optional. Beschreibe im Alternativtext die Information des Bildes.
Ein gemeinsames Bild erreichst du hier über `../assets/karte.webp`. Der Pfad
wählt das Bild explizit aus. Der Build lehnt externe Bilder ab, prüft Dateityp
und Maße mit der Entwicklungsabhängigkeit `image-size` und erzeugt pro Bildinhalt
ein eigenes Modul. Binde alle erzeugten Module in den Admin-Build ein. Die
Administration lädt Bilder nahe dem sichtbaren Bereich nach. Die Bildausgabe
benötigt `data:` für Bilder in der Content Security Policy. SVG, AVIF und
Video sind noch nicht implementiert.

Für weitere Beispielgrafiken dienen die beiden `docs/{locale}/assets/tab-test.png` als Vorlage. Orientiere dich am hellen Design der Spezifikationswebsite mit Papierweiß `#f5f1e8`, dunkler Schrift `#20201e` und Signalorange `#e94b22`. Nutze Instrument Sans für Texte, Geist Mono für Nummern, feine Linien und einfache Symbole. Behalte beim Übersetzen die Anordnung bei.

## Integration in Shopware 6.6

Kopiere `plugin-manual/` in den Administration-Quellordner deiner Erweiterung.
Das Beispiel unter `examples/SecPluginManual/` zeigt die Registrierung. Verwende
deinen eigenen Modulnamen und setze `administration.route` im Manifest auf
`vendor.example.manual`. Registriere `manual: manual.route` in den Modulrouten.

```javascript
import { createPluginManual } from '../plugin-manual/index.js';

const manual = createPluginManual({
    module: 'vendor-example',
    title: 'Example',
    hostComponent: 'vendor-example-index',
});
```

### A · Native Reiter

Binde die Komponente im Content-Slot von `sw-page` ein.

```twig
<vendor-example-manual-tabs>
    <template #settings>
        <sw-card-view>
            <sw-system-config domain="VendorExample.config" />
        </sw-card-view>
    </template>
</vendor-example-manual-tabs>
```

Der Reiterwechsel erhält das Formular bis zum Neuladen. Das optionale Ereignis
`@tab-change` liefert `settings` oder `manual`, etwa für einen Speichern-Button.

### B · Vorhandene Reiter

Setze `tabs: false` in den Optionen. Ergänze einen Reiter in der vorhandenen
Navigation und rendere darin `<vendor-example-manual />` beim ersten Öffnen.
Erhalte das Formular mit `v-show`. Für Direktlinks nutze
`manual.initialTab(this.$route, this.acl)` und prüfe vor dem Anzeigen
`manual.canRead(this.acl)`. Der Container braucht eine definierte Höhe.

Übernimm die Berechtigungen der Erweiterung für beide Routen. Mit `privilege`
kannst du die Anleitung einschränken. Statische Anleitungen dürfen keine
vertraulichen Daten enthalten. Halte eigene Änderungen außerhalb von
`plugin-manual/`. Prüfe vor dem Austausch `version.json` und generiere die
Anleitung nach dem Austausch erneut.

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

### Weitere Sprachen der Administration

Weicht die Sprache der Anleitung oder eines Kapitels von der gewünschten
Sprache ab, steht die tatsächliche Sprache auch bei geschlossenem Verzeichnis
über dem Text. Die Beschriftung folgt der Sprache der Administration.
Du kannst die Bedienelemente unabhängig von der Anleitung übersetzen.

1. Kopiere unter `src/Resources/app/administration/src/plugin-manual/`
   etwa `snippets/en-GB.json` nach `snippets/it-IT.json` und übersetze alle Werte.
2. Ergänze in der dortigen `index.js` den Import `import it from './snippets/it-IT.json';`
   und registriere `Shopware.Locale.extend('it-IT', { [key]: it });` neben den anderen Sprachen.
3. Ergänze die Locale im Beschriftungstest in `tests/administration.test.mjs`,
   führe `npm test` aus und baue die Administration neu. Stelle die Administration
   auf Italienisch, wähle die automatische Sprachwahl und schließe das Verzeichnis.
   Prüfe die italienische Beschriftung und die tatsächliche Inhaltssprache.
   Wähle eine verfügbare Anleitungssprache aus. Der Hinweis sollte verschwinden.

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
