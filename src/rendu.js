import { formaterPrix } from './donnees.js';
import { CADRAGE, GALERIE } from './photos-club.js';
import { signature } from './signatures.js';
import { SCENE_HACHE } from './scene-hache.js';

/** Rend inoffensif un texte saisi dans le Sheet avant de le mettre dans le HTML. */
export function echapper(texte) {
  return String(texte ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

const prixTexte = (centimes) => (centimes === null ? '—' : formaterPrix(centimes));
const prixCourt = (centimes) => (centimes === null ? '—' : formaterPrix(centimes).replace(/ €$/, ''));

/** Groupe d'une rubrique (« À manger », « À boire »…) ; sans groupe : « Autres ». */
export const groupeDe = (r) => (r.groupe || '').trim() || 'Autres';

// Si une photo manque : son cadre disparaît, rien de cassé à l'écran.
const SI_ERREUR = `var c=this.closest('.frame,.coeur,figure');if(c)c.remove();else this.parentNode.remove()`;

function photo(base, nom, classe = '', chargement = 'lazy', alt = '') {
  const n = encodeURIComponent(nom);
  const cadrage = Object.prototype.hasOwnProperty.call(CADRAGE, nom) ? ` style="object-position:${CADRAGE[nom]}"` : '';
  return `<picture><source srcset="${echapper(base)}photos/${n}.webp" type="image/webp">`
    + `<img${classe ? ` class="${classe}"` : ''} src="${echapper(base)}photos/${n}.jpg"${cadrage} alt="${echapper(alt)}" loading="${chargement}" decoding="async" onerror="${SI_ERREUR}"></picture>`;
}

const ETINCELLE = '<svg viewBox="-2 -2 28 28" aria-hidden="true"><path d="M12 0c.9 6.4 5.6 11.1 12 12-6.4.9-11.1 5.6-12 12-.9-6.4-5.6-11.1-12-12C6.4 11.1 11.1 6.4 12 0z" fill="currentColor"/></svg>';
const ETOILE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1l2.9 7.1L22 9l-5.5 4.8L18.2 22 12 17.8 5.8 22l1.7-8.2L2 9l7.1-.9z" fill="currentColor"/></svg>';
const tag = (p) => (p.tag ? `<span class="tag">${echapper(p.tag)}</span>` : '');

function renderProduit(p, r, i) {
  const ref = ` data-produit="${echapper(r.id)}:${i}"`;
  if (p.prix.length > 1) {
    const cases = p.prix.map((x) => `<span><i>${echapper(x.format)}</i>${prixCourt(x.centimes)}</span>`).join('');
    return `<div class="multi"${ref}><b>${echapper(p.nom)}${tag(p)}</b>${p.description ? `<small>${echapper(p.description)}</small>` : ''}`
      + `<div class="fmt num" style="--n:${p.prix.length}">${cases}</div></div>`;
  }
  const [x] = p.prix;
  const detail = [x.format, p.description].filter(Boolean).map(echapper).join(' · ');
  return `<div class="item"${ref}><b>${echapper(p.nom)}${tag(p)}</b>`
    + `<span class="p num">${prixTexte(x.centimes)}</span>${detail ? `<small>${detail}</small>` : ''}</div>`;
}

/** Le produit coché « homme du match » dans le Sheet, mis en avant en grande photo. */
function renderCoeur(r, base) {
  const p = r.hommeDuMatch;
  if (!p || !p.photo) return '';
  const prix = p.prix.find((x) => x.centimes !== null);
  if (!prix) return '';
  return `<div class="coeur">${photo(base, p.photo, '', 'lazy', p.nom)}<div class="cv">`
    + `<span class="lab"><i class="sp">${ETINCELLE}</i>Coup de cœur</span><b>${echapper(p.nom)}</b>`
    + `<span class="cp num">${p.prix.length > 1 ? 'dès ' : ''}${prixTexte(prix.centimes)}</span></div></div>`;
}

function renderRubrique(r, i, base, ouverte) {
  return `<section id="r-${echapper(r.id)}" data-rubrique="${echapper(r.id)}" data-groupe="${echapper(groupeDe(r))}"${r.id === ouverte ? '' : ' hidden'}>`
    + `<div class="tete">${r.photo ? `<div class="frame">${photo(base, r.photo)}</div>` : ''}`
    + `<div class="bt"><h2><span class="tt">${echapper(r.nom)}${signature(i)}</span></h2>${r.note ? `<p>${echapper(r.note)}</p>` : ''}</div>`
    + renderCoeur(r, base) + `</div>`
    + `<div class="list">${r.produits.map((p, j) => renderProduit(p, r, j)).join('')}</div></section>`;
}

/** Les onglets : « À manger / À boire », puis une pastille par rubrique du groupe ouvert. */
function renderOnglets(rubriques, ouverte) {
  const groupes = [...new Set(rubriques.map(groupeDe))];
  const groupeOuvert = groupeDe(rubriques.find((r) => r.id === ouverte));
  const boutons = groupes.length > 1
    ? `<div class="groupes">${groupes.map((g) => `<button type="button" data-groupe="${echapper(g)}" aria-pressed="${g === groupeOuvert}">${echapper(g)}</button>`).join('')}</div>`
    : '';
  const pastilles = rubriques.map((r) => {
    const on = r.id === ouverte;
    return `<a href="#la-carte-${echapper(r.id)}" data-cible="${echapper(r.id)}" data-groupe="${echapper(groupeDe(r))}"`
      + `${on ? ' class="on" aria-current="true"' : ''}${groupeDe(r) === groupeOuvert ? '' : ' hidden'}>${echapper(r.nom)}</a>`;
  }).join('');
  return `<div class="onglets">${boutons}<nav class="pastilles" aria-label="Rubriques de la carte">${pastilles}</nav></div>`;
}

function renderClub(base) {
  return `<div class="club" aria-label="Le club-house en photos"><div class="ch"><span class="kick">Avant ou après la partie</span>`
    + `<h2><span class="tt">Le club-house${signature(5)}</span></h2><p>Bar, canapés, ping-pong, Puissance 4 et retransmissions.</p></div>`
    + `<div class="defile" tabindex="0" role="group" aria-label="Photos du club-house, à faire défiler">`
    + GALERIE.map((g) => `<figure>${photo(base, g.photo, '', 'lazy', g.alt)}<figcaption>${echapper(g.legende)}</figcaption></figure>`).join('')
    + `</div></div>`;
}

/**
 * HTML complet de la carte (sans <style>), à poser dans le Shadow DOM.
 * Toutes les rubriques sont là ; seule celle qui est « ouverte » est visible.
 * @param {import('./donnees.js').Carte} carte
 * @param {{ base: string, ouverte?: string }} options base = adresse du dossier publié, terminée par « / »
 */
export function renderCarte(carte, { base, ouverte } = { base: '' }) {
  const rubriques = carte.rubriques;
  const id = rubriques.some((r) => r.id === ouverte) ? ouverte : rubriques[0]?.id;
  return `<div class="a18">`
    + `<header class="hero">${photo(base, 'club-ambiance', 'bg', 'eager', 'Le club-house d\'Arena 18')}`
    + `<div class="top"><img class="logo" src="${echapper(base)}photos/logo-a18.png" alt="Arena 18"><span class="pastille">Club-house</span></div>`
    + `<div class="t"><span class="kick">Arena 18 · Caudan</span><h1><span class="tt">La carte<i class="spk">${ETINCELLE}</i><i class="str">${ETOILE}</i></span></h1>`
    + `<p>À boire, à grignoter, à partager entre deux parties.</p></div></header><div class="damier" aria-hidden="true"></div>`
    + renderOnglets(rubriques, id)
    + `<div class="hache"><div class="hq"><b>Pas d'idée ?</b><small>Laissez la hache choisir une boisson.</small></div>`
    + `<button type="button" data-axe aria-haspopup="dialog">Lancer la hache</button></div>`
    + `<dialog class="tirage" aria-labelledby="tirage-titre" data-tirage></dialog>`
    + `<div class="rubriques">${rubriques.map((r, i) => renderRubrique(r, i, base, id)).join('')}</div>`
    + renderClub(base)
    + `<footer class="fin">${photo(base, 'padel-revers', 'bg')}<div class="ft"><b>À vous de jouer</b><small>Commande et paiement au bar</small></div></footer>`
    + `</div>`;
}

/** Contenu de la fenêtre de la hache : l'animation, puis la boisson tirée et ses deux boutons. */
export function renderTirage(t) {
  const detail = [t.rubrique.nom, t.prix.format].filter(Boolean).map(echapper).join(' · ');
  return `<button type="button" class="fermer" data-fermer aria-label="Fermer">×</button>`
    + `<span class="kick">Pas d'idée ? La hache choisit</span>${SCENE_HACHE}`
    + `<div class="res"><span class="kick">Ce sera</span><h3 id="tirage-titre">${echapper(t.produit.nom)}</h3>`
    + `<p>${detail}</p><span class="prix num">${prixTexte(t.prix.centimes)}</span></div>`
    + `<div class="actions"><button type="button" data-relancer>Relancer</button><button type="button" data-voir>Voir dans la carte</button></div>`;
}
