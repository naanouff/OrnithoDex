# Sprint — Migration OrnithoDex → PedagoKit v0.1.1

**Branche** : `feature/pedagokit-convergence`  
**Dates** : 2026-12-07  
**SDK** : [@pedagokit/sdk@0.1.1](https://github.com/naanouff/PedagoKit/releases/tag/v0.1.1)  
**Réf.** : [plan-pedagokit-convergence.md](plan-pedagokit-convergence.md)

## Objectif

Brancher OrnithoDex sur le Design System / SDK partagé sans inventer de contenu biologique.

## Fait

- [x] Dépendance `@pedagokit/sdk@0.1.1` (pnpm + tarball Release)
- [x] `quiz` / `browse` / `text` / swipe → core + ui PedagoKit
- [x] Store progression `ornithodex.progress` (prêt pour Acquis / À revoir)
- [x] Tokens éditoriaux + pont variables maquette ; typo Plus Jakarta / Source Sans 3
- [x] Accent navy OrnithoDex ; `--pk-cat-*` = 5 ordres

## Suite

- [x] `QuizView` / `BilanSheet` + `ProgressPill` (voir [sprint-pedagokit-ui-shell.md](sprint-pedagokit-ui-shell.md))
- [x] `KnowledgeSheet` / `CollectionCard` (voir [sprint-pedagokit-sheets-cards.md](sprint-pedagokit-sheets-cards.md))
- [x] Brancher `cli` sur `scripts/lib/fiche-parse.mjs` (voir [sprint-pedagokit-cli-fiches.md](sprint-pedagokit-cli-fiches.md))
- [x] Mettre à jour `design.md` + `.cursor/rules/agent-design.mdc`
