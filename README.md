# Plugin Manual for Shopware

**English** · [Deutsch](README.de.md)

Build a manual from Markdown as part of an existing Shopware extension.
This early reference implementation targets the [independent specification draft 0.1.0](https://github.com/stefan-eik-christiansen/ShopwarePluginManualSpecification/tree/v0.1.0).
[Try the demo plugin](examples/SecPluginManual/README.md) · [Specification](https://stefan-eik-christiansen.github.io/ShopwarePluginManualSpecification/)

## Installation and build

Use Node.js 24 and npm in the repository root. Shopware 6.6.x is the target for integration.

```bash
npm ci --include=dev --ignore-scripts
npm run build:manual
npm run check:manual
npm test
```

## Build ZIP archives

Run in a Git checkout with Node.js 24, npm, Git, zip and unzip.

```bash
npm ci --include=dev --ignore-scripts &&
npm run build:release
```

The build validates the manual, runs the tests and creates two ZIPs in `dist/`.
`ShopwarePluginManual` contains developer sources. `SecPluginManual` includes compiled
Administration assets for Shopware 6.6. Versions come from `package.json` and the
example’s `composer.json`. Existing archives with matching names are replaced.
The build reads working copies of Git-tracked files. Stage new files with `git add`.
Verify the upload in a test shop before publishing.

## Usage

Edit the example in `docs/manual.json` and the Markdown entry for each language.
The build validates the manifest against the bundled JSON Schema and generates
`src/Resources/app/administration/src/plugin-manual/generated/index.generated.js`.
It exports `defaultLocale` and a map of asynchronous loaders named `manuals`.
Run the build before compiling Administration assets. Generated files are ignored by Git.

To reuse the build, copy `docs/` and the entire `scripts/` directory.
Merge the npm scripts and development dependencies into your own package and update your lockfile.
Copy `tests/manual.test.mjs` to run the example tests with the original fixture.

This build supports Markdown documents, internal document links and external HTTPS links.
Raw HTML is escaped. Images are not supported yet.
A successful build does not establish conformance.

## Shopware 6.6 Administration

The sample in `examples/SecPluginManual/src/Resources/app/administration/src/sec-pluginmanual/` uses
Shopware's native `mt-tabs`. Open `#/sec/pluginmanual/index` for **Settings**.
**Manual** loads on first use. Both panels remain mounted when switching tabs.
Reloading the page discards unsaved input. Direct links open the **Manual** tab.

For an existing module, copy `plugin-manual/` and extend your tabs following
the example. Use your module name, corresponding snippet key and a unique
`position-identifier`. Adjust the component tag and `administration.route`.
Set `hostComponent` if your tab host differs from `<module>-index`.
Apply the host's access controls to both routes. Use `privilege` to restrict
manual access if needed. Static manuals must not contain confidential data.

## Language selection

For multilingual manuals, open the table of contents to choose a language. Without a table of contents, the selector appears above the manual.

Automatic selection follows the Administration language. The manual tries
an exact match, then the script and base language, then compatible regional
variants. Manufacturer preferences and the default language follow.
A manual selection lasts only while the manual is open. Select **Automatic**
to reset it.

With the example's English default, you can optionally add
`"fallbackLocales": ["de-DE", "en-GB"]` at the manifest root.
This selects German for `nl-NL` and English for `en-US`.
Each alternative must exist in `manuals`. The default locale may appear
last or be omitted.

## Chapters and anchors

In `manuals.<locale>.chapters`, use `id`, `title`, `entry` and optional
`anchor` and `children` to define the outline. Keep IDs identical across languages.
The example opens troubleshooting at `#/sec/pluginmanual/manual?chapter=help`.
Changing languages keeps the chapter ID. Missing translations follow the locale
order. Additional chapters in the selected language appear in a separate group.

Without chapters, two or more H2/H3 headings generate an outline.
The anchor for “Size & dimensions” is `size--dimensions`, followed by
`size--dimensions-1` for the second occurrence. Local links such as
`[Help](chapters/settings.md#troubleshooting)` are relative to the current file.
The build checks documents and anchors.

## License

[MIT](LICENSE) · Stefan Eik Christiansen · [Changelog](CHANGELOG.en.md)
