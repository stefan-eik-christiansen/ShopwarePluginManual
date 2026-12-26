import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createPluginManual } from '../src/Resources/app/administration/src/plugin-manual/integration.mjs';

const read = path => readFileSync(path, 'utf8');
const admin = 'src/Resources/app/administration/src/';
const options = { module: 'sec-pluginmanual', routePrefixName: 'sec.plugin', title: 'SecPluginManual' };

test('manifest, route prefix and deferred page factory', async () => {
    let factory;
    let calls = 0;
    const manual = createPluginManual(options, (name, load) => {
        assert.equal(name, 'sec-pluginmanual-manual');
        factory = load;
    }, settings => {
        calls++;
        return settings;
    });
    assert.equal(calls, 0);
    assert.equal(manual.name, 'sec.plugin.manual');
    assert.equal(manual.name, JSON.parse(read('docs/manual.json')).administration.route);
    assert.equal(manual.route.path, 'manual');
    assert.equal(manual.route.meta.parentPath, 'sec.plugin.index');
    assert.equal((await factory()).title, 'SecPluginManual');
    assert.equal(calls, 1);
});

test('host prefix and return route remain configurable', () => {
    const manual = createPluginManual({ module: 'vendor-example', parentRoute: 'vendor.example.settings' }, () => {});
    assert.equal(manual.name, 'vendor.example.manual');
    assert.equal(manual.route.meta.parentPath, 'vendor.example.settings');
});

test('native tabs respect ACL and direct chapter links', () => {
    const manual = createPluginManual({ ...options, privilege: 'example.viewer' }, () => {});
    const allow = { can: value => value === 'example.viewer' };
    const deny = { can: () => false };
    assert.equal(manual.route.component, 'sec-pluginmanual-index');
    assert.equal(manual.route.meta.privilege, 'example.viewer');
    assert.equal(manual.initialTab({ name: manual.name }, deny), 'settings');
    assert.equal(manual.initialTab({ name: manual.name }, allow), 'manual');
    assert.equal(manual.initialTab({ name: 'sec.plugin.index' }, allow), 'settings');
    assert.equal(manual.initialTab({ query: { chapter: 'help' } }, allow), 'manual');
    assert.equal(manual.canRead(deny), false);
});

test('matching UI labels and registration for all bundled locales', () => {
    const snippets = lang => JSON.parse(read(admin + 'plugin-manual/snippets/' + lang + '.json'));
    const de = snippets('de-DE');
    const en = snippets('en-GB');
    const index = read(admin + 'plugin-manual/index.js');
    for (const locale of ['de-DE', 'en-GB', 'fr-FR']) {
        const labels = snippets(locale);
        assert.deepEqual(Object.keys(labels).sort(), Object.keys(de).sort());
        assert.ok(labels.contentLanguage.trim());
        assert.ok(index.includes("Shopware.Locale.extend('" + locale + "'"));
    }
    assert.equal(de.action, 'Anleitung');
    assert.equal(en.action, 'Manual');
});

test('content language stays outside the scrolling pane and collapsible navigation', () => {
    const template = read(admin + 'plugin-manual/page/template.html.twig');
    const [header, layout] = template.split('<div class="spm-layout">');
    assert.match(header, /v-if="html && !failed && actual !== requested"[^>]+role="status"/);
    assert.ok(header.includes("labels + '.contentLanguage'"));
    assert.match(header, /<bdi :lang="actual">.*{{ actual }}/);
    assert.match(layout, /<article [^>]+:lang="actual"/);
    assert.match(layout, /v-if="item.locale !== requested".*{{ item.locale }}/);
});

test('two plugins get independent names, routes and tab components', () => {
    const registered = new Map();
    const names = ['vendor-alpha', 'vendor-beta'].map(module =>
        createPluginManual({ module }, (name, factory) => registered.set(name, factory)));
    assert.equal(registered.size, 2);
    assert.notEqual(names[0].name, names[1].name);
    assert.notEqual(names[0].tabsComponent, names[1].tabsComponent);
    assert.throws(() => createPluginManual({ module: 'invalid module' }, () => {}));
});

test('version metadata matches the package, manifest and CSS selectors', () => {
    const dir = admin + 'plugin-manual/';
    const metadata = JSON.parse(read(dir + 'version.json'));
    assert.equal(metadata.version, JSON.parse(read('package.json')).version);
    assert.equal(metadata.specificationVersion, JSON.parse(read('docs/manual.json')).specificationVersion);
    for (const file of ['tabs.scss', 'page/style.scss']) {
        const css = read(dir + file);
        assert.ok(css.includes('="' + metadata.version + '"]'));
        assert.ok(!css.includes('.spm-page'));
    }
});
