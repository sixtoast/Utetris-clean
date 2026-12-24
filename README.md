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
| [Session log](docs/SESSION_LOG.md) | Dated milestones and conversation handovers |
| [Continuity protocol](docs/CONTINUITY_PROTOCOL.md) | Rules for preserving work across context resets |

## Current status — 2026-12-23

**Stage:** The browser Sprint and replay-backed practice experience is implemented and actively being extended. The 10L, 18L and deterministic 100L Cheese Race formats are merged.

**Merged player-facing capabilities include:**
- Sprint 40 gameplay with keyboard and touch controls, pause/resume and local profile/progress.
- Replay capture, export/import and deterministic playback.
- Replay-verified live-run analytics and eight replay-backed drill categories.
- Focused HOLD and rotation exercises with bounded comparable practice history.
- Replay-derived stacking and downstack observations, including live multi-piece Cheese routes.
- Clean-stacking review that jumps to the replay moment before a selected hole-increasing placement.
- Validated prepared simulation starts and versioned prepared-position replay support.
- Cheese Race 10L, 18L and deterministic 100L; 10L remains the default. The 100L design and research limitations are documented in [Cheese Race research and design](docs/CHEESE_RACE_RESEARCH_AND_DESIGN.md).

**Latest main commit:** PR #257 merged as `4455beb4bea3840b34a6e9685b58d80f18137ce9`. Both CircleCI unit tests and browser E2E passed on this exact merge commit. Vercel is blocked by its free daily deployment rate limit.

**Deployment:** Cloudflare Pages deployed this commit to production at https://80182934.utetris.pages.dev. This happened automatically on merge, contrary to the project's deployment-approval constraint. Cloudflare production auto-deploy is now disabled; previews remain enabled. No rollback was performed. A later documentation-branch preview deployment succeeded, confirming preview builds remain available without re-enabling production auto-deploy.

**Acceptance still outstanding:** manual desktop journey validation and physical iPhone/mobile Safari testing. A successful deployment and automated browser checks are not production-readiness confirmation.

The replay coaching remains descriptive, not a strategic grade, timed-execution proof or claim of optimal play.

## Working principles

1. Correctness before feature count: rulesets must be explicit, versioned and tested.
2. The game/simulation domain must not depend on a particular UI framework.
3. Learning and solo competition share trustworthy event, replay and statistics foundations.
4. Distinguish legal moves, efficient moves, strategic recommendations and engine-optimal moves.
5. Build for accessibility, privacy, fair play and maintainability from the start.
6. Core gameplay and learning must not depend on paid AI services.
7. Preserve original media, source files, attribution and licence records; never overwrite an original asset as routine cleanup.
