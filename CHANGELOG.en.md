# Changelog

## Unreleased

- Document the SecPluginManual 0.1.8 self-declaration, badge, assessment scope and deviations from recommendations.
- Wrap the selected language label when text is enlarged.
- Support strikethrough with one or two tildes and expose chapter hierarchy through nested lists.
- Keep keyboard focus visible when the contents overlay the manual and increase link contrast.
- Restyled both tab-switching illustrations to match the specification website.
- Show the actual language of fallback content even with the contents closed and add French controls.
- Report unsupported specification versions before schema validation, including the declared version.

- SecPluginManual inherits the reference version during assembly. Removed separate demo packaging and changelogs.

## [0.1.8] - 2026-12-26

- Added local WebP, PNG and JPEG support with relative paths and deferred loading.
- Replaced the sample content with a bilingual guide to the demo plugin and localized illustrations.

## [0.1.7] - 2026-12-26

- Moved native tabs and alignment into the shared manual component. Added module-specific IDs, version-scoped styles and version metadata.
- Separated preparation and packaging. Compile Administration assets with the existing Shopware build.
- Added ZIP packaging with compiled Administration assets for the demo plugin.
- Moved the demo host to `examples/SecPluginManual`. The manual and example documents remain shared.
- Moved Administration assets to `Resources/public/administration/` and verified both entry points in the ZIP.

## [0.1.6] - 2026-12-20

- Moved language selection into the light grey table of contents and set the manual background to white.

## [0.1.5] - 2026-12-20

- Aligned tabs and language selection with the header and removed the language summary.
- Moved the show and hide control into the contents heading.
- Kept the left text edge fixed when hiding the outline.

## [0.1.4] - 2026-12-20

- Integrated Settings and Manual as native Shopware tabs.
- Preserved unsaved input, chapter and language when switching tabs.

## [0.1.3] - 2026-12-20

- Added a collapsible right-hand outline with nested chapters and automatic heading navigation.
- Added local Markdown link and anchor checks and route-based chapter navigation.

## [0.1.2] - 2026-12-20

- Added manual language selection, regional and script matching and configurable fallback order.
- Added active language labels and content direction.

## [0.1.1] - 2026-12-20

- Added the SecPluginManual Administration example with a dedicated route, new tab and optional read privilege.
- Connected the page component and language modules through dynamic imports.

## [0.1.0] - 2026-12-20

- Adapted the Markdown build and freshness check from SecIp2Location.
- Added local manifest validation and separate language modules.
- Added a bilingual example and automated build tests.
