import { mkdir, readFile, readdir, realpath, unlink, writeFile } from 'node:fs/promises';
import { join, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import MarkdownIt from 'markdown-it';

const root = fileURLToPath(new URL('../', import.meta.url));
const docs = join(root, 'docs');
const output = join(root, 'src/Resources/app/administration/src/plugin-manual/generated');
const read = path => readFile(path, 'utf8');
const ajv = new Ajv({ allErrors: true });
addFormats(ajv);
const validate = ajv.compile(JSON.parse(await read(new URL('./manual.schema.json', import.meta.url))));
const manifest = JSON.parse(await read(join(docs, 'manual.json')));
if (!validate(manifest)) throw Error(ajv.errorsText(validate.errors));
if (!Object.hasOwn(manifest.manuals, manifest.defaultLocale)) throw Error('Missing default locale');
const fallbackLocales = manifest.fallbackLocales ?? [];
if (fallbackLocales.some(locale => !Object.hasOwn(manifest.manuals, locale))) {
    throw Error('Unknown fallback locale');
}
if (fallbackLocales.includes(manifest.defaultLocale) && fallbackLocales.at(-1) !== manifest.defaultLocale) {
    throw Error('Default locale must be last in fallbackLocales');
}

const renderer = new MarkdownIt({ html: false, linkify: false, typographer: false });
renderer.renderer.rules.link_open = (tokens, index, options, env, self) => {
    const link = tokens[index];
    const href = link.attrGet('href');
    if (!/^https:\/\//i.test(href)) throw Error('Only HTTPS links are supported in this build');
    link.attrSet('target', '_blank');
    link.attrSet('rel', 'noopener noreferrer');
    return self.renderToken(tokens, index, options);
};
renderer.renderer.rules.image = () => { throw Error('Images are not supported yet'); };

const files = new Map();
const loaders = [];
for (const locale of Object.keys(manifest.manuals).sort()) {
    const { entry, chapters } = manifest.manuals[locale];
    if (chapters) throw Error('Chapter navigation is not supported yet');
    const source = await realpath(join(docs, entry));
    if (!source.startsWith(docs + sep)) throw Error('Entry outside docs');
    const markdown = await read(source);
    if (!markdown.trim()) throw Error('Empty manual: ' + locale);
    const html = renderer.render(markdown);
    const name = locale + '.generated.js';
    files.set(name, 'export default ' + JSON.stringify(html) + ';\n');
    loaders.push("    '" + locale + "': () => import('./" + name + "').then(module => module.default),");
}
files.set('index.generated.js', [
    'export const defaultLocale = ' + JSON.stringify(manifest.defaultLocale) + ';',
    'export const fallbackLocales = ' + JSON.stringify(fallbackLocales) + ';',
    'export const manuals = {',
    ...loaders,
    '};',
    '',
].join('\n'));

const existing = await readdir(output).catch(error => {
    if (error.code === 'ENOENT') return [];
    throw error;
});
const obsolete = existing.filter(name => /^[a-z]{2,3}(?:-[A-Za-z0-9]+)*\.generated\.js$/.test(name) && !files.has(name));
if (process.argv.includes('--check')) {
    if (obsolete.length) throw Error('Obsolete modules: ' + obsolete.join(', '));
    for (const [name, content] of files) {
        if (!existing.includes(name) || await read(join(output, name)) !== content) {
            throw Error('Run npm run build:manual to update ' + name);
        }
    }
    console.log('Manual modules are up to date.');
} else {
    await mkdir(output, { recursive: true });
    for (const [name, content] of files) await writeFile(join(output, name), content);
    for (const name of obsolete) await unlink(join(output, name));
    console.log('Built manuals: ' + Object.keys(manifest.manuals).join(', '));
}
