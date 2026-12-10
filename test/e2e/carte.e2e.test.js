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

const visibles = (page) => dansCarte(page, (r) => [...r.querySelectorAll('section[data-rubrique]')].filter((x) => getComputedStyle(x).display !== 'none').map((x) => x.id));
const pastilles = (page) => dansCarte(page, (r) => [...r.querySelectorAll('.pastilles a')].filter((a) => getComputedStyle(a).display !== 'none').map((a) => a.dataset.cible));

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
    return { couleur: s.color, police: s.fontFamily };
  });
  assert.notEqual(r.couleur, 'rgb(255, 0, 0)');
  assert.match(r.police, /^"A18 Montserrat"/);
  assert.deepEqual(await visibles(page), ['r-pizzas']);
  assert.ok(await pasDeDefilementHorizontal(page));
  await ctx.close();
});

test('onglets : une seule rubrique visible, la pastille change la rubrique', async () => {
  const { page, ctx, erreurs } = await ouvrir(essai());
  assert.deepEqual(await visibles(page), ['r-pizzas']);
  assert.deepEqual(await pastilles(page), ['pizzas', 'fritures', 'apero']);
  await dansCarte(page, (r) => r.querySelector('a[data-cible="fritures"]').click());
  assert.deepEqual(await visibles(page), ['r-fritures']);
  const etat = await dansCarte(page, (r) => [...r.querySelectorAll('.pastilles a.on')].map((a) => [a.dataset.cible, a.getAttribute('aria-current')]));
  assert.deepEqual(etat, [['fritures', 'true']]);
  assert.equal(await page.evaluate(() => location.hash), '#la-carte-fritures');
  assert.deepEqual(erreurs, []);
  await ctx.close();
});

test('boutons À manger / À boire : ouvrent la première rubrique du groupe', async () => {
  const { page, ctx } = await ouvrir(essai());
  await dansCarte(page, (r) => r.querySelector('button[data-groupe="À boire"]').click());
  assert.deepEqual(await visibles(page), ['r-bieres-pression']);
  assert.deepEqual(await pastilles(page), ['bieres-pression', 'bieres-bouteille', 'vins-cocktails', 'softs-cafes']);
  const presses = await dansCarte(page, (r) => [...r.querySelectorAll('button[data-groupe]')].map((b) => b.getAttribute('aria-pressed')));
  assert.deepEqual(presses, ['false', 'true']);
  await dansCarte(page, (r) => r.querySelector('button[data-groupe="À manger"]').click());
  assert.deepEqual(await visibles(page), ['r-pizzas']);
  await ctx.close();
});

test('mobile 360 : pas de défilement horizontal, onglets collants', async () => {
  const { page, ctx } = await ouvrir(essai());
  for (const id of ['pizzas', 'fritures', 'apero']) {
    await dansCarte(page, (r, i) => r.querySelector(`a[data-cible="${i}"]`).click(), id);
    assert.ok(await pasDeDefilementHorizontal(page), `défilement horizontal sur ${id}`);
  }
  await page.evaluate(() => scrollTo(0, 1200));
  await page.waitForTimeout(100);
  const haut = await dansCarte(page, (r) => r.querySelector('.onglets').getBoundingClientRect().top);
  assert.ok(Math.abs(haut) <= 1, `onglets à ${haut}px`);
  await ctx.close();
});

test('lien direct #la-carte-bieres-pression : onglet ouvert, onglets en haut de l\'écran', async () => {
  for (const url of [`${adresse}/index.html#la-carte-bieres-pression`, essai({ pousse: '1' }) + '#la-carte-bieres-pression']) {
    const { page, ctx } = await ouvrir(url);
    assert.deepEqual(await visibles(page), ['r-bieres-pression']);
    await page.waitForTimeout(1500);
    const haut = await dansCarte(page, (r) => r.querySelector('.onglets').getBoundingClientRect().top);
    assert.ok(Math.abs(haut) <= 4, `${url} : onglets à ${haut}px`);
    await ctx.close();
  }
});

test('lien vers une rubrique inconnue : première rubrique, haut de la carte', async () => {
  const { page, ctx } = await ouvrir(essai() + '#la-carte-nimporte');
  assert.deepEqual(await visibles(page), ['r-pizzas']);
  await page.waitForTimeout(300);
  const haut = await page.evaluate(() => document.querySelector('#la-carte').getBoundingClientRect().top);
  assert.ok(Math.abs(haut) <= 2, `carte à ${haut}px`);
  await ctx.close();
});

test('hache : ouvre l\'onglet du produit tiré, surligne sa ligne, deux noms différents de suite', async () => {
  const { page, ctx } = await ouvrir(essai());
  const lancer = () => dansCarte(page, (r) => {
    r.querySelector('[data-axe]').click();
    const nom = r.querySelector('.draw b').textContent;
    const ligne = r.querySelector('.vu');
    const section = ligne?.closest('section');
    return { texte: r.querySelector('.draw').textContent, nom, ligne: ligne?.querySelector('b').textContent,
      ouverte: section && getComputedStyle(section).display !== 'none', vus: r.querySelectorAll('.vu').length };
  });
  const t1 = await lancer();
  assert.match(t1.texte, /Pour vous/);
  assert.match(t1.texte, /€/);
  assert.ok(t1.ligne.startsWith(t1.nom), `${t1.ligne} / ${t1.nom}`);
  assert.ok(t1.ouverte);
  assert.equal(t1.vus, 1);
  const t2 = await lancer();
  assert.notEqual(t2.nom, t1.nom);
  assert.equal(t2.vus, 1);
  await ctx.close();
});

test('photo introuvable : pas de cadre vide, aucune image cassée', async () => {
  const { page, ctx } = await ouvrir(essai({ rubriques: '/csv/rubriques-photo-absente.csv' }));
  await page.waitForFunction(() => !document.querySelector('#la-carte').shadowRoot.querySelector('#r-pizzas .frame'), null, { timeout: 5000 });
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

test('Sheet en retard : l\'onglet ouvert reste ouvert, sans saut', async () => {
  const memoire = await carteDepart();
  const lancelot = memoire.rubriques.find((r) => r.id === 'bieres-pression').produits.find((p) => p.nom === 'Lancelot Pils');
  lancelot.prix[0].centimes = 999;
  const { page, ctx } = await ouvrir(essai({ produits: '/csv/produits.csv?delai=1000', rubriques: '/csv/rubriques.csv?delai=1000' }), {},
    (p) => p.addInitScript((v) => localStorage.setItem('arena18-carte-v1', v), JSON.stringify({ sauveLe: Date.now(), carte: memoire })));
  await dansCarte(page, (r) => r.querySelector('button[data-groupe="À boire"]').click());
  assert.ok(await dansCarte(page, (r) => r.querySelector('#r-bieres-pression').textContent.includes('9,99')));
  await page.evaluate(() => scrollTo(0, 900));
  await page.waitForTimeout(100);
  const y0 = await page.evaluate(() => scrollY);
  await page.waitForFunction(() => !document.querySelector('#la-carte').shadowRoot.textContent.includes('9,99'), null, { timeout: 5000 });
  assert.deepEqual(await visibles(page), ['r-bieres-pression']);
  const y1 = await page.evaluate(() => scrollY);
  assert.ok(Math.abs(y1 - y0) < 5, `scrollY ${y0} → ${y1}`);
  await ctx.close();
});

test('carte nettement plus courte qu\'avant (8 000 px) : chaque onglet fait moins de 3 000 px', async () => {
  const { page, ctx } = await ouvrir(essai(), { largeur: 390, hauteur: 844 });
  const ids = await dansCarte(page, (r) => [...r.querySelectorAll('.pastilles a')].map((a) => a.dataset.cible));
  for (const id of ids) {
    await dansCarte(page, (r, i) => r.querySelector(`a[data-cible="${i}"]`).click(), id);
    const h = await page.evaluate(() => document.querySelector('#la-carte').getBoundingClientRect().height);
    assert.ok(h < 3000, `${id} : ${h}px`);
  }
  await ctx.close();
});

test('ordinateur 1440 : produits sur deux colonnes, pas de défilement horizontal', async () => {
  const { page, ctx } = await ouvrir(essai(), { largeur: 1440, hauteur: 900 });
  const colonnes = await dansCarte(page, (r) => getComputedStyle(r.querySelector('#r-pizzas .list')).gridTemplateColumns.split(' ').length);
  assert.equal(colonnes, 2);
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
