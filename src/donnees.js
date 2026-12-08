/**
 * Transforme les lignes du Google Sheet (onglets Produits et Rubriques) en carte.
 *
 * @typedef {{ format: string, libelle: string, centimes: number|null }} Prix
 * @typedef {{ nom: string, description: string, tag: string, photo: string, numero: number, prix: Prix[] }} Produit
 * @typedef {{ id: string, nom: string, nomMatch: string, groupe: string, note: string, photo: string,
 *             hommeDuMatch: Produit|null, produits: Produit[] }} Rubrique
 * @typedef {{ rubriques: Rubrique[] }} Carte
 */

const sansAccents = (t) => String(t ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '');
const cle = (t) => sansAccents(t).toLowerCase().replace(/\s+/g, ' ').trim();

/** `Bières pression` → `bieres-pression` */
export function slug(texte) {
  return sansAccents(texte).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

/**
 * Prix saisi à la main → centimes.
 * @returns {number|null|undefined} null si vide ou tiret (format absent), undefined si illisible.
 */
export function parsePrix(texte) {
  const t = String(texte ?? '').replace(/€/g, '').replace(/\s+/g, '').trim();
  if (t === '' || /^[—–-]+$/.test(t)) return null;
  const m = t.match(/^(\d+)(?:[.,](\d{1,2}))?$/);
  if (!m) return undefined;
  const decimales = (m[2] ?? '').padEnd(2, '0');
  return Number(m[1]) * 100 + Number(decimales);
}

/** `25 cl (Échauffement) | 33 cl` → [{format:'25 cl', libelle:'Échauffement'}, {format:'33 cl', libelle:''}] */
export function parseFormats(texte) {
  const t = String(texte ?? '').trim();
  if (!t) return [];
  return t.split('|').map((morceau) => {
    const m = morceau.trim().match(/^(.*?)\s*(?:\(([^)]*)\))?$/);
    return { format: (m[1] ?? '').trim(), libelle: (m[2] ?? '').trim() };
  });
}

/** 1750 → `17,50 €` */
export function formaterPrix(centimes) {
  return (centimes / 100).toFixed(2).replace('.', ',') + ' €';
}

/** Transforme un tableau [en-têtes, ...lignes] en objets dont les clés sont les en-têtes normalisés. */
function enObjets(lignes) {
  if (!lignes || lignes.length === 0) return [];
  const entetes = lignes[0].map(cle);
  return lignes.slice(1).map((ligne) => {
    const o = {};
    entetes.forEach((e, i) => { if (e) o[e] = String(ligne[i] ?? '').trim(); });
    return o;
  });
}

const oui = (v) => cle(v) === 'oui';
const non = (v) => cle(v) === 'non';

/**
 * @param {string[][]} lignesProduits
 * @param {string[][]} lignesRubriques
 * @returns {Carte}
 */
export function construireCarte(lignesProduits, lignesRubriques) {
  /** @type {Map<string, Rubrique>} */
  const rubriques = new Map();
  const ajouterRubrique = (nom, infos = {}) => {
    const k = cle(nom);
    if (!k || rubriques.has(k)) return rubriques.get(k);
    const r = {
      id: slug(nom),
      nom: nom.trim(),
      nomMatch: infos['nom match'] || nom.trim(),
      groupe: infos.groupe || '',
      note: infos.note || '',
      photo: infos.photo || '',
      hommeDuMatch: null,
      produits: [],
    };
    rubriques.set(k, r);
    return r;
  };

  for (const o of enObjets(lignesRubriques)) {
    if (o.rubrique) ajouterRubrique(o.rubrique, o);
  }

  for (const o of enObjets(lignesProduits)) {
    if (!o.nom && !o.rubrique) continue;
    if (!o.nom) { console.warn('[carte] ligne sans nom ignorée', o); continue; }
    if (non(o.visible)) continue;

    const montants = String(o.prix ?? '').split('|').map(parsePrix);
    const formats = parseFormats(o.formats);
    if (montants.some((m) => m === undefined)) { console.warn(`[carte] prix illisible pour « ${o.nom} » : ${o.prix}`); continue; }
    if (formats.length > 0 && formats.length !== montants.length) {
      console.warn(`[carte] « ${o.nom} » : ${montants.length} prix pour ${formats.length} formats`); continue;
    }
    if (montants.every((m) => m === null)) { console.warn(`[carte] « ${o.nom} » n'a aucun prix`); continue; }

    const rubrique = ajouterRubrique(o.rubrique || 'Autres');
    const produit = {
      nom: o.nom,
      description: o.description || '',
      tag: o.tag || '',
      photo: o.photo || '',
      numero: rubrique.produits.length + 1,
      prix: montants.map((centimes, i) => ({
        format: formats[i]?.format ?? '',
        libelle: formats[i]?.libelle ?? '',
        centimes,
      })),
    };
    rubrique.produits.push(produit);
    if (!rubrique.hommeDuMatch && oui(o['homme du match'])) rubrique.hommeDuMatch = produit;
  }

  return { rubriques: [...rubriques.values()].filter((r) => r.produits.length > 0) };
}

/** @param {Carte} carte */
export function compterProduits(carte) {
  return (carte?.rubriques ?? []).reduce((n, r) => n + r.produits.length, 0);
}
