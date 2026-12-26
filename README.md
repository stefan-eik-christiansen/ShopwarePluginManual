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

## Release archives

Use a Git checkout with npm dependencies installed, zip and unzip.
Stage new files with `git add`.

1. `npm run build:prepare` validates the manual, runs the tests and creates the developer ZIP and plugin sources in `dist/`.
2. Compile `dist/SecPluginManual` with your usual Shopware Administration build. If you build elsewhere, copy the entire `src/Resources/public/administration/` directory, including all chunks, to the same location under `dist/SecPluginManual/`.
3. `npm run package:release` checks sources and entry points and creates the plugin ZIP in `dist/`.

Running preparation again moves the previous plugin directory to `dist/previous-*/`. Only use archives from successful runs.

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
Raw HTML is escaped.
A successful build does not establish conformance.

### Local images

Store shared PNG, WebP and JPEG files in `docs/assets/` and localized images in
`docs/{locale}/assets/`. Paths are relative to the current Markdown document.
Example for `docs/en-GB/manual.md`:

```markdown
![Switch between Settings and Manual](assets/tab-test.png "Switching tabs")
```

The title is optional. Describe the image’s purpose in the alternative text.
Use `../assets/map.webp` here for a shared image. The path explicitly selects the
file. The build rejects remote images, checks format and dimensions with the
`image-size` development dependency and generates one module per distinct image.
Include all generated modules in the Administration build. Images load near
the viewport. The Content Security Policy must allow `data:` images for this
renderer. SVG, AVIF and video are not implemented yet.

## Shopware 6.6 integration

Copy `plugin-manual/` into your extension's Administration source directory.
See `examples/SecPluginManual/` for registration. Use your own module name,
set `administration.route` in the manifest to `vendor.example.manual` and add
`manual: manual.route` to the module routes.

```javascript
import { createPluginManual } from '../plugin-manual/index.js';

const manual = createPluginManual({
    module: 'vendor-example',
    title: 'Example',
    hostComponent: 'vendor-example-index',
});
```

### A · Native tabs

Place the component in the content slot of `sw-page`.

```twig
<vendor-example-manual-tabs>
    <template #settings>
        <sw-card-view>
            <sw-system-config domain="VendorExample.config" />
        </sw-card-view>
    </template>
</vendor-example-manual-tabs>
```

Switching tabs preserves the form until reload. The optional `@tab-change`
event emits `settings` or `manual`, for example to control a save button.

### B · Existing tabs

Set `tabs: false` in the options. Add a tab to the existing navigation and mount
`<vendor-example-manual />` on first use. Keep the form mounted with `v-show`.
For deep links use `manual.initialTab(this.$route, this.acl)` and check
`manual.canRead(this.acl)` before display. Give the container a defined height.

Apply host permissions to both routes. Use `privilege` to restrict manual access.
Keep confidential data out of static manuals. Keep custom code outside
`plugin-manual/`. Check `version.json` before replacing this directory and
regenerate the manual afterwards.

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
