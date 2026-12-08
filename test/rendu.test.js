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
    '17,50', 'Halal', 'Homme du match', 'https://x/photos/pression-pichet.webp', 'href="#la-carte-pizzas"']) {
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

test('la tribune (photos du club-house) se place entre « À manger » et « À boire »', () => {
  const html = renderCarte(depart(), { base: 'https://x/' });
  assert.equal(html.split('class="tribune"').length - 1, 1);
  const tribune = html.indexOf('class="tribune"');
  assert.ok(tribune > html.indexOf('id="r-apero"'));
  assert.ok(tribune < html.indexOf('id="r-bieres-pression"'));
  const bloc = html.slice(tribune, html.indexOf('</section>', tribune));
  assert.ok(bloc.includes('https://x/photos/club-ping-pong.webp'));
  assert.ok((bloc.match(/<img /g) || []).length >= 8);
  assert.ok(!bloc.includes('loading="eager"'));
  for (const alt of bloc.match(/alt="[^"]*"/g)) assert.notEqual(alt, 'alt=""');
});

test('la tribune va à la fin quand la carte n\'a qu\'un seul groupe', () => {
  const carte = construireCarte(parseCSV('rubrique,nom,prix\nFritures,Frites,4\n'), []);
  const html = renderCarte(carte, { base: '' });
  assert.ok(html.indexOf('class="tribune"') > html.indexOf('id="r-fritures"'));
  assert.ok(html.indexOf('class="tribune"') < html.indexOf('class="final'));
});

test('le haut de carte montre le club-house en vue d\'ensemble', () => {
  const html = renderCarte(depart(), { base: 'https://x/' });
  const haut = html.slice(html.indexOf('class="hero'), html.indexOf('</header>'));
  assert.ok(haut.includes('https://x/photos/club-ambiance.webp'));
  assert.ok(!haut.includes('padel-revers'));
});

test('« À vous de jouer » est posé sur la photo de padel', () => {
  const html = renderCarte(depart(), { base: 'https://x/' });
  const fin = html.slice(html.indexOf('class="final'));
  assert.ok(fin.includes('https://x/photos/padel-revers.webp'));
  assert.ok(fin.includes('À vous de jouer'));
});

test('les photos verticales sont cadrées sur le sujet dans les bandeaux', () => {
  const carte = construireCarte(parseCSV('rubrique,nom,prix\nApéro,Chips,2\n'), parseCSV('rubrique,nom match,groupe,note,photo\nApéro,L\'échauffement,,,apero-planche-table\n'));
  assert.match(renderCarte(carte, { base: '' }), /apero-planche-table\.jpg"[^>]*style="object-position:\s*50% 6\d%"/);
});

test('chaque rubrique a son propre maillot, le même pour toutes ses lignes', () => {
  const carte = construireCarte(parseCSV('rubrique,nom,prix\nPizzas,Reine,11\nPizzas,Diavola,12\nFritures,Frites,5\nFritures,Wings,8\n'), []);
  const html = renderCarte(carte, { base: '' });
  const maillots = (id) => {
    const bloc = html.slice(html.indexOf(`id="r-${id}"`));
    return [...bloc.slice(0, bloc.indexOf('</section>')).matchAll(/class="jersey ([a-z-]+)"/g)].map((m) => m[1]);
  };
  const [p1, p2] = maillots('pizzas');
  const [f1, f2] = maillots('fritures');
  assert.ok(p1 && f1, 'chaque ligne porte un maillot');
  assert.equal(p1, p2);
  assert.equal(f1, f2);
  assert.notEqual(p1, f1);
});
