import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, realpathSync, statSync } from 'node:fs';
import { join, posix, relative, sep } from 'node:path';
import { imageSize } from 'image-size';

const types = new Map([['.webp', 'webp'], ['.png', 'png'], ['.jpeg', 'jpg'], ['.jpg', 'jpg']]);
const asset = /^(?:[a-z]{2,3}(?:-[A-Z][a-z]{3})?(?:-(?:[A-Z]{2}|[0-9]{3}))?\/)?assets\//;

export function localImages(docs, files, locales) {
    const root = realpathSync(docs);
    const cache = new Map();
    return (entry, url) => {
        const path = decodeURIComponent(url);
        if (!path || /^(?:\/|[a-z][a-z0-9+.-]*:)|[\\?#\x00-\x1f]/i.test(path)) {
            throw Error('Expected relative image path in ' + entry);
        }
        const target = posix.join(posix.dirname(entry), path);
        if (cache.has(target)) return cache.get(target);
        const type = types.get(posix.extname(target).toLowerCase());
        const valid = name => asset.test(name) && (name.startsWith('assets/') || locales.includes(name.split('/')[0]));
        if (!type || !valid(target)) throw Error('Unsupported image path: ' + target);
        let source = root;
        for (const part of target.split('/')) {
            if (!readdirSync(source).includes(part)) throw Error('Missing image: ' + target);
            source = realpathSync(join(source, part));
            if (!source.startsWith(root + sep)) throw Error('Image outside docs');
        }
        if (!valid(relative(root, source).split(sep).join('/')) || !statSync(source).isFile()) {
            throw Error('Expected local asset: ' + target);
        }
        const bytes = readFileSync(source);
        const info = imageSize(bytes);
        if (info.type !== type || !info.width || !info.height) throw Error('Invalid image: ' + target);
        const id = createHash('sha256').update(bytes).digest('hex');
        const mime = type === 'jpg' ? 'jpeg' : type;
        files.set('asset-' + id + '.generated.js',
            "export default 'data:image/" + mime + ';base64,' + bytes.toString('base64') + "';\n");
        const rotated = info.orientation >= 5 && info.orientation <= 8;
        const result = {
            id,
            width: rotated ? info.height : info.width,
            height: rotated ? info.width : info.height,
        };
        cache.set(target, result);
        return result;
    };
}
