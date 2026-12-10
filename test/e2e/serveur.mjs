// Petit serveur statique pour les tests e2e : dist/ à la racine, test/e2e/pages/ sous /pages/,
// les CSV de donnees/ sous /csv/ (avec variantes), et une copie de secours fabriquée à la volée.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { parseCSV } from '../../src/csv.js';
import { construireCarte } from '../../src/donnees.js';

const racine = new URL('../../', import.meta.url);
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.csv': 'text/csv; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const attendre = (ms) => new Promise((r) => setTimeout(r, ms));
const echapperAttr = (t) => String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;');

export const lireDonnees = async (f) => readFile(new URL(`donnees/${f}`, racine), 'utf8');
export async function carteDepart() {
  return construireCarte(parseCSV(await lireDonnees('produits.csv')), parseCSV(await lireDonnees('rubriques.csv')));
}

async function csv(nom) {
  if (nom === 'produits') return lireDonnees('produits.csv');
  if (nom === 'rubriques') return lireDonnees('rubriques.csv');
  if (nom === 'produits-long') return (await lireDonnees('produits.csv')) + `Bières pression,${'Supercalifragilisticexpialidocious'.repeat(2).slice(0, 60)},Un nom à rallonge,"12,00",,,,,\n`;
  if (nom === 'rubriques-photo-absente') return (await lireDonnees('rubriques.csv')).replace('club-copains-table', 'nexiste-pas');
  return null;
}

export function demarrer() {
  const serveur = createServer(async (req, res) => {
    const url = new URL(req.url, 'http://x');
    const delai = Number(url.searchParams.get('delai') || 0);
    if (delai) await attendre(delai);
    const envoyer = (code, type, corps) => { res.writeHead(code, { 'content-type': type, 'access-control-allow-origin': '*' }); res.end(corps); };
    try {
      if (url.pathname.startsWith('/csv/')) {
        const corps = await csv(url.pathname.slice(5).replace(/\.csv$/, ''));
        return corps === null ? envoyer(404, 'text/plain', 'introuvable') : envoyer(200, TYPES['.csv'], corps);
      }
      if (url.pathname === '/secours.json') {
        return envoyer(200, TYPES['.json'], JSON.stringify({ genereLe: '2026-01-01T03:17:00.000Z', carte: await carteDepart() }));
      }
      if (url.pathname === '/pages/essai.html') {
        const p = url.searchParams;
        const attr = ['produits', 'rubriques', 'secours'].filter((k) => p.has(k)).map((k) => ` data-${k}="${echapperAttr(p.get(k))}"`).join('');
        return envoyer(200, TYPES['.html'], `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>essai</title></head>`
          + `<body style="margin:0"><h1>Le club-house</h1>`
          // pousse=1 : un bloc au-dessus de la carte grandit dès qu'on défile (comme des images chargées en retard)
          + (p.has('pousse') ? `<div id="pousse" style="height:10px"></div><script>addEventListener('scroll',()=>{document.getElementById('pousse').style.height='300px'},{once:true})</script>` : '')
          + `<div id="la-carte"${attr}></div><script src="/carte.js" defer></script><footer style="height:400px">pied</footer></body></html>`);
      }
      const fichier = url.pathname.startsWith('/pages/')
        ? new URL(`test/e2e${url.pathname}`, racine)
        : new URL(`dist${url.pathname === '/' ? '/index.html' : url.pathname}`, racine);
      return envoyer(200, TYPES[extname(fichier.pathname)] ?? 'application/octet-stream', await readFile(fichier));
    } catch {
      return envoyer(404, 'text/plain', 'introuvable');
    }
  });
  return new Promise((resolve) => serveur.listen(0, '127.0.0.1', () => resolve({ serveur, adresse: `http://127.0.0.1:${serveur.address().port}` })));
}
