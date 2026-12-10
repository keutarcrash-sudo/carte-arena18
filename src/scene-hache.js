/**
 * Dessin de la hache qui se plante dans une rondelle de tronc (les cernes font la cible).
 * Chaque morceau porte une classe animée dans styles.css (« la fenêtre de la hache ») :
 * sans animation (mouvement réduit), l'image finale s'affiche directement, hache plantée.
 */
const copeau = (x, y, r, forme, couleur) => `<polygon class="copeau" style="--x:${x}px;--y:${y}px;--r:${r}deg" points="${forme}" fill="${couleur}"/>`;

export const SCENE_HACHE = '<svg class="scene" viewBox="0 0 300 300" aria-hidden="true" focusable="false">'
  + '<g class="tronc">'
  + '<circle cx="150" cy="150" r="128" fill="#6B4426" stroke="#171717" stroke-width="4"/>'
  + '<path d="M150 22a128 128 0 0 1 64 17M260 92a128 128 0 0 1 16 40M40 210a128 128 0 0 1-12-30" stroke="#4A2D17" stroke-width="5" fill="none" stroke-linecap="round"/>'
  + '<circle cx="150" cy="150" r="114" fill="#EECB93" stroke="#171717" stroke-width="2.5"/>'
  + '<g fill="none" stroke="#D4A563" stroke-width="2.5"><circle cx="152" cy="148" r="100"/><circle cx="149" cy="151" r="84"/><circle cx="151" cy="149" r="68"/><circle cx="150" cy="150" r="52"/><circle cx="150" cy="150" r="36"/></g>'
  + '<circle cx="150" cy="150" r="92" fill="none" stroke="#0CC0DF" stroke-width="13"/>'
  + '<circle cx="150" cy="150" r="58" fill="none" stroke="#171717" stroke-width="11"/>'
  + '<circle cx="150" cy="150" r="24" fill="#FF4FB8" stroke="#171717" stroke-width="3"/>'
  + '<path d="M150 150L196 104M150 150L102 214" stroke="#B9874A" stroke-width="2" stroke-linecap="round"/>'
  + '<path class="fente" d="M128 121Q131 156 161 183" stroke="#3A2210" stroke-width="7" fill="none" stroke-linecap="round"/>'
  + '</g>'
  + '<circle class="onde" cx="150" cy="150" r="40" fill="none" stroke="#0CC0DF" stroke-width="5"/>'
  + '<g stroke="#171717" stroke-width="1.5">'
  + copeau(-90, -70, -260, '0,0 10,-3 8,5', '#EECB93')
  + copeau(80, -95, 200, '0,0 12,2 4,7', '#D4A563')
  + copeau(-110, 20, 300, '0,0 9,-4 6,6', '#EECB93')
  + copeau(105, 40, -220, '0,0 11,1 5,-6', '#EECB93')
  + copeau(-30, -120, 160, '0,0 8,-2 7,6', '#D4A563')
  + copeau(40, 110, 240, '0,0 5,0 5,5 0,5', '#FFE11A')
  + '</g>'
  // Position finale de la hache : tranchant au centre de la cible, manche vers le bas à droite.
  + '<g transform="translate(150 150) rotate(-30)"><g class="vol"><g class="plante">'
  + '<path d="M37 -26L49 -26Q53 60 58 150Q51 160 44 152Q41 60 37 -26Z" fill="#F2C14E" stroke="#171717" stroke-width="3.5" stroke-linejoin="round"/>'
  + '<path d="M45 0Q48 70 51 140" stroke="#C99526" stroke-width="2" fill="none" stroke-linecap="round"/>'
  + '<path d="M43 118L56 116M44 128L57 126M45 138L57 136" stroke="#171717" stroke-width="2.5" stroke-linecap="round"/>'
  + '<path d="M0 -36Q-12 0 0 36Q16 22 32 14L56 14L56 -16L32 -16Q16 -22 0 -36Z" fill="#B9C7D6" stroke="#171717" stroke-width="3.5" stroke-linejoin="round"/>'
  + '<path d="M10 -27Q2 0 10 27" fill="none" stroke="#8C9BAB" stroke-width="2.5" stroke-linecap="round"/>'
  + '<path d="M-1 -27Q-7 0 -1 27" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>'
  + '<rect x="38" y="-16" width="10" height="30" fill="#8C9BAB" stroke="#171717" stroke-width="2.5"/>'
  + '</g></g></g></svg>';
