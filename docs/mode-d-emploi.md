# Mode d'emploi de la carte Arena 18

La carte se modifie **dans le Google Sheet « Carte Arena 18 »**. Il n'y a jamais de code à toucher.
Vous changez une case, la carte suit toute seule.

- **Délai** : un changement apparaît sur la carte en **5 minutes au plus** (le temps que Google republie le Sheet).
- **Pour vérifier** : ouvrez la page de la carte sur votre téléphone et rechargez-la.

Le Sheet a deux onglets :

- **Produits** : une ligne par produit.
- **Rubriques** : une ligne par rubrique (Pizzas, Fritures…), avec son groupe, sa phrase et sa photo.

---

## Les colonnes de l'onglet Produits

| Colonne | À quoi elle sert | Exemple |
|---|---|---|
| `rubrique` | La rubrique du produit. Écrivez-la **exactement** comme dans l'onglet Rubriques. | `Pizzas` |
| `nom` | Le nom affiché. | `Margherita` |
| `description` | La petite ligne sous le nom (facultatif). | `Mozzarella et basilic` |
| `prix` | Le prix. Virgule ou point, avec ou sans « € ». | `9,50` |
| `formats` | Seulement pour les produits à plusieurs tailles (voir plus bas). | `25 cl \| 50 cl` |
| `tag` | Une petite étiquette (facultatif). | `Halal` |
| `homme du match` | `oui` pour mettre ce produit en « Coup de cœur » (grande photo en haut de sa rubrique). La colonne garde son ancien nom, ne la renommez pas. | `oui` |
| `visible` | `non` pour cacher le produit (rupture). Vide = affiché. | `non` |
| `photo` | Photo du produit en « Coup de cœur ». **Sans photo, pas de grande carte** : le produit reste simplement dans la liste. | `pizza-montagnarde` |

## Les gestes courants

### Changer un prix
Cliquez sur la case `prix` du produit, tapez le nouveau prix, validez.
> Exemple : la Margherita passe à 10 € → écrivez `10` ou `10,00`.

### Ajouter un produit
Insérez une ligne **à l'endroit où vous voulez le voir** (clic droit sur un numéro de ligne → « Insérer 1 ligne au-dessus »), puis remplissez au moins `rubrique`, `nom` et `prix`.
> Exemple : `Pizzas` · `Calzone` · `Tomate, jambon, œuf` · `12,50`

### Cacher un produit en rupture
Écrivez `non` dans sa colonne `visible`. Pour le remettre, effacez le `non`.
> Plus de Chouffe Rouge ce soir → `visible` = `non`.

### Changer le « Coup de cœur »
Effacez `oui` sur l'ancien produit et écrivez `oui` sur le nouveau. S'il y a plusieurs `oui` dans une même rubrique, c'est le premier en partant du haut qui gagne.

### Changer l'ordre
L'ordre des lignes du Sheet = l'ordre sur la carte.
- Pour les **produits** : déplacez les lignes dans l'onglet Produits (sélectionnez la ligne, puis glissez-la).
- Pour les **rubriques** : déplacez les lignes dans l'onglet Rubriques.

### Renommer une rubrique
Dans l'onglet **Rubriques**, la colonne `rubrique` est le titre affiché (« Pizzas »). La colonne `nom match` ne sert plus : vous pouvez la laisser telle quelle ou la vider.

**Attention** : si vous changez le nom (`rubrique`), changez-le aussi sur **toutes** les lignes de l'onglet Produits. Sinon, ces produits se retrouvent dans une rubrique à part, sous un bouton « Autres » (rien ne disparaît, mais c'est le signe qu'il y a une faute de frappe).

Autres colonnes de l'onglet Rubriques :
- `groupe` : « À manger » ou « À boire ». Ce sont les deux gros boutons en haut de la carte. Une rubrique sans groupe va dans un bouton « Autres ».
- `note` : une phrase sous le titre (facultatif).
- `photo` : la grande photo en haut de la rubrique (voir plus bas).

### Mettre plusieurs prix (bières pression, vins…)
Séparez les prix par une barre verticale `|`, et les formats de la même façon, **dans le même ordre**. Un texte entre parenthèses dans `formats` n'est plus affiché (vous pouvez l'effacer).
> `prix` = `3,20 | 4,10 | 6,00 | 17,50`
> `formats` = `25 cl | 33 cl | 50 cl | 1,5 L`

Pas de verre pour un vin ? Mettez un tiret : `— | 28,00`. La case affichera « — ».

La barre `|` s'obtient avec **AltGr + 6** sur un clavier PC, **Alt + Maj + L** sur Mac.

### Un produit à une seule taille
Mettez simplement le format dans `formats` (par exemple `33 cl`) : il s'affichera dans la petite ligne sous le nom.

## Ajouter une photo

1. Préparez la photo en `.jpg`, avec un nom **sans espace ni accent**, en minuscules, avec des tirets.
   > Bon : `pizza-montagnarde.jpg` · Pas bon : `Pizza Montagnarde.JPG`
2. Sur GitHub, ouvrez le dépôt `carte-arena18`, puis le dossier `photos-source`.
3. Cliquez sur **« Add file » → « Upload files »**, glissez la photo, puis cliquez sur le bouton vert **« Commit changes »**.
4. Attendez environ 3 minutes : GitHub prépare la photo pour les téléphones (taille réduite, sans retouche).
5. Dans le Sheet, écrivez le nom **sans le `.jpg`** dans la colonne `photo` :
   - de l'onglet **Rubriques** pour la grande photo d'une rubrique ;
   - de l'onglet **Produits** pour la photo du « Coup de cœur ».

Si une photo est introuvable (faute dans le nom), la carte ne casse pas : la photo n'apparaît simplement pas.

## « Lancer la hache »
Le bouton ouvre une petite fenêtre par-dessus la carte : une hache vient se planter dans une rondelle de tronc, puis une **boisson** tirée au sort s'affiche (nom, rubrique, format, prix). « Relancer » tire une autre boisson, « Voir dans la carte » ferme la fenêtre et ouvre l'onglet de la boisson, sa ligne surlignée.

La hache ne tire que dans les rubriques dont le `groupe` est **À boire** (majuscules et accents sans importance). Si aucune rubrique n'a ce groupe, elle tire dans toute la carte. Un produit caché (`visible` = `non`) ou sans prix ne sort jamais. Sur un téléphone réglé pour « réduire les animations », la boisson s'affiche directement.

## Si quelque chose ne va pas

**Un produit a disparu.** Regardez sa ligne : le prix est sans doute illisible (une lettre dans la case, par exemple), ou il n'y a pas autant de prix que de formats. La carte ignore une ligne fautive plutôt que de tout casser.

**La carte affiche une ancienne version.**
1. Vérifiez que le Sheet est toujours publié : Fichier → Partager → Publier sur le Web. Les deux onglets doivent être publiés.
2. Sur GitHub, ouvrez l'onglet **« Actions »** du dépôt. Une **coche verte** signifie que tout va bien. Une **croix rouge** : envoyez-nous la capture.

**GitHub vous envoie un e-mail « scheduled workflow disabled ».** Cela ne devrait pas arriver (la carte fait le nécessaire chaque mois), mais si c'est le cas : ouvrez l'onglet « Actions » du dépôt, cliquez sur « Mettre la carte en ligne », puis sur le bouton **« Enable workflow »**.

**Le Sheet est en panne ou a été vidé par erreur.** La carte continue de s'afficher avec la **copie de secours**, refaite chaque nuit à partir du Sheet. Par sécurité, la copie n'est pas remplacée si le Sheet est vide ou s'il a perdu plus de la moitié de ses produits d'un coup.

## Données personnelles (RGPD)
- La carte ne dépose **aucun cookie** et ne suit pas les visiteurs.
- Elle garde une copie de la carte dans le téléphone du visiteur (« stockage local »), pour s'afficher plus vite à la prochaine visite. Cette copie ne contient que la carte.
- Pour afficher la carte, le téléphone du visiteur contacte **Google** (le Sheet publié) et **GitHub** (la page, les photos et les polices). Comme pour tout site, ces services voient l'adresse IP du visiteur.
