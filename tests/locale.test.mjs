import { test } from 'node:test';
import assert from 'node:assert/strict';
import { localeOrder, chapterFor, nativeName, direction } from '../src/Resources/app/administration/src/plugin-manual/locale.mjs';

function data(keys, fallbackLocales = []) {
    return { defaultLocale: keys[0], manuals: Object.fromEntries(keys.map(key => [key, {}])), fallbackLocales };
}
const example = data(['de-DE', 'en-GB'], ['en-GB', 'de-DE']);
for (const [name, ui, manual, expected] of [
    ['regional match', 'de-AT', '', ['de-DE', 'en-GB']],
    ['manufacturer first', 'nl-NL', '', ['en-GB', 'de-DE']],
    ['explicit selection', 'en-GB', 'DE-de', ['de-DE', 'en-GB']],
    ['missing selection', 'DE-at', 'fr', ['de-DE', 'en-GB']],
    ['unsupported input', 'de_DE', '', ['en-GB', 'de-DE']],
    ['automatic reset', 'en-GB', '', ['en-GB', 'de-DE']],
]) {
    test(name, () => assert.deepEqual(localeOrder(example, ui, manual), expected));
}

test('French UI falls back to German until an available language is selected', () => {
    const manual = data(['en-GB', 'de-DE'], ['de-DE', 'en-GB']);
    assert.equal(localeOrder(manual, 'fr-FR')[0], 'de-DE');
    assert.equal(localeOrder(manual, 'fr-FR', 'en-GB')[0], 'en-GB');
    assert.equal(localeOrder(manual, 'fr-FR', '')[0], 'de-DE');
});

test('script, language and compatible variants', () => {
    const input = data(['en', 'zh-Hans', 'zh-Hant-HK', 'zh', 'zh-Hant']);
    assert.deepEqual(localeOrder(input, 'ZH-hant-tw'), ['zh-Hant', 'zh', 'zh-Hant-HK', 'en']);
    input.fallbackLocales = ['zh-Hans'];
    assert.deepEqual(localeOrder(input, 'zh-Hant'), ['zh-Hant', 'zh', 'zh-Hant-HK', 'zh-Hans', 'en']);
});

test('default before ASCII ordered variants, independent of JSON order', () => {
    const input = data(['de-DE', 'de-CH', 'de-AT', 'de']);
    assert.deepEqual(localeOrder(input, 'de-LU'), ['de', 'de-DE', 'de-AT', 'de-CH']);
    assert.deepEqual(localeOrder(data(['en', 'es-419']), 'es-419'), ['es-419', 'en']);
});

test('nested fallback uses a single chapter record and preserves requested order', () => {
    const order = localeOrder(example, 'nl');
    const chapter = { id: 'help', title: 'Hilfe', entry: 'de-DE/manual.md', anchor: 'hilfe' };
    const manuals = { 'de-DE': { chapters: [{ id: 'start', children: [chapter] }] } };
    assert.deepEqual(chapterFor(manuals, order, 'help'), { locale: 'de-DE', chapter });
    assert.equal(order[0], 'en-GB');
    assert.equal(chapterFor(manuals, order, 'absent'), null);
});

test('native names and reading direction', () => {
    assert.match(nativeName('de-DE'), /Deutsch/);
    assert.equal(direction('ar'), 'rtl');
    assert.equal(direction('en-GB'), 'ltr');
});
