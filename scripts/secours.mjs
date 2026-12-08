// Fabrique secours.json, la copie de la carte affichée si le Google Sheet ne répond pas.
// Lancé chaque nuit par GitHub Actions. Usage :
//   node scripts/secours.mjs                    → lit le Sheet publié (adresses de src/config.js)
//   node scripts/secours.mjs --depuis-fichiers  → lit donnees/*.csv
import { readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { parseCSV } from '../src/csv.js';
import { construireCarte, compterProduits } from '../src/donnees.js';
import { URL_PRODUITS, URL_RUBRIQUES } from '../src/config.js';

async function lire(fetchFn, url) {
  const r = await fetchFn(url, { signal: AbortSignal.timeout(30000) });
  if (!r.ok) throw new Error(`HTTP ${r.status} pour ${url}`);
  return r.text();
}

/**
 * @returns {Promise<{ ecrire: boolean, contenu?: { genereLe: string, carte: object }, raison: string }>}
 */
export async function genererSecours({ urlProduits, urlRubriques, ancien = null, fetchFn = fetch, maintenant = () => new Date() }) {
  let carte;
  try {
    const [p, r] = await Promise.all([lire(fetchFn, urlProduits), lire(fetchFn, urlRubriques)]);
    carte = construireCarte(parseCSV(p), parseCSV(r));
  } catch (e) {
    return { ecrire: false, raison: `Sheet injoignable : ${e.message}` };
  }
  const n = compterProduits(carte);
  if (n === 0) return { ecrire: false, raison: 'le Sheet ne contient aucun produit' };
  const avant = compterProduits(ancien?.carte);
  if (avant > 0 && n < avant * 0.5) {
    return { ecrire: false, raison: `${n} produits contre ${avant} dans la copie actuelle : moins de 50 %, Sheet vidé par erreur ?` };
  }
  if (ancien && JSON.stringify(ancien.carte) === JSON.stringify(carte)) return { ecrire: false, raison: 'carte identique à la copie actuelle' };
  return { ecrire: true, contenu: { genereLe: maintenant().toISOString(), carte }, raison: `${n} produits` };
}

async function principal() {
  const fichier = new URL('../secours.json', import.meta.url);
  const ancien = existsSync(fichier) ? JSON.parse(await readFile(fichier, 'utf8')) : null;
  let options;
  if (process.argv.includes('--depuis-fichiers')) {
    const local = (f) => `file:donnees/${f}`;
    const fetchFichier = async (url) => {
      const texte = await readFile(new URL(`../${url.slice(5)}`, import.meta.url), 'utf8');
      return { ok: true, status: 200, text: async () => texte };
    };
    options = { urlProduits: local('produits.csv'), urlRubriques: local('rubriques.csv'), fetchFn: fetchFichier };
  } else {
    if (!URL_PRODUITS || !URL_RUBRIQUES) { console.log('Adresses du Sheet non renseignées dans src/config.js : rien à faire.'); return; }
    options = { urlProduits: URL_PRODUITS, urlRubriques: URL_RUBRIQUES };
  }
  const r = await genererSecours({ ...options, ancien });
  if (r.ecrire) await writeFile(fichier, JSON.stringify(r.contenu, null, 1) + '\n');
  console.log(`${r.ecrire ? 'secours.json mis à jour' : 'secours.json inchangé'} : ${r.raison}`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) await principal();
