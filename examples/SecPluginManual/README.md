# SecPluginManual

This test plugin embeds **Plugin Manual for Shopware** 0.1.8 in the Administration.
The manual explains how to test the input field and switch tabs.

[Deutsch](README.de.md)

## Description

Open **Settings → Extensions → Manual test**. The input is local to the current
tab. The extension saves no values and makes no storefront changes.

## Requirements

Shopware 6.6.x with access to extension management.

## Installation

Upload the built `SecPluginManual-<version>.zip` archive in a test shop under
**Extensions → My extensions**. Install and activate the plugin.
The Administration assets are already compiled.

See the ShopwarePluginManual repository README for build instructions using Shopware 6.6.

## Test

Reload the Administration. Enter some text, open **Manual** and change the language in the table of contents. Return to **Settings** and check that your input is still there.

## License

MIT
