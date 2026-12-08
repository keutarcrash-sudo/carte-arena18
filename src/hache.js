/**
 * « Lance la hache » : tire au sort un produit (et un de ses formats) dans toute la carte.
 * Le même produit ne sort pas deux fois de suite, sauf s'il est seul.
 * @param {import('./donnees.js').Carte} carte
 * @param {string|null} dernierNom nom du produit tiré la fois d'avant
 * @param {() => number} aleatoire
 */
export function tirer(carte, dernierNom, aleatoire = Math.random) {
  const tous = [];
  for (const rubrique of carte?.rubriques ?? []) {
    for (const produit of rubrique.produits) {
      for (const prix of produit.prix) if (prix.centimes !== null) tous.push({ rubrique, produit, prix });
    }
  }
  if (tous.length === 0) return null;
  const autres = tous.filter((t) => t.produit.nom !== dernierNom);
  const choix = autres.length > 0 ? autres : tous;
  return choix[Math.min(choix.length - 1, Math.floor(aleatoire() * choix.length))];
}
