# Architecture

Voir aussi le [plan](plan.md).

## Principes

- Application **100 % statique** (pas de backend ni base serveur)
- Source de vérité métier : Markdown des **fiches du naturaliste**
- Données runtime : TypeScript / JSON dérivés des fiches
- Déploiement : Vercel (projet **OrnithoDex**) ; code : GitHub (repo **OrnithoDex**)

## Flux

```mermaid
flowchart LR
  docs[fiches-naturaliste MD] --> gen[npm run data:birds]
  gen --> data[src/data/birds.ts]
  data --> app[React App]
  assets[public/images + audio] --> app
  app --> collection[Collection]
  app --> fiche[Fiche du naturaliste]
  app --> quiz[Quiz]
  fiche --> sourcesUI[Sources visibles]
```

Générateur : [`scripts/build-birds.mjs`](../../scripts/build-birds.mjs) — identité, points de cours, médias, `wildRange`, sources, sections biologie sourcées.

Médias locaux : `npm run media:fetch` (Commons → WebP, Xeno-canto → MP3) puis `npm run data:birds`. Manifest : [`public/media-manifest.json`](../../public/media-manifest.json).

Prompts visuels : [`scripts/build-visual-prompts.mjs`](../../scripts/build-visual-prompts.mjs) → [`documentation/ornithologie/prompts-visuels/`](../../ornithologie/prompts-visuels/) (`npm run data:prompts`).

Cartes pédagogiques : [`public/maps/hemisphere-*.svg`](../../public/maps/) + composant `WildRangeMap` (régions uniquement si documentées).

## Stack

- Vite
- React
- TypeScript
- Tailwind CSS

## Convergence PedagoKit (cible)

À terme, le chrome UI et les moteurs pédagogiques génériques (QCM, progression, fiches sourcées, schémas) vivent dans le dépôt frère **PedagoKit** (`@pedagokit/sdk`). OrnithoDex conserve les données ornithologiques et les composants métier (`WildRangeMap`, focus photo, pipeline médias).

Voir [plan-pedagokit-convergence.md](plan-pedagokit-convergence.md) et [sprint-pedagokit-fondations.md](sprint-pedagokit-fondations.md).

## Structure cible

```
ornithologie/
  documentation/
  public/
    images/birds/{slug}.webp
    audio/birds/{slug}.mp3
  src/
    data/birds.ts
    types/bird.ts
    components/
    pages/
    lib/quiz.ts
  README.md
  index.html
```

## Modèle de données

Types principaux : `SourceRef`, `SourcedText`, espèce avec `sheet.status` (`liste_seule` | `partielle` | `complete`).

Règle : `sourceIds` obligatoire dès qu’un texte de section est non vide. Identité programme toujours liée à `programSourceId` (liste BAC PRO TCVA).

## Hébergement et CI/CD

| Environnement | Déclencheur |
|---------------|-------------|
| Preview Vercel | CI Actions : push `develop` + PR (job `preview`) |
| Production Vercel | GitHub Release (`release: published`) via Actions |

Secrets attendus : `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`.  
Procédure : [deploiement.md](deploiement.md). Gitflow : [conventions.md](conventions.md).
