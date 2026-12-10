import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
import { preparerPhotos } from '../scripts/photos.mjs';

test('les photos .png, .jpeg et .JPG deviennent webp + jpg ; le logo reste tel quel', async () => {
  const src = mkdtempSync(join(tmpdir(), 'src-'));
  const dest = mkdtempSync(join(tmpdir(), 'dest-'));
  const carre = () => sharp({ create: { width: 1600, height: 900, channels: 3, background: '#1B63D6' } });
  await carre().png().toFile(join(src, 'pizza-reine.png'));
  await carre().jpeg().toFile(join(src, 'frites.jpeg'));
  await carre().jpeg().toFile(join(src, 'wings.JPG'));
  await carre().png().toFile(join(src, 'logo-a18.png'));
  await carre().png().toFile(join(src, 'logo-a18-blanc.png'));
  await preparerPhotos(src, dest);
  for (const nom of ['pizza-reine', 'frites', 'wings']) {
    assert.ok(existsSync(join(dest, `${nom}.webp`)), `${nom}.webp`);
    assert.ok(existsSync(join(dest, `${nom}.jpg`)), `${nom}.jpg`);
  }
  assert.equal((await sharp(join(dest, 'frites.webp')).metadata()).width, 1200);
  assert.ok(existsSync(join(dest, 'logo-a18.png')));
  assert.ok(!existsSync(join(dest, 'logo-a18.webp')));
  assert.ok(existsSync(join(dest, 'logo-a18-blanc.png')));
  assert.ok(!existsSync(join(dest, 'logo-a18-blanc.webp')));
});
