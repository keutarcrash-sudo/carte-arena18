import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseCSV } from '../src/csv.js';
import { construireCarte } from '../src/donnees.js';
import { renderCarte, renderTirage, echapper } from '../src/rendu.js';

const lire = (f) => parseCSV(readFileSync(new URL(`../donnees/${f}`, import.meta.url), 'utf8'));
const depart = () => construireCarte(lire('produits.csv'), lire('rubriques.csv'));

test('renderCarte affiche toute la feuille de match', () => {
  const html = renderCarte(depart(), { base: 'https://x/' });
  for (const attendu of ['ARENA 18', 'TA FAIM', 'LANCE LA HACHE', 'Les titulaires', 'Pizzas', 'id="r-bieres-pression"',
    '17,50', 'Halal', 'Homme du match', 'https://x/photos/bar-tireuse-biere.webp', 'href="#la-carte-pizzas"']) {
    assert.ok(html.includes(attendu), `manque ${attendu}`);
  }
  for (const interdit of ["Coup d'envoi", 'undefined', 'null', 'NaN']) assert.ok(!html.includes(interdit), `contient ${interdit}`);
});

test('echapper neutralise le HTML saisi dans le Sheet', () => {
  assert.equal(echapper(`<b>Fish & "chips"</b>`), '&lt;b&gt;Fish &amp; &quot;chips&quot;&lt;/b&gt;');
  const carte = construireCarte(parseCSV('rubrique,nom,prix\nFritures,"<b>Fish & ""chips""</b>",9\n'), []);
  assert.ok(renderCarte(carte, { base: '' }).includes('&lt;b&gt;Fish &amp; &quot;chips&quot;&lt;/b&gt;'));
});

test('rubrique sans photo : bandeau uni', () => {
  const carte = construireCarte(parseCSV('rubrique,nom,prix\nFritures,Frites,4\n'), []);
  assert.ok(renderCarte(carte, { base: '' }).includes('band uni'));
});

test('renderTirage annonce le but', () => {
  const carte = depart();
  const r = carte.rubriques.find((x) => x.id === 'bieres-pression');
  const html = renderTirage({ rubrique: r, produit: r.produits[0], prix: r.produits[0].prix[3] });
  assert.ok(html.includes('BUT !'));
  assert.ok(html.includes(r.produits[0].nom));
  assert.ok(html.includes('1,5 L'));
});
