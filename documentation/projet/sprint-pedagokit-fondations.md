# Sprint — PedagoKit fondations (Phase 1)

**Branche OrnithoDex** : `feature/pedagokit-convergence` → PR vers `develop`  
**Branche Hypologie** : `feature/pedagokit-convergence` → PR vers `develop`  
**Dépôt d’implémentation** : `C:\Local\Travail\Web\PedagoKit` (`naanouff/PedagoKit`) — à créer  
**Dates** : 2026-12-07  
**Réf.** : [plan-pedagokit-convergence.md](plan-pedagokit-convergence.md)

## Objectif

Créer le dépôt **PedagoKit**, figer les **tokens éditoriaux** et un **playground** Mobile / iPad / Print pour valider la nouvelle identité **avant** toute migration d’OrnithoDex ou d’Hypologie.

## Périmètre

| # | Tâche | Lieu | DoD |
|---|--------|------|-----|
| 1 | Consigner plan + sprint + journal dans OrnithoDex et Hypologie | Docs (ce sprint) | Liens README OK ; branches `feature/pedagokit-convergence` |
| 2 | Scaffold `PedagoKit` (Vite, TS strict, Tailwind v4, Vitest, Gitflow `main`/`develop`, Actions CI + artefact `.tgz` sur release) | Nouveau dépôt | `npm test` + `npm run build` verts |
| 3 | Implémenter `@pedagokit/sdk/tokens.css` + `tailwind.css` (palette éditoriale, typo Plus Jakarta Sans + Source Sans 3, `--pk-tap: 48px`, print A4) | PedagoKit | Tokens documentés + importables |
| 4 | Monter `apps/playground` — planche composants / tokens sur 3 viewports : Mobile `390×844`, iPad paysage `1180×820`, Print A4 | PedagoKit | Ouverture navigateur ; bascule viewports |
| 5 | Règles Cursor skeleton `rules/` (`pedagokit-design`, `pedagokit-pedagogie`, `pedagokit-tdd`) | PedagoKit | Fichiers présents ; pointeurs vers invariants OrnithoDex / Hypologie |
| 6 | Validation visuelle explicite de la charte éditoriale | PedagoKit | OK écrit (journal / issue) → débloquer Phase 2 |

## Hors sprint

- Extraction `core` / `ui` / `cli` (Phase 2)
- Migration Hypologie ou OrnithoDex (Phases 3–4)
- Remplacement de `maquette.css` / `design.md` dans OrnithoDex
- Release `v0.1.0` (fin Phase 2)

## Checklist d’exécution

- [x] Plan consigné ([plan-pedagokit-convergence.md](plan-pedagokit-convergence.md))
- [x] Branche `feature/pedagokit-convergence` depuis `develop` (OrnithoDex)
- [x] Miroir docs + branche Hypologie
- [x] Dépôt PedagoKit créé + CI (`C:\Local\Travail\Web\PedagoKit`)
- [x] Tokens éditoriaux
- [x] Playground 3 viewports
- [x] Règles Cursor `rules/`
- [ ] Validation visuelle → ouverture Phase 2
- [ ] PR docs OrnithoDex / Hypologie vers `develop`
- [ ] Remote GitHub `naanouff/PedagoKit`

## Notes

- Accent app (`--pk-accent`) : placeholder neutre dans PedagoKit ; surcharge OrnithoDex / Hypologie à la migration.
- Slots `--pk-cat-1..8` : valeurs démo dans le playground ; mapping ordres / calques aux Phases 3–4.
- Ne pas modifier le chrome productif OrnithoDex tant que le playground n’est pas validé.
