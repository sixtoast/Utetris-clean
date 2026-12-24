# UTetris Roadmap

The ambition is a complete, polished learning and solo-competition platform. Delivery is staged so each release is useful and production-minded, while its foundations support the long-term vision. This is not a plan to build a disposable MVP.

**Product scope:** UTetris has no live human-versus-human multiplayer, matchmaking, lobbies, networked real-time sessions or multiplayer tournaments. The owner has approved researching future multiplayer-style rulesets played against computer-controlled bots; these remain offline/single-user experiences and require no live multiplayer infrastructure. Asynchronous solo leaderboards remain in scope under [ADR-0003](DECISIONS/ADR-0003-asynchronous-solo-leaderboards.md). See [Bot-Opponent Modes Plan](BOT_OPPONENT_MODES_PLAN.md).


## Current delivery checkpoint — 2026-12-23

- **Merged and implemented:** browser Sprint 40, keyboard/touch controls, pause/resume, local profile/progress, replay capture/export/import/playback, replay-verified live-run analytics, eight replay-backed drill categories, focused HOLD/rotation practice, bounded comparable practice history, replay-derived stacking/downstack observations, live multi-piece Cheese routes, clean-stacking replay review, prepared simulation starts and versioned prepared-position replays.
- **Cheese Race formats:** 10L, 18L and deterministic 100L are merged. The 100L format uses a bounded 10×40 board, queued garbage refill, original-garbage provenance and versioned replay support. 10L remains the default. See [Cheese Race research and design](CHEESE_RACE_RESEARCH_AND_DESIGN.md) for source-backed rationale and explicit UTetris rules; exact Jstris refill parity is not claimed.
- **Latest main commit:** PR #257 merged as `4455beb4bea3840b34a6e9685b58d80f18137ce9`. CircleCI `test` and `browser-e2e` both passed on this exact merge commit. Vercel is blocked by its free daily deployment rate limit.
- **Deployment control:** Cloudflare Pages unexpectedly auto-deployed this merge to production at https://80182934.utetris.pages.dev. Production auto-deploy has since been disabled; preview deployments remain enabled. No rollback was performed. Do not deploy or re-enable production auto-deploy without explicit owner approval.
- **Training guardrails:** use actual piece sequences, garbage patterns and replay evidence. A board puzzle can support recognition but cannot replace continuous race practice. Do not label geometric routes as timed-executable or optimal without a validated timing-aware model.
- **Practice evidence:** local history is bounded and comparable summaries isolate exact exercise/scenario/version. These are repeatability observations, not calibrated skill ratings.
- **Acceptance still outstanding:** manual desktop journey validation and physical iPhone/mobile Safari/touch ergonomics. Automated browser checks and a successful static deployment do not establish real-device usability.
- **Scope:** no live human multiplayer. Offline bots remain an approved future direction, not the immediate priority. Preserve the R0 constraint and do not add paid services or deploy without explicit approval.

## Stage 0 — Product and technical validation
- Consolidate the product brief, personas, journeys and requirements.
- Complete source-backed research and resolve/label disputed mechanics.
- Inspect repository history, dependencies, build and deployment constraints.
- Define the first versioned solo ruleset and conformance fixtures (UT-002).
- Compare client/game engines and backend options for accounts, content, progress, solo score validation and replay storage, including R0 limits and South African latency.
- Prototype deterministic simulation, replay and cross-platform input.
- Test onboarding and lesson language with beginners and improving players.

**Exit:** reviewed PRD, architecture decisions, verified mechanics register, tested technical spike and risk register.

## Stage 1 — Shared game foundation
- Versioned ruleset and input-profile schema.
- Deterministic game core and conformance test vectors for `utetris.sprint40@0.1.0`.
- Board renderer, input abstraction and responsive solo play surface.
- Replay/event format and deterministic playback.
- Keyboard and touch control profiles.
- CI, linting, type checks, automated tests and documented development setup.

**Exit:** supported clients reproduce the same test vectors and replay results.

## Stage 2 — Learning and training foundation
- Authentication/profile and privacy model.
- Skill graph and versioned content model, using the [Player Skill Model and Evidence Framework](PLAYER_SKILL_MODEL.md) as the product/measurement reference.
- Lesson player, glossary and interactive examples.
- Drill engine and attempt recording.
- Foundational lessons/drills: controls, clean stacking, finesse, queue reading and downstacking.
- Practical assessments, mastery evidence and progress dashboard.

**Exit:** a beginner can learn, practise and demonstrate progress with validated feedback.

## Stage 3 — Solo play, profiles and replay analysis
- Supported solo modes selected from researched formats, subject to ruleset definition. The research-backed candidate inventory includes Marathon, Ultra, Master, Chill Marathon, Journey/stage playlists, All Clear, Combo, Target, Countdown, Purify and Mystery; see [the Future Game Modes Research and Plan](GAME_MODES_PLAN.md). These remain deferred until the first solo experience and shared ruleset/replay foundations are solid.
- Personal bests and session metrics with documented formulas.
- Replay viewer, storage and verified import/export.
- Analysis findings with confidence, assumptions and user correction.
- Recommendations linked to targeted drills.
- Profile statistics and asynchronous global leaderboards for supported solo modes.
- Opt-in public display handles and strict separation of public ranking data from private account details.
- Per-board compatibility keys, transparent ranking/tie-break rules and asynchronous time-limited challenges.
- Authoritative replay validation, duplicate-submission protection, rate limits and a human review path before ranked launch.

**Exit:** a player can improve against personal bests, inspect evidence-backed replay feedback and optionally publish a validated result to a fair, compatible solo leaderboard. Ranked boards launch only after integrity, privacy and abuse-handling gates pass; they must not block the first playable solo mode.

## Stage 4 — Solo bots and advanced coaching
- Optional bot harness and benchmark suite.
- Difficulty profiles from simple heuristic to advanced search/learning.
- Human-practical versus engine-optimal explanation modes.
- Bot-vs-solo-player evaluation only; no live PvP.
- Optional adaptive coaching with transparent evidence and uncertainty.

**Exit:** optional solo bot difficulty is calibrated against human cohorts and coaching is tested for correctness/usefulness.

## Stage 5 — Learning community and creator tools
- Shareable puzzles, lessons and replay annotations.
- Puzzle authoring and validation.
- Optional profiles and learning-content discovery.
- Public user-generated content only with moderation, reporting and blocking operational.

**Exit:** public user-generated content can be moderated sustainably. This stage does not include multiplayer gameplay.

## Stage 6 — Native iPhone, offline and expansion

The iPhone client is a first-class target and its technical constraints must be tested from Stage 0, not left until the end. Complete its product surface as shared foundations mature:
- native iPhone experience and account sync;
- offline lessons/drills and idempotent sync;
- real-device touch/accessibility testing;
- TestFlight/App Store release readiness;
- additional locales and rulesets after demand and validation;
- ZAR-ready store/cosmetics only if monetisation is approved.

## Cross-cutting work throughout

- Accessibility and localisation.
- Privacy, security, data export/deletion and user-generated-content moderation where applicable.
- Performance, input latency and observability.
- Automated tests, CI and release notes.
- Cost monitoring, backups and provider portability.
- User testing at every meaningful product milestone.
- Media asset source preservation, attribution, licence tracking and backup.

## Release gates

Require acceptance tests, supported-device testing, ruleset/version compatibility, clear offline/error states, documented privacy/security impact and user validation. Do not advance a feature merely because it compiles.
