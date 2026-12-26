import { execFileSync } from 'node:child_process';
import { copyFile, lstat, mkdir, mkdtemp, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises';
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
const work = join(dist, demo);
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
    const release = await version('package.json');
    const composer = join(plugin, 'composer.json');
    const metadata = JSON.parse(await readFile(composer, 'utf8'));
    metadata.version = release;
    await writeFile(composer, JSON.stringify(metadata, null, 4) + '\n');

    const name = reference + '-' + release + '.zip';
    execFileSync('zip', ['-q', '-X', '-r', name, reference], { cwd: stage });
    execFileSync('unzip', ['-tq', name], { cwd: stage });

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
    await rename(join(stage, name), join(dist, name));
    console.log('dist/' + name);
} finally {
    await rm(stage, { recursive: true, force: true });
}
