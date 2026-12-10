import css from './styles.css';
import { URL_PRODUITS, URL_RUBRIQUES, DECALAGE_HAUT_PX } from './config.js';
import { chargerCarte } from './sources.js';
import { renderCarte } from './rendu.js';
import { monter, remplacer } from './montage.js';
import { brancher, allerA } from './interactions.js';

const script = document.currentScript;

function demarrer() {
  let hote = document.getElementById('la-carte');
  if (!hote) {
    hote = document.createElement('div');
    hote.id = 'la-carte';
    if (script?.parentNode) script.parentNode.insertBefore(hote, script.nextSibling);
    else document.body.appendChild(hote);
  }
  if (hote.dataset.a18) return; // script collé deux fois : une seule carte
  hote.dataset.a18 = 'ok';

  const base = new URL('.', script?.src || location.href).href;
  // Page dédiée (QR codes) ou carte intégrée dans une autre page (WordPress)
  if (new URL('.', location.href).href !== base) hote.setAttribute('data-integre', '');

  const racine = monter(hote, { base, css });
  let debrancher = () => {};
  let premierRendu = true;

  const decalageHaut = () => {
    if (typeof DECALAGE_HAUT_PX === 'number') return DECALAGE_HAUT_PX;
    const entete = document.querySelector('header');
    if (!entete || hote.contains(entete)) return 0;
    const pos = getComputedStyle(entete).position;
    return pos === 'fixed' || pos === 'sticky' ? Math.round(entete.getBoundingClientRect().height) : 0;
  };

  const attente = () => {
    remplacer(racine, '<div class="a18"><p class="vide">La carte est au bar. Elle revient très vite ici.</p></div>');
  };

  const afficher = (carte) => {
    const y = window.scrollY;
    // L'onglet ouvert reste ouvert quand la carte fraîche remplace l'ancienne.
    const ouverte = racine.querySelector('section[data-rubrique]:not([hidden])')?.dataset.rubrique;
    debrancher();
    remplacer(racine, renderCarte(carte, { base, ouverte }));
    const haut = decalageHaut();
    debrancher = brancher(racine, carte, { decalageHaut: haut });
    if (premierRendu) {
      premierRendu = false;
      const m = location.hash.match(/^#(carte|la-carte)(?:-(.+))?$/);
      if (m) {
        let id = null;
        try { id = m[2] ? decodeURIComponent(m[2]) : null; } catch { /* lien abîmé : haut de la carte */ }
        if (!id || !allerA(racine, id, haut)) hote.scrollIntoView();
      }
    } else if (window.scrollY !== y) {
      window.scrollTo(0, y);
    }
  };

  chargerCarte({
    urlProduits: hote.dataset.produits ?? URL_PRODUITS,
    urlRubriques: hote.dataset.rubriques ?? URL_RUBRIQUES,
    urlSecours: hote.dataset.secours ?? `${base}secours.json`,
    stockage: (() => { try { return window.localStorage; } catch { return null; } })(),
    surCarte: afficher,
    surEchec: attente,
  }).catch((erreur) => {
    console.error('[carte]', erreur);
    if (premierRendu) attente();
  });
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', demarrer);
else demarrer();
