import { parseCSV } from './csv.js';
import { construireCarte, compterProduits } from './donnees.js';

export const CLE_MEMOIRE = 'arena18-carte-v1';

const valide = (carte) => !!carte && Array.isArray(carte.rubriques) && compterProduits(carte) > 0;

function lireMemoire(stockage) {
  try {
    const brut = stockage?.getItem(CLE_MEMOIRE);
    const m = brut ? JSON.parse(brut) : null;
    return valide(m?.carte) ? { carte: m.carte, sauveLe: Number(m.sauveLe) || 0 } : null;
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

/** Promesse qui vaut `valeur` après `ms`. `detache` : le minuteur ne retient pas Node (tests). */
function minuterie(ms, valeur, detache = false) {
  let minuteur;
  const promesse = new Promise((resoudre) => { minuteur = setTimeout(() => resoudre(valeur), ms); if (detache) minuteur?.unref?.(); });
  return { promesse, annuler: () => clearTimeout(minuteur) };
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
  return { carte: brut.carte, genereLe: Date.parse(brut.genereLe) || 0 };
}

/**
 * Affiche au plus vite une carte (mémoire du téléphone, sinon copie de secours), puis la remplace
 * par le Sheet frais quand il arrive, même en retard (4G lente), s'il est différent.
 * La promesse se termine dès que le Sheet a répondu, ou après `delaiMs` ; un Sheet plus lent
 * (jusqu'à `delaiMaxMs`) est encore appliqué ensuite.
 * @param {{ urlProduits: string, urlRubriques: string, urlSecours: string, fetchFn?: typeof fetch,
 *   stockage?: {getItem(k:string):string|null, setItem(k:string,v:string):void}, delaiMs?: number, delaiMaxMs?: number,
 *   maintenant?: () => number, surCarte: (carte: import('./donnees.js').Carte, origine: 'memoire'|'secours'|'sheet') => void,
 *   surEchec: () => void }} o
 */
export async function chargerCarte(o) {
  const fetchFn = o.fetchFn ?? ((...a) => fetch(...a));
  const maintenant = o.maintenant ?? Date.now;
  let affiche = null;
  let sheetApplique = false;
  const afficher = (carte, origine) => { affiche = JSON.stringify(carte); o.surCarte(carte, origine); };

  // Le Sheet part tout de suite, en parallèle.
  const plafond = minuterie(o.delaiMaxMs ?? 30000, { erreur: new Error('délai maximal dépassé') }, true);
  const sheet = Promise.race([
    chargerSheet(fetchFn, o.urlProduits, o.urlRubriques).then((carte) => ({ carte }), (erreur) => ({ erreur })),
    plafond.promesse,
  ]).then((r) => {
    plafond.annuler();
    if (r.carte) {
      sheetApplique = true;
      if (JSON.stringify(r.carte) !== affiche) afficher(r.carte, 'sheet');
      ecrireMemoire(o.stockage, r.carte, maintenant);
    }
    return r;
  });

  const memoire = lireMemoire(o.stockage);
  if (memoire) {
    afficher(memoire.carte, 'memoire');
    // Une copie de secours plus récente que la mémoire du téléphone la remplace (si le Sheet n'est pas déjà là).
    chargerSecours(fetchFn, o.urlSecours).then((s) => {
      if (!sheetApplique && s.genereLe > memoire.sauveLe && JSON.stringify(s.carte) !== affiche) afficher(s.carte, 'secours');
    }, () => {});
  } else {
    let secours = null;
    try { secours = await chargerSecours(fetchFn, o.urlSecours); } catch { /* on compte sur le Sheet */ }
    if (secours && !sheetApplique) afficher(secours.carte, 'secours');
  }

  const attente = minuterie(o.delaiMs ?? 4000, null);
  const r = await Promise.race([sheet, attente.promesse]);
  attente.annuler();
  if (affiche === null && (r === null || r.erreur)) o.surEchec();
}
