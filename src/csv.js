/**
 * Lit un texte CSV (RFC 4180) et renvoie un tableau de lignes.
 * - gère les champs entre guillemets, les guillemets doublés ("") et les retours à la ligne dans un champ ;
 * - accepte \n et \r\n ;
 * - retire le BOM de tête ;
 * - supprime les lignes dont tous les champs sont vides.
 * @param {string} texte
 * @returns {string[][]}
 */
export function parseCSV(texte) {
  const s = String(texte ?? '').replace(/^﻿/, '');
  const lignes = [];
  let ligne = [];
  let champ = '';
  let entreGuillemets = false;

  const finirChamp = () => { ligne.push(champ); champ = ''; };
  const finirLigne = () => {
    finirChamp();
    if (ligne.some((c) => c.trim() !== '')) lignes.push(ligne);
    ligne = [];
  };

  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (entreGuillemets) {
      if (c === '"') {
        if (s[i + 1] === '"') { champ += '"'; i++; }
        else entreGuillemets = false;
      } else {
        champ += c;
      }
    } else if (c === '"') {
      entreGuillemets = true;
    } else if (c === ',') {
      finirChamp();
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && s[i + 1] === '\n') i++;
      finirLigne();
    } else {
      champ += c;
    }
  }
  if (champ !== '' || ligne.length > 0) finirLigne();
  return lignes;
}
