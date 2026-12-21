import { execFileSync } from 'node:child_process';
import { copyFile, cp, lstat, mkdir, mkdtemp, readFile, readdir, rename, rm } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = join(root, 'dist');
const demo = 'SecPluginManual';
const reference = 'ShopwarePluginManual';
const host = 'examples/' + demo + '/';
const admin = 'src/Resources/app/administration/src/';
const manual = admin + 'plugin-manual/';
const generated = manual + 'generated/';
const assets = 'src/Resources/public/administration';
const mode = process.argv[2];
const work = join(dist, demo);
if (!['prepare', 'package'].includes(mode)) throw Error('Expected prepare or package');

async function version(path) {
    const { version } = JSON.parse(await readFile(join(root, path), 'utf8'));
    if (!/^\d+\.\d+\.\d+(?:-[\w.-]+)?$/.test(version)) throw Error('Invalid version in ' + path);
    return version;
}

async function copy(file, target) {
    const source = join(root, file);
    if (!(await lstat(source)).isFile()) throw Error('Expected regular file: ' + file);
    await mkdir(dirname(target), { recursive: true });
    await copyFile(source, target);
}

async function checkSources(expected, actual) {
    for (const item of await readdir(expected, { withFileTypes: true })) {
        const a = join(expected, item.name);
        const b = join(actual, item.name);
        if ((await lstat(b)).isSymbolicLink()) throw Error('Unexpected symlink: ' + b);
        if (item.isDirectory()) await checkSources(a, b);
        else if (!(await readFile(a)).equals(await readFile(b))) throw Error('Re-run build:prepare. Changed file: ' + b);
    }
}

async function includeAdmin(plugin) {
    if (!(await lstat(work)).isDirectory()) throw Error('Run build:prepare first');
    await checkSources(plugin, work);
    const source = join(work, assets);
    for (const path of ['src/Resources/public', assets]) {
        if (!(await lstat(join(work, path))).isDirectory()) throw Error('Expected directory: ' + path);
    }
    await cp(source, join(plugin, assets), {
        recursive: true,
        filter: async path => {
            const info = await lstat(path);
            if (!info.isDirectory() && !info.isFile()) throw Error('Unsupported asset: ' + path);
            return !path.endsWith('.map') && !path.endsWith('/.DS_Store');
        },
    });
}

const files = execFileSync('git', ['ls-files', '-z', '--cached'], { cwd: root, encoding: 'utf8' })
    .split('\0').filter(Boolean);
await mkdir(dist, { recursive: true });
const stage = await mkdtemp(join(dist, '.release-'));
try {
    const plugin = join(stage, demo);
    for (const file of files) {
        if (!/^(src\/|docs\/|tests\/|scripts\/|examples\/SecPluginManual\/|package(-lock)?\.json$|LICENSE$|\.editorconfig$|(README|CHANGELOG)(\.(en|de))?\.md$)/.test(file)) continue;
        if (file.startsWith(generated) || file.startsWith(host + 'src/Resources/public/')) continue;
        await copy(file, join(stage, reference, file));
        if (file.startsWith(host)) await copy(file, join(plugin, file.slice(host.length)));
        if (file.startsWith('docs/') || file.startsWith(manual)) await copy(file, join(plugin, file));
    }
    for (const name of await readdir(join(root, generated))) {
        if (!name.endsWith('.generated.js')) continue;
        for (const folder of [reference, demo]) {
            await copy(generated + name, join(stage, folder, generated, name));
        }
    }
    if (mode === 'prepare') {
        // Keep previous output intact until the new sources are ready.
        const existing = await lstat(work).catch(error => {
            if (error.code !== 'ENOENT') throw error;
        });
        if (existing) {
            if (!existing.isDirectory()) throw Error('Expected build directory: ' + work);
            const backup = await mkdtemp(join(dist, 'previous-'));
            await rename(work, join(backup, demo));
            console.log('Previous build saved in', backup);
        }
        await rename(plugin, work);
        console.log('Prepared', work);
    } else {
        await includeAdmin(plugin);
    }
    const [folder, manifest] = mode === 'prepare' ? [reference, 'package.json'] : [demo, host + 'composer.json'];
    const name = folder + '-' + await version(manifest) + '.zip';
    execFileSync('zip', ['-q', '-X', '-r', name, folder], { cwd: stage });
    execFileSync('unzip', ['-tq', name], { cwd: stage });
    if (folder === demo) {
        // Shopware 6.6 InfoController discovers only these exact entry points.
        for (const ext of ['js', 'css']) {
            const path = demo + '/src/Resources/public/administration/' + ext + '/sec-plugin-manual.' + ext;
            const bytes = execFileSync('unzip', ['-p', name, path], { cwd: stage });
            if (!bytes.length) throw Error('Empty Administration asset: ' + path);
        }
    }
    await rename(join(stage, name), join(dist, name));
    console.log('dist/' + name);
} finally {
    await rm(stage, { recursive: true, force: true });
}
