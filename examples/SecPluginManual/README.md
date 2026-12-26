# SecPluginManual

This test plugin embeds **Plugin Manual for Shopware** in the Administration.
The manual explains how to test the input field and switch tabs.

[Deutsch](README.de.md)

## Description

Open **Settings → Extensions → Manual test**. The input is local to the current
tab. The extension saves no values and makes no storefront changes.

## Optional test in Shopware 6.6

Run `npm run build:prepare` in the repository. Copy the generated directory
`dist/SecPluginManual/` into `custom/plugins/` in a test shop.
Install and activate the example, then run your usual Administration build.

## Test

Reload the Administration. Enter some text, open **Manual** and change the language in the table of contents. Return to **Settings** and check that your input is still there.

## License

MIT
