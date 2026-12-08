// Prépare les photos pour les téléphones : 1200 px de large au plus, en .webp et .jpg.
// Aucune retouche (pas de filtre) : seulement la taille et la compression.
import sharp from 'sharp';
import { copyFile, readdir, mkdir } from 'node:fs/promises';
import { join } from 'node:path';

const LOGO = 'logo-a18.png';
const PHOTO = /\.(jpe?g|png|webp)$/i;

export async function preparerPhotos(source, destination) {
  await mkdir(destination, { recursive: true });
  for (const f of await readdir(source)) {
    if (f === LOGO) { await copyFile(join(source, f), join(destination, f)); continue; }
    if (!PHOTO.test(f)) continue;
    const nom = f.replace(PHOTO, '');
    const image = () => sharp(join(source, f)).rotate().resize({ width: 1200, withoutEnlargement: true });
    await image().webp({ quality: 78 }).toFile(join(destination, `${nom}.webp`));
    await image().flatten({ background: '#ffffff' }).jpeg({ quality: 80, progressive: true, mozjpeg: true }).toFile(join(destination, `${nom}.jpg`));
  }
}
