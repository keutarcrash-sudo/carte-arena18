// Les photos du club-house : cadrage des photos verticales dans les bandeaux,
// et la « tribune » (galerie qui défile entre « À manger » et « À boire »).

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

/** Ordre d'affichage de la tribune ; « alt » décrit la photo pour les personnes malvoyantes. */
export const TRIBUNE = [
  { photo: 'club-puissance4-famille', alt: 'Partie de Puissance 4 en famille autour d\'une pizza' },
  { photo: 'club-salon-trinque', alt: 'Des amis trinquent dans le salon du club-house' },
  { photo: 'club-ping-pong', alt: 'Un enfant joue au ping-pong devant les cibles de lancer de haches' },
  { photo: 'club-tonneau-chouffe', alt: 'Discussion autour d\'un tonneau Chouffe, bières en main' },
  { photo: 'club-puissance4', alt: 'Un petit garçon glisse un jeton de Puissance 4' },
  { photo: 'club-discussion-chouffe', alt: 'Apéro debout entre amis au club-house' },
  { photo: 'club-pinte', alt: 'Une pinte de 50 cl bien fraîche sur une table' },
  { photo: 'pression-service', alt: 'Une Blanche Hermine servie à la pression' },
  { photo: 'club-salon', alt: 'Le salon du club-house un soir d\'affluence' },
];
