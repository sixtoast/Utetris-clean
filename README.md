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

**Repository migration:** The clean repository contains a verified port of 152 files from legacy `sixtoast/UTetris` commit `ec10b90b13c5505a7a1b2b0cd3423c4bc692c4b2`. The seven original incoming images were preserved byte-for-byte. The complete historical session log is now included at [docs/SESSION_LOG.md](docs/SESSION_LOG.md), preserved byte-for-byte from the legacy repository. The old repository remains untouched as a fallback; its branch history and open PRs have not been copied.

**Current implementation:** The port includes the deterministic simulation core, Sprint browser client, keyboard/touch input, profile and progress, replay capture/import/playback, practice drills, Cheese Race formats, replay analysis, fixtures and tests. These are transferred source files, not a claim that the new repository has been validated.

**Validation:** The CircleCI configuration is present, but no checks are currently reported for the new repository. Tests, build and browser E2E have not yet been run against the clean repository. Manual desktop and physical iPhone/mobile Safari validation remain outstanding.

**Next product priority:** finish and validate downstack coaching using sustained Cheese runs and replay evidence. It is not complete and must not be described as an optimal-route solver or validated skill grade. Do not move the training roadmap on to finesse until downstack has a defensible completion standard.

**Deployment:** No deployment has been made from the clean repository. Do not deploy or enable production auto-deployment without explicit approval.

## Working principles

1. Correctness before feature count: rulesets must be explicit, versioned and tested.
2. The game/simulation domain must not depend on a particular UI framework.
3. Learning and solo competition share trustworthy event, replay and statistics foundations.
4. Distinguish legal moves, efficient moves, strategic recommendations and engine-optimal moves.
5. Build for accessibility, privacy, fair play and maintainability from the start.
6. Core gameplay and learning must not depend on paid AI services.
7. Preserve original media, source files, attribution and licence records; never overwrite an original asset as routine cleanup.
