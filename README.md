# Plugin Manual for Shopware

**English** · [Deutsch](README.de.md)

Build a manual from Markdown as part of an existing Shopware extension.
This early reference implementation targets the [independent specification draft 0.1.0](https://github.com/stefan-eik-christiansen/ShopwarePluginManualSpecification/tree/v0.1.0).
It currently provides the build step only. There is no standalone plugin or Administration page.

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

To reuse the build, copy `docs/` and the build script and schema from `scripts/`.
Merge the npm scripts and development dependencies into your own package and update your lockfile.
Copy `tests/manual.test.mjs` to run the example tests with the original fixture.

This build supports one Markdown file per language and external HTTPS links.
Raw HTML is escaped. Chapters, custom fallback lists, internal links and images are not supported yet.
A successful build does not establish conformance.

## License

[MIT](LICENSE) · Stefan Eik Christiansen · [Changelog](CHANGELOG.en.md)
