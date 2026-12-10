import { tirerBoisson } from './hache.js';
import { renderTirage } from './rendu.js';

const mouvementReduit = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Relance une animation CSS liée à une classe. */
function relancer(el, classe) {
  el.classList.remove(classe);
  void el.offsetWidth;
  el.classList.add(classe);
}

/**
 * Affiche une rubrique (et son groupe), cache les autres.
 * @returns {boolean} false si la rubrique n'existe pas
 */
export function ouvrir(racine, id) {
  const cible = racine.getElementById(`r-${id}`);
  if (!cible) return false;
  const groupe = cible.dataset.groupe;
  for (const s of racine.querySelectorAll('section[data-rubrique]')) s.hidden = s !== cible;
  for (const b of racine.querySelectorAll('button[data-groupe]')) b.setAttribute('aria-pressed', String(b.dataset.groupe === groupe));
  for (const a of racine.querySelectorAll('.pastilles a[data-cible]')) {
    const on = a.dataset.cible === id;
    a.hidden = a.dataset.groupe !== groupe;
    a.classList.toggle('on', on);
    if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
  }
  const pastille = racine.querySelector(`.pastilles a[data-cible="${CSS.escape(id)}"]`);
  const nav = pastille?.parentElement;
  if (nav) nav.scrollLeft = pastille.offsetLeft - (nav.clientWidth - pastille.offsetWidth) / 2;
  return true;
}

/** Position (dans la page) où amener les onglets : juste sous le bandeau du site. */
function cibleY(racine, decalageHaut) {
  const onglets = racine.querySelector('.onglets');
  if (!onglets) return null;
  // Les onglets sont collants : on mesure leur place « au repos », celle de l'élément qui les précède.
  const avant = onglets.previousElementSibling;
  const top = avant ? avant.getBoundingClientRect().bottom : onglets.getBoundingClientRect().top;
  return top + window.scrollY - decalageHaut;
}

let annulerCorrection = () => {};

/**
 * Ouvre une rubrique et amène les onglets en haut de l'écran. Si la page bouge pendant le trajet (images
 * du site chargées en retard), la position est recorrigée à l'arrivée, sauf si la personne défile elle-même.
 */
export function allerA(racine, id, decalageHaut, doux = false) {
  if (!ouvrir(racine, id)) return false;
  defiler(racine, decalageHaut, doux);
  return true;
}

function defiler(racine, decalageHaut, doux) {
  const y = cibleY(racine, decalageHaut);
  if (y === null) return;
  annulerCorrection();
  window.scrollTo({ top: Math.max(0, y), behavior: doux && !mouvementReduit() ? 'smooth' : 'auto' });

  let fini = false;
  let minuteur;
  let dernierY = window.scrollY;
  let stable = 0;
  let corrections = 0;
  let veille = 0; // > 0 : arrivé, on surveille encore quelques instants
  const debut = Date.now();
  const arreter = () => {
    fini = true;
    clearTimeout(minuteur);
    for (const ev of ['wheel', 'touchstart', 'keydown']) window.removeEventListener(ev, arreter);
  };
  for (const ev of ['wheel', 'touchstart', 'keydown']) window.addEventListener(ev, arreter, { passive: true });
  const ecart = () => {
    const cible = cibleY(racine, decalageHaut);
    if (cible === null) return 0;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    return Math.min(Math.max(0, cible), max) - window.scrollY;
  };
  const corriger = () => { corrections += 1; window.scrollTo({ top: window.scrollY + ecart(), behavior: 'auto' }); dernierY = window.scrollY; };
  const verifier = () => {
    if (fini || Date.now() - debut > 4000) return arreter();
    const bouge = Math.abs(window.scrollY - dernierY) >= 1;
    dernierY = window.scrollY;
    if (veille > 0) {
      if (bouge) return arreter(); // quelqu'un d'autre fait défiler : on laisse faire
      if (Math.abs(ecart()) > 2 && corrections < 3) corriger();
      veille -= 1;
      if (veille === 0) return arreter();
    } else {
      stable = bouge ? 0 : stable + 1;
      if (stable >= 2) {
        if (Math.abs(ecart()) > 2 && corrections < 3) corriger();
        veille = 6;
      }
    }
    minuteur = setTimeout(verifier, 80);
  };
  minuteur = setTimeout(verifier, 80);
  annulerCorrection = arreter;
}

/** Après un changement d'onglet : si les onglets étaient collés en haut, on remonte au début de la rubrique. */
function remonterSiBesoin(racine, decalageHaut) {
  const y = cibleY(racine, decalageHaut);
  if (y !== null && window.scrollY > y + 1) defiler(racine, decalageHaut, false);
}

const noter = (id) => { try { history.replaceState(null, '', `#la-carte-${id}`); } catch { /* page en bac à sable */ } };

/**
 * Branche la hache, les boutons de groupe et les pastilles.
 * @returns {() => void} pour tout débrancher avant un nouveau rendu
 */
export function brancher(racine, carte, { decalageHaut }) {
  const a18 = racine.querySelector('.a18');
  if (!a18 || !racine.querySelector('.onglets')) return () => {};
  a18.style.setProperty('--haut', `${decalageHaut}px`);

  // La hache : une fenêtre par-dessus la carte, la page ne bouge pas.
  const fenetre = racine.querySelector('dialog[data-tirage]');
  const boutonHache = racine.querySelector('[data-axe]');
  let dernier = null;
  let tire = null;
  const lancer = () => {
    const t = tirerBoisson(carte, dernier);
    if (!t || !fenetre) return false;
    dernier = t.produit.nom;
    tire = t;
    fenetre.innerHTML = renderTirage(t); // nouveau dessin = l'animation repart de zéro
    if (!fenetre.open) {
      if (typeof fenetre.showModal === 'function') fenetre.showModal(); else fenetre.setAttribute('open', '');
    }
    return true;
  };
  const fermer = () => {
    if (typeof fenetre.close === 'function') fenetre.close(); else fenetre.removeAttribute('open');
  };
  const surFermeture = () => boutonHache?.focus();
  fenetre?.addEventListener('close', surFermeture);

  const surClic = (e) => {
    if (e.target === fenetre) {
      // Un clic sur le fond sombre (en dehors de la fenêtre) la ferme.
      const b = fenetre.getBoundingClientRect();
      if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) fermer();
      return;
    }
    if (e.target.closest?.('[data-axe]')) { relancer(boutonHache, 'go'); lancer(); return; }
    if (e.target.closest?.('[data-relancer]')) { if (lancer()) fenetre.querySelector('[data-relancer]')?.focus(); return; }
    if (e.target.closest?.('[data-fermer]')) { fermer(); return; }
    if (e.target.closest?.('[data-voir]')) {
      fenetre.removeEventListener('close', surFermeture);
      fermer();
      fenetre.addEventListener('close', surFermeture);
      const t = tire;
      if (!t || !ouvrir(racine, t.rubrique.id)) return;
      noter(t.rubrique.id);
      for (const v of racine.querySelectorAll('.vu')) v.classList.remove('vu');
      const ligne = racine.querySelector(`[data-produit="${CSS.escape(`${t.rubrique.id}:${t.rubrique.produits.indexOf(t.produit)}`)}"]`);
      if (ligne) {
        ligne.classList.add('vu');
        ligne.scrollIntoView?.({ block: 'center', behavior: mouvementReduit() ? 'auto' : 'smooth' });
      }
      return;
    }
    const groupe = e.target.closest?.('button[data-groupe]');
    if (groupe) {
      const premiere = [...racine.querySelectorAll('section[data-rubrique]')].find((s) => s.dataset.groupe === groupe.dataset.groupe);
      if (premiere && ouvrir(racine, premiere.dataset.rubrique)) {
        noter(premiere.dataset.rubrique);
        remonterSiBesoin(racine, decalageHaut);
      }
      return;
    }
    const lien = e.target.closest?.('a[data-cible]');
    if (lien) {
      e.preventDefault();
      if (ouvrir(racine, lien.dataset.cible)) {
        noter(lien.dataset.cible);
        remonterSiBesoin(racine, decalageHaut);
      }
    }
  };
  racine.addEventListener('click', surClic);
  return () => {
    racine.removeEventListener('click', surClic);
    fenetre?.removeEventListener('close', surFermeture);
    if (fenetre?.open) fermer();
  };
}
