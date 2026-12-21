import { execFileSync } from 'node:child_process';
import { copyFile, lstat, mkdir, mkdtemp, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { compile } from 'sass';
import webpack from 'webpack';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = join(root, 'dist');
const demo = 'SecPluginManual';
const reference = 'ShopwarePluginManual';
const host = 'examples/' + demo + '/';
const admin = 'src/Resources/app/administration/src/';
const manual = admin + 'plugin-manual/';
const generated = manual + 'generated/';
const assets = 'src/Resources/public/administration';
const entry = 'sec-plugin-manual';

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

async function buildAdmin(plugin) {
    const src = join(plugin, admin);
    const output = join(plugin, assets);
    const stats = await new Promise((resolve, reject) => {
        webpack({
            mode: 'production',
            context: src,
            entry: './main.js',
            module: { rules: [{ test: /\.(twig|scss)$/, type: 'asset/source' }] },
            output: {
                path: join(output, 'js'),
                filename: entry + '.js',
                chunkFilename: 'chunks/[contenthash].js',
                publicPath: 'auto',
                uniqueName: entry,
            },
        }, (error, result) => error ? reject(error) : resolve(result));
    });
    if (stats.hasErrors() || stats.hasWarnings()) throw Error(stats.toString('errors-warnings'));

    // Collect styles from all modules, including the lazy manual page.
    const styles = [...stats.compilation.fileDependencies].filter(file => file.endsWith('.scss')).sort();
    const css = styles.map(file => compile(file, { style: 'compressed' }).css).join('\n');
    if (!css.includes('.spm-pane') || !css.includes('.spm-workspace')) throw Error('Missing styles');
    await mkdir(join(output, 'css'), { recursive: true });
    await writeFile(join(output, 'css', entry + '.css'), css + '\n');
    if (!(await readdir(join(output, 'js/chunks'))).length) throw Error('Missing manual chunks');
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
    await buildAdmin(plugin);
    const archives = [];
    for (const [folder, manifest] of [[reference, 'package.json'], [demo, host + 'composer.json']]) {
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
        archives.push(name);
    }
    for (const name of archives) {
        await rename(join(stage, name), join(dist, name));
        console.log('dist/' + name);
    }
} finally {
    await rm(stage, { recursive: true, force: true });
}
