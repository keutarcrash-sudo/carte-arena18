# Carte Arena 18 — version 2 « club-house » : design

Date : 10 décembre 2026. Remplace la direction visuelle « feuille de match » du design du 8 décembre ;
tout le reste de ce design (Sheet, copie de secours, intégration WordPress, hébergement) reste valable.

## Pourquoi

Pierre a aimé les photos et l'idée, mais :
- **trop de défilement** : environ 8 000 px de haut sur téléphone ;
- **l'univers foot ne colle pas à Arena** : maillots, « Les titulaires », « Le banc », « Homme du match », « Feuille de match ». Arena n'a jamais communiqué dans cette direction.

Ce qu'il faut à la place :
- les couleurs Arena ;
- le bar et le club-house mis en avant avec les photos haute qualité ;
- une touche fun discrète, reprise des visuels fléchettes et happy hour.

## Objectifs

- Une carte nettement plus courte à faire défiler sur téléphone.
- Le club-house et le bar visibles partout, en grand, avec les photos du photographe (sans filtre).
- Couleurs de la charte Arena : blanc, texte noir #171717, cyan #0CC0DF et cyan profond #0097B2. Rose, jaune, bleu et orange seulement en petits accents.
- Fun subtil : petites « signatures » dessinées près des titres, bande en damier, ombres décalées cyan.

## Non-objectifs

- Aucun changement du Sheet : mêmes onglets, mêmes colonnes, même publication, même copie de secours, même snippet pour Pierre.
- Pas de nouvelle fonctionnalité (commande, paiement…).

## Anti-objectifs (échec même si « ça marche »)

- Tout retour du vocabulaire ou des visuels foot.
- Un fond noir sur toute la page (demande de Pierre) ou un fond violet (piste refusée).
- Des décorations posées au hasard, des gouttes seules, ou les « 3 traits » qui rayonnent (refusés : « ça fait trop GPT »).
- Des emoji.

## Approches envisagées

- **A · Tout sur une page, en plus compact** (~5 300 px) : on voit tout en défilant, mais ça reste long.
- **B · Onglets (choisie)** : « À manger / À boire », puis une pastille par rubrique ; **une seule rubrique affichée à la fois**. Environ 2 200 px par onglet avec les grandes photos. Choisie par le client, car c'est la seule qui règle vraiment le reproche du défilement.
- Pistes visuelles refusées : maillots par rubrique ; style « fléchettes » appuyé (fond violet, lettres gonflées, smiley).

## Le design retenu (maquette : `docs/captures/maquette-v2-*.png`, source `docs/maquettes/v2/`)

De haut en bas, sur téléphone :

1. **Haut de page** : grande photo `club-ambiance` (~460 px), dégradé sombre en bas, logo A18 et pastille « Club-house » en haut. Petit surtitre cyan « Arena 18 · Caudan », puis le titre « LA CARTE » en Montserrat 900, avec une ombre décalée cyan profond, une étincelle jaune et une étoile rose. En dessous, « À boire, à grignoter, à partager entre deux parties. » Une bande en damier noir et blanc de 8 px sépare la photo du reste.
2. **Onglets collants** (restent en haut pendant le défilement) :
   - un sélecteur « À manger / À boire », l'actif en noir ;
   - en dessous, les pastilles des rubriques du groupe actif, l'active en cyan.
   - Les groupes viennent de la colonne `groupe` du Sheet. Une rubrique sans groupe va dans un dernier onglet ; s'il n'y a qu'un seul groupe, on cache le sélecteur.
3. **« Pas d'idée ? Lancer la hache »** : encadré fin en pointillés cyan, bouton noir. Même tirage qu'aujourd'hui. Si le produit tiré est dans une autre rubrique, la carte bascule sur le bon onglet et met la ligne en surbrillance.
4. **La rubrique affichée** :
   - une grande photo 16/10 aux coins arrondis, avec une ombre décalée cyan ;
   - le titre = **nom de la rubrique** (colonne `rubrique`), en majuscules, Montserrat 900, avec sa signature dessinée (point 7) ;
   - la note sous le titre ;
   - puis le « Coup de cœur » (point 5) et la liste des produits.
5. **« Coup de cœur »** : reprend la colonne `homme du match` du Sheet, qui garde ce nom. C'est une grande photo de produit (colonne `photo` du produit), avec :
   - une étiquette blanche « Coup de cœur » ornée d'une étincelle rose ;
   - le nom du produit en blanc ;
   - le prix dans une pastille cyan (« dès » s'il y a plusieurs formats).
   - Sans photo de produit, on n'affiche pas de grande carte ; le produit reste simplement dans la liste.
6. **Lignes de produits** : nom, prix à droite, détail en gris. Les tags (Halal, Rouge…) sont des pastilles cyan clair. Les produits à plusieurs formats (bières pression, vins) ont des cases bordées de cyan avec le format en petit et le prix. **Le libellé entre parenthèses de la colonne `formats` n'est plus affiché** (« Échauffement », « Match »…). Il peut rester dans le Sheet sans gêner.
7. **Signatures des titres** : petites formes à contour noir fin, à la manière des visuels fléchettes et happy hour. Elles sont dimensionnées en `em` sur le titre et accrochées au coin du dernier mot ou sous le titre. Il y a une combinaison par rubrique, attribuée dans l'ordre et en boucle :
   1. étincelle jaune + point rose ;
   2. vague cyan soulignée + point rose ;
   3. étoile bleue + astérisque jaune ;
   4. étincelle cyan + bande en damier ;
   5. astérisque rose + point jaune ;
   6. étincelle jaune + petite étoile rose ;
   7. vague rose + étincelle cyan.

   Le titre « Le club-house » utilise la combinaison 6. Ces formes sont purement décoratives (`aria-hidden`).
8. **« Le club-house »**, en bas de **chaque** onglet, sur fond gris-bleu très clair :
   - surtitre cyan « Avant ou après la partie », puis le titre avec sa signature et une phrase d'accroche ;
   - une rangée de grandes photos 4/5 (72 % de la largeur, défilement horizontal aimanté), chacune avec une petite légende sur pastille blanche ;
   - les 9 photos de la galerie actuelle, avec leurs textes alternatifs.
9. **Pied de page** : photo `padel-revers` (cadrée sur le joueur), « À VOUS DE JOUER » avec une ombre cyan, puis « Commande et paiement au bar ».

**Vocabulaire supprimé du rendu :**
- la colonne `nom match` n'est plus affichée (elle peut rester dans le Sheet) ;
- « Homme du match » devient « Coup de cœur » ;
- plus de « Feuille de match », de « Arena 18 vs ta faim » ni de maillots numérotés.

**Liens et ancres** (comportement inchangé pour Pierre et les QR codes) :
- `#la-carte` et `#carte` mènent à la carte ;
- `#la-carte-<rubrique>` ouvre le bon onglet sur cette rubrique ;
- toucher une pastille change l'onglet et met à jour l'adresse sans recharger la page.

**Ordinateur** : même structure, centrée (largeur max. ~1100 px). Les produits passent en 2 colonnes, la photo de rubrique et le coup de cœur côte à côte, et la galerie montre 3 à 4 photos visibles.

## Contraintes

- Le Shadow DOM, la police Montserrat embarquée, les photos WebP + JPG, la copie de secours, la mémoire du téléphone et le délai de 4 s / 30 s sont inchangés.
- Accessibilité :
  - les onglets sont de vrais boutons, avec l'état actif annoncé ;
  - le focus clavier reste visible ;
  - contraste suffisant (texte noir sur cyan, jamais blanc sur cyan clair) ;
  - `prefers-reduced-motion` est respecté.
- Aucune barre de défilement horizontale de la page, de 320 px à 1440 px.

## À faire côté Sheet (par le client, après la mise en ligne)

- **Onglet Rubriques, colonne `photo`** : Pizzas → `club-copains-table`, Fritures → `club-pinte`, en attendant de vraies photos de pizzas et de fritures (à demander au photographe).
- **Note des Bières pression** : remplacer « De l'échauffement en 25 cl aux prolongations en 1,5 L. » par « Du 25 cl au pichet de 1,5 L. »

## Laissé au constructeur

- Le détail du rendu ordinateur, dans l'esprit ci-dessus.
- Les tests, à adapter :
  - retirer ceux des maillots et de la tribune foot ;
  - ajouter ceux des onglets (un seul panneau visible, bascule par pastille, par ancre et par la hache) ;
  - garder ceux du Sheet, de la copie de secours et de l'intégration.
