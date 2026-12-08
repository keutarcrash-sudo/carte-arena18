import { formaterPrix } from './donnees.js';
import { CADRAGE, TRIBUNE } from './photos-club.js';

/** Rend inoffensif un texte saisi dans le Sheet avant de le mettre dans le HTML. */
export function echapper(texte) {
  return String(texte ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

const prixTexte = (centimes) => (centimes === null ? '—' : formaterPrix(centimes));
const prixCourt = (centimes) => (centimes === null ? '—' : formaterPrix(centimes).replace(/ €$/, ''));

// Si une photo manque : le bandeau passe en bleu uni et l'image disparaît.
const SI_ERREUR = `var b=this.closest('.band,.motm');if(b)b.classList.add('uni');var f=this.closest('figure');if(f)f.remove();else this.parentNode.remove()`;

function photo(base, nom, classe = '', chargement = 'lazy', alt = '') {
  const n = encodeURIComponent(nom);
  const cadrage = Object.prototype.hasOwnProperty.call(CADRAGE, nom) ? ` style="object-position:${CADRAGE[nom]}"` : '';
  return `<picture><source srcset="${echapper(base)}photos/${n}.webp" type="image/webp">`
    + `<img${classe ? ` class="${classe}"` : ''} src="${echapper(base)}photos/${n}.jpg"${cadrage} alt="${echapper(alt)}" loading="${chargement}" decoding="async" onerror="${SI_ERREUR}"></picture>`;
}

function renderTribune(base) {
  return `<section class="tribune" aria-label="Le club-house en photos"><div class="in"><small>Le club-house</small>`
    + `<h3>La tribune</h3><p>Ping-pong, Puissance 4, apéro entre amis : ici, on joue aussi entre deux verres.</p></div>`
    + `<div class="defile" tabindex="0" role="group" aria-label="Photos du club-house, à faire défiler">`
    + TRIBUNE.map((t) => `<figure>${photo(base, t.photo, '', 'lazy', t.alt)}</figure>`).join('')
    + `</div></section>`;
}

const HACHE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4 4 20"/><path d="M12.5 3.5c2.5-1.5 6.5-1 8 1.5-2 .5-4 2-5 4.5"/></svg>';

/** Un maillot par rubrique, comme une équipe : on les distribue dans l'ordre de la carte. */
const MAILLOTS = ['rayures', 'cerceaux', 'moities', 'bandes', 'uni', 'echarpe', 'damier'];
const tag = (p) => (p.tag ? `<span class="tag">${echapper(p.tag)}</span>` : '');

function renderProduit(p, maillot) {
  if (p.prix.length > 1) {
    const cases = p.prix.map((x) => `<span><i>${echapper(x.format)}${x.libelle ? `<br>${echapper(x.libelle)}` : ''}</i>${prixCourt(x.centimes)}</span>`).join('');
    return `<div class="beer"><b>${echapper(p.nom)}${tag(p)}</b>${p.description ? `<small>${echapper(p.description)}</small>` : ''}`
      + `<div class="fmt num" style="--n:${p.prix.length}">${cases}</div></div>`;
  }
  const [x] = p.prix;
  const detail = [x.format, p.description].filter(Boolean).map(echapper).join(' · ');
  return `<div class="item"><span class="jersey ${maillot}">${p.numero}</span><b>${echapper(p.nom)}${tag(p)}</b>`
    + `<span class="p num">${prixTexte(x.centimes)}</span>${detail ? `<small>${detail}</small>` : ''}</div>`;
}

function renderHommeDuMatch(r, base) {
  const p = r.hommeDuMatch;
  if (!p) return '';
  const image = p.photo || r.photo;
  const prix = p.prix.find((x) => x.centimes !== null);
  return `<div class="motm${image ? '' : ' uni'}">${image ? photo(base, image) : ''}<div class="in"><span class="k">Homme du match</span>`
    + `<b>${echapper(p.nom)}</b>${p.description ? `<small>${echapper(p.description)}</small>` : ''}`
    + `<span class="p num">${prixTexte(prix.centimes)}</span></div></div>`;
}

function renderRubrique(r, base, maillot) {
  return `<section id="r-${echapper(r.id)}" data-rubrique="${echapper(r.id)}">`
    + `<div class="band${r.photo ? '' : ' uni'}">${r.photo ? photo(base, r.photo) : ''}<div class="in">`
    + `<small>${echapper(r.nom)}</small><h3>${echapper(r.nomMatch)}</h3>${r.note ? `<p>${echapper(r.note)}</p>` : ''}</div></div>`
    + renderHommeDuMatch(r, base)
    + `<div class="list">${r.produits.map((p) => renderProduit(p, maillot)).join('')}</div></section>`;
}

function renderNav(rubriques) {
  let groupe = null;
  let html = '';
  for (const r of rubriques) {
    if (r.groupe && r.groupe !== groupe) html += `<span class="grp">${echapper(r.groupe)}</span>`;
    groupe = r.groupe;
    html += `<a href="#la-carte-${echapper(r.id)}" data-cible="${echapper(r.id)}">${echapper(r.nomMatch)}<small>${echapper(r.nom)}</small></a>`;
  }
  return `<nav class="nav" aria-label="Rubriques de la carte">${html}</nav>`;
}

/** Les rubriques, avec la tribune glissée au premier changement de groupe (sinon à la fin). */
function renderRubriquesEtTribune(rubriques, base) {
  let html = '';
  let placee = false;
  rubriques.forEach((r, i) => {
    html += renderRubrique(r, base, MAILLOTS[i % MAILLOTS.length]);
    const suivante = rubriques[i + 1];
    if (!placee && suivante && r.groupe && suivante.groupe && suivante.groupe !== r.groupe) {
      html += renderTribune(base);
      placee = true;
    }
  });
  return placee ? html : html + renderTribune(base);
}

/**
 * HTML complet de la carte (sans <style>), à poser dans le Shadow DOM.
 * @param {import('./donnees.js').Carte} carte
 * @param {{ base: string }} options base = adresse du dossier publié, terminée par « / »
 */
export function renderCarte(carte, { base }) {
  return `<div class="a18">`
    + `<header class="hero">${photo(base, 'club-ambiance', 'bg', 'eager', 'Le club-house d\'Arena 18')}`
    + `<div class="bar"><img class="logo" src="${echapper(base)}photos/logo-a18.png" alt="Arena 18"><span>Feuille de match</span></div>`
    + `<h2 class="match"><span class="t1">ARENA 18</span><span class="vs" aria-hidden="true">VS</span><span class="t2">TA FAIM</span></h2></header>`
    + `<section class="game">${photo(base, 'haches-lanceuse', 'ph')}<div class="in">`
    + `<h3>Pas d'idée ?</h3><p>Lance la hache, elle choisit pour toi.</p>`
    + `<button type="button" class="axe" data-axe>LANCE LA HACHE ${HACHE}</button>`
    + `<div class="draw" aria-live="polite" data-draw></div></div></section>`
    + renderNav(carte.rubriques)
    + renderRubriquesEtTribune(carte.rubriques, base)
    + `<footer class="final">${photo(base, 'padel-revers', 'bg')}<div class="in"><b>À vous de jouer</b><span>Commande et paiement au bar</span></div></footer>`
    + `</div>`;
}

/** Contenu de la case de résultat de la hache. */
export function renderTirage(t) {
  const detail = [t.prix.format, t.produit.description || t.rubrique.nomMatch].filter(Boolean).map(echapper).join(' · ');
  return `<span class="but">BUT !</span><span><b>${echapper(t.produit.nom)}</b><small>${detail}</small></span>`
    + `<span class="pp num">${prixTexte(t.prix.centimes)}</span>`;
}
