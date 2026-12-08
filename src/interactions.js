import { tirer } from './hache.js';
import { renderTirage } from './rendu.js';

const mouvementReduit = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Relance une animation CSS liée à une classe. */
function relancer(el, classe) {
  el.classList.remove(classe);
  void el.offsetWidth;
  el.classList.add(classe);
}

/** Position (dans la page) où amener une rubrique : sous le bandeau du site et la barre des rubriques. */
function cibleY(racine, id, decalageHaut) {
  const section = racine.getElementById(`r-${id}`);
  if (!section) return null;
  const nav = racine.querySelector('.nav');
  return section.getBoundingClientRect().top + window.scrollY - decalageHaut - (nav?.offsetHeight ?? 0) + 1;
}

export function allerA(racine, id, decalageHaut, doux = false) {
  const y = cibleY(racine, id, decalageHaut);
  if (y === null) return false;
  window.scrollTo({ top: Math.max(0, y), behavior: doux && !mouvementReduit() ? 'smooth' : 'auto' });
  return true;
}

/**
 * Branche la hache, la barre collante et l'onglet actif.
 * @returns {() => void} pour tout débrancher avant un nouveau rendu
 */
export function brancher(racine, carte, { decalageHaut }) {
  const a18 = racine.querySelector('.a18');
  const nav = racine.querySelector('.nav');
  if (!a18 || !nav) return () => {};
  a18.style.setProperty('--haut', `${decalageHaut}px`);

  // La hache
  let dernier = null;
  const surClic = (e) => {
    const bouton = e.target.closest?.('[data-axe]');
    if (bouton) {
      const t = tirer(carte, dernier);
      if (!t) return;
      dernier = t.produit.nom;
      const draw = racine.querySelector('[data-draw]');
      draw.innerHTML = renderTirage(t);
      relancer(draw, 'on');
      relancer(bouton, 'go');
      return;
    }
    const lien = e.target.closest?.('a[data-cible]');
    if (lien) {
      e.preventDefault();
      allerA(racine, lien.dataset.cible, decalageHaut, true);
      try { history.replaceState(null, '', `#la-carte-${lien.dataset.cible}`); } catch { /* page en bac à sable */ }
    }
  };
  racine.addEventListener('click', surClic);

  // L'onglet de la rubrique en cours de lecture
  const liens = [...nav.querySelectorAll('a[data-cible]')];
  const sections = liens.map((l) => racine.getElementById(`r-${l.dataset.cible}`));
  let actif = null;
  let enAttente = false;
  const majActif = () => {
    enAttente = false;
    const ligne = decalageHaut + nav.offsetHeight + 8;
    let i = 0;
    sections.forEach((s, j) => { if (s && s.getBoundingClientRect().top <= ligne) i = j; });
    const lien = liens[i];
    if (lien === actif) return;
    actif?.classList.remove('on');
    actif?.removeAttribute('aria-current');
    lien?.classList.add('on');
    lien?.setAttribute('aria-current', 'true');
    actif = lien;
    if (lien) nav.scrollLeft = lien.offsetLeft - (nav.clientWidth - lien.offsetWidth) / 2;
  };
  const surDefilement = () => { if (!enAttente) { enAttente = true; requestAnimationFrame(majActif); } };
  window.addEventListener('scroll', surDefilement, { passive: true });
  window.addEventListener('resize', surDefilement, { passive: true });
  majActif();

  return () => {
    racine.removeEventListener('click', surClic);
    window.removeEventListener('scroll', surDefilement);
    window.removeEventListener('resize', surDefilement);
  };
}
