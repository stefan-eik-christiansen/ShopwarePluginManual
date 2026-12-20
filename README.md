# Plugin Manual for Shopware

**English** · [Deutsch](README.de.md)

Build a manual from Markdown as part of an existing Shopware extension.
This early reference implementation targets the [independent specification draft 0.1.0](https://github.com/stefan-eik-christiansen/ShopwarePluginManualSpecification/tree/v0.1.0).
This example includes a build and an Administration module for an existing extension. It is not a standalone plugin.

## Installation and build

Use Node.js 24 and npm in the repository root. Shopware 6.6.x is the target for integration.

```bash
npm ci --include=dev --ignore-scripts
npm run build:manual
npm run check:manual
npm test
```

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

The sample entry point in `src/Resources/app/administration/src/main.js` loads
`sec-pluginmanual`. Its route prefix `sec.plugin` produces `sec.plugin.index`
and `sec.plugin.manual`. After integration, visit `#/sec/pluginmanual/index`.
The manual button opens a new tab, leaving the editor in its original tab.

To test in an extension without an Administration module, also copy the contents of
`src/Resources/app/administration/src/` to the corresponding directory.
Run the manual build before the Shopware Administration build.

For an existing module, copy only `plugin-manual/` from that directory and adapt
your registration as shown in `sec-pluginmanual/index.js`. Keep your existing module
name and route prefix. Add the button, permission check and method to your existing
page. Adjust the snippet key and `administration.route` in the manifest.
Set `privilege` to an existing read permission if needed and `parentRoute` to
a view accessible with that permission. The example requires no additional privilege.
Static content is public and must never contain confidential information.

## Language selection

Automatic selection follows the Administration language. The manual tries
an exact match, then the script and base language, then compatible regional
variants. Manufacturer preferences and the default language follow.
A manual selection lasts only while the manual is open. Select **Automatic**
to reset it. The active language and locale code remain visible.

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
