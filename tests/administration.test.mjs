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

test('matching English and German labels', () => {
    const snippets = lang => JSON.parse(read(admin + 'plugin-manual/snippets/' + lang + '.json'));
    const de = snippets('de-DE');
    const en = snippets('en-GB');
    assert.deepEqual(Object.keys(de).sort(), Object.keys(en).sort());
    assert.equal(de.action, 'Anleitung');
    assert.equal(en.action, 'Manual');
});
