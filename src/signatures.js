// Petites « signatures » dessinées au coin des titres, à la manière des visuels fléchettes et happy hour :
// formes simples, contour noir fin, couleurs d'accent. Purement décoratives.

const K = 'stroke="#171717" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"';
const J = '#FFE11A';
const R = '#FF4FB8';
const C = '#0CC0DF';
const B = '#2F6BFF';

const etincelle = (c) => `<svg viewBox="-2 -2 28 28"><path d="M12 0c.9 6.4 5.6 11.1 12 12-6.4.9-11.1 5.6-12 12-.9-6.4-5.6-11.1-12-12C6.4 11.1 11.1 6.4 12 0z" fill="${c}" ${K}/></svg>`;
const etoile = (c) => `<svg viewBox="-2 -2 28 28"><path d="M12 1l2.9 7.1L22 9l-5.5 4.8L18.2 22 12 17.8 5.8 22l1.7-8.2L2 9l7.1-.9z" fill="${c}" ${K}/></svg>`;
const BRANCHES = 'M12 2v20M3.3 7l17.4 10M3.3 17l17.4-10';
const asterisque = (c) => `<svg viewBox="-2 -2 28 28"><path d="${BRANCHES}" stroke="#171717" stroke-width="6" stroke-linecap="round"/><path d="${BRANCHES}" stroke="${c}" stroke-width="3" stroke-linecap="round"/></svg>`;
const point = (c) => `<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="8" fill="${c}" ${K}/></svg>`;
const vague = (c) => `<svg viewBox="0 0 120 14" preserveAspectRatio="none"><path d="M2 8c8-8 16 8 24 0s16 8 24 0 16 8 24 0 16 8 24 0 16 8 22 0" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round"/></svg>`;

const m = (svg, classe) => `<i class="m ${classe}" aria-hidden="true">${svg}</i>`;

/** Une combinaison par rubrique, dans l'ordre de la carte (puis on recommence). */
export const SIGNATURES = [
  m(etincelle(J), 'sp1') + m(point(R), 'dot3'),
  m(vague(C), 'wave') + m(point(R), 'dot1'),
  m(etoile(B), 'st1') + m(asterisque(J), 'as1'),
  '<i class="m chk" aria-hidden="true"></i>' + m(etincelle(C), 'sp2'),
  m(asterisque(R), 'as2') + m(point(J), 'dot2'),
  m(etincelle(J), 'sp3') + m(etoile(R), 'st2'),
  m(vague(R), 'wave') + m(etincelle(C), 'sp4'),
];

export const signature = (i) => SIGNATURES[((i % SIGNATURES.length) + SIGNATURES.length) % SIGNATURES.length];
