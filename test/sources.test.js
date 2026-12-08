import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chargerCarte } from '../src/sources.js';

const RUB = 'rubrique,nom match,groupe,note,photo\nPizzas,Les titulaires,À manger,,\n';
const PROD = 'rubrique,nom,prix\nPizzas,Margherita,"9,50"\n';
const PROD2 = 'rubrique,nom,prix\nPizzas,Margherita,"10,00"\n';
const carteDe = (centimes) => ({
  rubriques: [{ id: 'pizzas', nom: 'Pizzas', nomMatch: 'Les titulaires', groupe: 'À manger', note: '', photo: '', hommeDuMatch: null,
    produits: [{ nom: 'Margherita', description: '', tag: '', photo: '', numero: 1, prix: [{ format: '', libelle: '', centimes }] }] }],
});

const reponse = (corps, status = 200) => Promise.resolve({
  ok: status >= 200 && status < 300, status,
  text: () => Promise.resolve(typeof corps === 'string' ? corps : JSON.stringify(corps)),
  json: () => Promise.resolve(typeof corps === 'string' ? JSON.parse(corps) : corps),
});

/** faux fetch : table url -> fonction() renvoyant une promesse de réponse */
const fauxFetch = (table) => (url) => (table[url] ? table[url]() : reponse('introuvable', 404));

const fauxStockage = (initial = {}) => {
  const d = { ...initial };
  return { d, getItem: (k) => (k in d ? d[k] : null), setItem: (k, v) => { d[k] = String(v); } };
};

const options = (surcharges) => {
  const appels = [];
  let echecs = 0;
  const o = {
    urlProduits: 'P', urlRubriques: 'R', urlSecours: 'S',
    delaiMs: 4000,
    surCarte: (carte, origine) => appels.push({ carte, origine }),
    surEchec: () => { echecs++; },
    ...surcharges,
  };
  return { o, appels, echecs: () => echecs };
};

test('mémoire vide et Sheet OK : secours puis Sheet, mémoire remplie', async () => {
  const stockage = fauxStockage();
  const { o, appels } = options({
    stockage,
    fetchFn: fauxFetch({ P: () => reponse(PROD2), R: () => reponse(RUB), S: () => reponse({ genereLe: 'x', carte: carteDe(950) }) }),
  });
  await chargerCarte(o);
  assert.deepEqual(appels.map((a) => a.origine), ['secours', 'sheet']);
  assert.equal(appels[1].carte.rubriques[0].produits[0].prix[0].centimes, 1000);
  assert.equal(JSON.parse(stockage.d['arena18-carte-v1']).carte.rubriques[0].produits[0].prix[0].centimes, 1000);
});

test('mémoire pleine et Sheet identique : un seul affichage, depuis la mémoire', async () => {
  const stockage = fauxStockage({ 'arena18-carte-v1': JSON.stringify({ sauveLe: 1, carte: carteDe(950) }) });
  const { o, appels } = options({ stockage, fetchFn: fauxFetch({ P: () => reponse(PROD), R: () => reponse(RUB) }) });
  await chargerCarte(o);
  assert.deepEqual(appels.map((a) => a.origine), ['memoire']);
});

test('Sheet muet : le secours s\'affiche et on n\'attend pas plus que le délai', async () => {
  const jamais = () => new Promise(() => {});
  const { o, appels } = options({
    stockage: fauxStockage(), delaiMs: 50,
    fetchFn: fauxFetch({ P: jamais, R: jamais, S: () => reponse({ genereLe: 'x', carte: carteDe(950) }) }),
  });
  const t0 = Date.now();
  await chargerCarte(o);
  assert.ok(Date.now() - t0 < 200);
  assert.deepEqual(appels.map((a) => a.origine), ['secours']);
});

test('tout échoue : surEchec une seule fois', async () => {
  const { o, appels, echecs } = options({ stockage: fauxStockage(), fetchFn: fauxFetch({ P: () => reponse('boom', 500), R: () => reponse(RUB) }) });
  await chargerCarte(o);
  assert.equal(appels.length, 0);
  assert.equal(echecs(), 1);
});

test('Sheet sans produit : ignoré, mémoire inchangée', async () => {
  const avant = JSON.stringify({ sauveLe: 1, carte: carteDe(950) });
  const stockage = fauxStockage({ 'arena18-carte-v1': avant });
  const { o, appels } = options({ stockage, fetchFn: fauxFetch({ P: () => reponse('rubrique,nom,prix\n'), R: () => reponse(RUB) }) });
  await chargerCarte(o);
  assert.deepEqual(appels.map((a) => a.origine), ['memoire']);
  assert.equal(stockage.d['arena18-carte-v1'], avant);
});

test('stockage qui plante (mode privé) : aucune erreur ne remonte', async () => {
  const stockage = { getItem: () => { throw new Error('privé'); }, setItem: () => { throw new Error('quota'); } };
  const { o, appels } = options({ stockage, fetchFn: fauxFetch({ P: () => reponse(PROD), R: () => reponse(RUB), S: () => reponse('x', 404) }) });
  await chargerCarte(o);
  assert.deepEqual(appels.map((a) => a.origine), ['sheet']);
});

const attendre = (ms) => new Promise((r) => setTimeout(r, ms));

test('Sheet qui répond après le délai : la carte est quand même mise à jour et mémorisée', async () => {
  const stockage = fauxStockage();
  const tard = () => attendre(120).then(() => reponse(PROD2));
  const { o, appels } = options({
    stockage, delaiMs: 20,
    fetchFn: fauxFetch({ P: tard, R: () => attendre(120).then(() => reponse(RUB)), S: () => reponse({ genereLe: 'x', carte: carteDe(950) }) }),
  });
  await chargerCarte(o);
  assert.deepEqual(appels.map((a) => a.origine), ['secours']);
  await attendre(250);
  assert.deepEqual(appels.map((a) => a.origine), ['secours', 'sheet']);
  assert.ok(stockage.d['arena18-carte-v1']);
});

test('mémoire plus ancienne que la copie de secours : la copie de secours prend le relais', async () => {
  const stockage = fauxStockage({ 'arena18-carte-v1': JSON.stringify({ sauveLe: Date.parse('2026-01-01'), carte: carteDe(800) }) });
  const { o, appels } = options({
    stockage, delaiMs: 50,
    fetchFn: fauxFetch({ P: () => reponse('boom', 500), R: () => reponse(RUB), S: () => reponse({ genereLe: '2026-12-01T03:17:00Z', carte: carteDe(950) }) }),
  });
  await chargerCarte(o);
  await attendre(20);
  assert.deepEqual(appels.map((a) => a.origine), ['memoire', 'secours']);
});
