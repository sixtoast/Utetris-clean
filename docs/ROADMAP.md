## Owner direction — playable release before further solver research (2026-12-28)

The owner has not yet had a usable opportunity to play UTetris and learn from it. Increase delivery speed by prioritising an accessible, genuinely playable release candidate over further algorithm research or synthetic benchmark expansion. This is a delivery-priority change, not permission to weaken rules correctness, skip meaningful validation, merge PRs or deploy.

### Immediate release sequence

1. **Give the owner access now:** the current Vercel preview for exact branch head `e8f69144d3b9b79fde62ffd27d425f8ed70d71cb` is reported READY at https://utetris-clean-git-feat-visual-first-replay-review-sixtoast1.vercel.app . It is a preview, not production, and still needs owner/device play-through.
2. **Close the core play loop:** verify launch, start, keyboard and touch controls, pause/resume, restart, game-over/result actions, replay capture and retry on desktop and narrow mobile layouts. Fix only evidenced blockers.
3. **Make the first learning loop obvious:** a new player should be able to start a Sprint, understand the controls, complete or fail a run, review the result, and enter the existing beginner training without hunting through the page. Prefer reusing existing Sprint Foundations and drills.
4. **Ship a focused release candidate:** keep local progress/replays, responsive UI, accessible controls and stable deterministic gameplay. No auth, online leaderboard, bot, paid service or live multiplayer is required for this first playable release.
5. **Release only after owner approval:** inspect exact-head CI and preview behaviour, then ask explicitly before any production deployment. Vercel preview is currently available; the daily deployment limit has previously blocked additional deployments, so do not trigger unnecessary rebuilds. Cloudflare remains the approved fallback if Vercel blocks a future authorised deployment.

### Work deliberately paused

Pause new downstack search algorithms, additional synthetic solver benchmarks and nonessential research instrumentation until the owner can play and use the existing learning loop. Preserve current research and keep correctness fixes only when they directly affect player-facing coaching. Downstack completion remains a separate quality gate before advancing the curriculum to finesse/lookahead/T-spins/openers; it must not block core Sprint play, beginner onboarding or the first usable release.

**Definition of the next milestone:** the owner can open the preview on their phone or laptop, start and play a complete Sprint with the intended controls, see a reliable result, and enter at least one guided beginner learning activity. Physical iPhone Safari verification must be reported separately from responsive Chromium coverage.

---

## Workstream balance — owner direction, 2026-12-24

Downstack remains an important training priority, but it must not monopolise development. Continue closing the existing downstack acceptance gaps (real varied-run evidence, replay fidelity, route-coaching review and exact-head validation) without endlessly expanding synthetic solver fixtures or search depth. In parallel, keep improving the complete 40-line Sprint experience and general gameplay reliability. Do not advance to finesse until the documented downstack completion standard is met, but do not block unrelated Sprint, replay, profile, accessibility or solo-play improvements while that evidence is being gathered.

**Next implementation emphasis:** complete a focused Sprint experience audit (start/restart/pause/resume, timer and result correctness, keyboard/touch controls, focus/accessibility, replay capture/review, responsive layouts and personal-best integrity), fix evidenced gaps, then evaluate the next solo-play milestone. Bot opponents remain approved as offline single-user play; live human multiplayer remains out of scope. No paid services or deployment.

# UTetris Roadmap

The ambition is a complete, polished learning and solo-competition platform. Delivery is staged so each release is useful and production-minded, while its foundations support the long-term vision. This is not a plan to build a disposable MVP.

**Product scope:** UTetris has no live human-versus-human multiplayer, matchmaking, lobbies, networked real-time sessions or multiplayer tournaments. The owner has approved researching future multiplayer-style rulesets played against computer-controlled bots; these remain offline/single-user experiences and require no live multiplayer infrastructure. Asynchronous solo leaderboards remain in scope under [ADR-0003](DECISIONS/ADR-0003-asynchronous-solo-leaderboards.md). See [Bot-Opponent Modes Plan](BOT_OPPONENT_MODES_PLAN.md).


## Current delivery checkpoint — 2026-12-24

- **Repository:** the clean `sixtoast/Utetris-clean` repository contains a verified 152-file port from legacy `sixtoast/UTetris` main commit `ec10b90b13c5505a7a1b2b0cd3423c4bc692c4b2`. All transferred file blob SHAs match; seven original images were preserved. The old repository remains untouched as a fallback.
- **Implementation present:** deterministic simulation, Sprint browser client, keyboard/touch controls, profile/progress, replay capture/import/playback/analysis, practice drills, prepared scenarios, Cheese Race 10L/18L/100L, fixtures and tests.
- **Interactive coaching direction:** PR #10 adds a move-by-move replay review with selectable placements, deterministic board seeking, factual coaching labels, sampled position comparisons, a one-placement retry that verifies the player's landing against the original replay, and Previous/Next navigation across measured key moments, including Cheese-specific replay-derived direct-clear, setup, recovery and blocked-opening witnesses. The full design and limitations are in [REPLAY_GAME_REVIEW.md](REPLAY_GAME_REVIEW.md). The comparison snapshot passed exact-source pipeline [3244443066](https://gitlab.com/six-group5701852/utetris/-/pipelines/3244443066). The retry increment's pipeline [3244499666](https://gitlab.com/six-group5701852/utetris/-/pipelines/3244499666) was rejected before runner startup because GitLab CI quota was exhausted. A fresh Vercel preview was blocked by the free daily deployment limit. This does not replace the higher-priority downstack completion work. The retry and key-moment navigation changes remain unvalidated because the free GitLab CI quota is exhausted.
- **Validation:** PR #1 passed source-matched GitLab Beta pipeline [3243672060](https://gitlab.com/six-group5701852/utetris/-/pipelines/3243672060): 519 simulation tests, web-input tests, production build and 54/54 Chromium Playwright E2E tests. Its final documentation update also passed [3243688950](https://gitlab.com/six-group5701852/utetris/-/pipelines/3243688950). PR #2 passed source-matched pipeline [3243790304](https://gitlab.com/six-group5701852/utetris/-/pipelines/3243790304): 519 simulation tests, 58 web tests, production build and 54/54 Chromium E2E tests; all 11 changed PR files matched the merged GitHub head byte-for-byte. No local tests were run. Physical iPhone/mobile Safari validation remains outstanding.
- **Downstack search increment (2026-12-24):** PR #10 now contains a bounded simulation-core prototype for searching up to five known pieces, preserving garbage provenance and optionally applying exact 100L refill state. It collects multiple distinct first-clear route witnesses and compares placements, line/garbage clears, remaining openings, occupied cells above surviving openings and peak/final stack metrics. These are descriptive comparisons, not proof of optimality. A simulation-core residue trace now follows player-built cells above original holes through line clears and 100L refill, but does not yet prove counterfactual extra-piece cost. Sampled Cheese replay review now surfaces bounded four-/five-piece witnesses with post-lock board snapshots when shorter routes are unavailable; exact 100L replay fixtures and varied-run evaluation remain outstanding. Regression tests are authored but not executed; this increment is not yet validated.
- **Current training priority:** finish downstack coaching through sustained Cheese practice and replay evidence. The next analysis scope is specified in [DOWNSTACK_ANALYSIS_PLAN.md](DOWNSTACK_ANALYSIS_PLAN.md): bounded up-to-five-piece queue search, actual residue cost above future holes, temporary-upstack/dirty-route comparisons, board-stepped route review, and separate 10L/18L/100L validation with a fair Blockfish benchmark subset. The bounded five-piece simulation-core prototype is now implemented on PR #10, but counterfactual extra-placement costs, replay coach integration and varied-run evaluation remain outstanding. PR #2 added replay-level next-practice focus, replay-derived one-to-three-piece practice from exact replay positions, and concrete input-path examples; it was squash-merged at `e79ca5b1c5b86d5705ab0261be0955fe87f465ae` and passed source-matched GitLab pipeline [3243790304](https://gitlab.com/six-group5701852/utetris/-/pipelines/3243790304). Current route analysis is bounded and untimed, not a validated grade or optimal-route solver. PR #4 merged exact-position attempt history and a cautious repeat prompt at `c4414f0c3fb3bc705b646d58c49defd159e57d55`. PR #6 added ruleset-, ruleset-version- and randomiser-version-aware challenge identity plus in-practice history feedback, and was squash-merged at `f7d72fab96776c4b72f03ff31a2de8c7aa585b29`. Source-matched GitLab Beta pipeline [3244073724](https://gitlab.com/six-group5701852/utetris/-/pipelines/3244073724) passed: 519 simulation tests, 65 web tests, production build and 54/54 Chromium E2E tests; all five changed files matched the mirror by Git blob SHA. Attempts across different boards and queues are deliberately not pooled. PR #8 added cross-run evidence across varied Cheese patterns, separated by witness window, Cheese target (10L, 18L or 100L), garbage generator and mechanics version. It was squash-merged at `cdf8e8c18dc17d551e2154ad4843e2c4b0943136`; source-matched GitLab Beta pipeline [3244187652](https://gitlab.com/six-group5701852/utetris/-/pipelines/3244187652) passed 519 simulation tests, 64 web tests, production build and 54/54 Chromium E2E tests. A defensible completion standard is still outstanding. The next refinement adds an earliest-retained-completed result per exact position alongside attempt-weighted rates to reduce retry bias. Validate the player journey and do not advance to finesse until downstack has a defensible, validated completion standard.
- **Legacy work:** the focused worker changes from old PR #268 and the consolidated prepared-training stack from old PRs #213–#217 are ported into clean PR #1. The port adds two deterministic lessons, replayable solutions, progressive hints and visual replay-placement comparisons. Replay-position jumping (#262) and original-garbage opening-change feedback (#267) were already present in the clean baseline. PR #1 was squash-merged into `main` at `9177af15045eb129db71729165e2845b7f88e852` after full GitLab CI validation; this training work does not mean downstack coaching is complete.
- **Release control:** no deployment has been made from the clean repository. Do not deploy or enable production auto-deployment without explicit owner approval.
- **Working method:** keep one active feature branch wherever possible; finish and integrate coherent player-facing changes before starting another.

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

## Replay review and coaching foundation

The replay review experience is being built as a visual analysis workspace rather than static advice tiles. The first increment includes a deterministic replay board, selectable piece-lock history, evidence-based coach explanations, selected-position comparisons against bounded geometric alternatives and a one-placement retry from the exact pre-lock state. See [Replay Game Review](REPLAY_GAME_REVIEW.md) for the current implementation, evidence limits and progression plan. Key-moment navigation and run-level progress graphs remain future work and must be grounded in validated replay evidence.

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
