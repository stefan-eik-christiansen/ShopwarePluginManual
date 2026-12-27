# SecPluginManual

Dieses Test-Plugin bindet die Referenzimplementierung **Plugin Manual for Shopware**
in die Administration ein. Die Anleitung erklärt die Testeingabe und den Reiterwechsel.

[English](README.md)

## Beschreibung

Unter **Einstellungen → Erweiterungen → Anleitung testen** öffnet sich die
Testseite. Das Eingabefeld hält seinen Wert nur im aktuellen Tab. Die
Erweiterung speichert keine Eingaben und ändert den Storefront nicht.

## Optionaler Test in Shopware 6.6

Für den Beispiel-Build brauchst du einen Git-Checkout von **ShopwarePluginManual**,
Node.js 24, npm, zip und unzip. Das entpackte Entwicklerarchiv enthält keinen
Git-Index und lässt sich nicht als Shopware-Plugin installieren.

Führe im Stammverzeichnis des Git-Checkouts diese Befehle aus.

```bash
npm ci --include=dev --ignore-scripts
npm run build:prepare
```

Kopiere den erzeugten Ordner
`dist/SecPluginManual/` in das Verzeichnis `custom/plugins/` eines Testshops.
Installiere und aktiviere das Beispiel und führe den üblichen Admin-Build aus.

## Test

Lade die Administration neu. Gib einen Text ein, öffne **Anleitung** und wechsle im Inhaltsverzeichnis die Sprache. Unter **Einstellungen** muss die Eingabe erhalten bleiben.

## Konformität

[![Konform mit dem Documentation Standard for Shopware Extensions 0.1.0 (Independent Draft)](https://stefan-eik-christiansen.github.io/ShopwarePluginManualSpecification/badges/0.1.0/conformant-de.svg)](https://github.com/stefan-eik-christiansen/ShopwarePluginManualSpecification/blob/v0.1.0/spec/0.1.0/SPECIFICATION.de.md#5-konformität)

**Selbsterklärung für SecPluginManual 0.1.8** · Prüfstand `40bdd1d` · Shopware 6.6.10.21

Die Anleitung dieses Beispiels und ihre Integration in die Administration entsprechen dem
Documentation Standard for Shopware Extensions 0.1.0 (Independent Draft).
Die Erklärung gilt ausschließlich für diesen Prüfstand. Wer die Komponente in einer
anderen Erweiterung einsetzt, muss deren Integration gesondert prüfen.
Es liegt keine Zertifizierung durch die shopware AG oder die Projektverantwortlichen vor.

### Abweichungen von Empfehlungen

| Empfehlung | Verhalten und Begründung |
| --- | --- |
| SPM-FMT-008 · Aufgabenlisten | Der Renderer verwendet normale Listen. Markierungen wie `[x]` bleiben als Text erhalten, damit der im Markdown vermerkte Status auch ohne interaktives Kontrollkästchen lesbar ist. |
| SPM-FMT-012 · Syntaxhervorhebung | Codeblöcke zeigen den Quelltext ohne farbliche Hervorhebung. So benötigt der Build keine zusätzlichen Sprachgrammatiken. |
| SPM-FMT-020 · GitHub-Hinweise | Hinweise erscheinen als Zitate mit der ursprünglichen Kennung. So bleibt die Art des Hinweises auch ohne lokalisierte Bezeichnung erkennbar. |
| SPM-ADM-008 · Buchsymbol | Der Reiter verwendet wie der benachbarte Einstellungsreiter eine reine Textbeschriftung. |
| SPM-ADM-025 · Installierte Version | Die Anleitung zeigt keine Versionsnummer an. Der Komponente liegt die eigene Build-Version vor. Diese kann von der installierten Erweiterungsversion abweichen. |
| SPM-NAV-019 · Browserverlauf | Der Reiterwechsel ändert nur den lokalen Ansichtsstatus. So bleibt die URL der Einstellungen beim Öffnen erhalten. Ein Kapitelwechsel erzeugt einen Verlaufseintrag. |
| SPM-AST-008 · SVG und AVIF | Die Bildprüfung beim Build akzeptiert PNG, JPEG und WebP. SVG und AVIF bleiben ausgeschlossen, bis der Build auch diese Formate prüfen kann. |

### Noch offene Prüfungen zu Empfehlungen

- **SPM-MAN-033** – Bleiben Kapitelkennungen über mehrere Veröffentlichungen stabil?
- **SPM-LOC-023** – Stimmen Leserichtung und Codeanzeige auch bei Ersatzinhalten in einer von rechts nach links geschriebenen Sprache?
- **SPM-ADM-017** – Kehren Fokus und Scrollposition in einem langen Einstellungsformular zurück?
- **SPM-NAV-010** – Folgt die Kapitelmarkierung beim Scrollen auch in langen, tief gegliederten Anleitungen dem aktuellen Abschnitt?

## Lizenz

MIT
