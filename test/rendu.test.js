import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseCSV } from '../src/csv.js';
import { construireCarte } from '../src/donnees.js';
import { renderCarte, renderTirage, echapper } from '../src/rendu.js';

const lire = (f) => parseCSV(readFileSync(new URL(`../donnees/${f}`, import.meta.url), 'utf8'));
const depart = () => construireCarte(lire('produits.csv'), lire('rubriques.csv'));
const carteDe = (produits, rubriques = '') => construireCarte(parseCSV(produits), rubriques ? parseCSV(rubriques) : []);
/** Le HTML d'une section, de son ouverture à sa fermeture. */
const section = (html, id) => { const s = html.slice(html.indexOf(`<section id="r-${id}"`)); return s.slice(0, s.indexOf('</section>') + 10); };
const visible = (html, id) => !/^<section[^>]*\shidden/.test(section(html, id));

const DEUX_GROUPES = carteDe(
  'rubrique,nom,prix,photo\nPizzas,Reine,11,\nFritures,Frites,5,\nBières,Pils,4,\n',
  'rubrique,nom match,groupe,note,photo\nPizzas,Les titulaires,À manger,,club-copains-table\nFritures,Le banc,À manger,,\nBières,3e mi-temps,À boire,,pression-pichet\n',
);

test('renderCarte affiche toute la carte', () => {
  const html = renderCarte(depart(), { base: 'https://x/' });
  for (const attendu of ['La carte', 'Lancer la hache', 'Pizzas', 'id="r-bieres-pression"', '17,50', 'Halal',
    'Coup de cœur', 'https://x/photos/pression-pichet.webp', 'href="#la-carte-pizzas"', 'Le club-house', 'À vous de jouer']) {
    assert.ok(html.includes(attendu), `manque ${attendu}`);
  }
  for (const interdit of ['undefined', 'null', 'NaN']) assert.ok(!html.includes(interdit), `contient ${interdit}`);
});

test('plus aucun mot foot', () => {
  const html = renderCarte(depart(), { base: '' }) + renderCarte(DEUX_GROUPES, { base: '' });
  assert.doesNotMatch(html, /homme du match|feuille de match|tribune|\bBUT\b|maillot|jersey|titulaires|le banc|mi-temps|ta faim|échauffement|prolongations/i);
});

test('une seule rubrique visible : la première, les autres hidden', () => {
  const html = renderCarte(DEUX_GROUPES, { base: '' });
  assert.ok(visible(html, 'pizzas'));
  assert.ok(!visible(html, 'fritures'));
  assert.ok(!visible(html, 'bieres'));
});

test('ouverte choisit la rubrique visible et son groupe', () => {
  const html = renderCarte(DEUX_GROUPES, { base: '', ouverte: 'bieres' });
  assert.ok(visible(html, 'bieres'));
  assert.ok(!visible(html, 'pizzas'));
  assert.match(html, /<button[^>]*data-groupe="À boire"[^>]*aria-pressed="true"/);
  assert.match(html, /<button[^>]*data-groupe="À manger"[^>]*aria-pressed="false"/);
  assert.match(html, /<a[^>]*data-cible="bieres"[^>]*aria-current="true"/);
  assert.match(html, /<a[^>]*data-cible="pizzas"[^>]*hidden/); // pastille d'un autre groupe
});

test('ouverte inconnue : la première rubrique', () => {
  const html = renderCarte(DEUX_GROUPES, { base: '', ouverte: 'nimporte' });
  assert.ok(visible(html, 'pizzas'));
});

test('le titre de rubrique est son nom, avec sa signature dessinée', () => {
  const html = renderCarte(DEUX_GROUPES, { base: '' });
  const sig = (id) => section(html, id).match(/<h2[^>]*>.*?<\/h2>/s)[0];
  assert.match(sig('pizzas'), />Pizzas</);
  assert.match(sig('pizzas'), /class="m [^"]*"[^>]*aria-hidden="true"/);
  assert.notEqual(sig('pizzas').replace('Pizzas', ''), sig('fritures').replace('Fritures', ''));
});

test('coup de cœur : grande photo si le produit a une photo, rien sinon', () => {
  const avec = carteDe('rubrique,nom,prix,homme du match,photo\nApéro,Planche XL,"14,90",oui,apero-planche-service\nApéro,Chips,2,,\n');
  const html = renderCarte(avec, { base: '' });
  assert.ok(html.includes('class="coeur"'));
  assert.ok(section(html, 'apero').includes('apero-planche-service.webp'));
  assert.ok(html.includes('14,90'));
  const sans = carteDe('rubrique,nom,prix,homme du match\nApéro,Planche XL,"14,90",oui\nApéro,Chips,2,\n');
  const h2 = renderCarte(sans, { base: '' });
  assert.ok(!h2.includes('class="coeur"'));
  assert.ok(h2.includes('Planche XL'));
});

test('formats : le libellé entre parenthèses n\'est plus affiché', () => {
  const html = renderCarte(carteDe('rubrique,nom,prix,formats\nBières,Pils,"3,20 | 6,00","25 cl (Échauffement) | 50 cl (Match)"\n'), { base: '' });
  assert.ok(html.includes('25 cl'));
  assert.ok(html.includes('50 cl'));
  assert.ok(!html.includes('Échauffement'));
  assert.ok(!/>Match</.test(html));
});

test('un seul groupe : pas de boutons de groupe', () => {
  const html = renderCarte(carteDe('rubrique,nom,prix\nFritures,Frites,5\nApéro,Chips,2\n'), { base: '' });
  assert.doesNotMatch(html, /<button[^>]*data-groupe/);
  assert.match(html, /<a[^>]*data-cible="apero"/);
});

test('rubrique sans groupe : groupe « Autres »', () => {
  const carte = carteDe('rubrique,nom,prix\nPizzas,Reine,11\nDivers,Glace,3\n', 'rubrique,nom match,groupe,note,photo\nPizzas,,À manger,,\n');
  const html = renderCarte(carte, { base: '' });
  assert.match(html, /<button[^>]*data-groupe="Autres"/);
  assert.match(html, /<section id="r-divers"[^>]*data-groupe="Autres"/);
});

test('le club-house apparaît une fois, avec ses 9 photos et leurs légendes', () => {
  const html = renderCarte(depart(), { base: '' });
  assert.equal(html.split('class="club"').length - 1, 1);
  const club = html.slice(html.indexOf('class="club"'), html.indexOf('<footer'));
  assert.equal((club.match(/<figure/g) || []).length, 9);
  assert.equal((club.match(/<figcaption>[^<]+<\/figcaption>/g) || []).length, 9);
  for (const alt of club.match(/alt="[^"]*"/g)) assert.notEqual(alt, 'alt=""');
});

test('les lignes de produits portent data-produit', () => {
  const html = renderCarte(DEUX_GROUPES, { base: '' });
  assert.match(section(html, 'pizzas'), /data-produit="pizzas:0"/);
  assert.match(section(html, 'bieres'), /data-produit="bieres:0"/);
});

test('rubrique sans photo : pas de cadre photo', () => {
  const html = renderCarte(DEUX_GROUPES, { base: '' });
  assert.ok(!section(html, 'fritures').includes('class="frame"'));
  assert.ok(section(html, 'pizzas').includes('class="frame"'));
});

test('echapper neutralise le HTML saisi dans le Sheet', () => {
  assert.equal(echapper(`<b>Fish & "chips"</b>`), '&lt;b&gt;Fish &amp; &quot;chips&quot;&lt;/b&gt;');
  const carte = carteDe('rubrique,nom,prix\nFritures,"<b>Fish & ""chips""</b>",9\n');
  assert.ok(renderCarte(carte, { base: '' }).includes('&lt;b&gt;Fish &amp; &quot;chips&quot;&lt;/b&gt;'));
});

test('renderTirage : la hache plantée, la boisson, son prix et les deux boutons', () => {
  const carte = depart();
  const r = carte.rubriques.find((x) => x.id === 'bieres-pression');
  const html = renderTirage({ rubrique: r, produit: r.produits[0], prix: r.produits[0].prix[3] });
  assert.match(html, /<svg class="scene"[^>]*aria-hidden="true"/);
  assert.match(html, /<h3 id="tirage-titre">[^<]*<\/h3>/);
  assert.ok(html.includes(`>${echapper(r.produits[0].nom)}</h3>`));
  assert.ok(html.includes(`${echapper(r.nom)} · 1,5 L`));
  assert.match(html, /class="prix num">[^<]*€/);
  assert.match(html, /<button type="button" data-relancer>Relancer<\/button>/);
  assert.match(html, /<button type="button" data-voir>Voir dans la carte<\/button>/);
  assert.match(html, /<button type="button" class="fermer" data-fermer aria-label="Fermer">/);
  assert.doesNotMatch(html, /\bBUT\b|Prolongations|Pour vous/);
});

test('renderTirage échappe le nom venu du Sheet', () => {
  const carte = carteDe('rubrique,nom,prix\nBières,"<i>Pils</i>",4\n');
  const r = carte.rubriques[0];
  const html = renderTirage({ rubrique: r, produit: r.produits[0], prix: r.produits[0].prix[0] });
  assert.ok(html.includes('&lt;i&gt;Pils&lt;/i&gt;'));
  assert.ok(!html.includes('<i>Pils'));
});

test('la carte prépare une fenêtre de tirage vide, sans case de résultat dans la page', () => {
  const html = renderCarte(depart(), { base: '' });
  assert.match(html, /<dialog class="tirage" aria-labelledby="tirage-titre" data-tirage><\/dialog>/);
  assert.ok(!html.includes('data-draw'));
  assert.ok(html.includes('Laissez la hache choisir une boisson'));
});

test('haut de carte : grand logo clair sur fond transparent, plus de pastille « Club-house »', () => {
  const html = renderCarte(depart(), { base: 'https://x/' });
  const hero = html.slice(html.indexOf('<header class="hero">'), html.indexOf('</header>'));
  assert.match(hero, /<img class="logo" src="https:\/\/x\/photos\/logo-a18-blanc\.png" alt="Arena 18"/);
  assert.ok(!hero.includes('class="pastille"'));
  assert.ok(!hero.includes('Club-house'));
});

test('le haut de carte montre le club-house en vue d\'ensemble', () => {
  const html = renderCarte(depart(), { base: 'https://x/' });
  const haut = html.slice(html.indexOf('class="hero'), html.indexOf('</header>'));
  assert.ok(haut.includes('https://x/photos/club-ambiance.webp'));
});

test('« À vous de jouer » est posé sur la photo de padel', () => {
  const html = renderCarte(depart(), { base: 'https://x/' });
  const fin = html.slice(html.indexOf('class="fin'));
  assert.ok(fin.includes('https://x/photos/padel-revers.webp'));
  assert.ok(fin.includes('À vous de jouer'));
});

test('les photos verticales sont cadrées sur le sujet', () => {
  const carte = carteDe('rubrique,nom,prix\nApéro,Chips,2\n', 'rubrique,nom match,groupe,note,photo\nApéro,,,,apero-planche-table\n');
  assert.match(renderCarte(carte, { base: '' }), /apero-planche-table\.jpg"[^>]*style="object-position:\s*50% 6\d%"/);
});
