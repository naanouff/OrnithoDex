# Sprint — CLI PedagoKit sur fiches OrnithoDex

**Branche** : `feature/pedagokit-cli-fiches`  
**Dates** : 2026-12-08  
**SDK** : `@pedagokit/sdk@0.1.2`  
**Réf.** : [sprint-pedagokit-sheets-cards.md](sprint-pedagokit-sheets-cards.md)

## Objectif

Parser les fiches naturaliste via `@pedagokit/sdk/cli` (zéro duplication des regex points de cours / sections).

## Fait

- [x] Fix PedagoKit `extractSection` (corps multi-lignes) → release **v0.1.2**
- [x] `fiche-parse.mjs` → `extractSection` + `parseCoursePoints` depuis le CLI
- [x] `build-birds.mjs` utilise le parseur SDK + `validateSourcedRecord` sur les points de cours
- [x] `npm run data:validate` — 85/85 OK ; avertissements sections sans `sourceIds`

## Suite

- [ ] Remédier les ~136 sections sans `sourceIds` (dette éditoriale)
- [ ] Italiques / gras dans `CoursePointsList` côté PedagoKit
