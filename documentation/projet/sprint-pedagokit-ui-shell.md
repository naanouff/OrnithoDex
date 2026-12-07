# Sprint — Shell UI PedagoKit (QuizView + ProgressPill)

**Branche** : `feature/pedagokit-ui-shell`  
**Dates** : 2026-12-07  
**SDK** : `@pedagokit/sdk@0.1.1`  
**Réf.** : [sprint-pedagokit-migration.md](sprint-pedagokit-migration.md)

## Objectif

Afficher la progression et le chrome quiz PedagoKit sans réécrire toute la maquette ni inventer de contenu.

## Fait

- [x] `QuizView` + `BilanSheet` sur `QuizPage`
- [x] `recordBirdQuiz` → pastilles Acquis / En cours / À revoir par espèce
- [x] `ProgressPill` sur cartes Collection + signal Accueil
- [x] `develop` réaligné sur `main` (post-migration)

## Suite

- [ ] `KnowledgeSheet` / `CollectionCard` en remplacement progressif du chrome maquette
- [ ] Brancher `cli` sur `scripts/lib/fiche-parse.mjs`
