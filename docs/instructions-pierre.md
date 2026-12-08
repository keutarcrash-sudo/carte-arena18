# Installer la carte sur arena18.fr

Bonjour Pierre,

Voici comment mettre la nouvelle carte sur la page Club-house. C'est à faire **une seule fois**.
Ensuite, les prix se changent dans un Google Sheet, sans toucher à WordPress.

## 1. Le bloc à coller

```html
<div id="la-carte"></div>
<script src="https://keutarcrash-sudo.github.io/carte-arena18/carte.js" defer></script>
```

La carte est isolée du thème : elle ne modifie pas le style du site, et le thème ne modifie pas le sien.

## 2. Essayer d'abord sur une page brouillon

1. Pages → **Ajouter** une page, nommée par exemple « Essai carte ». **Ne la publiez pas.**
2. Ajoutez un bloc **« HTML personnalisé »** et collez le bloc ci-dessus.
3. Cliquez sur **Prévisualiser**, sur ordinateur, puis sur téléphone.
4. Vérifiez : la carte s'affiche, la barre des rubriques reste collée sous le menu du site quand on descend, et le bouton « Lance la hache » fonctionne.

## 3. Remplacer la carte actuelle

Sur la page **Club-house**, remplacez la section « La carte » (celle qui a l'ancre `#carte`) par le même bloc « HTML personnalisé ».

- Les anciens liens vers `…/club-house/#carte` continuent de fonctionner : ils ouvrent la nouvelle carte.
- On peut aussi faire un lien direct vers une rubrique, par exemple `…/club-house/#la-carte-bieres-pression`.

## 4. Complianz (bandeau cookies)

La carte ne dépose aucun cookie. Vérifiez quand même, dans une fenêtre de navigation privée :
cliquez sur **« Refuser »** dans le bandeau, puis rechargez la page.

- La carte s'affiche : rien à faire.
- La carte ne s'affiche pas : Complianz bloque le script. Dans WordPress : **Complianz → Intégrations → Centre de scripts → Liste blanche**, ajoutez `github.io`, puis enregistrez. (Le nom exact du menu peut changer un peu selon la version de Complianz.)

## 5. Les QR codes des tables

Les QR codes pointent vers la page de la carte seule, plus légère et pensée pour le téléphone :

**https://keutarcrash-sudo.github.io/carte-arena18/**

## 6. Si vous changez de thème un jour

La barre des rubriques se place toute seule sous le menu collant du site. Si elle se cache dessous avec un nouveau thème, dites-le-nous : c'est un réglage d'une ligne de notre côté.

Merci !
