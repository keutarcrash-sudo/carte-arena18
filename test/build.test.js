import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import sharp from 'sharp';

const dist = (f) => new URL(`../dist/${f}`, import.meta.url);

test('npm run build produit carte.js, la page, les polices et les photos', async () => {
  execSync('npm run build', { cwd: new URL('..', import.meta.url), stdio: 'pipe' });
  assert.ok(existsSync(dist('carte.js')));
  const taille = gzipSync(readFileSync(dist('carte.js'))).length;
  assert.ok(taille < 60 * 1024, `carte.js fait ${taille} octets gzip`);
  const page = readFileSync(dist('index.html'), 'utf8');
  assert.ok(page.includes('noindex'));
  assert.ok(page.includes('id="la-carte"'));
  assert.equal(readdirSync(dist('fonts')).filter((f) => f.endsWith('.woff2')).length, 7);
  assert.ok(existsSync(dist('photos/logo-a18.png')));
  assert.ok(existsSync(dist('photos/bar-cola.jpg')));
  const { width } = await sharp(readFileSync(dist('photos/bar-cola.webp'))).metadata();
  assert.ok(width <= 1200, `largeur ${width}`);
});
