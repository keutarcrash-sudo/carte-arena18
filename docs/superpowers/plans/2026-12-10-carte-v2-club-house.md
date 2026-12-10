# Carte v2 « club-house » Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the « feuille de match » look with the validated « club-house » design: tabs (one rubrique at a time), big photos, Arena colours, hand-drawn title signatures. Change nothing about the Sheet.

**Architecture:**
- `renderCarte` still returns one HTML string: every rubrique is rendered, but every section except the first carries `hidden`.
- A new `ouvrir(racine, id)` in `interactions.js` switches the visible section and the active group button / pill.
- `allerA` opens the tab, then scrolls to the tab bar.
- The axe draw opens the drawn product's tab and highlights its line.
- Data loading, secours, mounting and the build are untouched.

**Tech Stack:** vanilla JS ES modules, esbuild IIFE, Shadow DOM, node:test, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-10-carte-v2-club-house-design.md` (visual reference: `docs/maquettes/v2/` and `docs/captures/maquette-v2-*.png`).

## Global Constraints

- Sheet columns unchanged:
  - `rubriques`: rubrique, nom match, groupe, note, photo;
  - `produits`: rubrique, nom, description, prix, formats, tag, homme du match, visible, photo.
- `nom match` and the parenthesised `libelle` of `formats` are no longer displayed.
- No foot vocabulary anywhere in the rendered HTML: « Homme du match », « Feuille de match », « VS », « TA FAIM », « BUT », « tribune », maillots.
- Colours:
  - main: `--ink:#171717 --cyan:#0CC0DF --cyan-d:#0097B2`, white background;
  - accents only in signatures: `#FFE11A #FF4FB8 #2F6BFF`.
- Montserrat only; no emoji; no full black or violet page background.
- Signatures = 7 combinations in this order (from `docs/maquettes/v2/motifs.py`):
  1. sparkle Y + dot P;
  2. wave C + dot P;
  3. star B + asterisk Y;
  4. checker + sparkle C;
  5. asterisk P + dot Y;
  6. sparkle Y + star P;
  7. wave P + sparkle C.

  Rubrique *i* gets combination `i % 7`; « Le club-house » gets 6 (index 5). Never the « 3 rays » motif. All `aria-hidden="true"`.
- Anchors:
  - `#la-carte`, `#carte` → the menu;
  - `#la-carte-<id>` → that tab open, scrolled to the tab bar.
- No horizontal page scroll from 320 to 1440 px. `prefers-reduced-motion` respected.

## Review Focus

1. A rubrique with an empty `groupe`: it goes in a last group button « Autres »; with a single group, the group selector is not rendered.
2. The axe draws a product in a hidden rubrique: that tab must open and the line must be highlighted and visible.
3. `#la-carte-<id>` for an unknown id: first tab stays open, and the page goes to the top of the menu (same as today).
4. The Sheet refreshes while a tab other than the first is open: the same tab stays open after re-render.
5. A coup de cœur whose product has no photo: no big card; the product still appears in the list.

---

### Task 1: HTML rendering v2

**Files:**
- Modify: `src/rendu.js` (rewrite of the render functions)
- Modify: `src/photos-club.js`: add `legende` to each `TRIBUNE` entry, in the spec's spirit: « On trinque », « Puissance 4 en famille », « Ping-pong », « Debout au tonneau », « Revanche », « Entre amis », « Une pinte ? », « À la tireuse », « Les canapés ». Add `CADRAGE['padel-revers']` = `50% 28%` (already present) and keep the others.
- Create: `src/signatures.js`: `SIGNATURES` (array of 7 HTML strings, SVG ported from `motifs.py`, `<i class="m …" aria-hidden="true">`).
- Test: `test/rendu.test.js` (replace the foot tests)

**Interfaces:**
- Produces:
  - `renderCarte(carte, {base, ouverte?: string}) → string`. `ouverte` = id of the rubrique to show; default is the first.
  - DOM contract used by Task 3:
    - `.onglets` (sticky wrapper) containing `.groupes > button[data-groupe][aria-pressed]` (absent when there is only one group) and `.pastilles > a[data-cible][data-groupe][href="#la-carte-<id>"]` (`hidden` when not in the open group; the open one has `aria-current="true"` and class `on`);
    - `section#r-<id>[data-rubrique][data-groupe]` (`hidden` unless open);
    - product lines `.item` / `.multi` carry `data-produit="<id>:<index>"`;
    - `[data-axe]` button; `[data-draw]` with `aria-live="polite"`.
  - `renderTirage(t) → string`: « Pour vous » + name + detail + price; no foot words.

- [ ] **Step 1: write the failing tests** in `test/rendu.test.js`:
  - `une seule rubrique visible : la première, les autres hidden`;
  - `ouverte choisit la rubrique visible et son groupe`;
  - `plus aucun mot foot` (regex on the whole HTML for `/homme du match|feuille de match|tribune|\bBUT\b|maillot|jersey|titulaires|ta faim/i`, using fixture rubriques whose `nom match` = « Les titulaires »);
  - `le titre de rubrique est son nom, avec sa signature` (contains `>Pizzas<` and `class="m `, with different signature markup for index 0 and 1);
  - `coup de cœur : grande photo si le produit a une photo, rien sinon`;
  - `formats : le libellé entre parenthèses n'est plus affiché`;
  - `un seul groupe : pas de boutons de groupe`;
  - `rubrique sans groupe : groupe « Autres »`;
  - `le club-house apparaît une fois, avec ses 9 photos et leurs légendes`;
  - `les lignes portent data-produit`;
  - keep: `echapper neutralise…`, `le haut de carte montre le club-house…`, `« À vous de jouer » est posé sur la photo de padel`, `les photos verticales sont cadrées…`.
- [ ] **Step 2:** `node --test test/rendu.test.js` → FAIL on the new tests.
- [ ] **Step 3: implement.** Copy is from the spec: hero texts, « Pas d'idée ? / Laissez la hache choisir pour vous. / Lancer la hache », « Avant ou après la partie / Le club-house / Bar, canapés, ping-pong, Puissance 4 et retransmissions. », « Coup de cœur », « À vous de jouer / Commande et paiement au bar ».
- [ ] **Step 4:** `npm test` → all pass (update `contenu-initial.test.js` only if it asserts removed markup).
- [ ] **Step 5: commit** `feat: rendu v2 club-house (onglets, grandes photos, signatures)`.

### Task 2: Styles v2

**Files:**
- Modify: `src/styles.css` (full rewrite from `docs/maquettes/v2/style.css`, adapted to the Shadow DOM: `:host` / `.a18` resets kept, `:where()` resets kept).
- Add a desktop media query (≥ 900 px):
  - content max-width 1100 px, centred;
  - `.list` in 2 columns;
  - rubrique photo and coup de cœur side by side;
  - gallery figures 260 px wide.
- Add a highlight style for a product line `.vu` (cyan tint that fades, or no animation under reduced motion).
- Test: `test/build.test.js` already checks the build; visual checks happen in Task 4.

- [ ] **Step 1:** `npm run build` → OK. Then capture the 390 / 1440 screenshots with `/pages/essai.html` and compare them to the mockups.
- [ ] **Step 2: commit** `feat: styles v2 club-house`.

### Task 3: Tab interactions

**Files:**
- Modify: `src/interactions.js`, `src/index.js`
- Test: `test/e2e/carte.e2e.test.js`

**Interfaces:**
- Consumes: the Task 1 DOM contract.
- Produces:
  - `ouvrir(racine, id) → boolean`: shows `#r-<id>`, hides the others; sets `aria-pressed` on the group buttons, `hidden` on the pills of other groups, and `on` + `aria-current` on the open pill; returns false for an unknown id.
  - `allerA(racine, id, decalageHaut, doux)`: `ouvrir`, then scrolls so that `.onglets` sits just under `decalageHaut` (keep the existing arrival-correction loop, retargeted on `.onglets`).
  - `brancher(racine, carte, {decalageHaut}) → () => void`:
    - a click on `button[data-groupe]` opens the first rubrique of that group;
    - a click on `a[data-cible]` opens it (replaceState `#la-carte-<id>`, and scroll only if the tab bar is above the viewport top);
    - the axe opens the drawn rubrique, adds `.vu` to its line and scrolls it into view (smooth unless reduced motion);
    - the scroll-spy is removed.
  - `index.js`: on re-render, pass `ouverte` = the currently open id (read from the open `section:not([hidden])` before replacing).

- [ ] **Step 1: write the failing e2e tests** (replacing the obsolete ones about the scroll-spy / « BUT ! »):
  - `onglets : une seule rubrique visible, la pastille change la rubrique`;
  - `boutons À manger / À boire : ouvrent la première rubrique du groupe`;
  - `lien direct #la-carte-bieres-pression : onglet ouvert, barre en haut`;
  - `hache : ouvre l'onglet du produit tiré et surligne sa ligne, deux noms différents de suite`;
  - `Sheet en retard : l'onglet ouvert reste ouvert`;
  - `mobile 360 : pas de défilement horizontal, onglets collants`;
  - `page nettement plus courte qu'avant` (each tab < 3200 px at 390 px).

  Keep: isolation, photo introuvable, nom très long, lien abîmé, mouvement réduit, tout échoue, ordinateur 1440 (2 columns).
- [ ] **Step 2:** `npm run e2e` → new tests FAIL.
- [ ] **Step 3: implement.**
- [ ] **Step 4:** `npm test && npm run e2e` → all pass.
- [ ] **Step 5: commit** `feat: onglets de la carte v2`.

### Task 4: Visual check, docs, release

**Files:**
- Modify: `test/e2e/club-house.e2e.test.js` (only if its selectors changed: `.nav` → `.onglets`)
- Modify:
  - `docs/mode-d-emploi.md`: « Coup de cœur » replaces « Homme du match »; `nom match` is now unused; libellés in brackets are no longer shown;
  - `README.md` if it mentions the old look;
  - `docs/captures/*.png`.
- Modify: `donnees/rubriques.csv` (Pizzas `club-copains-table`, Fritures `club-pinte`, Bières pression note « Du 25 cl au pichet de 1,5 L. »), then regenerate `secours.json` with `node scripts/secours.mjs --depuis-fichiers`.

- [ ] **Step 1:** screenshots at 360 / 390 / 768 / 1024 / 1440. Check that nothing overlaps (signatures near the photos, long titles at 360 px) and fix it in the CSS.
- [ ] **Step 2:** `npm test && npm run e2e` → all pass.
- [ ] **Step 3:** commit, push `main`, wait for the GitHub Actions run to go green, and check the live page.
