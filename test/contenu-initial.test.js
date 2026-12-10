import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseCSV } from '../src/csv.js';
import { construireCarte, compterProduits } from '../src/donnees.js';

const lire = (f) => parseCSV(readFileSync(new URL(`../donnees/${f}`, import.meta.url), 'utf8'));

test('la carte de départ est complète et sans ligne fautive', () => {
  const warn = mock.method(console, 'warn', () => {});
  const carte = construireCarte(lire('produits.csv'), lire('rubriques.csv'));
  const avertissements = warn.mock.callCount();
  warn.mock.restore();

  assert.equal(avertissements, 0);
  assert.deepEqual(carte.rubriques.map((r) => r.nom), [
    'Pizzas', 'Fritures', 'Apéro', 'Bières pression', 'Bières bouteille', 'Vins & cocktails', 'Softs & cafés',
  ]);
  const par = Object.fromEntries(carte.rubriques.map((r) => [r.id, r]));
  assert.equal(par.pizzas.produits.length, 7);
  assert.equal(par.pizzas.hommeDuMatch.nom, 'Montagnarde');
  assert.equal(par['bieres-pression'].produits.length, 4);
  for (const p of par['bieres-pression'].produits) assert.equal(p.prix.length, 4);
  const lancelot = par['bieres-pression'].produits.find((p) => p.nom === 'Lancelot Pils');
  assert.equal(lancelot.prix[3].centimes, 1750);
  assert.equal(lancelot.prix[0].libelle, 'Échauffement');
  const bourgogne = par['vins-cocktails'].produits.find((p) => p.nom === 'AOP Monts de Bourgogne');
  assert.equal(bourgogne.prix[0].centimes, null);
  assert.deepEqual(par.pizzas.produits.filter((p) => p.tag === 'Halal').map((p) => p.nom), ['All Pollo', 'Orientale']);
  assert.equal(par['bieres-pression'].photo, 'pression-pichet');
  assert.equal(par['bieres-pression'].hommeDuMatch.nom, 'Blanche Hermine');
  assert.equal(par['bieres-pression'].hommeDuMatch.photo, 'pression-blanche-hermine');
  assert.equal(par.apero.photo, 'apero-planche-table');
  assert.equal(par.apero.hommeDuMatch.nom, 'Planche mixte XL');
  assert.equal(par.apero.hommeDuMatch.photo, 'apero-planche-service');
  assert.equal(par.fritures.photo, 'club-pinte');
  assert.equal(par.pizzas.photo, 'club-copains-table');
  assert.equal(par['vins-cocktails'].photo, 'vins-discussion');
  assert.equal(par['bieres-pression'].note, 'Du 25 cl au pichet de 1,5 L.');
  assert.equal(compterProduits(carte), 52);
});
