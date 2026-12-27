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
    const chapters = read(admin + 'plugin-manual/page/chapters.html.twig');
    assert.match(chapters, /v-if="item.locale !== requested".*{{ item.locale }}/);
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

test('only an open contents overlay disables the reading pane', async t => {
    const { registerHooks } = await import('node:module');
    const media = new EventTarget();
    media.matches = false;
    const pane = { contains: element => element === link };
    const link = {};
    const hooks = registerHooks({
        load(url, context, next) {
            if (url.endsWith('.html.twig') || url.endsWith('/page/style.scss')) {
                return { shortCircuit: true, format: 'module', source: 'export default ""' };
            }
            if (url.endsWith('/plugin-manual/version.json')) {
                return { shortCircuit: true, format: 'module', source: 'export default ' + read(new URL(url)) };
            }
            if (url.endsWith('/generated/index.generated.js')) {
                return {
                    shortCircuit: true, format: 'module',
                    source: 'export const catalog = {}, defaultLocale = "en-GB", fallbackLocales = [], images = {}, loaders = {};',
                };
            }
            return next(url, context);
        },
    });
    t.after(() => {
        hooks.deregister();
        delete globalThis.window;
        delete globalThis.document;
        delete globalThis.Shopware;
    });
    globalThis.window = { matchMedia: () => media };
    globalThis.document = { activeElement: link };
    globalThis.Shopware = {};
    const { default: createPage } = await import('../' + admin + 'plugin-manual/page/index.js');
    const page = createPage({ key: 'demo' });
    const state = { ...page.data(), items: [{}], $refs: { pane } };
    state.updateWidth = page.methods.updateWidth.bind(state);
    const overlay = () => page.computed.overlayOpen.call(state);
    const resize = matches => media.dispatchEvent(Object.assign(new Event('change'), { matches }));
    page.mounted.call(state);
    assert.equal(overlay(), false);
    resize(true);
    assert.equal(state.expanded, false);
    assert.equal(overlay(), false);
    state.expanded = true;
    assert.equal(overlay(), true);
    state.items = [];
    assert.equal(overlay(), false);
    state.items = [{}];
    resize(false);
    assert.equal(overlay(), false);
    document.activeElement = null;
    resize(true);
    assert.equal(overlay(), true);
    page.beforeUnmount.call(state);
    resize(false);
    assert.equal(state.narrow, true);
    const template = read(admin + 'plugin-manual/page/template.html.twig');
    assert.ok(template.includes(':inert="overlayOpen ? \'\' : null"'));
});

test('article links meet normal text contrast on white and stay underlined', () => {
    const css = read(admin + 'plugin-manual/page/style.scss');
    const rule = css.match(/\.spm-pane article a\s*\{([^}]+)\}/)[1];
    const hex = rule.match(/color: #([0-9a-f]{6});/i)[1];
    const [r, g, b] = hex.match(/../g).map(pair => {
        const channel = parseInt(pair, 16) / 255;
        return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    });
    const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    assert.ok(1.05 / (luminance + 0.05) >= 4.5);
    assert.match(rule, /text-decoration: underline/);
});

test('both language pickers retain a native select and a wrapping visual label', () => {
    const page = admin + 'plugin-manual/page/';
    const template = read(page + 'template.html.twig');
    const pickers = template.match(/<div class="spm-picker">[\s\S]*?<\/div>/g);
    assert.equal(pickers.length, 2);
    for (const picker of pickers) {
        assert.match(picker, /<bdi aria-hidden="true"[^>]*>{{ selectionLabel }}/);
        assert.match(picker, /<select v-model="selection" :aria-label=/);
    }
    assert.match(read(page + 'style.scss'), /\.spm-picker:focus-within\s*\{[^}]*outline:/);
});
