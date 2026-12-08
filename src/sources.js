import { parseCSV } from './csv.js';
import { construireCarte, compterProduits } from './donnees.js';

export const CLE_MEMOIRE = 'arena18-carte-v1';

const valide = (carte) => !!carte && Array.isArray(carte.rubriques) && compterProduits(carte) > 0;

function lireMemoire(stockage) {
  try {
    const brut = stockage?.getItem(CLE_MEMOIRE);
    const carte = brut ? JSON.parse(brut).carte : null;
    return valide(carte) ? carte : null;
  } catch { return null; }
}

function ecrireMemoire(stockage, carte, maintenant) {
  try { stockage?.setItem(CLE_MEMOIRE, JSON.stringify({ sauveLe: maintenant(), carte })); } catch { /* mode privé, quota : tant pis */ }
}

async function texte(fetchFn, url) {
  const r = await fetchFn(url, { cache: 'no-store' });
  if (!r.ok) throw new Error(`HTTP ${r.status} pour ${url}`);
  return r.text();
}

function avecDelai(promesse, ms) {
  let minuteur;
  const delai = new Promise((_, rejeter) => { minuteur = setTimeout(() => rejeter(new Error('délai dépassé')), ms); });
  return Promise.race([promesse, delai]).finally(() => clearTimeout(minuteur));
}

async function chargerSheet(fetchFn, urlProduits, urlRubriques) {
  if (!urlProduits || !urlRubriques) throw new Error('Sheet non configuré');
  const [p, r] = await Promise.all([texte(fetchFn, urlProduits), texte(fetchFn, urlRubriques)]);
  const carte = construireCarte(parseCSV(p), parseCSV(r));
  if (!valide(carte)) throw new Error('Sheet sans produit');
  return carte;
}

async function chargerSecours(fetchFn, urlSecours) {
  const brut = JSON.parse(await texte(fetchFn, urlSecours));
  if (!valide(brut?.carte)) throw new Error('secours invalide');
  return brut.carte;
}

/**
 * Affiche au plus vite une carte (mémoire du téléphone, sinon copie de secours),
 * puis la remplace par le Sheet frais s'il répond à temps et qu'il est différent.
 * @param {{ urlProduits: string, urlRubriques: string, urlSecours: string, fetchFn?: typeof fetch,
 *   stockage?: {getItem(k:string):string|null, setItem(k:string,v:string):void}, delaiMs?: number,
 *   maintenant?: () => number, surCarte: (carte: import('./donnees.js').Carte, origine: 'memoire'|'secours'|'sheet') => void,
 *   surEchec: () => void }} o
 */
export async function chargerCarte(o) {
  const fetchFn = o.fetchFn ?? ((...a) => fetch(...a));
  const maintenant = o.maintenant ?? Date.now;
  let affiche = null;
  const afficher = (carte, origine) => { affiche = JSON.stringify(carte); o.surCarte(carte, origine); };

  // Le Sheet part tout de suite, en parallèle.
  const sheet = avecDelai(chargerSheet(fetchFn, o.urlProduits, o.urlRubriques), o.delaiMs ?? 4000)
    .then((carte) => ({ carte }), (erreur) => ({ erreur }));

  const memoire = lireMemoire(o.stockage);
  if (memoire) {
    afficher(memoire, 'memoire');
  } else {
    try { afficher(await chargerSecours(fetchFn, o.urlSecours), 'secours'); } catch { /* on compte sur le Sheet */ }
  }

  const { carte, erreur } = await sheet;
  if (carte) {
    if (JSON.stringify(carte) !== affiche) afficher(carte, 'sheet');
    ecrireMemoire(o.stockage, carte, maintenant);
  } else if (erreur && affiche === null) {
    o.surEchec();
  }
}
