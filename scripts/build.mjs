// Construit le dossier dist/ publié sur GitHub Pages.
import { build } from 'esbuild';
import sharp from 'sharp';
import { mkdir, rm, copyFile, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';

const racine = new URL('..', import.meta.url);
const chemin = (p) => new URL(p, racine).pathname;
const GRAISSES = ['500-normal', '600-normal', '700-normal', '800-normal', '900-normal', '800-italic', '900-italic'];

await rm(chemin('dist'), { recursive: true, force: true });
await mkdir(chemin('dist/fonts'), { recursive: true });
await mkdir(chemin('dist/photos'), { recursive: true });

await build({
  entryPoints: [chemin('src/index.js')],
  outfile: chemin('dist/carte.js'),
  bundle: true, format: 'iife', minify: true, target: 'es2019',
  loader: { '.css': 'text' }, legalComments: 'none', logLevel: 'warning',
});

for (const g of GRAISSES) {
  const f = `montserrat-latin-${g}.woff2`;
  await copyFile(chemin(`node_modules/@fontsource/montserrat/files/${f}`), chemin(`dist/fonts/${f}`));
}

for (const f of await readdir(chemin('photos-source'))) {
  if (f.endsWith('.png')) { await copyFile(chemin(`photos-source/${f}`), chemin(`dist/photos/${f}`)); continue; }
  if (!/\.jpe?g$/i.test(f)) continue;
  const nom = f.replace(/\.jpe?g$/i, '');
  const image = () => sharp(chemin(`photos-source/${f}`)).rotate().resize({ width: 1200, withoutEnlargement: true });
  await image().webp({ quality: 78 }).toFile(chemin(`dist/photos/${nom}.webp`));
  await image().jpeg({ quality: 80, progressive: true, mozjpeg: true }).toFile(chemin(`dist/photos/${nom}.jpg`));
}

await copyFile(chemin('page/index.html'), chemin('dist/index.html'));
if (existsSync(chemin('secours.json'))) await copyFile(chemin('secours.json'), chemin('dist/secours.json'));
console.log('dist/ prêt');
