# UTetris

A premium, multi-platform learning and single-player competition platform for modern competitive falling-block games.

UTetris aims to bring the depth and progression of a chess-learning platform to competitive Tetris: structured learning, deliberate practice, analysis, solo challenges, asynchronous leaderboards and (later) adaptive solo opponents.

## Confirmed product direction

- **Equal pillars:** learning and solo competitive play.
- **Long-term ambition:** build the complete product properly, delivered in coherent stages.
- **Experience:** polished, premium gaming presentation without compromising clarity, accessibility or low-latency play.
- **Platforms:** web and native iPhone app.
- **Initial constraint:** R0 budget. Prefer free tiers, open standards and local development. Paid APIs, services or subscriptions require explicit approval.
- **Regional considerations:** UK English spelling, ZAR support if monetisation is introduced, and measured South African latency/hosting decisions.
- **Competition model:** solo play with personal bests and asynchronous, opt-in rankings. No live multiplayer.

## Documentation

| Document | Purpose |
|---|---|
| [Product requirements](docs/PRODUCT_REQUIREMENTS.md) | Product scope, users, journeys, requirements and acceptance principles |
| [Product vision and stakeholder brief](docs/PRODUCT_VISION_AND_STAKEHOLDER_BRIEF.md) | Expanded owner-provided vision, personas, feature inventory and validation flags |
| [Architecture](docs/ARCHITECTURE.md) | System boundaries, candidate components, data flow and open decisions |
| [Architecture evaluation](docs/ARCHITECTURE_EVALUATION.md) | Evidence-backed technology comparison, free-tier constraints and project cost |
| [Roadmap](docs/ROADMAP.md) | Dependency-aware delivery plan for the full product |
| [Research register](docs/RESEARCH_REGISTER.md) | Evidence standards, disputed claims and source tracking |
| [Cheese Race research and design](docs/CHEESE_RACE_RESEARCH_AND_DESIGN.md) | Source-backed Cheese Race practice findings and the explicitly UTetris-specific 100L refill rules |
| [100L post-merge validation update](docs/100L_CHEESE_RACE_VALIDATION_UPDATE.md) | Final CircleCI results, deployment controls and remaining acceptance |
| [ADR-0001: Product direction](docs/DECISIONS/ADR-0001-product-direction.md) | Original product direction and architectural guardrails |
| [ADR-0002: Single-player website](docs/DECISIONS/ADR-0002-single-player-website-scope.md) | Owner-approved exclusion of live multiplayer |
| [ADR-0003: Asynchronous solo leaderboards](docs/DECISIONS/ADR-0003-asynchronous-solo-leaderboards.md) | Ranking scope, score validation, privacy and release gates |
| [ADR-0004: Initial solo ruleset](docs/DECISIONS/ADR-0004-initial-solo-ruleset.md) | Selection of the first 40-line Sprint-style engine target |
| [40-line Sprint ruleset v0.1](docs/RULESET_40L_SPRINT_V0_1.md) | Versioned gameplay contract for the first 40-line Sprint target |
| [Conformance test plan](docs/CONFORMANCE_TEST_PLAN.md) | Determinism, gameplay and cross-runtime test inventory |
| [Golden ruleset fixtures](docs/fixtures/sprint40-v0.1.json) | Fixed-seed PRNG/bag vectors and rotation masks |
| [Reference vector generator](tools/reference/sprint40_vectors.py) | Independent, standard-library Python fixture generator |
| [Media asset register](docs/MEDIA_ASSET_REGISTER.md) | Asset inventory, attribution, licence and preservation controls |
| [Project state](docs/PROJECT_STATE.md) | Current status, active work, open questions and recovery instructions |
| [Task backlog](docs/TASKS.md) | Tracked tasks, priorities, dependencies and acceptance criteria |
| [Continuity protocol](docs/CONTINUITY_PROTOCOL.md) | Rules for preserving work across context resets |
| [Session log](docs/SESSION_LOG.md) | Complete dated development history and handovers |

## Current status — 2026-12-24

**Repository migration:** The clean repository contains the verified 152-file source snapshot from legacy `sixtoast/UTetris` commit `ec10b90b13c5505a7a1b2b0cd3423c4bc692c4b2`. The original seven incoming images are preserved byte-for-byte. All legacy documentation paths are now present, including `docs/SESSION_LOG.md`, whose Git blob SHA matches the original exactly. The original repository remains untouched as a fallback; its branch history was not recreated.

**Implemented player experience:** Deterministic Sprint 40 simulation and browser play; keyboard/touch controls, pause/resume and local profile/progress; replay capture, export/import, deterministic playback and analysis; focused practice drills and prepared scenarios; Cheese Race 10L/18L/100L; replay-derived downstack observations from real Cheese positions; original-garbage provenance, concrete route guidance and exact-position practice history.

**Merged learning milestones:** [PR #1](https://github.com/sixtoast/Utetris-clean/pull/1) added the off-thread Cheese worker and prepared lessons; [PR #2](https://github.com/sixtoast/Utetris-clean/pull/2) added replay-derived downstack coaching and route guidance; [PR #4](https://github.com/sixtoast/Utetris-clean/pull/4) added exact-position history and cautious repeat guidance; [PR #6](https://github.com/sixtoast/Utetris-clean/pull/6) added ruleset/randomiser-versioned challenge identity and in-practice feedback. These are merged. Their source-matched GitLab Beta pipelines passed; see [project state](docs/PROJECT_STATE.md) for exact commits and results.

**Current training priority:** finish downstack coaching using sustained Cheese runs and replay evidence. [PR #8](https://github.com/sixtoast/Utetris-clean/pull/8) adds descriptive cross-run samples separated by target length (10L/18L/100L), witness window, Cheese garbage generator and mechanics version. It reports attempt-weighted pass rates alongside distinct seed/position counts. It is not a skill rating, optimal-route solver or completion standard. PR #8 was squash-merged at `cdf8e8c18dc17d551e2154ad4843e2c4b0943136`; source-matched GitLab Beta pipeline [3244187652](https://gitlab.com/six-group5701852/utetris/-/pipelines/3244187652) passed 519 simulation tests, 64 web tests, the production build and 54/54 Chromium E2E tests. Do not move to finesse until downstack has a defensible, validated completion standard.

**Validation:** PR #8's source-matched GitLab Beta pipeline [3244187652](https://gitlab.com/six-group5701852/utetris/-/pipelines/3244187652) passed 519 simulation tests, 64 web tests, the production build and 54/54 Chromium E2E tests. The final clean run [3244199071](https://gitlab.com/six-group5701852/utetris/-/pipelines/3244199071) also passed 54/54 after temporary diagnostics were removed. The feature is merged at `cdf8e8c18dc17d551e2154ad4843e2c4b0943136`. Manual desktop journey validation and physical iPhone/mobile Safari testing remain outstanding; no deployment is claimed.

**Deployment:** No deployment has been made from the clean repository. Do not deploy or enable production auto-deployment without explicit owner approval.

## Working principles

1. Correctness before feature count: rulesets must be explicit, versioned and tested.
2. The game/simulation domain must not depend on a particular UI framework.
3. Learning and solo competition share trustworthy event, replay and statistics foundations.
4. Distinguish legal moves, efficient moves, strategic recommendations and engine-optimal moves.
5. Build for accessibility, privacy, fair play and maintainability from the start.
6. Core gameplay and learning must not depend on paid AI services.
7. Preserve original media, source files, attribution and licence records; never overwrite an original asset as routine cleanup.
