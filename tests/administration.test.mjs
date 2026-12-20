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

test('ACL and opening in a separate tab without changing editor route', t => {
    const calls = [];
    globalThis.window = { open: (...args) => calls.push(args) };
    t.after(() => delete globalThis.window);
    const manual = createPluginManual({ ...options, privilege: 'example.viewer' }, () => {});
    const router = {
        resolve({ name }) {
            assert.equal(name, 'sec.plugin.manual');
            return { href: '#/sec/pluginmanual/manual' };
        },
    };
    assert.equal(manual.route.meta.privilege, 'example.viewer');
    manual.open(router, { can: () => false });
    assert.equal(calls.length, 0);
    manual.open(router, { can: privilege => privilege === 'example.viewer' });
    assert.deepEqual(calls, [['#/sec/pluginmanual/manual', '_blank', 'noopener,noreferrer']]);
});

test('matching English and German labels', () => {
    const snippets = lang => JSON.parse(read(admin + 'plugin-manual/snippets/' + lang + '.json'));
    const de = snippets('de-DE');
    const en = snippets('en-GB');
    assert.deepEqual(Object.keys(de).sort(), Object.keys(en).sort());
    assert.equal(de.action, 'Anleitung');
    assert.equal(en.action, 'Manual');
});
