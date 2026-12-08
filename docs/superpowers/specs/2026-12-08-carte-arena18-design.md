# Carte du bar Arena 18 « Feuille de match » : conception

Date : 8 décembre 2026
Statut : validé par le client le 8 décembre 2026

## 1. Intention

L'Arena 18 (padel, foot five, lancer de haches, 620 rue Daniel Trudaine, 56850 Caudan, slogan « À vous de jouer ») veut remplacer la carte du bar de la page https://arena18.fr/club-house/ (section « La carte », aujourd'hui `id="carte"`).

**Pourquoi :** la carte actuelle fonctionne mais elle est jugée « trop générique, pas assez stylée, pas assez originale, et pas terrible sur mobile ». Sur téléphone, les tuiles de rubriques prennent tout l'écran avant le premier produit, et le bouton « Réserver » fixé en bas du site masque le contenu.

**Usage principal :** des clients au club-house scannent un QR code posé sur la table et lisent la carte sur leur téléphone, puis commandent au bar. La carte doit aussi être belle sur ordinateur (page club-house du site).

**Qui met à jour :** le porteur du projet (non-développeur) modifie un Google Sheet ; Pierre (gère le WordPress) colle une seule fois un snippet. Aucun des deux ne touche au code ensuite.

## 2. Objectifs, non-objectifs, anti-objectifs

**Objectifs**
- Une carte originale, reconnaissable comme celle de l'Arena 18, avec de l'humour « sport » et un petit jeu.
- Mobile d'abord : lisible d'une main, rubriques accessibles en permanence.
- Prix, produits, textes et photos de rubriques modifiables depuis un Google Sheet, sans code.
- Intégration WordPress par un snippet unique, collé une fois, sans casser le thème ni être cassé par lui. Ancre `id="la-carte"`.
- Si le Google Sheet ne répond pas, la carte s'affiche quand même (copie de secours).
- Hébergement gratuit.
- Un mode d'emploi en français simple pour mettre la carte à jour, et des explications pas à pas pendant la construction (le porteur du projet ne sait pas coder).

**Non-objectifs**
- Pas de commande ni de paiement en ligne (« Commande et paiement au bar »).
- Pas d'interface d'administration : le Google Sheet est l'administration.
- Pas de traduction.
- Pas de refonte du reste de la page club-house.

**Anti-objectifs (échec même si « ça marche »)**
- Un rendu « carte générique » ou « page faite par une IA » (onglets + liste + photo, sans idée).
- Un fond noir (Pierre n'en veut plus).
- Un filtre ou une retouche appliqués aux photos (le photographe retouche déjà).
- Un humour qui empêche de trouver un produit : le vrai nom de rubrique doit toujours être lisible.
- Le style de la carte qui modifie le site, ou le thème du site qui déforme la carte.
- Une mise à jour qui exige de toucher au code ou de rappeler Pierre.

## 3. Contraintes

- Police : Montserrat uniquement (charte), graisses 500 à 900, italique 800/900 pour les titres « punch ».
- Couleurs : fond clair. Palette reprise du site et des maquettes :
  - encre `#0A1628`, bleu marine `#112A44`, cyan Arena `#0CC0DF` (accent, boutons), cyan profond `#0097B2`, bleu terrain `#1B63D6`, jaune balle `#E3F33A` (petits repères : VS, tags, « BUT ! », homme du match), brume `#F1F5FA`, filets `#DCE3EC`, texte secondaire `#5B6B7E`.
  - La charte graphique (`assets/charte/`) impose un fond noir et un filtre photo : ces deux règles sont **volontairement abandonnées** à la demande du client. Le reste (Montserrat, cyan signature, pas d'emoji) s'applique.
- Photos : celles de `assets/photos/` telles quelles, sans filtre. Logo : monogramme A18 (`assets/logo/logo-fond-clair.png`).
- Site WordPress 7.1 avec un thème sur mesure « arena18 » et l'extension de cookies Complianz. Le site a un bouton « Réserver » fixé en bas de l'écran sur mobile (environ 80 px).
- Hébergement : GitHub Pages, sur le compte GitHub existant du porteur du projet. Il crée un dépôt vide (guidé pas à pas) et le relie à la session de construction ; le constructeur fait ensuite la mise en ligne et la tâche de secours.
- Contenu de départ : la carte actuelle, récupérée sur la page club-house le 8 décembre 2026 (environ 60 produits, voir §6.4).

## 4. Approches envisagées

| Approche | Principe | Pour | Contre |
|---|---|---|---|
| **A. iframe** | Pierre colle une balise `<iframe>` pointant vers la carte hébergée | Isolation totale | La barre de rubriques ne peut pas rester collée en haut de l'écran du téléphone (elle colle à l'intérieur de l'iframe, qui fait toute sa hauteur) ; script d'ajustement de hauteur nécessaire ; le contenu ne fait plus partie de la page pour Google |
| **B. Script + Shadow DOM** (retenue) | Pierre colle un conteneur et un `<script>`. Le script construit la carte dans un Shadow DOM attaché au conteneur | Styles isolés dans les deux sens ; barre de rubriques collante avec le défilement de la page ; contenu dans la page | Les propriétés héritées (police, taille, couleur, interlignage) traversent le Shadow DOM : il faut les réinitialiser sur l'hôte |
| C. HTML collé dans WordPress | Tout le code de la carte collé dans un bloc HTML | Simple | Chaque évolution oblige Pierre à recoller : contraire à « une seule fois ». Écartée |

**Choix du client : B.**

## 5. Ce qui a été décidé avec le client

### 5.1 Concept « Feuille de match »

La carte raconte un match : **ARENA 18 VS TA FAIM**. L'humour vient du vocabulaire du sport. Référence visuelle validée : `maquettes/feuille-de-match-v5.html` (source : `maquettes/src/feuille-de-match-v5.html`).

Ordre de la page, de haut en bas :

1. **Affiche du match** (environ 430 px de haut sur mobile) : photo plein cadre (`padel-revers.jpg`), dégradé vers le bleu terrain, bas coupé en biais. Logo A18 en haut à gauche, pastille « Feuille de match » en haut à droite. « ARENA 18 » et « TA FAIM » en Montserrat Black italique très gros, balle jaune « VS » entre les deux. Le bandeau « Coup d'envoi / Arbitre / Terrain » des maquettes précédentes est **supprimé** (le client n'aime pas).
2. **Case « Pas d'idée ? »** : fond bleu marine avec photo de lancer de haches en transparence, texte « Lance la hache, elle choisit pour toi », bouton cyan « LANCE LA HACHE » (icône de hache qui tourne). Le tirage s'affiche dessous : pastille jaune « BUT ! », nom, courte description, prix.
3. **Barre de rubriques** collante en haut de l'écran : pour chaque rubrique, le nom « match » en gros (italique majuscule) et le vrai nom en petit dessous. La rubrique visible est surlignée en bleu terrain. Un toucher fait défiler jusqu'à la rubrique.
4. **Rubriques**, chacune avec :
   - un bandeau photo coupé en biais, une étiquette cyan avec le vrai nom (« Pizzas by Augusto »), le nom « match » en très gros (« Les titulaires »), une note facultative ;
   - un **« Homme du match »** facultatif : produit mis en avant sur fond jaune balle, avec photo et prix ;
   - la liste des produits : numéro de maillot (forme de maillot bleu ou cyan), nom, prix, description, tag éventuel (pastille jaune, par exemple « Halal ») ;
   - pour les produits à plusieurs formats : une rangée de cases (format, libellé « match » facultatif, prix), la plus grande mise en valeur en bleu marine.
5. **Fin de carte** : bloc bleu terrain « À vous de jouer » et « Commande et paiement au bar ».

Noms de rubriques de départ (modifiables dans le Sheet) :

| Vrai nom | Nom « match » | Photo |
|---|---|---|
| Pizzas | Les titulaires | bar-salle-terrasse (en attendant une photo de pizza) |
| Fritures | Le banc | à définir |
| Apéro | L'échauffement | à définir |
| Bières pression | 3e mi-temps | bar-tireuse-biere |
| Bières bouteille | Les décapsulées | bar-decapsuleur |
| Vins & cocktails | Les prolongations | à définir |
| Softs & cafés | Le ravito | bar-cola |

Libellés de formats de bière de départ : 25 cl « Échauffement », 33 cl « 1re période », 50 cl « Match », 1,5 L « Prolongations ».

### 5.2 Données : Google Sheet publié

Le client modifie un Google Sheet « publié sur le Web ». Colonnes demandées par le client : rubrique, nom, description, prix, formats, tag. Proposition détaillée en §6.1.

### 5.3 Intégration : snippet unique

```html
<div id="la-carte"></div>
<script src="https://<compte>.github.io/carte-arena18/carte.js" defer></script>
```

Pierre le colle une fois dans un bloc « HTML personnalisé », à la place de la section « La carte » actuelle.

### 5.4 Secours

Si le Google Sheet ne répond pas, la carte s'affiche à partir d'une copie de secours. Le client ne doit rien faire pour la tenir à jour.

## 6. Propositions de conception (validées avec le document)

### 6.1 Structure du Google Sheet

Deux onglets, publiés chacun en CSV.

**Onglet « Produits »** : une ligne par produit.

| Colonne | Exemple | Règle |
|---|---|---|
| rubrique | Bières pression | doit correspondre à une ligne de l'onglet Rubriques |
| nom | Lancelot Pils | obligatoire |
| description | Sauce tomate, mozzarella et basilic | facultatif |
| prix | 3,20 \| 4,10 \| 6,00 \| 17,50 | un prix, ou plusieurs séparés par « \| » (un par format). Virgule décimale. « — » si le format n'existe pas pour ce produit (ex. vin au verre) |
| formats | 25 cl \| 33 cl \| 50 cl \| 1,5 L | facultatif. Même nombre d'éléments que prix. Un libellé « match » se met entre parenthèses : `25 cl (Échauffement)` |
| tag | Halal | facultatif, petite pastille |
| homme du match | oui | facultatif. Un seul par rubrique ; sinon le premier gagne |
| visible | oui | « non » masque le produit (rupture de stock) sans le supprimer |
| photo | pizza-montagnarde | facultatif. Utilisée seulement pour l'homme du match ; à défaut, la photo de la rubrique |

L'ordre des lignes donne l'ordre d'affichage et les numéros de maillot (renumérotés à chaque rubrique).

**Onglet « Rubriques »** : une ligne par rubrique.

| Colonne | Exemple |
|---|---|
| rubrique | Bières pression |
| nom match | 3e mi-temps |
| groupe | À boire (ou À manger) |
| note | De 25 cl au pichet de 1,5 L. |
| photo | bar-tireuse-biere (nom d'une photo hébergée avec la carte) |

L'ordre des lignes donne l'ordre des rubriques. La colonne « groupe » place de petits séparateurs « À manger » et « À boire » dans la barre de rubriques, comme sur la carte actuelle *(choix du concepteur)*.

Sous-titres internes (actuellement Vins blanc / rosé / rouge, Cocktails, Softs / Boissons chaudes) : traités comme des rubriques à part entière, ou regroupés : laissé au constructeur, sur la base de la carte actuelle et de la lisibilité.

### 6.2 Photos

Hébergées avec le code (dossier `photos/`), redimensionnées et compressées (largeur 1200 px max, WebP + JPEG de repli). La colonne « photo » du Sheet reprend leur nom de fichier sans extension. Ajouter une photo demande donc une petite manipulation sur GitHub, décrite dans le mode d'emploi. Pas de photos de plats pour l'instant : le client demandera au photographe.

### 6.3 Secours à deux niveaux

1. **Copie de secours sur GitHub** : une tâche automatique GitHub Actions, une fois par nuit, lit le Sheet et enregistre `secours.json` à côté de la carte. Si le Sheet renvoie une erreur ou des données vides ou incohérentes, la copie précédente est gardée.
2. **Mémoire du téléphone** : chaque chargement réussi est gardé dans le navigateur (localStorage) et sert si le Sheet et la copie GitHub échouent.

Ordre au chargement : afficher tout de suite la dernière version connue (mémoire du téléphone, sinon `secours.json`), puis la remplacer par le Sheet frais dès qu'il répond. Délai maximal d'attente du Sheet : 4 secondes.

### 6.4 Contenu de départ

Le Sheet est prérempli avec la carte actuelle du site (8 décembre 2026) : Pizzas (7), Fritures (4), Apéro (4), Bières pression (4, 4 formats), Bières bouteille (6), Vins (6, verre 12 cl / bouteille 75 cl), Cocktails (4), Softs (12), Boissons chaudes (5). Tag « Halal » sur All Pollo et Orientale.

### 6.5 Lance la hache

Tire au hasard un produit visible de toute la carte. Pour un produit à plusieurs formats, tire aussi un format. Pas deux fois de suite le même produit. Animation courte (rotation de l'icône, apparition du résultat) ; sans animation si le téléphone demande moins de mouvement. Le résultat est annoncé aux lecteurs d'écran.

### 6.6 Ordinateur

Même concept. Largeur de contenu maximale d'environ 1100 px. Affiche du match moins haute (environ 360 px), titres un peu plus grands. Produits sur deux colonnes dans chaque rubrique. Barre de rubriques collante sous le bandeau du site.

### 6.7 Isolation et intégration

- Le contenu de la carte vit dans un Shadow DOM ouvert attaché à `#la-carte`. Sur l'hôte, réinitialiser les propriétés héritées (`all: initial` sur un conteneur interne, puis police, taille, couleur, interlignage explicites).
- Montserrat est **hébergée avec la carte** (fichiers WOFF2, graisses utilisées seulement), pas chargée depuis Google Fonts : rien à déclarer côté cookies/RGPD, et la carte ne dépend pas de la police du site *(choix du concepteur)*.
- Complianz : le script venant de `github.io` n'est pas un traceur ; vérifier sur le site réel qu'il n'est pas bloqué avant consentement. Si c'est le cas, les instructions de Pierre incluent la mise en liste blanche (réglage unique). La lecture du Sheet est un simple téléchargement de données depuis Google, signalé au client dans le mode d'emploi *(choix du concepteur)*.
- Avant que Pierre colle le snippet, la carte est testée **injectée dans la vraie page club-house** (navigateur automatisé) pour vérifier la barre collante (ancêtres en `overflow`/`transform`), le décalage du bandeau du site et la marge du bouton « Réserver » *(choix du concepteur)*.
- L'ancre `#carte` existante continue de fonctionner : le script fait défiler vers la carte si l'adresse contient `#carte` *(choix du concepteur)*.
- La barre collante doit tenir compte du bandeau fixe du site en haut (décalage réglable dans le script, mesuré sur le site) et ne pas être masquée par le bouton « Réserver » fixé en bas sur mobile (marge basse).
- Pendant le chargement : un squelette de la carte à la bonne hauteur, pour que la page ne saute pas.
- Un paramètre d'adresse permet d'ouvrir directement une rubrique (ex. `#la-carte` pour les QR codes).
- **Page dédiée pour les QR codes** : `index.html` sur GitHub Pages affiche la même carte en plein écran. C'est la cible des futurs QR codes de table (aucun n'est encore imprimé). C'est une vraie page finie : titre, icône, petit lien « arena18.fr » vers le site, et `noindex` pour que Google garde la page club-house comme référence *(choix du concepteur, recommandé au client, qui n'a pas tranché)*.
- **Test avant la mise en ligne** : on ne sait pas si le WordPress a un site de test. Les instructions de Pierre commencent donc par coller le snippet dans une **page brouillon non publiée** (possible sur tout WordPress), vérifier, puis remplacer la section « La carte » de la page club-house.

### 6.8 Qualité minimale

Contrastes lisibles (4,5:1 pour le texte), zones tactiles de 44 px minimum, navigation au clavier, textes alternatifs des photos, mouvement réduit respecté, pas de défilement horizontal de la page, test aux largeurs 360, 390, 768, 1024 et 1440 px. Poids : script et styles sous 60 Ko compressés, photos chargées en différé sauf l'affiche.

### 6.9 Livrables

1. Dépôt GitHub avec le code, les photos, `secours.json`, la tâche automatique de secours.
2. Le Google Sheet prérempli (créé par le client à partir d'un fichier fourni, ou par un modèle à copier).
3. Le snippet pour Pierre, avec ses instructions.
4. Le **mode d'emploi** en français simple : changer un prix, ajouter ou masquer un produit, changer un homme du match, renommer une rubrique, ajouter une photo, vérifier la copie de secours, et que faire si la carte affiche une vieille version.

## 7. Laissé au constructeur

- Organisation du code (un seul fichier JS qui contient aussi le CSS, ou plusieurs fichiers), sans framework ni étape de compilation lourde si possible, pour rester facile à maintenir.
- Lecture du CSV (gestion des guillemets, des virgules décimales, des lignes vides).
- Animations précises, dans l'esprit de la maquette.
- Regroupement des sous-sections (§6.1).
- Libellés de secours quand une rubrique n'a pas de photo (bandeau uni bleu terrain).
- Messages en cas de données incohérentes (ex. nombre de prix différent du nombre de formats) : ignorer proprement la ligne fautive plutôt que casser la carte.
