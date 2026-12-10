// Essai dans la vraie page https://arena18.fr/club-house/ (réseau requis ; ignoré si le site ne répond pas).
// La section #carte du site est remplacée par le snippet, et carte.js est servi depuis dist/ via une
// adresse https factice (page.route), comme le ferait GitHub Pages.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { demarrer } from './serveur.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const SITE = 'https://arena18.fr/club-house/';
const FAUX = 'https://carte.essai.invalid/';
const CAPTURES = new URL('../../docs/captures/', import.meta.url).pathname;

let navigateur, serveur, adresse, joignable = true;
before(async () => {
  try { const r = await fetch(SITE, { method: 'HEAD', signal: AbortSignal.timeout(15000) }); joignable = r.ok; } catch { joignable = false; }
  ({ serveur, adresse } = await demarrer());
  navigateur = await chromium.launch();
});
after(async () => { await navigateur?.close(); serveur?.close(); });

// Le site affiche parfois une fenêtre promo (jeu concours) : on la ferme pour les captures.
async function fermerPopup(page) {
  const plusTard = page.getByRole('button', { name: /plus tard/i }).first();
  await plusTard.waitFor({ state: 'visible', timeout: 4000 }).then(() => plusTard.click(), () => {});
}

async function ouvrirSite(largeur, hauteur) {
  const ctx = await navigateur.newContext({ viewport: { width: largeur, height: hauteur }, deviceScaleFactor: 1 });
  await ctx.route(`${FAUX}**`, async (route) => {
    const chemin = route.request().url().slice(FAUX.length);
    const reponse = await route.fetch({ url: `${adresse}/${chemin}` });
    await route.fulfill({ response: reponse });
  });
  const page = await ctx.newPage();
  const erreurs = [];
  page.on('pageerror', (e) => { if (String(e.stack).includes(FAUX)) erreurs.push(e.message); });
  page.on('console', (m) => { if (m.type() === 'error' && (m.location().url || '').startsWith(FAUX)) erreurs.push(m.text()); });
  await page.goto(SITE, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(1500);
  const refuser = page.locator('.cmplz-deny, .cmplz-btn.cmplz-deny').first();
  if (await refuser.isVisible().catch(() => false)) await refuser.click();
  await fermerPopup(page);
  return { page, ctx, erreurs };
}

const injecter = (page) => page.evaluate((faux) => {
  const hote = document.createElement('div');
  hote.id = 'la-carte';
  hote.dataset.produits = `${faux}csv/produits.csv`;
  hote.dataset.rubriques = `${faux}csv/rubriques.csv`;
  document.getElementById('carte').replaceWith(hote);
  const s = document.createElement('script');
  s.src = `${faux}carte.js`;
  s.defer = true;
  hote.after(s);
}, FAUX).then(() => page.waitForFunction(() => document.querySelector('#la-carte')?.shadowRoot?.querySelector('.item'), null, { timeout: 20000 }));

const carte = (page, fn) => page.evaluate((f) => new Function('r', `return (${f})(r)`)(document.querySelector('#la-carte').shadowRoot), fn.toString());

test('mobile 390 : onglets collés sous l\'en-tête du site, bas de carte pas caché par « Réserver »', async (t) => {
  if (!joignable) return t.skip('arena18.fr ne répond pas');
  const { page, ctx, erreurs } = await ouvrirSite(390, 844);
  await injecter(page);
  await carte(page, (r) => r.querySelector('button[data-groupe="À boire"]').click());
  // On descend dans la rubrique : les onglets restent collés sous l'en-tête du site.
  await page.evaluate(() => { const h = document.querySelector('#la-carte').getBoundingClientRect(); scrollBy(0, h.top + 900); });
  await page.waitForTimeout(1500);
  const { navHaut, enteteBas } = await page.evaluate(() => {
    const entete = document.querySelector('header').getBoundingClientRect();
    const nav = document.querySelector('#la-carte').shadowRoot.querySelector('.onglets').getBoundingClientRect();
    return { navHaut: nav.top, enteteBas: entete.bottom };
  });
  assert.ok(Math.abs(navHaut - enteteBas) <= 4, `onglets à ${navHaut}px, en-tête finit à ${enteteBas}px`);
  mkdirSync(CAPTURES, { recursive: true });
  await page.screenshot({ path: `${CAPTURES}club-house-mobile.png` });

  // Tout en bas de la carte
  await page.evaluate(() => { const h = document.querySelector('#la-carte').getBoundingClientRect(); scrollBy(0, h.bottom - innerHeight); });
  await page.waitForTimeout(800);
  const { finBas, barreHaut } = await page.evaluate(() => {
    const fin = document.querySelector('#la-carte').shadowRoot.querySelector('.fin').getBoundingClientRect();
    const barres = [...document.querySelectorAll('body *')].filter((e) => getComputedStyle(e).position === 'fixed'
      && /r[ée]server/i.test(e.textContent) && e.getBoundingClientRect().top < innerHeight && e.getBoundingClientRect().height > 0);
    return { finBas: fin.bottom, barreHaut: Math.min(innerHeight, ...barres.map((b) => b.getBoundingClientRect().top)) };
  });
  assert.ok(finBas <= barreHaut, `fin de carte à ${finBas}px, barre « Réserver » à ${barreHaut}px`);
  assert.deepEqual(erreurs, []);
  await ctx.close();
});

test('ordinateur 1366 : le reste de la page garde ses styles, pas d\'erreur', async (t) => {
  if (!joignable) return t.skip('arena18.fr ne répond pas');
  const { page, ctx, erreurs } = await ouvrirSite(1366, 900);
  const temoins = () => page.evaluate(() => {
    const parTexte = (sel, re) => [...document.querySelectorAll(sel)].find((e) => re.test(e.textContent));
    const elements = [
      document.querySelector('header'),
      document.querySelector('header a'),
      parTexte('h2, h3', /événements/i),
      parTexte('h2, h3', /événements/i)?.parentElement?.querySelector('p'),
      document.querySelector('footer'),
    ];
    return elements.map((e) => e && (({ fontFamily, color, padding }) => ({ fontFamily, color, padding }))(getComputedStyle(e)));
  });
  const avant = await temoins();
  assert.ok(avant.filter(Boolean).length >= 4, 'témoins introuvables dans la page');
  await injecter(page);
  await page.waitForTimeout(500);
  assert.deepEqual(await temoins(), avant);
  await carte(page, (r) => r.querySelector('#r-pizzas').scrollIntoView());
  await page.evaluate(() => scrollBy(0, -200));
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${CAPTURES}club-house-ordinateur.png` });
  assert.deepEqual(erreurs, []);
  await ctx.close();
});

test('mobile 390 : la fenêtre de la hache passe devant l\'en-tête et la barre « Réserver » du site', async (t) => {
  if (!joignable) return t.skip('arena18.fr ne répond pas');
  const { page, ctx, erreurs } = await ouvrirSite(390, 844);
  await injecter(page);
  await carte(page, (r) => r.querySelector('.hache').scrollIntoView({ block: 'center' }));
  const y = await page.evaluate(() => scrollY);
  await carte(page, (r) => r.querySelector('[data-axe]').click());
  await page.waitForTimeout(1700);
  const r = await page.evaluate(() => {
    const ombre = document.querySelector('#la-carte').shadowRoot;
    const d = ombre.querySelector('dialog').getBoundingClientRect();
    // Ce qu'on touche au centre de la fenêtre, et tout en haut / tout en bas de l'écran (le fond sombre).
    const touche = (x, yy) => { const e = document.elementFromPoint(x, yy); return e?.id === 'la-carte' ? ombre.elementFromPoint(x, yy)?.tagName : e?.tagName; };
    return { centre: ombre.elementFromPoint(d.left + d.width / 2, d.top + 20)?.closest('dialog') !== null,
      haut: touche(5, 5), bas: touche(5, innerHeight - 5), y: scrollY };
  });
  assert.ok(r.centre);
  assert.equal(r.haut, 'DIALOG');
  assert.equal(r.bas, 'DIALOG');
  assert.equal(r.y, y);
  await page.screenshot({ path: `${CAPTURES}club-house-hache.png` });
  assert.deepEqual(erreurs, []);
  await ctx.close();
});
