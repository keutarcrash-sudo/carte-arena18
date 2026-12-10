# Carte Arena 18

La carte du bar d'Arena 18 (padel, foot five, lancer de haches, à Caudan), mise en avant du club-house : onglets, grandes photos, couleurs Arena.
Elle s'intègre dans WordPress avec un seul bloc HTML, et ses données viennent d'un Google Sheet publié.

- Pour mettre à jour la carte (sans coder) : [docs/mode-d-emploi.md](docs/mode-d-emploi.md)
- Pour installer la carte dans WordPress : [docs/instructions-pierre.md](docs/instructions-pierre.md)
- Spec : [docs/superpowers/specs/2026-12-08-carte-arena18-design.md](docs/superpowers/specs/2026-12-08-carte-arena18-design.md)
- Plan : [docs/superpowers/plans/2026-12-08-carte-arena18.md](docs/superpowers/plans/2026-12-08-carte-arena18.md)

## Architecture

```
Google Sheet (CSV publiés) ──► carte.js (dans la page, Shadow DOM) ◄── secours.json (copie nocturne)
                                     ▲
                       GitHub Pages : carte.js, polices, photos, page dédiée
```

| Fichier | Rôle |
|---|---|
| `src/csv.js` | Lecture CSV (RFC 4180). |
| `src/donnees.js` | Lignes du Sheet → carte. Les lignes fautives sont ignorées avec un `console.warn`. |
| `src/sources.js` | Ordre de chargement : mémoire du téléphone (`localStorage`), puis `secours.json`, puis le Sheet (4 s au plus). |
| `src/rendu.js`, `src/styles.css` | HTML et CSS de la carte. |
| `src/hache.js`, `src/scene-hache.js` | Le tirage « Lancer la hache » (boissons du groupe « À boire ») et le dessin animé de la hache plantée dans le tronc (fenêtre `<dialog>`). |
| `src/montage.js`, `src/interactions.js`, `src/index.js` | Shadow DOM, polices déclarées dans la page, barre collante, onglet actif, liens `#la-carte-<rubrique>`. |
| `src/config.js` | Adresses du Sheet publié, et décalage de l'en-tête du site. |
| `scripts/build.mjs` | esbuild (IIFE, es2019), polices Montserrat (WOFF2), photos (`photos-source/` → webp + jpg, 1200 px max). |
| `scripts/secours.mjs` | Régénère `secours.json` depuis le Sheet, avec des garde-fous (Sheet vide, ou plus de 50 % des produits perdus). |
| `.github/workflows/deployer.yml` | Tests, copie de secours, build et GitHub Pages : à chaque push sur `main` et chaque nuit à 3 h 17 UTC. |

## Commandes

```bash
npm ci
```

```bash
npm test
```

```bash
npm run build
```

```bash
npm run e2e
```

`npm run e2e` demande Playwright et Chromium installés sur la machine. Le test sur la vraie page club-house est ignoré si arena18.fr ne répond pas.

Données de départ : `donnees/produits.csv` et `donnees/rubriques.csv`, à importer dans le Sheet.
