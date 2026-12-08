import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseCSV } from '../src/csv.js';
import { construireCarte } from '../src/donnees.js';
import { tirer } from '../src/hache.js';

const lire = (f) => parseCSV(readFileSync(new URL(`../donnees/${f}`, import.meta.url), 'utf8'));
const depart = () => construireCarte(lire('produits.csv'), lire('rubriques.csv'));

test('tirer renvoie un produit avec un vrai prix', () => {
  const t = tirer(depart(), null, () => 0);
  assert.ok(t.produit.nom);
  assert.notEqual(t.prix.centimes, null);
  assert.ok(t.rubrique.produits.includes(t.produit));
});

test('tirer ne ressort jamais deux fois de suite le même produit', () => {
  const carte = depart();
  let dernier = null;
  for (let i = 0; i < 200; i++) {
    const t = tirer(carte, dernier);
    assert.notEqual(t.produit.nom, dernier);
    assert.notEqual(t.prix.centimes, null);
    dernier = t.produit.nom;
  }
});

test('tirer sur une carte à un seul produit renvoie toujours ce produit', () => {
  const carte = construireCarte(parseCSV('rubrique,nom,prix\nPizzas,Seule,9\n'), []);
  for (let i = 0; i < 5; i++) assert.equal(tirer(carte, 'Seule').produit.nom, 'Seule');
});

test('tirer sur une carte vide renvoie null', () => {
  assert.equal(tirer({ rubriques: [] }, null), null);
});

test('tirer choisit d\'abord un produit (sans favoriser ceux à plusieurs formats), puis un format', () => {
  const carte = construireCarte(parseCSV('rubrique,nom,prix,formats\nBières,Pils,"3 | 4 | 6 | 17",25 cl | 33 cl | 50 cl | 1,5 L\nSofts,Coca,3,\n'), []);
  const suite = [0.6, 0];
  const t = tirer(carte, null, () => suite.shift());
  assert.equal(t.produit.nom, 'Coca');
});
