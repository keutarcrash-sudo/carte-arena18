// Les photos du club-house : cadrage des photos verticales dans les bandeaux,
// et la galerie du club-house (en bas de chaque onglet).

/** Point de la photo à garder visible quand elle est recadrée (horizontal vertical). */
export const CADRAGE = {
  'apero-planche-table': '50% 65%',
  'apero-planche-service': '50% 55%',
  'club-copains-table': '50% 42%',
  'pression-pichet': '50% 55%',
  'pression-blanche-hermine': '50% 55%',
  'vins-discussion': '50% 30%',
  'club-ping-pong': '50% 35%',
  'club-ambiance': '50% 45%',
  'padel-revers': '50% 28%',
};

/** Ordre d'affichage de la galerie ; « legende » s'affiche sur la photo, « alt » décrit la photo pour les personnes malvoyantes. */
export const GALERIE = [
  { photo: 'club-puissance4-famille', legende: 'Puissance 4 en famille', alt: 'Partie de Puissance 4 en famille autour d\'une pizza' },
  { photo: 'club-salon-trinque', legende: 'On trinque', alt: 'Des amis trinquent dans le salon du club-house' },
  { photo: 'club-ping-pong', legende: 'Ping-pong', alt: 'Un enfant joue au ping-pong devant les cibles de lancer de haches' },
  { photo: 'club-tonneau-chouffe', legende: 'Debout au tonneau', alt: 'Discussion autour d\'un tonneau Chouffe, bières en main' },
  { photo: 'club-puissance4', legende: 'Revanche', alt: 'Un petit garçon glisse un jeton de Puissance 4' },
  { photo: 'club-discussion-chouffe', legende: 'Entre amis', alt: 'Apéro debout entre amis au club-house' },
  { photo: 'club-pinte', legende: 'Une pinte\u00a0?', alt: 'Une pinte de 50 cl bien fraîche sur une table' },
  { photo: 'pression-service', legende: 'À la tireuse', alt: 'Une Blanche Hermine servie à la pression' },
  { photo: 'club-salon', legende: 'Les canapés', alt: 'Le salon du club-house un soir d\'affluence' },
];
