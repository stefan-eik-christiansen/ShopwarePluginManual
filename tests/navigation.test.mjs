import { test } from 'node:test';
import assert from 'node:assert/strict';
import { render } from '../scripts/documents.mjs';
import { navigation, outline } from '../src/Resources/app/administration/src/plugin-manual/navigation.mjs';

test('Unicode, formatting, inline code, empty results and collisions', () => {
    const source = '# **Größe** & Maße\n## [API](https://example.org) `Code`\n## API Code\n## API Code-1\n### !!!';
    const { headings } = render(source, 'manual.md');
    assert.deepEqual(headings.map(h => h.anchor), ['größe--maße', 'api-code', 'api-code-1', 'api-code-1-1', 'section']);
});

test('automatic outline starts at two H2/H3 headings and nests H3', () => {
    const { headings } = render('# Title\n### Intro\n## Setup\n### Step\n#### Detail', 'manual.md');
    assert.deepEqual(outline(headings.slice(0, 2)), []);
    assert.deepEqual(outline(headings).map(row => row.depth), [0, 0, 1]);
});

test('baseline hierarchy, partial translation and supplemental chapters', () => {
    const en = { chapters: [{ id: 'a', children: [{ id: 'b', title: 'Help' }] }, { id: 'c' }] };
    const de = { chapters: [{ id: 'c' }, { id: 'a' }, { id: 'extra' }] };
    const rows = navigation({ en, de }, 'en', ['de', 'en']);
    assert.deepEqual(rows.map(row => [row.id, row.depth, row.locale]), [
        ['a', 0, 'de'], ['b', 1, 'en'], ['c', 0, 'de'], ['extra', 0, 'de'],
    ]);
    assert.ok(rows.at(-1).supplement);
});

test('relative Markdown links stay within docs', () => {
    const { links } = render('[Back](../manual.md#gr%C3%B6%C3%9Fe)', 'de/chapters/settings.md');
    assert.deepEqual(links, [{ entry: 'de/manual.md', anchor: 'größe' }]);
    assert.throws(() => render('[Outside](../../outside.md)', 'de/manual.md'), /Invalid local link/);
});
