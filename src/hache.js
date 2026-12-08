/**
 * « Lance la hache » : tire au sort un produit (et un de ses formats) dans toute la carte.
 * Le même produit ne sort pas deux fois de suite, sauf s'il est seul.
 * @param {import('./donnees.js').Carte} carte
 * @param {string|null} dernierNom nom du produit tiré la fois d'avant
 * @param {() => number} aleatoire
 */
export function tirer(carte, dernierNom, aleatoire = Math.random) {
  const pioche = (liste) => liste[Math.min(liste.length - 1, Math.floor(aleatoire() * liste.length))];
  const candidats = [];
  for (const rubrique of carte?.rubriques ?? []) {
    for (const produit of rubrique.produits) {
      const prix = produit.prix.filter((x) => x.centimes !== null);
      if (prix.length > 0) candidats.push({ rubrique, produit, prix });
    }
  }
  if (candidats.length === 0) return null;
  const autres = candidats.filter((c) => c.produit.nom !== dernierNom);
  // D'abord un produit (chacun a la même chance), puis un de ses formats.
  const { rubrique, produit, prix } = pioche(autres.length > 0 ? autres : candidats);
  return { rubrique, produit, prix: pioche(prix) };
}
