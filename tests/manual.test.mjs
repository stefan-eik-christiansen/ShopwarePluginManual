import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readdirSync, cpSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

function fixture(t) {
    const dir = mkdtempSync('.manual-test-');
    writeFileSync(join(dir, 'package.json'), JSON.stringify({ type: 'module' }));
    t.after(() => rmSync(dir, { recursive: true, force: true }));
    for (const name of ['docs', 'scripts']) cpSync(name, join(dir, name), { recursive: true });
    const output = join(dir, 'src/Resources/app/administration/src/plugin-manual/generated');
    const manifest = JSON.parse(readFileSync(join(dir, 'docs/manual.json'), 'utf8'));
    const save = () => writeFileSync(join(dir, 'docs/manual.json'), JSON.stringify(manifest));
    const run = (...args) => spawnSync(process.execPath, ['scripts/build-manual.mjs', ...args], { cwd: dir, encoding: 'utf8' });
    return { dir, output, manifest, save, run };
}

test('build, dynamic imports and freshness', async t => {
    const { dir, output, run } = fixture(t);
    assert.equal(run('--check').status, 1);
    assert.equal(run().status, 0);
    assert.equal(run('--check').status, 0);
    const { manuals, defaultLocale } = await import(pathToFileURL(join(output, 'index.generated.js')));
    assert.equal(defaultLocale, 'en-GB');
    assert.match(await manuals['en-GB'](), /Test input/);
    assert.match(await manuals['de-DE'](), /Testeingabe/);
    writeFileSync(join(dir, 'docs/de-DE/manual.md'), '# Neu');
    assert.equal(run('--check').status, 1);
});

test('validate the declared specification version before schema validation', t => {
    const { manifest, save, run } = fixture(t);
    assert.equal(manifest.specificationVersion, '0.1.0');
    assert.equal(run().status, 0);
    for (const [version, message] of [
        ['0.9.9', /Error: Unsupported specificationVersion: "0\.9\.9"/],
        [undefined, /required property 'specificationVersion'/],
        [123, /specificationVersion must be a string/],
    ]) {
        manifest.specificationVersion = version;
        save();
        const result = run();
        assert.equal(result.status, 1);
        assert.match(result.stderr, message);
    }
});

test('reject invalid manifest and missing default language', t => {
    const { manifest, save, run } = fixture(t);
    manifest.defaultLocale = 'de_DE';
    save();
    assert.equal(run().status, 1);
    manifest.defaultLocale = 'fr-FR';
    save();
    assert.match(run().stderr, /Missing default locale/);
});

test('reject symlink outside docs', t => {
    const { dir, manifest, save, run } = fixture(t);
    writeFileSync(join(dir, 'outside.md'), 'outside');
    symlinkSync('../outside.md', join(dir, 'docs/link.md'));
    manifest.manuals['de-DE'].entry = 'link.md';
    save();
    assert.match(run().stderr, /outside docs/);
});

test('escape raw HTML and protect external links', async t => {
    const { dir, run, output } = fixture(t);
    writeFileSync(join(dir, 'docs/en-GB/manual.md'), '## Test input\n\n<script>alert(1)</script>\n\n[Help](https://example.org)');
    assert.equal(run().status, 0);
    const { default: html } = await import(pathToFileURL(join(output, 'en-GB.generated.js')));
    assert.match(html, /&lt;script&gt;/);
    assert.match(html, /rel="noopener noreferrer"/);
});

test('detect and remove obsolete translations', t => {
    const { manifest, save, run } = fixture(t);
    assert.equal(run().status, 0);
    delete manifest.manuals['de-DE'];
    save();
    assert.match(run('--check').stderr, /Obsolete modules/);
    assert.equal(run().status, 0);
    assert.equal(run('--check').status, 0);
});

test('validate and export fallback order', async t => {
    const { manifest, save, run, output } = fixture(t);
    for (const invalid of [[], ['fr'], ['de-DE', 'de-DE'], ['en-GB', 'de-DE']]) {
        manifest.fallbackLocales = invalid;
        save();
        assert.equal(run().status, 1);
    }
    manifest.fallbackLocales = ['de-DE', 'en-GB'];
    save();
    assert.equal(run().status, 0);
    const result = await import(pathToFileURL(join(output, 'index.generated.js')));
    assert.deepEqual(result.fallbackLocales, manifest.fallbackLocales);
});

test('reject duplicate chapter IDs and missing anchors', t => {
    const { manifest, save, run } = fixture(t);
    const chapters = manifest.manuals['en-GB'].chapters;
    chapters[1].children[0].id = chapters[0].id;
    save();
    assert.match(run().stderr, /Duplicate chapter ID/);
    chapters[1].children[0].id = 'language';
    chapters[0].anchor = 'not-found';
    save();
    assert.match(run().stderr, /Missing anchor/);
});

test('image changes invalidate generated modules and clean obsolete assets', t => {
    const { dir, run, output } = fixture(t);
    assert.equal(run().status, 0);
    const image = locale => join(dir, 'docs', locale, 'assets/tab-test.png');
    writeFileSync(image('de-DE'), readFileSync(image('en-GB')));
    assert.equal(run('--check').status, 1);
    assert.equal(run().status, 0);
    assert.equal(run('--check').status, 0);
    assert.equal(readdirSync(output).filter(name => name.startsWith('asset-')).length, 1);
});
