import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
// Playwright est préinstallé sur la machine (pas dans package.json) : on le charge via require.
const { chromium } = createRequire(import.meta.url)('playwright');
import { demarrer, carteDepart } from './serveur.mjs';

let navigateur, serveur, adresse;
before(async () => { ({ serveur, adresse } = await demarrer()); navigateur = await chromium.launch(); });
after(async () => { await navigateur?.close(); serveur?.close(); });

const essai = (params = {}) => `${adresse}/pages/essai.html?${new URLSearchParams({
  produits: '/csv/produits.csv', rubriques: '/csv/rubriques.csv', ...params })}`;

async function ouvrir(url, { largeur = 360, hauteur = 740, ...contexte } = {}, avant) {
  const ctx = await navigateur.newContext({ viewport: { width: largeur, height: hauteur }, deviceScaleFactor: 1, ...contexte });
  const page = await ctx.newPage();
  const erreurs = [];
  page.on('pageerror', (e) => erreurs.push(e));
  if (avant) await avant(page);
  await page.goto(url);
  await page.waitForFunction(() => document.querySelector('#la-carte')?.shadowRoot?.querySelector('.item'));
  return { page, ctx, erreurs };
}
const dansCarte = (page, fn, arg) => page.evaluate(([f, a]) => new Function('r', 'a', `return (${f})(r, a)`)(document.querySelector('#la-carte').shadowRoot, a), [fn.toString(), arg]);
const pasDeDefilementHorizontal = (page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);

test('isolation : le thème ne déteint pas sur la carte, ni la carte sur le thème', async () => {
  const ctx = await navigateur.newContext({ viewport: { width: 360, height: 740 } });
  const page = await ctx.newPage();
  await page.goto(`${adresse}/pages/hostile.html`, { waitUntil: 'domcontentloaded' });
  const style = () => page.evaluate(() => { const s = getComputedStyle(document.querySelector('.temoin')); return [s.fontFamily, s.padding, s.color]; });
  const avant = await style();
  await page.waitForFunction(() => document.querySelector('#la-carte')?.shadowRoot?.querySelector('.item'));
  assert.deepEqual(await style(), avant);
  const r = await dansCarte(page, (racine) => {
    const b = [...racine.querySelectorAll('.item b')].find((x) => x.textContent.includes('Margherita'));
    const s = getComputedStyle(b);
    return { couleur: s.color, police: s.fontFamily, sections: [...racine.querySelectorAll('section')].every((x) => getComputedStyle(x).display !== 'none') };
  });
  assert.notEqual(r.couleur, 'rgb(255, 0, 0)');
  assert.match(r.police, /^"A18 Montserrat"/);
  assert.ok(r.sections);
  assert.ok(await pasDeDefilementHorizontal(page));
  await ctx.close();
});

test('mobile : pas de défilement horizontal, barre collante et onglet actif', async () => {
  const { page, ctx, erreurs } = await ouvrir(essai());
  assert.ok(await pasDeDefilementHorizontal(page));
  await dansCarte(page, (r) => r.querySelector('a[data-cible="bieres-pression"]').click());
  await page.waitForFunction(() => {
    const r = document.querySelector('#la-carte').shadowRoot;
    return r.querySelector('a[data-cible="bieres-pression"]').classList.contains('on')
      && Math.abs(r.querySelector('.nav').getBoundingClientRect().top) <= 2;
  }, null, { timeout: 5000 });
  const visible = await dansCarte(page, (r) => {
    const t = r.querySelector('#r-bieres-pression').getBoundingClientRect().top;
    return t >= 0 && t < innerHeight / 2;
  });
  assert.ok(visible);
  assert.deepEqual(erreurs, []);
  await ctx.close();
});

test('la page bouge pendant le défilement : on arrive quand même sur la bonne rubrique', async () => {
  const { page, ctx } = await ouvrir(essai({ pousse: '1' }));
  await dansCarte(page, (r) => r.querySelector('a[data-cible="bieres-pression"]').click());
  await page.waitForTimeout(2000);
  const r = await dansCarte(page, (racine) => ({
    actif: racine.querySelector('.nav a.on')?.dataset.cible,
    ecart: racine.querySelector('#r-bieres-pression').getBoundingClientRect().top - racine.querySelector('.nav').getBoundingClientRect().bottom,
  }));
  assert.equal(r.actif, 'bieres-pression');
  assert.ok(Math.abs(r.ecart) <= 4, `écart ${r.ecart}px sous la barre`);
  await ctx.close();
});

test('hache : BUT !, un prix, et deux noms différents de suite', async () => {
  const { page, ctx } = await ouvrir(essai());
  const lancer = () => dansCarte(page, (r) => { r.querySelector('[data-axe]').click(); return r.querySelector('.draw').textContent; });
  const t1 = await lancer();
  assert.match(t1, /BUT !/);
  assert.match(t1, /€/);
  const nom = () => dansCarte(page, (r) => r.querySelector('.draw b').textContent);
  const n1 = await nom();
  await lancer();
  assert.notEqual(await nom(), n1);
  await ctx.close();
});

test('lien direct : #la-carte-bieres-pression ouvre la carte sur les bières', async () => {
  const { page, ctx } = await ouvrir(`${adresse}/index.html#la-carte-bieres-pression`);
  await page.waitForFunction(() => {
    const t = document.querySelector('#la-carte').shadowRoot.querySelector('#r-bieres-pression').getBoundingClientRect().top;
    return t >= 0 && t < innerHeight / 2;
  }, null, { timeout: 5000 });
  await ctx.close();
});

test('photo introuvable : bandeau uni, aucune image cassée', async () => {
  const { page, ctx } = await ouvrir(essai({ rubriques: '/csv/rubriques-photo-absente.csv' }));
  await dansCarte(page, (r) => r.querySelector('#r-pizzas').scrollIntoView());
  await page.waitForFunction(() => document.querySelector('#la-carte').shadowRoot.querySelector('#r-pizzas .band').classList.contains('uni'));
  const cassees = await dansCarte(page, (r) => [...r.querySelectorAll('#r-pizzas img')].filter((i) => i.complete && i.naturalWidth === 0).length);
  assert.equal(cassees, 0);
  await ctx.close();
});

test('nom très long : toujours pas de défilement horizontal', async () => {
  const { page, ctx } = await ouvrir(essai({ produits: '/csv/produits-long.csv' }));
  assert.ok(await dansCarte(page, (r) => r.textContent.includes('Supercalifragilistic')));
  assert.ok(await pasDeDefilementHorizontal(page));
  await ctx.close();
});

test('nom très long tiré par la hache : le prix reste visible', async () => {
  const { page, ctx } = await ouvrir(essai({ produits: '/csv/produits-long.csv' }));
  const r = await dansCarte(page, (racine) => {
    for (let i = 0; i < 2000; i++) {
      racine.querySelector('[data-axe]').click();
      if (racine.querySelector('.draw b').textContent.startsWith('Supercali')) break;
    }
    const pp = racine.querySelector('.draw .pp').getBoundingClientRect();
    const draw = racine.querySelector('.draw').getBoundingClientRect();
    return { nom: racine.querySelector('.draw b').textContent, prixDroite: pp.right, cadreDroite: draw.right };
  });
  assert.match(r.nom, /^Supercali/);
  assert.ok(r.prixDroite <= r.cadreDroite, `prix à ${r.prixDroite}px, cadre à ${r.cadreDroite}px`);
  await ctx.close();
});

test('lien abîmé (#la-carte-%E0) : la carte fraîche arrive quand même', async () => {
  const memoire = await carteDepart();
  memoire.rubriques[0].produits[0].prix[0].centimes = 999;
  const { page, ctx } = await ouvrir(essai({ produits: '/csv/produits.csv?delai=300' }) + '#la-carte-%E0', {},
    (p) => p.addInitScript((v) => localStorage.setItem('arena18-carte-v1', v), JSON.stringify({ sauveLe: Date.now(), carte: memoire })));
  await page.waitForFunction(() => !document.querySelector('#la-carte').shadowRoot.textContent.includes('9,99'), null, { timeout: 5000 });
  await ctx.close();
});

test('remplacement sans saut quand le Sheet arrive en retard', async () => {
  const memoire = await carteDepart();
  const lancelot = memoire.rubriques.find((r) => r.id === 'bieres-pression').produits.find((p) => p.nom === 'Lancelot Pils');
  lancelot.prix[0].centimes = 999;
  const { page, ctx } = await ouvrir(essai({ produits: '/csv/produits.csv?delai=1000', rubriques: '/csv/rubriques.csv?delai=1000' }), {},
    (p) => p.addInitScript((v) => localStorage.setItem('arena18-carte-v1', v), JSON.stringify({ sauveLe: Date.now(), carte: memoire })));
  assert.ok(await dansCarte(page, (r) => r.textContent.includes('9,99')));
  await dansCarte(page, (r) => r.querySelector('#r-bieres-pression').scrollIntoView());
  const y0 = await page.evaluate(() => scrollY);
  await page.waitForFunction(() => !document.querySelector('#la-carte').shadowRoot.textContent.includes('9,99'), null, { timeout: 5000 });
  const y1 = await page.evaluate(() => scrollY);
  assert.ok(Math.abs(y1 - y0) < 5, `scrollY ${y0} → ${y1}`);
  await ctx.close();
});

test('ordinateur 1440 : listes sur deux colonnes', async () => {
  const { page, ctx } = await ouvrir(essai(), { largeur: 1440, hauteur: 900 });
  const colonnes = await dansCarte(page, (r) => [...r.querySelectorAll('.list')].map((l) => getComputedStyle(l).gridTemplateColumns.split(' ').length));
  assert.ok(colonnes.length >= 7);
  for (const c of colonnes) assert.equal(c, 2);
  await dansCarte(page, (r) => r.querySelector('.motm').scrollIntoView());
  await page.waitForFunction(() => document.querySelector('#la-carte').shadowRoot.querySelector('.motm img')?.complete);
  const hauteur = await dansCarte(page, (r) => r.querySelector('.motm').getBoundingClientRect().height);
  assert.ok(hauteur <= 240, `carte homme du match haute de ${hauteur}px`);
  assert.ok(await pasDeDefilementHorizontal(page));
  await ctx.close();
});

test('mouvement réduit : plus d\'animation', async () => {
  const { page, ctx } = await ouvrir(essai(), { reducedMotion: 'reduce' });
  const nom = await dansCarte(page, (r) => { r.querySelector('[data-axe]').click(); return getComputedStyle(r.querySelector('.draw')).animationName; });
  assert.equal(nom, 'none');
  await ctx.close();
});

test('tout échoue : message d\'attente', async () => {
  const { page, ctx } = await (async () => {
    const c = await navigateur.newContext({ viewport: { width: 360, height: 740 } });
    const p = await c.newPage();
    await p.goto(`${adresse}/pages/essai.html?produits=/csv/rien.csv&rubriques=/csv/rien.csv&secours=/rien.json`);
    await p.waitForFunction(() => document.querySelector('#la-carte')?.shadowRoot?.querySelector('.vide'));
    return { page: p, ctx: c };
  })();
  assert.match(await dansCarte(page, (r) => r.querySelector('.vide').textContent), /La carte est au bar/);
  await ctx.close();
});
