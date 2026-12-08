// Pose la carte dans un Shadow DOM : le thème WordPress ne la touche pas, elle ne touche pas le thème.

const POLICES = [
  [500, 'normal'], [600, 'normal'], [700, 'normal'], [800, 'normal'], [900, 'normal'], [800, 'italic'], [900, 'italic'],
];

/** @font-face ne marche pas dans un Shadow DOM : on les déclare une seule fois dans la page. */
function declarerPolices(base) {
  if (document.getElementById('a18-polices')) return;
  const style = document.createElement('style');
  style.id = 'a18-polices';
  style.textContent = POLICES.map(([poids, st]) => `@font-face{font-family:'A18 Montserrat';font-style:${st};font-weight:${poids};`
    + `font-display:swap;src:url('${base}fonts/montserrat-latin-${poids}-${st}.woff2') format('woff2')}`).join('');
  document.head.appendChild(style);
}

/**
 * @param {HTMLElement} hote
 * @param {{ base: string, css: string }} options
 * @returns {ShadowRoot}
 */
export function monter(hote, { base, css }) {
  declarerPolices(base);
  const racine = hote.shadowRoot ?? hote.attachShadow({ mode: 'open' });
  racine.innerHTML = `<style>${css}</style><div class="a18 squelette" aria-busy="true"></div>`;
  return racine;
}

/** Remplace le contenu de la carte (le <style> reste en place). */
export function remplacer(racine, html) {
  const style = racine.querySelector('style');
  racine.innerHTML = '';
  racine.appendChild(style);
  const modele = document.createElement('template');
  modele.innerHTML = html;
  racine.appendChild(modele.content);
}
