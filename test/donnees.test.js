import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { parseCSV } from '../src/csv.js';
import { parsePrix, parseFormats, formaterPrix, slug, construireCarte, compterProduits } from '../src/donnees.js';

const RUBRIQUES = parseCSV(
  'rubrique,nom match,groupe,note,photo\n' +
  'Pizzas,Les titulaires,À manger,Sauce tomate,bar-salle-terrasse\n' +
  'Bières pression,3e mi-temps,À boire,,bar-tireuse-biere\n'
);

const silencer = () => mock.method(console, 'warn', () => {});

test('parsePrix lit les saisies à la main', () => {
  assert.equal(parsePrix(' 9,5 € '), 950);
  assert.equal(parsePrix('9.50'), 950);
  assert.equal(parsePrix('9'), 900);
  assert.equal(parsePrix('17,50'), 1750);
  assert.equal(parsePrix('—'), null);
  assert.equal(parsePrix('-'), null);
  assert.equal(parsePrix(''), null);
  assert.equal(parsePrix('neuf'), undefined);
});

test('parseFormats sépare format et libellé match', () => {
  assert.deepEqual(parseFormats('25 cl (Échauffement) | 33 cl | 1,5 L (Prolongations)'), [
    { format: '25 cl', libelle: 'Échauffement' },
    { format: '33 cl', libelle: '' },
    { format: '1,5 L', libelle: 'Prolongations' },
  ]);
  assert.deepEqual(parseFormats(''), []);
});

test('formaterPrix affiche des euros à la française', () => {
  assert.equal(formaterPrix(1750), '17,50\u00A0€');
  assert.equal(formaterPrix(950), '9,50\u00A0€');
});

test('slug retire accents et espaces', () => {
  assert.equal(slug('Bières pression'), 'bieres-pression');
  assert.equal(slug(' Vins & cocktails '), 'vins-cocktails');
});

test('construireCarte : numéros, masquage, formats, ligne fautive ignorée', () => {
  const w = silencer();
  const produits = parseCSV(
    'Rubrique,Nom,Prix,Formats,Visible,Homme du match\n' +
    'Pizzas,Margherita,"9,50",,,\n' +
    'Pizzas,Reine,"11,50",,Non,\n' +
    'Bières pression,Lancelot Pils,"3,20 | 4,10 | 6,00 | 17,50",25 cl (Échauffement) | 33 cl | 50 cl | 1,5 L,oui,\n' +
    'Bières pression,Fautive,"3,20 | 4,10 | 6,00",25 cl | 33 cl | 50 cl | 1,5 L,,\n'
  );
  const carte = construireCarte(produits, RUBRIQUES);
  w.mock.restore();
  const [pizzas, bieres] = carte.rubriques;
  assert.equal(pizzas.nomMatch, 'Les titulaires');
  assert.equal(pizzas.id, 'pizzas');
  assert.deepEqual(pizzas.produits.map((p) => [p.numero, p.nom]), [[1, 'Margherita']]);
  assert.equal(bieres.produits.length, 1);
  assert.equal(bieres.produits[0].prix.length, 4);
  assert.deepEqual(bieres.produits[0].prix[0], { format: '25 cl', libelle: 'Échauffement', centimes: 320 });
  assert.equal(bieres.produits[0].prix[3].centimes, 1750);
  assert.equal(compterProduits(carte), 2);
  assert.equal(w.mock.callCount(), 1);
});

test('construireCarte : rubrique inconnue créée à la fin au lieu de disparaître', () => {
  const produits = parseCSV('rubrique,nom,prix\nPizzas,Margherita,9\nBiere pression,Lancelot,"3,20"\n');
  const carte = construireCarte(produits, RUBRIQUES);
  const derniere = carte.rubriques.at(-1);
  assert.equal(derniere.nom, 'Biere pression');
  assert.equal(derniere.nomMatch, 'Biere pression');
  assert.equal(derniere.photo, '');
  assert.equal(derniere.produits[0].nom, 'Lancelot');
});

test('construireCarte : le premier homme du match gagne et reste dans la liste', () => {
  const produits = parseCSV('rubrique,nom,prix,homme du match\nPizzas,Reine,11,OUI\nPizzas,Montagnarde,13,oui\n');
  const carte = construireCarte(produits, RUBRIQUES);
  assert.equal(carte.rubriques[0].hommeDuMatch.nom, 'Reine');
  assert.equal(carte.rubriques[0].produits.length, 2);
});

test('construireCarte : ligne vide au milieu et en-têtes en vrac', () => {
  const produits = parseCSV('RUBRIQUE , NOM ,prix,Déscription\nPizzas,Margherita,9,Tomate\n\n , , , \nPizzas,Reine,11,Jambon\n');
  const carte = construireCarte(produits, RUBRIQUES);
  assert.deepEqual(carte.rubriques[0].produits.map((p) => [p.numero, p.nom, p.description]), [[1, 'Margherita', 'Tomate'], [2, 'Reine', 'Jambon']]);
});

test('construireCarte : rubrique sans produit visible absente, prix tous vides ignorés', () => {
  const w = silencer();
  const produits = parseCSV('rubrique,nom,prix\nPizzas,Margherita,9\nBières pression,Vide,—\n');
  const carte = construireCarte(produits, RUBRIQUES);
  w.mock.restore();
  assert.deepEqual(carte.rubriques.map((r) => r.id), ['pizzas']);
});
