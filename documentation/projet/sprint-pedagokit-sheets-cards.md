# Sprint — KnowledgeSheet + CollectionCard

**Branche** : `feature/pedagokit-sheets-cards`  
**Dates** : 2026-12-08  
**SDK** : `@pedagokit/sdk@0.1.1`  
**Réf.** : [sprint-pedagokit-ui-shell.md](sprint-pedagokit-ui-shell.md)

## Objectif

Assembler fiche et collection sur les shells PedagoKit, sans inventer de contenu.

## Fait

- [x] `BirdCard` → `CollectionCard` (illustration, badge ordre, ProgressPill, nav SPA)
- [x] `BirdSheetPage` → `KnowledgeSheet` + `SourcedField` + `CategoryBadge` + Sources SDK
- [x] Champs vides / `undocumented` → « Non documenté »
- [x] Points de cours : texte dé-markdowné pour `CoursePointsList` (italiques SDK à venir)

## Suite

- [x] Brancher `cli` sur `scripts/lib/fiche-parse.mjs` — voir [sprint-pedagokit-cli-fiches.md](sprint-pedagokit-cli-fiches.md)
- [ ] Italiques / gras dans `CoursePointsList` côté PedagoKit
