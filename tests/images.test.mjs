import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { render } from '../scripts/documents.mjs';
import { localImages } from '../scripts/images.mjs';

const formats = {
    jpg: '/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/2wBDAQMDAwQDBAgEBAgQCwkLEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBD/wAARCAADAAYDAREAAhEBAxEB/8QAFAABAAAAAAAAAAAAAAAAAAAAB//EABQQAQAAAAAAAAAAAAAAAAAAAAD/xAAVAQEBAAAAAAAAAAAAAAAAAAAGCP/EABQRAQAAAAAAAAAAAAAAAAAAAAD/2gAMAwEAAhEDEQA/ABo7So//2Q==',
    webp: 'UklGRjgAAABXRUJQVlA4ICwAAACQAQCdASoGAAMAAgA0JaACdLoAA5gA/u8pR8TxdvIb/6MP/xpH/GkfDmAAAA==',
    png: 'iVBORw0KGgoAAAANSUhEUgAAAAYAAAADAQMAAACKz+y4AAAAA1BMVEUAgIBxQSaxAAAAC0lEQVQI12NgAAEAAAYAAWb0yWwAAAAASUVORK5CYII=',
};

function fixture(t) {
    const dir = mkdtempSync('.images-');
    t.after(() => rmSync(dir, { recursive: true, force: true }));
    const docs = join(dir, 'docs');
    for (const name of ['assets/maps', 'de-DE/assets']) mkdirSync(join(docs, name), { recursive: true });
    const files = new Map();
    const image = localImages(docs, files, ['de-DE']);
    const read = path => render('![A & B](' + path + ' "A & B")', 'de-DE/chapters/one.md', image).html;
    return { dir, docs, files, read };
}

for (const [ext, value] of Object.entries(formats)) {
    test('shared and localized images: ' + ext, t => {
        const { docs, files, read } = fixture(t);
        const bytes = Buffer.from(value, 'base64');
        writeFileSync(join(docs, 'assets/maps/one.' + ext), bytes);
        writeFileSync(join(docs, 'de-DE/assets/two.' + ext), bytes);
        const html = read('../../assets/maps/one.' + ext);
        assert.equal(html, read('../assets/two.' + ext));
        assert.match(html, /alt="A &amp; B" title="A &amp; B"/);
        assert.match(html, /width="6" height="3"/);
        assert.doesNotMatch(html, /src=/);
        assert.equal(files.size, 1);
        assert.ok([...files.values()][0].includes(value));
    });
}

test('reject remote images, traversal, missing files, wrong types and escaping symlinks', t => {
    const { dir, docs, read } = fixture(t);
    const bytes = Buffer.from(formats.png, 'base64');
    writeFileSync(join(dir, 'outside.png'), bytes);
    writeFileSync(join(docs, 'assets/fake.jpg'), bytes);
    symlinkSync('../../outside.png', join(docs, 'assets/link.png'));
    for (const path of ['https://example.org/a.png', '//example.org/a.png', '/assets/a.png',
        '../../assets/%2e%2e/%2e%2e/outside.png', '../../assets/missing.jpg',
        '../../assets/link.png', '../../assets/fake.jpg', '../assets/file.svg']) {
        assert.throws(() => read(path), undefined, path);
    }
});
