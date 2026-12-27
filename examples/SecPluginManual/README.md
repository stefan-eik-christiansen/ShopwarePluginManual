# SecPluginManual

This test plugin embeds **Plugin Manual for Shopware** in the Administration.
The manual explains how to test the input field and switch tabs.

[Deutsch](README.de.md)

## Description

Open **Settings → Extensions → Manual test**. The input is local to the current
tab. The extension saves no values and makes no storefront changes.

## Optional test in Shopware 6.6

Building the example requires a Git checkout of **ShopwarePluginManual**,
Node.js 24, npm, zip and unzip. The extracted developer archive has no Git
index and cannot be installed as a Shopware plugin.

Run these commands at the root of the Git checkout.

```bash
npm ci --include=dev --ignore-scripts
npm run build:prepare
```

Copy the generated directory
`dist/SecPluginManual/` into `custom/plugins/` in a test shop.
Install and activate the example, then run your usual Administration build.

## Test

Reload the Administration. Enter some text, open **Manual** and change the language in the table of contents. Return to **Settings** and check that your input is still there.

## Conformance

[![Conforms to the Documentation Standard for Shopware Extensions 0.1.0 (Independent Draft)](https://stefan-eik-christiansen.github.io/ShopwarePluginManualSpecification/badges/0.1.0/conformant-en.svg)](https://github.com/stefan-eik-christiansen/ShopwarePluginManualSpecification/blob/v0.1.0/spec/0.1.0/SPECIFICATION.md#5-conformance)

**Self-declaration for SecPluginManual 0.1.8** · Assessed revision `40bdd1d` · Shopware 6.6.10.21

This example’s manual and its Administration integration conform to the
Documentation Standard for Shopware Extensions 0.1.0 (Independent Draft).
This declaration applies only to the assessed revision. Extensions that reuse
the component require their own assessment.
Neither shopware AG nor the project maintainers have certified this integration.

### Deviations from recommendations

| Recommendation | Behaviour and reason |
| --- | --- |
| SPM-FMT-008 · Task lists | The renderer uses ordinary lists. Markers such as `[x]` remain text so readers can see the recorded status without an interactive checkbox. |
| SPM-FMT-012 · Syntax highlighting | Code blocks display plain source text. This keeps the build independent of additional language grammars. |
| SPM-FMT-020 · GitHub alerts | Alerts appear as block quotes with their original markers. This preserves the alert type even without a localised label. |
| SPM-ADM-008 · Book icon | The Manual tab uses a text-only label to match the adjacent Settings tab. |
| SPM-ADM-025 · Installed version | The manual omits the version number. The component knows its own build version, which may differ from the installed extension version. |
| SPM-NAV-019 · Browser history | Switching tabs changes only local view state. This preserves the settings URL when opening the manual. Changing chapters creates a history entry. |
| SPM-AST-008 · SVG and AVIF | The build validates PNG, JPEG and WebP images. SVG and AVIF are excluded because the build lacks equivalent validation rules for them. |

### Recommendations awaiting verification

- **SPM-MAN-033** – Do chapter identifiers remain stable across releases?
- **SPM-LOC-023** – Are text direction and code displayed correctly in right-to-left fallback content?
- **SPM-ADM-017** – Are focus and scroll position restored in a long settings form?
- **SPM-NAV-010** – Does the current chapter indicator follow scrolling in long manuals with deeply nested sections?

## License

MIT
