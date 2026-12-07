# Plan — Convergence Design System & SDK PedagoKit

Document de référence consigné le **2026-12-07**. Complète le [plan projet V1](plan.md) et [architecture.md](architecture.md). Toute évolution majeure → ce fichier + entrée [journal](../journal/).

Miroir Hypologie : dépôt `naanouff/hypologie` — `documentation/plan-pedagokit-convergence.md` (local : `C:\Local\Travail\Web\CoursHypologie\documentation\`).

## Vue d’ensemble

Faire converger **OrnithoDex** (`naanouff/OrnithoDex`) et **CoursHypologie** (`naanouff/hypologie`) autour d’un socle technique, ergonomique et visuel unique, **sans fusionner les contenus métiers** ni les dépôts applicatifs.

Trois dépôts Git séparés :

| Dépôt | Rôle |
|-------|------|
| **`PedagoKit`** (`C:\Local\Travail\Web\PedagoKit`, `naanouff/PedagoKit`) | Design System éditorial + SDK pédagogique + playground |
| **OrnithoDex** | Données ornithologiques (fiches MD, médias, `WildRangeMap`) + assemblage des vues PedagoKit |
| **CoursHypologie** | Données anatomie équine (JSON, fonds, cours) + assemblage des vues PedagoKit |

Décisions figées (2026-12-07) :

- **Identité visuelle** : nouvelle charte commune — **éditorial épuré haute lisibilité** (remplace DA ludique OrnithoDex et DA parchemin Hypologie).
- **Distribution** : 3ᵉ dépôt versionné sur Git ; consommation via tarball GitHub Release / URL versionnée (compatible `npm ci` Vercel + Actions).

## Architecture cible

```mermaid
flowchart TB
  subgraph pedagoRepo [Repo PedagoKit]
    tokens["tokens.css + tailwind.css"]
    core["core — Sources, Progression, QCM, Schemas"]
    ui["ui — Shells, Fiche, Quiz, SchemaViewer"]
    cli["cli — Parser MD, Validation"]
    playground["apps/playground"]
    tokens --> ui
    core --> ui
    tokens --> playground
    ui --> playground
  end

  subgraph ornithoRepo [Repo OrnithoDex]
    ornithoData["Fiches MD, Medias, WildRangeMap"]
    ornithoApp["App OrnithoDex"]
    ornithoData --> ornithoApp
  end

  subgraph hypoRepo [Repo CoursHypologie]
    hypoData["Schemas JSON, Fonds, Cours"]
    hypoApp["App Hypologie"]
    hypoData --> hypoApp
  end

  cli -->|"Build data"| ornithoData
  tokens --> ornithoApp
  core --> ornithoApp
  ui --> ornithoApp
  tokens --> hypoApp
  core --> hypoApp
  ui --> hypoApp
```

### Invariants conservés dans le SDK

- **Zéro invention biologique** — [pedagogie.md](pedagogie.md) : texte non vide ⇒ `sourceIds` ; absence ⇒ « Non documenté » ; points de cours `programme` | `sourcé` (3–5 puces).
- **TDD domaine** — Vitest `environment: "node"` sur `core` et `cli` (discipline Hypologie `documentation/qualite-developpement.md`).
- **100 % statique / hors-ligne** — `StorageLike` → `localStorage` / `sessionStorage` ; PWA et déploiement Vercel.

## Identité visuelle — Éditorial épuré

Remplace [`maquette.css`](../../src/styles/maquette.css) (Fredoka / Nunito, contours navy) et la charte Hypologie (`theme.css` Fraunces / Figtree, sage / sand).

### Tokens cibles (`@pedagokit/sdk/tokens.css`)

| Token | Valeur | Rôle |
|-------|--------|------|
| `--pk-bg` | `#F7F7F5` | Fond ivoire neutre (pas de dégradé coloré) |
| `--pk-surface` | `#FFFFFF` | Surfaces primaires |
| `--pk-surface-muted` | `#EFECE6` | Surfaces secondaires |
| `--pk-ink` | `#18181B` | Texte principal (contraste AAA) |
| `--pk-muted` | `#57534E` | Texte secondaire |
| `--pk-border` | `#E2E0D8` | Filets `1px` |
| `--pk-border-strong` | `#18181B` | Bordure active |
| `--pk-shadow-sm` | `0 1px 2px rgba(24,24,27,0.06)` | Micro-ombre |
| `--pk-ok` | `#15803D` | Succès |
| `--pk-ko` | `#B91C1C` | Erreur |
| `--pk-warn` | `#B45309` | À revoir |
| `--pk-accent` | surchargeable | Accent app (OrnithoDex / Hypologie) |
| `--pk-cat-1` … `--pk-cat-8` | slots | Ordres taxo / calques anatomie |
| `--pk-tap` | `48px` | Cible tactile min |

**Typo** : display **Plus Jakarta Sans** (ou Instrument Sans) ; corps **Source Sans 3** (italique latin, `tabular-nums`).

**Print** : fond blanc forcé, `.no-print`, gabarit A4 intégré.

## Package `@pedagokit/sdk`

Structure dépôt PedagoKit :

```
PedagoKit/
  packages/pedagokit/     # @pedagokit/sdk (subpath exports)
  apps/playground/        # catalogue visuel Mobile / iPad / Print
  rules/                  # Cursor : design, pédagogie, TDD
```

Subpaths :

| Export | Contenu |
|--------|---------|
| `@pedagokit/sdk/tokens.css` | Variables + print |
| `@pedagokit/sdk/tailwind.css` | Preset `@theme` Tailwind v4 |
| `@pedagokit/sdk/core` | Contenu sourcé, progression, QCM, schémas, browse (zéro React) |
| `@pedagokit/sdk/ui` | Composants React 19 |
| `@pedagokit/sdk/cli` | Parse / validation Markdown sourcé |

**Consommation**

- Prod / CI : tarball GitHub Release `pedagokit-sdk-X.Y.Z.tgz` dans `package.json` (intégrité lockfile).
- Dev local : alias Vite vers `../PedagoKit/packages/pedagokit/src` ou `npm link`.

### Modules core (extraction)

| Module | Source principale |
|--------|-------------------|
| `content` | [`src/types/bird.ts`](../../src/types/bird.ts), [`src/lib/text.tsx`](../../src/lib/text.tsx) |
| `progress` | Hypologie `features/progress/progress.ts` |
| `quiz` | [`src/lib/quiz.ts`](../../src/lib/quiz.ts) + `quizSessionReducer` (nouveau) |
| `schema` | Hypologie `labelLayout.ts` + `exerciseMachine.ts` |
| `browse` | [`src/lib/browse.ts`](../../src/lib/browse.ts) |

### Modules UI (composants partagés)

`AppShell`, `EditorialHero`, `useHorizontalSwipe`, `Button`, `Chip`, `SegmentedControl`, `CategoryBadge`, `ProgressPill`, `SearchFilterBar`, `CollectionCard`, `KnowledgeSheet`, `SourcedField`, `CoursePointsList`, `SourcesBlock`, `ArticleSection`, `QuizView`, `InteractiveSchema`, `BilanSheet`, `PrintDocument`, `PrintSchemaFrame`.

Métier OrnithoDex **hors** SDK : `BirdImage` (focus), `WildRangeMap`, pipeline médias Xeno-canto / Commons.

### CLI

Parseurs génériques depuis [`scripts/lib/fiche-parse.mjs`](../../scripts/lib/fiche-parse.mjs). Heuristiques ornitho (`PLACE_MARKERS`, Xeno-canto) restent dans `OrnithoDex/scripts/`.

## Feuille de route

| Phase | Contenu | Sprint |
|-------|---------|--------|
| **1** | Init PedagoKit + tokens + playground (validation visuelle) | [sprint-pedagokit-fondations.md](sprint-pedagokit-fondations.md) |
| **2** | Extraction TDD `core` / `ui` / `cli` → release `v0.1.0` | Sprint suivant |
| **3** | Migration pilote **CoursHypologie** | Sprint Hypologie |
| **4** | Migration **OrnithoDex** (tokens, pages, progression, `design.md`, règles Cursor) | Sprint OrnithoDex |

### Phase 4 — impacts OrnithoDex (rappel)

1. Dépendance `@pedagokit/sdk` + Vitest.
2. Remplacer `maquette.css` par tokens PedagoKit + `--pk-cat-*` pour les 5 ordres.
3. Pages → `AppShell`, `CollectionCard`, `KnowledgeSheet`, `CoursePointsList`, `SourcesBlock`, `QuizView`.
4. Progression unifiée (`Acquis` / `À revoir` par espèce) + `cli` pour le build fiches.
5. Mettre à jour [design.md](design.md) et [`.cursor/rules/agent-design.mdc`](../../.cursor/rules/agent-design.mdc) ; **garder** [`ingenieur-pedagogue.mdc`](../../.cursor/rules/ingenieur-pedagogue.mdc).

## Hors périmètre

- Fusion des repos applicatifs ou monorepo unique.
- Invention de contenu biologique « pour la démo ».
- Publication npm publique obligatoire dès v0.1 (tarball Release suffit).

## Critères de done (plan global)

- [ ] Dépôt PedagoKit + playground validé (Phase 1)
- [ ] `@pedagokit/sdk` v0.1.0 + tests verts (Phase 2)
- [ ] Hypologie consomme le SDK (Phase 3)
- [ ] OrnithoDex consomme le SDK + docs / règles design mises à jour (Phase 4)
- [ ] Contenu métier inchangé (zéro invention) ; sources toujours visibles

## Documents liés

| Document | Rôle |
|----------|------|
| [sprint-pedagokit-fondations.md](sprint-pedagokit-fondations.md) | Sprint Phase 1 |
| [design.md](design.md) | Charte actuelle (à remplacer Phase 4) |
| [pedagogie.md](pedagogie.md) | Invariants pédagogiques |
| [architecture.md](architecture.md) | Stack / déploiement |
| [conventions.md](conventions.md) | Gitflow |
| [plan.md](plan.md) | Feuille de route V1 |
