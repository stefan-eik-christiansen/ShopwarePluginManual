import { test } from 'node:test';
import assert from 'node:assert/strict';
import { render } from '../scripts/documents.mjs';
import { chapterLists, navigation, outline } from '../src/Resources/app/administration/src/plugin-manual/navigation.mjs';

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

test('nested lists preserve flat indices, fallback locales and separate supplements', () => {
    const en = { chapters: [{ id: 'a', children: [{ id: 'b', children: [{ id: 'c' }] }] }, { id: 'd' }] };
    const de = { chapters: [{ id: 'a' }, { id: 'extra', children: [{ id: 'more' }] }] };
    const rows = navigation({ en, de }, 'en', ['de', 'en']);
    const { main, extra } = chapterLists(rows);
    assert.deepEqual(main.map(node => node.index), [0, 3]);
    const child = main[0].children[0];
    assert.equal(child.item.locale, 'en');
    assert.equal(child.children[0].item, rows[2]);
    assert.deepEqual(extra.map(node => node.index), [4]);
    assert.equal(extra[0].children[0].item.id, 'more');
    const headings = render('## First\n### Child\n## Last', 'manual.md').headings;
    const auto = chapterLists(outline(headings, 'manual.md', 'en'));
    assert.equal(auto.main[0].children[0].item.anchor, 'child');
    assert.equal(auto.main[1].index, 2);
});

test('GFM single and double tilde runs match only their own width', () => {
    const html = text => render(text, 'manual.md').html.trim();
    assert.equal(html('~alt~ und ~~alt~~'), '<p><s>alt</s> und <s>alt</s></p>');
    for (const raw of ['~alt~~', '~~alt~', 'x ~~~alt~~~', 'x ~~~~alt~~~~', '~ alt ~', 'a ~ b']) {
        assert.equal(html(raw), '<p>' + raw + '</p>');
    }
    assert.equal(html('~**bold**~'), '<p><s><strong>bold</strong></s></p>');
    assert.match(html('[~old~](https://example.org)'), /<s>old<\/s><\/a>/);
    assert.equal(render('## ~Alt~', 'manual.md').headings[0].anchor, 'alt');
});

test('escaped tildes, code, destinations and paragraph breaks stay literal', () => {
    const html = text => render(text, 'manual.md').html;
    assert.equal(html('\\~alt\\~').trim(), '<p>~alt~</p>');
    assert.match(html('`~alt~`'), /<code>~alt~<\/code>/);
    assert.match(html('~~~txt\n~alt~\n~~~'), />~alt~\n<\/code>/);
    assert.match(html('[link](https://example.org/~user~)'), /href="https:\/\/example.org\/~user~"/);
    assert.doesNotMatch(html('~first\n\nlast~'), /<s>/);
});
