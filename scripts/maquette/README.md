# Calcul de la maquette

Ces scripts fabriquent tout ce que contient `public/maquette/`. Ils ne tournent que
lorsque la maquette change : ni le build ni le site n'en ont besoin.

Il faut Node 20, un compilateur C (`cc`) et les dépendances du projet.

| Fichier      | Rôle                                                                    |
| ------------ | ----------------------------------------------------------------------- |
| `kit.mjs`    | Formes de base : blocs arrondis, arches, anneaux, arbres, personnages    |
| `scene.mjs`  | La maquette de l'accueil, ses matières et la route de la bille           |
| `pieces.mjs` | Les pièces isolées : une par service, par projet et par page             |
| `trace.c`    | Le calcul de la lumière (path tracing), de jour et de nuit               |
| `build.mjs`  | Calcule la maquette de l'accueil : géométrie et textures de lumière      |
| `stills.mjs` | Calcule les images des pièces, sur fond transparent                     |

## Commandes

```bash
# la maquette de l'accueil : taille des textures, échantillons
node scripts/maquette/build.mjs 2048 100

# les pièces : noms séparés par des virgules ou « all », échantillons, largeur
node scripts/maquette/stills.mjs all 28 960
node scripts/maquette/stills.mjs contact,blog 8 480   # essai rapide
```

Sur un ordinateur à 12 cœurs, comptez une quinzaine de minutes pour toutes les pièces.

Variables utiles : `STILLS_OUT` pour écrire les images ailleurs que dans
`public/maquette/`, `MAQUETTE_TMP` pour le dossier de travail.

## Images de secours de l'accueil

`public/maquette/shots/{0..5}-{wide,tall}-{day,night}.webp` sont des captures de la scène
en direct, une par cadrage de `lib/maquette/shots.ts` (1920 × 1080 et 960 × 1200). Elles
sont à refaire quand un cadrage ou la maquette change : ouvrir la scène seule dans une
page à cette taille, puis enregistrer le canvas.
