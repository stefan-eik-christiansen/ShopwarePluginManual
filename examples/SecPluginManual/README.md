# SecPluginManual

This test plugin embeds **Plugin Manual for Shopware** 0.1.6 in the Administration.
The pickup notice is sample documentation.

[Deutsch](README.de.md)

## Description

Open **Settings → Extensions → Manual test**. The input is local to the current
tab. The extension saves no values and makes no storefront changes.

## Requirements

Shopware 6.6.x with an Administration build environment, Node.js 24 and npm.

## Installation

The example directory contains only the host plugin. Run the following in the ShopwarePluginManual repository root to assemble a fresh copy. The command stops if the target already exists.

```bash
(
    set -eu
    npm ci --include=dev --ignore-scripts
    npm run build:manual
    out=dist/SecPluginManual
    mkdir -p dist
    mkdir "$out"
    cp -R examples/SecPluginManual/. "$out/"
    cp -R docs "$out/"
    cp -R src/Resources/app/administration/src/plugin-manual "$out/src/Resources/app/administration/src/"
)
```

Copy `dist/SecPluginManual` to `custom/plugins/SecPluginManual` in a test installation. Run these commands in the Shopware root.

```bash
bin/console plugin:refresh &&
bin/console plugin:install --activate SecPluginManual &&
bin/console cache:clear &&
bin/build-js.sh &&
bin/console assets:install
```

## Test

Reload the Administration. Enter some text, open **Manual** and change the language in the table of contents. Return to **Settings** and check that your input is still there.

## License

MIT
