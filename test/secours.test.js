import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { genererSecours } from '../scripts/secours.mjs';

const RUB = 'rubrique,nom match,groupe,note,photo\nPizzas,Les titulaires,À manger,,\n';
const produits = (n) => 'rubrique,nom,prix\n' + Array.from({ length: n }, (_, i) => `Pizzas,Pizza ${i + 1},9\n`).join('');
const reponse = (corps, status = 200) => Promise.resolve({ ok: status < 300, status, text: () => Promise.resolve(corps) });
const fetchDe = (p, r = RUB, status = 200) => (url) => (url === 'P' ? reponse(p, status) : reponse(r));
const appel = (fetchFn, ancien = null) => genererSecours({ urlProduits: 'P', urlRubriques: 'R', ancien, fetchFn, maintenant: () => new Date('2026-12-08T03:17:00Z') });

test('Sheet OK : on écrit, avec la date', async () => {
  const r = await appel(fetchDe(produits(3)));
  assert.equal(r.ecrire, true);
  assert.equal(r.contenu.genereLe, '2026-12-08T03:17:00.000Z');
  assert.equal(r.contenu.carte.rubriques[0].produits.length, 3);
});

test('Sheet en erreur HTTP 500 : on n\'écrit pas', async () => {
  const r = await appel(fetchDe('boom', RUB, 500));
  assert.equal(r.ecrire, false);
  assert.match(r.raison, /500/);
});

test('Sheet sans produit : on n\'écrit pas', async () => {
  const r = await appel(fetchDe(produits(0)));
  assert.equal(r.ecrire, false);
});

test('Sheet vidé à plus de moitié : on n\'écrit pas', async () => {
  const ancien = (await appel(fetchDe(produits(60)))).contenu;
  const r = await appel(fetchDe(produits(20)), ancien);
  assert.equal(r.ecrire, false);
  assert.match(r.raison, /50 %/);
});

test('carte identique : on n\'écrit pas', async () => {
  const ancien = (await appel(fetchDe(produits(5)))).contenu;
  const r = await appel(fetchDe(produits(5)), { ...ancien, genereLe: '2026-01-01T00:00:00.000Z' });
  assert.equal(r.ecrire, false);
  assert.match(r.raison, /identique/);
});

test('les avertissements de lignes fautives ne bloquent pas', async () => {
  const w = mock.method(console, 'warn', () => {});
  const r = await appel(fetchDe(produits(3) + 'Pizzas,Fautive,neuf\n'));
  w.mock.restore();
  assert.equal(r.ecrire, true);
});
