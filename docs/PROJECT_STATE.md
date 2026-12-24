> **Authoritative checkpoint — 2026-12-24; PR #267 merge commit `b6bd50d8ddf719d7f1338cbabbd81ddd8a549ee8`.** PR #267 adds replay-derived feedback identifying previously empty columns filled in surviving original-garbage rows, tracking row movement through line clears and 100L refill. It validates board/mask consistency and cleared-row metadata. Exact PR head `e4e21625125974656bca4b558154f4b21523faec` passed CircleCI unit, CircleCI browser E2E and Vercel checks before merge. On the resulting merge commit, CircleCI unit and browser E2E are pending and Vercel has passed at the latest status query; post-merge validation is not complete.
>
> **Current player experience:** browser Sprint 40, keyboard/touch controls, pause/resume, local profile/progress, replay capture/export/import/playback, eight replay-backed drill categories, focused HOLD/rotation practice, bounded comparable history, replay-derived stacking/downstack observations, live multi-piece Cheese routes, clean-stacking replay review, prepared simulation starts/replays, Cheese Race 10L/18L/100L (10L default), direct replay jumps to sampled Cheese downstack positions, and replay review of original-garbage opening changes.
>
> **Deployment:** Cloudflare Pages production auto-deployment remains disabled. No production deployment, rollback or Vercel deployment is claimed.
>
> **Research and acceptance:** 100L is an established Cheese Race practice format. Community guidance and UTetris-specific refill rules are documented in [Cheese Race research and design](CHEESE_RACE_RESEARCH_AND_DESIGN.md). UT-012 downstack coaching remains in progress: current analysis is bounded and untimed, not a validated downstack grade, optimal-route solver or complete adaptive lesson. Successful full 100L browser completion, manual desktop journey and physical iPhone/mobile Safari validation remain outstanding.

# UTetris Project State

**Last updated:** 2026-12-24
**Canonical repository:** https://github.com/sixtoast/UTetris  
**Working branch:** `main`  
**Latest product merge:** `b6bd50d8ddf719d7f1338cbabbd81ddd8a549ee8` (PR #267). The documentation checkpoint has since advanced `main`; at the latest query on that documentation commit, CircleCI unit and browser E2E were pending and Vercel had passed. Exact PR head passed all three checks. No production deployment is claimed.
**Recent merges:** PR #251 adds validated prepared simulation starts; PR #253 adds versioned prepared-position replays; PR #254 adds the 18L Cheese Race option; PR #255 records source-backed Cheese Race research; PR #257 adds deterministic 100L Cheese Race; PR #258 records the merged 100L status and deployment safeguards; PR #262 adds replay jumps to sampled Cheese downstack positions; PR #267 adds replay feedback for filled cells in surviving original-garbage rows.
**Deployment:** PR #257 was unintentionally deployed to Cloudflare Pages production at https://80182934.utetris.pages.dev. Cloudflare production auto-deploy is now disabled; previews remain enabled. No rollback was performed. Vercel's free daily build-rate limit is exceeded.  
**Validation caveat:** post-merge CircleCI validation is not yet complete. Manual desktop journey and physical iPhone/mobile Safari acceptance remain outstanding.

## Project status

**Phase:** Stage 0 — product and technical validation.  
**Overall:** The deterministic Sprint simulation, browser client, local profile/progress, replay capture/export/import, independent 40-line golden replay and frame-by-frame replay playback controls are implemented and merged. Technology choices remain provisional beyond the current TypeScript/Vite browser prototype. See the latest checkpoint below for current validation and remaining acceptance gaps.

## Confirmed product constraints

- Learning and solo competitive play have equal priority.
- **The product has no live human multiplayer.** Live player-versus-player sessions, matchmaking, lobbies, networked real-time matches and multiplayer tournaments remain out of scope. The owner has explicitly approved research/planning for offline single-user matches against computer-controlled bots; this does not authorise multiplayer infrastructure.
- In-scope competition: solo modes, drills, puzzles, personal bests, replay analysis, score validation, asynchronous global leaderboards and time-limited solo challenges.
- Asynchronous leaderboards are secondary to personal improvement. They compare only compatible, validated runs; public ranking is opt-in and uses a user-chosen display handle.
- Ranked submissions require authoritative deterministic replay validation. Offline results remain local/personal until successfully validated online.
- Never expose private account data or precise location on public ranking surfaces. Suspicious scores may be flagged for review; weak heuristics alone must not trigger automatic punishment.
- Optional bot practice and future multiplayer-style matches against bots are approved as deferred product directions; they are not current implementation priorities. See `docs/BOT_OPPONENT_MODES_PLAN.md`.
- Web and native iPhone are first-class targets.
- Build the complete product in coherent stages; premium presentation, correctness, accessibility and responsiveness matter.
- Initial budget is R0. No paid service, subscription, API or deployment is authorised without explicit approval.
- UK English; consider ZAR and South African network conditions where relevant.
- The core simulation must be portable, deterministic, versioned and reusable by play, training, replay analysis and optional solo bots.
- Original media, source files, licences and attribution must be preserved. See `docs/MEDIA_ASSET_REGISTER.md`.

## Current repository facts

- PR #1 was squash-merged into `main` at `0a2212ce063ec644924d7b870369cd448d25b263`; PR #2 at `ecee1299d55f5518796bc62981614f524c26e50d`; PR #3 at `e75368780a211c423f6b268729b5972be9ca070c`; PR #4 at `5f84ce9a6b9feb0615ba236729dea5140e729c7b1`; PR #5 at `df61f4623d3e6965477123ae8fe38a949e219868`. Work proceeds from updated `main` on short-lived milestone branches.
- The owner has directed that coherent milestones be merged rather than allowing long-lived branches to grow substantially ahead. PRs #1–#9 have been merged. PR #8 was closed as superseded by PR #9; its original branch remains preserved.
- Core documentation includes product requirements, stakeholder brief, architecture, architecture evaluation, roadmap, research register, continuity records, ADR-0001 through ADR-0004, the 40-line ruleset specification, conformance plan and media asset register.
- The incoming media inventory contains seven original binary image files in `assets/incoming/`. A recursive Git tree inspection at commit `3f7290d41a64bbfc28697f51c2eda3dc6a2003ea` confirmed all seven files and their original names.
- The owner reports that all seven images are AI-generated and commercially usable based on Gemini guidance. This is an owner-reported understanding, not an independent legal review. Exact generator/model, creation dates, prompts, reference inputs and applicable terms remain to be recorded. All seven originals now have recorded pixel dimensions and SHA-256 checksums in the media register. Do not treat the assets as finally cleared for commercial release until provenance and third-party-content checks are complete.
- No image originals have been renamed, edited, optimised or deleted. Derivatives must be separate files.

## Current technical posture

**Accepted architectural guardrail:** one deterministic, versioned game domain core shared by web, iPhone, training, solo play and replay analysis.

**Not yet selected:** game/client framework, backend framework, database vendor, authentication provider, replay encoding and deployment topology. The owner has requested Vercel for deployment when the product reaches a deployable stage; evaluate current free-tier limits, framework compatibility, region availability and project cost before first deployment. No Vercel project or paid service has been provisioned.

**Provisional prototype recommendation:** TypeScript shared domain core + React web + React Native/Expo iPhone, with separate board-rendering/input adapters. The first TypeScript randomiser module is now implemented and passes its fixed-vector tests locally; this is early spike evidence, not acceptance of the final stack. Rust/WASM, Godot and Unity remain alternatives pending a measured technical spike.

## Active work

**Branch/merge cadence:** Keep PRs focused and short-lived. PR #22 (deterministic queue) and PR #23 (canonical simulation) are open drafts; PR #23 is stacked directly on #22. Neither is merged. The canonical run orchestrator now exists on the draft branch, but run-level tests have not executed. Merge only after exact-branch tests pass; never merge merely to reduce the ahead count.

### UT-001 — Technical architecture evaluation
In progress. Compare web/iPhone game technologies, backend and storage options, solo score validation, and measured South African latency. No multiplayer infrastructure is in scope.

### UT-002 — Initial solo ruleset and conformance tests
In progress. A TypeScript xoshiro128**/Fisher–Yates randomiser now matches all three fixed-seed output streams and ten-bag vectors in local Node 22.16 tests. The first canonical run orchestrator has been implemented on `engine/canonical-simulation`, but its tests have not yet been executed; current main contains randomiser, geometry, collision, SRS, gravity/soft-drop, lock-delay and line-clear helpers. The selected target is `utetris.sprint40@0.1.0`, specified in `docs/RULESET_40L_SPRINT_V0_1.md`. Test inventory is in `docs/CONFORMANCE_TEST_PLAN.md`. The contract is for a prototype. PRNG/seed/shuffle semantics and piece rotation masks are now frozen with checked-in fixed-seed fixtures; same-tick event order is specified. Initial SRS kick fixture definitions exist for J, L, S, T, Z and I across all eight transitions, plus 48 boundary cases and 46 stack-obstruction cases forcing kick candidate 2. The two omitted stack-only cases are T 2>R and T 2>L: every possible blocker for the earlier candidates would also overlap the initial active piece or target candidate. Spawn collision covers all seven pieces (14 cases), with four separate non-canonical out-of-bounds guard diagnostics. New fixtures cover hidden-row top-out after clear resolution (2 cases), line clears (7 cases), grounded lock timing/reset cap (4 scenario groups), hold sequences (5 cases), DAS/ARR/same-tick hard-drop handling (6 cases), and soft-drop timing/gravity behaviour (5 cases). Lock tick accounting was clarified: initial contact, successful reset and re-grounding ticks set the timer to zero and do not increment it; 120 subsequent grounded ticks expire it. All these are authored fixture definitions. Line-clear is implemented as a helper, but no full-engine integration fixture has been executed. The line-clear TypeScript test suite has not been run against a verified checkout of the merged commit. Complete deterministic replays, implementation and device benchmarks remain outstanding. A hand-derived one-tick I hard-drop/O spawn checkpoint is in `docs/fixtures/replay-traces-sprint40-v0.1.json`; it has been structurally checked against the fixed seed bag, board dimensions and active/locked-cell separation, but not executed by an engine. DAS/ARR semantics now explicitly define first repeat at key-down tick + 40, repeats every 8 ticks, release-before-repeat cancellation, and fresh DAS when falling back to the other held direction. Soft drop now specifies its first step at key-down + 12, 12-tick repeats, release cancellation and pausing (not resetting) the normal-gravity accumulator.

## Immediate next actions

1. Resolve the no-cost exact-checkout test route. The latest Actions job ended before any steps or logs were available; the 13 run-level tests are unexecuted, not failed assertions.
2. Correct the preview-count assertion and expand integration coverage for hold-spawn collision, rotation/lock-reset composition, queue bag-boundary refill and soft-drop timing through ordinary spawn.
3. Run the full Node 22 `npm test` suite on the exact stacked branch; fix all failures before merge.
4. Implement deterministic replay execution and independently derived full-run/top-out golden traces.
5. Build the first playable solo Sprint web UI on the shared simulation core, then carry the same core into the native iPhone target.
6. Continue towards lessons/drills, replay analytics/progression and asynchronous solo challenges/leaderboards; live multiplayer remains out of scope.
7. Continue UT-001 architecture/backend evaluation and 240 Hz/input-latency benchmarks without provisioning paid services.
8. Complete the remaining media provenance and third-party-content review; preserve all seven originals and create derivatives only as new files.
9. Update state and session log after every substantial milestone.

## Research produced

- `docs/ARCHITECTURE_EVALUATION.md` compares TypeScript/Expo, Rust/WASM, Godot, Unity, Supabase and Cloudflare Workers/R2 using official documentation.
- `docs/RESEARCH_REGISTER.md` records TETR.IO/Jstris solo mode evidence and current mechanics references.
- `docs/RULESET_40L_SPRINT_V0_1.md` defines the prototype ruleset, including chosen timings, PRNG, tick order and standard SRS kick tables.
- `docs/fixtures/sprint40-v0.1.json` stores two fixed-seed PRNG streams, ten bags per seed and all piece rotation masks; `tools/reference/sprint40_vectors.py` is the independent generator.
- The PRNG and bag vectors were independently recomputed and matched during this checkpoint.
- The Tetris Guideline itself is not available as a complete current official public specification. Our ruleset is UTetris-authored and must not be described as certified or exactly compatible with another game.
- The 240 Hz tick rate and fixed handling values are UTetris design choices that require device validation.

## Open questions

- Does the 240 Hz simulation and input pipeline perform reliably on the actual iPhone target?
- Are fixed DAS/ARR/soft-drop values fair and usable across keyboard and touch?
- Which PRNG/seed encoding is the best maintainable deterministic choice for TypeScript and native runtime?
- Is TypeScript sufficient for deterministic replay and input responsiveness across browser and native iPhone?
- Which backend has a viable free development path and acceptable South African latency for accounts, progress, replay storage and score validation?
- Which replay/event representation best supports deterministic playback, migration and analysis?
- What Mac/iPhone hardware and minimum iOS version are available?
- What precise tie-break and seasonal/event policies should each leaderboard use? Resolve before ranked release, not before the first playable solo mode.

## Recent implementation checkpoint

- New branch `spike/typescript-sim-core` was created from the merged `main` commit.
- Added a dependency-free TypeScript xoshiro128** randomiser, rejection-based bounded sampling and Fisher–Yates 7-bag generator.
- Added nine Node built-in tests covering all three PRNG streams, all thirty golden bags, seed validation, and invalid sampling bounds. These passed locally on Node v22.16.0 using Node's experimental TypeScript type stripping.
- A GitHub Actions run was created but failed before reporting any job steps; no successful remote CI result is claimed. The workflow/runner issue must be diagnosed before treating CI as green.
- No game engine, UI, backend, paid service or deployment has been added.

## Recent lock-delay checkpoint

- Implemented grounded lock-delay state with 120-tick expiry, 15 successful grounded-to-grounded move/rotation resets, failed-action neutrality, and off-ledge suspension/re-grounding.
- Reset and re-grounding ticks start at zero and do not count; the 120th subsequent grounded tick locks.
- No-op actions and piece-type changes cannot consume lock resets.
- Local Node v22.16.0 run reports 38 passed, 0 failed in the working checkout reconstruction, including all four lock-delay scenario groups and the 15/16 reset boundary.

## Recent drop-timing checkpoint

- Added a pure tick-driven gravity/soft-drop phase with a 240-tick normal gravity interval, 12-tick soft-drop interval, fresh interval on key-down, cancellation on key-up, and normal-gravity accumulator pause/resume.
- A blocked soft-drop step leaves the piece unchanged and does not touch lock-delay state.
- A blocked normal-gravity attempt now retains a due interval at 239 ticks and retries on the next tick; this is an explicit new v0.1 contract choice so leaving support does not discard already elapsed gravity time.
- The local Node suite reports 31 passed, 0 failed, including five soft-drop cases and two gravity cases. GitHub Actions runner availability remains unresolved.

## Recent SRS checkpoint

- Implemented JLSTZ and I SRS kick tables, 90-degree CW/CCW transitions and first-legal-kick selection. O rotation is a no-op.
- Added a Node test file covering all 144 standard kick scenarios, 48 boundary cases, 46 stack-obstruction cases, kick-table parity and O no-op behaviour.
- An in-memory JavaScript validation harness parsed the exact committed TypeScript kick-table objects and all 238 committed scenarios; all 238 selected the expected kick index and stack origins, with zero mismatches. A local Node smoke suite also passed five representative rotation cases. The full committed fixture-driven Node test file has not yet been executed because GitHub Actions runners are unavailable.
- No full game tick loop, gravity, line clearing or replay execution exists yet.

## Recent board/piece checkpoint

- Implemented all seven canonical piece masks, four orientation masks per piece and fixed spawn origins from the v0.1 ruleset.
- Implemented the 10×40 board representation, collision detection, integer movement, hard drop and immutable board-copy locking.
- Added tests for mask parity, spawn validity, wall boundaries, stack collisions, ceiling bounds, hard drop and lock behaviour.
- Local Node v22.16.0 run: 19 passed, 0 failed. The GitHub Actions workflow remains a separate runner-availability concern; latest run status must be checked before merge.
- No rotation-kick engine, gravity/tick loop, line clears, lock delay or replay execution exists yet.

## Recovery instructions

At the start of a new conversation:
1. Read this file.
2. Read `docs/TASKS.md` and the latest entry in `docs/SESSION_LOG.md`.
3. Inspect the live PR and branch head; do not rely on an old SHA if the branch has moved.
4. Read `docs/RULESET_40L_SPRINT_V0_1.md`, `docs/CONFORMANCE_TEST_PLAN.md` and relevant ADRs for UT-002.
5. Read `docs/MEDIA_ASSET_REGISTER.md` before changing or importing media.
6. Resume the first active task unless the owner changes priority.

The Git repository and its commit history are the durable source of truth. Conversation summaries are navigation aids only.


## Current CI and recovery position — 2026-12-20

- The owner confirmed that the GitHub Actions hosted-runner allowance is exhausted and has no computer available to run Node locally or host a self-hosted runner.
- Do not ask the owner to install tools, leave a computer running, make the repository public, or pay for CI. Keep the repository private.
- For now, treat GitHub Actions as unavailable until the allowance resets or a suitable no-cost hosted alternative is deliberately selected. Do not claim tests passed unless an actual execution result exists. Code review, fixture inspection and static consistency checks are useful but are not substitutes for running the suite.
- The latest verified local test evidence remains historical: PR #6 reported 38 passing tests in a Node v22.16.0 working checkout reconstruction. This is not a current run on this documentation branch.
- Recovery rule: commit and push every coherent unit to GitHub; update this state file and the session log with the exact SHA, tests actually run, tests not run, blockers and next action. GitHub is the durable source of truth; conversation history is not.
- Current base SHA at the start of this checkpoint: `2022543df26aec06d61c039878da8626fc5dedb9`.
- Recovery/CI documentation was squash-merged in PR #7 at `02e321446c9d66fa29dccf892fb0972aaa9528ba`. The working branch is now `main`; inspect its live head at the start of the next session.
- Branch audit: PRs #1–#6 are all merged. The remaining `docs/product-foundation`, `spike/typescript-sim-core`, `engine/board-collision`, `engine/srs-rotation`, `engine/drop-timing` and `engine/lock-delay` refs are historical topic branches whose commit histories diverge from `main` because milestones were squash-merged. `engine/line-clear` is identical to `main`. Do not cherry-pick or delete any of these branches without inspecting their contents and confirming a concrete need.
- Next engineering gate: integrate the existing deterministic simulation phases into a complete tick/state machine, beginning with a fresh branch from current `main`. First audit the merged source and fixture coverage; do not implement new features until the integration order and state ownership are specified.


## Latest merge confirmation — 2026-12-20

- PR #7, `docs: record CI outage and recovery workflow`, was reviewed and squash-merged.
- PR #7 merge commit: `02e321446c9d66fa29dccf892fb0972aaa9528ba`.
- No open pull request or active feature branch is required for the next task. Start the next implementation branch from this exact `main` SHA.
- No tests were run for PR #7 because it changes documentation only; the Actions allowance remains exhausted and no local computer is available.


## Recent line-clear implementation checkpoint

- `packages/sim-core/src/line-clear.ts` implements immutable lock/clear resolution: lock a legal piece, detect all full rows simultaneously, compact non-full rows towards the floor, insert empty rows at the top and update cumulative lines.
- The 40-line target completes at 40 or more lines, preserving overclear (for example 39→43).
- The seven-case line-clear fixture was checked against the helper in a repository-backed in-memory harness: zero mismatches across cleared-row indices, board cells, line totals and status. The branch's historical local Node 22.16.0 reconstruction reports 46 passed, 0 failed; this is not a fresh run in this session.
- This helper is not yet integrated with hidden-row top-out, hold, queue/spawn orchestration, tick ordering or replay execution.


## Current simulation integration design

- PR #9 merged `packages/sim-core/src/line-clear.ts` and its fixture-driven test file at `4f44467c4e475ae0545e4f9f68c677a40c34bbd9`.
- PR #8 is closed as superseded; its original branch remains preserved. Do not treat the original branch's historical 46-test reconstruction as verified test evidence.
- A state-machine integration contract is being documented in `docs/SIMULATION_STATE_MACHINE_V0_1.md`.
- Missing implementation pieces identified by the source audit: deterministic queue/run state ownership, horizontal DAS/ARR scheduler, hold transition, hidden-row/spawn top-out orchestration, and the canonical tick/replay executor.
- No full simulation test suite has been executed in this session. Hosted Actions allowance remains exhausted; the owner has no local computer.


## Live repository checkpoint — 2026-12-20

- Current `main` base audited at `fb366a1e6be6ec3df5b09d55ca7224fe70ad5c46` after PR #10.
- See [RECOVERY_CHECKPOINT_2026-12-20.md](RECOVERY_CHECKPOINT_2026-12-20.md) for the live branch inventory, PR states, owner constraints, test-evidence boundary and next actions.
- PR #11 remains open but is not ready to merge: its hold cutoff/DAS reset rules conflict with the existing simulation integration contract and the alternate same-tick specification. An audit comment records the issue.
- No tests were run during this checkpoint. GitHub Actions allowance is exhausted and the owner has no local runtime. No runtime test pass is claimed.
- The next engineering gate is to reconcile the two same-tick ADR proposals before implementing hold, DAS/ARR or the canonical tick orchestrator.


## Same-tick integration semantics — 2026-12-20

- ADR-0005 is proposed in the current review branch: hard drop creates a same-tick movement cutoff; hold is immediate and later ordered events target the replacement piece.
- Physical left/right held state and DAS/ARR deadlines persist across hold and ordinary lock/spawn. Soft-drop held state persists but its per-piece deadline restarts on replacement.
- Five hand-authored scenarios are in `docs/fixtures/same-tick-integration-sprint40-v0.1.json`. They are not engine-executed; no runtime conformance is claimed.
- PR #14 is the reconciled review branch. PR #11's conflicting hold-cutoff proposal is superseded and must not be merged.


## ADR-0005 merge confirmation — 2026-12-20

- PR #14, `docs: reconcile same-tick semantics with replay contract`, was squash-merged into `main` at `9723c6d11a29aecfc65f8c8152b55fbc74cfc8c0`.
- ADR-0005 now defines hard-drop same-tick cutoff, ordered hold replacement, horizontal held/DAS state persistence and per-piece soft-drop timing. Conformance cases CF-044–CF-048 are defined.
- PRs #11 and #12 were closed as superseded without merging. Their branches and commit histories remain preserved.
- The five same-tick fixtures are hand-authored and not engine-executed. No runtime tests were run; hosted Actions remains exhausted and no local runtime is available.
- Next: implement horizontal DAS/ARR and hold as separate pure helpers, then queue/run state and the canonical tick orchestrator. Preserve the frozen ADR-0005 semantics exactly.


## CI provider decision — 2026-12-20

- Vercel CI is the preferred candidate to replace exhausted GitHub Actions, subject to setup and usage verification. The connected Vercel account reports the `sixtoast` team on Hobby; published Hobby CI allowance is 200 CPU-minutes/month.
- Vercel CI supports private GitHub repositories and does not require a linked deployment project. It is in public beta and requires Turborepo 2.11.7+, Vercel CLI 64.3.1+, GitHub App access and `vercel ci enable` from a repository clone.
- It is not enabled: no local computer is available and the connected Vercel toolset does not expose the repository-enable operation. No paid sandbox, upgrade or overage is authorised. See `docs/CI_PROVIDER_EVALUATION.md`.
- PR #11 and #12 are closed as superseded; PR #14 merged ADR-0005 at `9723c6d11a29aecfc65f8c8152b55fbc74cfc8c0`. Earlier checkpoint text saying PR #11 remained open is superseded.
- PR #16 was closed as superseded; its original branch is preserved. The clean horizontal-repeat helper was merged in PR #19 at `8162fc21baf7a26f54f9e2493f94a2a9421a8513` with 13/13 isolated Node v22.16.0 scheduler tests passing. Full repository sim-core execution and tick-loop integration remain outstanding.


## Horizontal repeat scheduler — clean review branch

- A clean review branch, `engine/horizontal-repeat-clean`, was created from current `main` at `e68626b572163604369deecc64d468958c4008da` to avoid carrying the one-commit divergence from the older PR #16 base.
- It contains the pure horizontal DAS/ARR helper, its test file, the six-case same-tick fixture and aligned ruleset/replay/ADR/conformance docs. Static source/test review only.
- The test file contains **13 test cases**, not 14. An earlier assistant update and PR #16 body overstated the count; this correction is authoritative.
- The isolated scheduler test run passed 13/13 on Node v22.16.0 using exact source/test blobs. Fixture JSON was reconstructed with the fields consumed by tests; this was not a full repository checkout.
- Vercel CI is documented but not enabled. No paid sandbox or CI usage has been initiated.


## Horizontal scheduler validation — 2026-12-20

- PR #19 contains the clean horizontal-repeat helper branch, based on current main with zero commits behind.
- Node v22.16.0 ran the exact committed scheduler source and test-file blobs in an isolated harness: **13 passed, 0 failed**. Their GitHub blob SHAs were verified locally.
- The harness used reconstructed fixture JSON with the exact fields read by the test file; separate structural/value checks confirmed DAS=40, ARR=8, six unique same-tick cases and CF-049 expected values. This is not a full repository checkout.
- Full packages/sim-core suite and canonical tick-loop integration remain unverified. PR #19 merged as a standalone primitive, not as a complete simulation milestone.
- PR #16 and PR #18 were closed as superseded; their branches remain preserved.

- Vercel CI invocation lookup for GitHub repository `sixtoast/UTetris` returned zero invocations. CI remains unconfigured/inactive; the isolated Node run is not a Vercel CI result.


## Horizontal scheduler milestone decision — 2026-12-20

- The isolated scheduler test run has now passed 13/13 under Node v22.16.0 using the exact committed source and test-file blobs. The only fixture data needed by these tests was reconstructed from the committed fixture fields; full checkout/full sim-core execution remains outstanding.
- The scheduler is a standalone pure helper with no imports into existing runtime modules. It is safe to merge as an isolated primitive after its own tests pass; this does **not** mark UT-002 complete and does not claim tick-loop integration or full-suite conformance.
- PR #19 is being marked ready and merged as a standalone helper milestone. Vercel CI remains inactive (zero invocations); no paid services or deployment were used.


## Horizontal scheduler merge confirmation — 2026-12-20

- PR #19 was squash-merged into main at `8162fc21baf7a26f54f9e2493f94a2a9421a8513`.
- Added `packages/sim-core/src/horizontal-repeat.ts` and 13 tests. Isolated Node v22.16.0 run: 13 passed, 0 failed; source and test-file blobs matched the committed GitHub versions. Fixture JSON used in the harness was reconstructed with the exact fields consumed by the tests; full checkout/full-suite validation remains outstanding.
- The helper is a standalone primitive. It is not yet connected to the canonical simulation tick loop. UT-002 remains in progress.
- PR #16 and PR #18 are closed as superseded; original branches are preserved.
- Vercel CI remains inactive (no invocations); no paid services, sandbox, deployment or upgrade were used.


## Queue semantics decision checkpoint — 2026-12-20

- Main base: `22e8cfe31e08ae35d71b04dffcfc54e6f9293244`. Focused documentation branch: `docs/queue-preview-semantics`.
- Identified and resolved the ambiguity between seven-bag generation and the five-piece preview: “dealt” now means appended as a complete bag to the pending queue; “consumed” means promoted from queue head to active. Refill generates complete bags when fewer than five previews remain, preserving concatenated bag order.
- ADR-0006 is proposed for review; the v0.1 ruleset and task backlog now reference it. No PRNG algorithm, shuffle order, or gameplay timing changed.
- Queue implementation remains outstanding. It must preserve ordered pending pieces and the PRNG's four-word state for save/restore and replay.
- PR #20 remains open/draft and unmerged. Its hold helper is not yet integrated; isolated reconstructed-harness evidence is not a full repository test run.
- Product objective remains the complete single-player web + iPhone training and competition platform. Next implementation milestone is deterministic queue/run state, then canonical tick integration and the first playable solo Sprint. Lessons/drills, replay analytics/progression and asynchronous solo challenges/leaderboards follow. Live multiplayer remains out of scope.
- No full repository tests were run; no CI, paid services, deployment, or repository visibility changes were made.


## Deterministic queue helper checkpoint — 2026-12-20

- PR #21 merged at `7b018ba3918136ad5c7d44b52bdf857411bc5e18`; ADR-0006 now defines whole-bag queue refill and at least five pending pieces beyond the active piece. The UI displays the first five.
- New branch `engine/deterministic-queue` is based on that main SHA. Added `Xoshiro128StarStar.snapshot()`, `packages/sim-core/src/queue.ts`, three-seed golden queue vectors and 12 queue tests.
- Queue state is JSON-serialisable: ordered pending pieces plus PRNG state after the last complete bag. Queue draw/refill is immutable; preview reads are non-mutating.
- Node v22.16.0 isolated harness: **12 passed, 0 failed**. Source, queue helper, test and fixture matched the exact GitHub blob SHAs. This is not a full repository checkout or full sim-core suite run.
- Queue helper is not yet integrated into hold or canonical run state. PR #20 hold helper remains draft/unmerged and was not modified. UT-002 remains in progress.
- Next: review queue code and edge cases, integrate queue/hold/spawn/lock/clear and tick phases into one canonical run state, then deliver the first playable solo Sprint. Lessons/drills, replay analytics/progression and asynchronous solo challenges/leaderboards remain core follow-on product stages; live multiplayer remains out of scope.
- No media changed, no tests run in GitHub Actions, no paid services, deployment or visibility changes.


## Canonical simulation integration checkpoint — 2026-12-20

- Active branch: `engine/canonical-simulation`, based on the squashed queue PR #22 head `91524c0d8130e8014c7c000eb868bc8a32f81dbc`. This is a stacked draft branch; PR #22 remains open/draft and is not merged.
- Added `packages/sim-core/src/simulation.ts`: seeded run creation, ordered one-tick events, queue/hold integration, movement/rotation, DAS/ARR, gravity/soft drop, lock timing, hard-drop cutoff, line clear, completion/top-out and next spawn.
- Added thirteen initial tests in `packages/sim-core/test/simulation.test.ts`. They are authored but not run.
- Static review only. No TypeScript compile, Node execution, full repository test or replay conformance is claimed. Do not merge until exact checkout validation and integration review.
- The first playable Sprint UI, replay executor, lessons/drills, replay analytics/progression and asynchronous solo challenges/leaderboards remain ahead. No live multiplayer.


## CI and validation checkpoint — 2026-12-20

- The canonical simulation branch has 13 authored run-level tests; none has been executed.
- Latest observed GitHub Actions run #50554599402 failed after about eight seconds. Its job record has no log URL or steps; the steps endpoint is empty and log download returns 404. There is no evidence that the test command ran, so this is not classified as a test assertion failure.
- The previously recorded GitHub-hosted runner quota/availability blocker remains the working explanation, but the precise platform error is unconfirmed. Do not trigger repeated source pushes solely to retry the same unavailable runner.
- Vercel CI remains an evaluated alternative, not an active runner. No Vercel project, sandbox, paid plan, overage or deployment was created.
- PR #22 and PR #23 remain open/draft and unmerged. The repository remains private.


## Branch consolidation note — 2026-12-20

- Consolidated the canonical simulation branch history to one implementation commit directly on the queue PR #22 head `91524c0d8130e8014c7c000eb868bc8a32f81dbc`, preserving the exact tree and all seven changed files.
- The branch head is now `3cf6408613f9851edde4f648d218ca3eb5e0aefd`; PR #23 remains draft and mergeable, with one commit ahead of its base before this documentation-only checkpoint.
- The force-push caused GitHub Actions push run #50555224767. It also failed with `logs_url: null` and `steps: null`; the job record exposes no evidence that any step ran. This reinforces the runner-start blocker, not a test assertion failure.
- No cancellation action is exposed by the connected GitHub integration. Avoid additional source pushes while this runner route remains unavailable.


## Canonical simulation review update — 2026-12-20

- Latest source review: no confirmed runtime defect found in the orchestrator's ADR-0005 event ordering, hold/spawn timing, hard-drop cutoff, horizontal repeat carry-over, soft-drop interval restart, line-clear completion precedence or hidden-row top-out ordering. Static review only; no compile or runtime validation.
- Test correction: six pending queue pieces are intentional internal state; the UI preview is the first five via getPreviewPieces(). The current simulation test should assert that five-piece view explicitly rather than asserting that the internal queue itself has length five.
- Integration tests still needed: hold-spawn collision; rotation plus lock-reset composition; queue refill at a seven-bag boundary; soft-drop timing across ordinary lock/spawn.
- Current PR #22 Actions run #50554440576 and PR #23 run #50555274762 both have failed job records with no steps and no log URL. This is not evidence of a failed test assertion; exact runner cause remains unconfirmed.
- Vercel CI query for the repository/branch returned no invocations. CI is inactive; no sandbox or paid compute was provisioned.
- PR #22/#23 remain draft and unmerged. No source or fixture edits, media changes, merges, branch deletion or repository visibility changes in this review.
- Merge gate remains an exact-checkout Node 22 test run plus full sim-core suite and the integration coverage above. Replay executor and first playable solo Sprint UI follow after the simulation is validated.


## CircleCI restored and simulation validation update — 2026-12-20

- CircleCI is connected to the private repository on the Free plan. PR #24 merged the Node.js 22.16.0 `npm test` workflow into main at `d3f4183e5b6b4af4efcf2a765889f2de6056d407`; the bootstrap run passed.
- PR #22 deterministic queue merged at `6b675168c77689c2a5e2fef102aea9635232a90a`. Its exact branch commit `cd126ca6a1e6bdd44b0054a0873d34d218d555db` passed the full configured repository test command on CircleCI.
- PR #23's initial canonical-simulation commit `21dda2511d67a7dfd0830a517006b6de09aea5de` passed the same CircleCI job. Follow-up integration coverage has now been added for preview count, hold-spawn collision, grounded rotation/lock reset, bag-boundary refill and soft-drop restart through ordinary spawn; the updated commit must pass CI before merge.
- The canonical simulation remains a first integration milestone, not a complete replay/conformance implementation. Full-run golden replays, independent cross-runtime verification, playable web Sprint and native iPhone client are still outstanding.
- No paid CI, overage, public repository change, deployment or media mutation was used. Existing GitHub Actions workflow remains untouched pending repeated CircleCI verification.


## Expanded integration test CI failure review — 2026-12-20

- CircleCI reported `ci/circleci: test` as failed for expanded-test commit `0f7c54feed3edff6dc752b3d1f1513a425da3649`. The available GitHub status gives only “Job failed”; the CircleCI job detail/log is not accessible through the connected tools, so the exact failing assertion is unconfirmed.
- Static inspection identified a likely defect in the new grounded-rotation test setup: the T piece at y=37 is not grounded under the committed mask. Moved the test piece to y=38 so it begins grounded and the clockwise SRS rotation must use a legal floor kick while remaining grounded.
- This is a test-fixture correction, not a confirmed engine defect. The next CircleCI result must determine whether the expanded suite is green; do not merge PR #23 based on inference.


## 2026-12-20 — CircleCI verification and clean canonical branch

- CircleCI is connected to the private repository on the Free plan. Bootstrap PR #24 merged at `d3f4183e5b6b4af4efcf2a765889f2de6056d407`.
- Deterministic queue PR #22 merged at `6b675168c77689c2a5e2fef102aea9635232a90a`; the full `npm test` job passed on `cd126ca6a1e6bdd44b0054a0873d34d218d555db`.
- Canonical simulation's initial commit `21dda2511d67a7dfd0830a517006b6de09aea5de` passed full `npm test`. An expanded test commit failed; detailed logs were unavailable. Static review corrected the grounded-rotation setup from y=37 to y=38.
- Corrected canonical simulation commit `d52cf9eba68acb924feed1e7d9bf6ba4b91c3a5a` passed CircleCI.
- The clean review branch is based directly on main and excludes queue code/configuration already merged separately.
- Replay execution, independent full-run/top-out golden traces, broader fixture conformance, browser UI and native iPhone client remain outstanding.
- No paid CI, overage, public repository change, deployment or media mutation was used.


## Replay executor milestone — 2026-12-20

- The replay envelope now records required `duration_ticks`, enabling bounded partial captures as well as terminal submissions. Replay execution requires the caller's accepted immutable build ID and maximum duration budget.
- Added strict replay validation and deterministic execution in `packages/sim-core/src/replay.ts`, including seed/version/build checks, global event ordering and bounds, expected-result shape validation and final-board comparison.
- Added tests for partial deterministic replay, empty inputs, invalid schemas/build IDs/seeds/durations/events/metadata and expected-result mismatch. The simulation rejects same-tick external events after terminal hold-spawn collision.
- Full CircleCI `npm test` passed on exact branch commit `449624f159a42503568c50d242aa0d2223026506`.
- Remaining replay work: independently authored complete terminal golden traces, ranked-server integration, integrity/storage/privacy controls and cross-runtime parity.


## 2026-12-20 — Replay executor and first browser client checkpoint

- Main includes PR #25's canonical Sprint run orchestrator and a bounded deterministic replay executor. Main head at the start of the browser-client slice was `6bd3d846569df3f0f9672b27fb6d62f06c501cfc`; CircleCI's `ci/circleci: test` status for that exact commit was green.
- The older status paragraphs above are historical and are superseded by this checkpoint and the current source tree on main.
- The first browser client is being developed on `web/first-playable-sprint`. It is a local-only Vite/TypeScript interface over the shared simulation; no second engine, backend, account system, online leaderboard or deployment is added.
- Vite is pinned to `8.4.4`; the existing Node 22.16.0 CircleCI image meets its documented Node 22 minimum. A package lockfile and browser/device validation remain outstanding.
- CircleCI failure-only Gmail notifications are not a success signal; exact GitHub commit status is authoritative. No email after a successful build is expected.
- Preserve all original media assets. The browser client references existing images without modifying them.


## Browser client validation update — 2026-12-20

- PR #27's earlier commit `d4b00c35eb9692e961bdec3579541188d2420477` passed CircleCI's combined job, which runs `npm test` and `npm run build`.
- A follow-up UI correctness pass adds an explicit in-run restart control, clears held movement inputs when pausing, and preserves elapsed wall-clock time across long animation-frame stalls by catching up in bounded tick batches. This follow-up requires its own exact-head CI result.
- The browser client remains an implementation spike until lockfile, browser/device, accessibility and ruleset conformance gates are completed.


## Latest browser client verification — 2026-12-20

- Current browser branch head `6748407a27549454adaa51b0cbb37b833800e34d` has a successful CircleCI `ci/circleci: test` status. The job runs the full repository `npm test` suite and `npm run build` production bundle.
- This confirms the core tests and static build on that exact commit. It does not replace manual browser, mobile Safari, accessibility or real-device performance validation.

 
## Authoritative current status — 2026-12-20 (supersedes earlier active-work entries)

**Current main:** `8ff783c2abadafe257ba482b21a62ccd3a75766c`  
**Open pull requests:** none at this checkpoint.

- PR #25 canonical Sprint simulation is merged. It provides the deterministic 240 Hz run loop and 17 run-level tests; CircleCI passed the full repository `npm test` on its exact PR head.
- The bounded deterministic replay executor is also merged to main (present at the parent main commit `6bd3d846569df3f0f9672b27fb6d62f06c501cfc`). It validates replay envelopes/events and re-executes canonical ticks.
- PR #27 first playable local web Sprint is merged at `b190a8b251b5a018ffbe7af609c9d14c9a2b3af8`. It is a Vite + vanilla TypeScript client over the shared engine, with keyboard/touch controls, hold/preview, timer, 40-line progress, pause/restart and device-local personal best.
- PR #28 adds execution of the independently hand-derived 42-tick DAS/hard-drop replay checkpoint through the replay executor and is merged at this main commit. It compares all 40 board rows, active piece/origin, preview queue, hold state, line/piece totals and gravity accumulator. This is one independent checkpoint, not a full-run golden trace or complete conformance.
- CircleCI now runs on `main`, `engine/*`, `web/*`, `test/*` and the bootstrap branch. The exact PR #27 and PR #28 heads both passed the full `npm test` suite and Vite production build.
- CircleCI emails currently observed in Gmail are failure notifications only. Passing builds are verified through the GitHub commit status, not an expected email.
- The repository remains private. CircleCI remains on Free. The project is personal/non-commercial only at this stage; no paid service, overage, public visibility change or deployment is authorised.
- The web client has no committed npm lockfile yet and has not had real-browser, mobile Safari, accessibility or real-device performance validation. Do not call it release-ready or deploy it.
- No Vercel project or deployment exists. Revisit a no-cost personal deployment only after browser/device validation and explicit approval.
- Preserve all seven original media assets unchanged.

**Next priority:** improve validation quality: add more independently authored replay checkpoints/golden traces, execute the broader fixture suite against the canonical engine, then add reproducible dependency locking and browser-level tests. Continue short-lived branches from current main and merge only exact-head green PRs.


## Authoritative update — 2026-12-20 after PR #31

- Current main at checkpoint: `be61bb37b493fc0a3c408caf39161c9b6dd557b6`.
- PR #27 first local web Sprint, PR #28 independent horizontal-DAS replay checkpoint, PR #29 documentation checkpoint, PR #30 independent terminal top-out replay and PR #31 hidden-row fixture integration are merged.
- Exact PR heads #27, #28, #30 and #31 passed CircleCI's full `npm test` and `npm run build` checks. Main's post-PR31 CircleCI status was subsequently verified successful.
- Replay coverage now includes an independent 42-tick movement/DAS/hard-drop checkpoint and an independent 11-piece hidden-row top-out trace with full board expected state.
- Both cases in `hidden-row-topout-sprint40-v0.1.json` are now exercised through the canonical run loop.
- Remaining: complete 40-line golden replay, full CF-001–CF-056 audit, browser/device tests, committed npm lockfile, accessibility and cross-runtime parity.
- Repository private; project personal/non-commercial; R0/no overages; no deployment or media mutation.


## Authoritative update — 2026-12-20 after PR #34

- Main SHA: `79a7878311fa8cb4946f62b54672cf7106b9be4e`; exact main CircleCI `ci/circleci: test` status is success.
- PR #32 updates the conformance and recovery narrative after PR #30/#31.
- PR #33 executes all six ADR-0005 same-tick integration fixture scenarios through the canonical run loop.
- PR #34 executes all 14 spawn-collision fixture cases and four defensive spawn-boundary cases against piece masks and collision checks.
- Executed fixture coverage now includes SRS kick/boundary/stack, line clear, hidden-row clear/top-out, six same-tick cases and spawn collision/boundary diagnostics, plus three independent replay checkpoints.
- Three independent replay checkpoints are executed through the replay executor: one-tick first-piece hard drop, 42-tick horizontal DAS/hard drop and 11-hard-drop hidden-row top-out. They are not a complete 40-line golden run.
- Remaining: full CF-001–CF-056 audit, complete 40-line golden replay, broader property/fuzz coverage beyond the seeded suites, cross-runtime parity, browser/device/accessibility testing and committed npm lockfile.
- Private repository; personal/non-commercial only; R0/no overages; no deployment or media mutation.


## Authoritative update — 2026-12-20 after PR #37

- Current main: `ae11e165a7474428a75bd9b6672110f14f09536b`.
- PR #33 same-tick integration, PR #34 spawn collision/boundary fixture execution, PR #35 hold fixture execution and PR #37 first-piece replay fixture execution are merged.
- Exact PR heads #33 `c340d7df5b68083f5892877025d7b3589179c7a6`, #34 `2062577e4e31a999bbda2bb3d8ccd9a4f88e52c5`, #35 `6290ba6af5a6e4062ec2ee9f1096090620c63ea2` and #37 `2dfba9e7ee8ed17728c3f536cf5bf894f07b2b7e` passed CircleCI.
- Every fixture JSON file in `docs/fixtures/` is now referenced by at least one test. Some checks are helper-level; the full conformance matrix is not complete.
- Three independent replay references execute through `executeReplay`: one-tick first-piece hard drop, 42-tick horizontal DAS/hard drop, and 11-piece hidden-row top-out with full final board.
- Remaining: complete 40-line golden replay, full CF-001–CF-056 evidence audit, cross-runtime parity, deeper property/fuzz coverage beyond the seeded suites, npm lockfile, browser interaction/accessibility/mobile testing, and native iPhone client.
- Repo private; personal/non-commercial only; R0/no overages; no deployment or media changes.


## Authoritative update — 2026-12-20 after PRs #38 and #40

- Current main: `008360d8c81c04d078ba6478af052c2476c009ae`.
- PR #40 and PR #38 add complementary deterministic seeded invariant/property-style tests; both exact heads passed CircleCI.
- PR #40 runs 20 seeds × up to 480 ticks, including ordered multi-event ticks, per-tick invariants and repeat-run determinism.
- PR #38 runs 32 seeds × up to 1,000 ticks, checking four unique active minos, board collision/bounds, queue/PRNG validity and full state parity after every tick.
- This is bounded property-style coverage, not exhaustive fuzzing or full conformance.
- Remaining: full CF-001–CF-056 audit, complete 40-line golden replay, cross-runtime parity, deeper property/fuzzing, browser interaction/accessibility/mobile tests, lockfile and native iPhone client.


## Authoritative update — 2026-12-20 after PRs #43–#45

- Current main: ff7ecf453791d543cb14f7702fe5a11ace450fb8.
- PR #43 exact head 26e38cf79feae54c2604f4f1838b4ddcf586e7d5 passed CircleCI and merged: keyboard input mapping tests, coarse-pointer touch controls, accessible one-shot controls, focus visibility and polite run-status announcement. CircleCI branch filters now include feat/*.
- PR #44 exact head 36d74a33ab13843a325cccaf0257184a6985d0de passed CircleCI and merged: local-only player name and four selectable original avatars, persisted on the current device.
- PR #45 exact head 1db70b52a6a7bb3ffa25ea36e6ec82d4ef36bb1b passed CircleCI and merged: local run counts, completion counts, lines/pieces totals and the ten most recent run results.
- npm test now includes simulation-core, web input, profile and progress tests; Vite production build remains in CircleCI.
- All player profile/progress data stays in browser local storage. No account, backend, cloud sync, external analytics or deployment exists.
- Remaining: complete 40-line golden replay, CF-001–CF-056 audit, cross-runtime parity, deeper fuzzing, browser end-to-end/accessibility/mobile-device tests, npm lockfile, storage reset UX, lessons/drills and native iPhone client.


## Conformance audit update — 2026-12-20

- PR #42 merged the CF-001–CF-056 static evidence audit at `97a2bb4ac14484386aa434b9ad97a1448c49293d`. It records 51 direct test-evidence entries, four partial entries (CF-025, CF-028, CF-031, CF-036), and one not implemented/tested (CF-037). This is not formal conformance certification.
- The audit is now present at `docs/CONFORMANCE_EVIDENCE_AUDIT_2026-12-20.md`; it replaces the earlier statement that no full evidence audit existed. UT-002 remains in progress because the full 40-line golden replay, second-runtime parity and other acceptance work remain outstanding.
- Replay review confirmed that `tools/reference/sprint40_vectors.py` independently covers PRNG/bag vectors and rotation masks, but not full board/run behaviour. The terminal replay round-trip test derives its expected result from the production simulation and is not independent golden evidence.
- Next priority remains a complete independently derived 40-line replay. Do not use production `createSimulation`, `advanceSimulationTick` or `executeReplay` to generate its expected result.


## Authoritative update — 2026-12-20 after PR #48

- Current main: 6f52a3fca0ccfde02516a4bbcbe28c2e478213fa.
- PR #48 exact head c3a18f53758d0213c7983e0ea46c398282b6b29f passed CircleCI and merged.
- The web client records consumed simulation events with globally increasing sequence numbers assigned in tick-processing order. Future-scheduled touch/soft-drop releases therefore remain valid in replay ordering.
- On terminal state, the client builds a replay envelope containing ruleset/randomiser identifiers, seed, build ID, duration, ordered events and expected terminal result/final board. It re-executes the record with the bounded canonical replay executor before enabling JSON download.
- Build IDs use Vercel/CircleCI/GitHub commit SHA; local development uses a fallback label. Replay exports contain no profile name/avatar/progress data.
- Replay import, playback visualisation and analysis UI remain unimplemented. The independently authored full 40-line golden replay remains the critical engine-validation milestone.
- Existing local-only profile, four avatars, name, personal best and progression stats remain device-local. No backend, cloud sync, authentication or external analytics.


## Authoritative update — 2026-12-20 after PR #50

- **Current main:** `9c6037e869bbded5ef8c2528aabc1b91c5c72308` (PR #50 merged; post-merge CircleCI was pending at the time of this checkpoint).
- **PR #50** adds `tools/reference/sprint40_40line.py`, `docs/fixtures/replay-40line-sprint40-v0.1.json` and a canonical replay-executor test. Its exact PR-head CircleCI check passed before merge.
- The independent reference derives a complete `utetris.sprint40@0.1.0` run from seed `12345678 9abcdef0 0badf00d c001d00d`: 100 pieces locked, 40 lines cleared, 100 processed ticks, 634 expanded canonical events and an empty final 40×10 board.
- The Python standard-library reference independently implements xoshiro128**, rejection-sampled Fisher–Yates seven-bag, board masks/collision, SRS rotations/kicks, reachable horizontal/rotation action paths, hard drop, lock and simultaneous line clear. It does not import production simulation or replay code. A separate C++ beam-search produced the fixed placement plan; the Python reference re-derives and checks every placement's reachability and final expected result.
- The fixture stores a compact per-tick action codec to keep the committed trace small. The test expands it into 634 globally sequenced canonical events, then executes those events through the real bounded replay executor and compares terminal status, elapsed ticks, line/piece counts and the full final board.
- **UT-003's complete-run golden replay milestone is now met.** Integrity/storage/privacy policy, frame-by-frame playback/analysis, cross-runtime parity and server-side verification remain open. **UT-002 remains in progress**: the CF audit still records partial/missing cases and the broader acceptance/fuzz work is not complete.
- Preserve the existing constraints: private repository, personal/non-commercial use, R0/no overages, no deployment without explicit approval, and all original media unchanged.


## Replay import milestone — 2026-12-20

- PR #52 merged as `25c56f258a332787a670754589dcee5bc12fec42`. It adds a local JSON replay inspector to the Sprint web client and focused import validation tests; the exact PR head passed CircleCI.
- The browser rejects files larger than 2 MiB before reading, then parses and executes the untrusted record with the canonical bounded replay executor. The executor requires exact schema/ruleset/randomiser and current immutable simulation build ID, validates events and expected result, and enforces the caller's 1,000,000-tick limit.
- A validated import displays terminal/partial run metrics and the final visible 20-row board. It does not upload or persist the file. Incompatible older-build replays are intentionally rejected rather than silently reinterpreted.
- **Replay capture/export/import/final-state inspection now exist locally.** Frame-by-frame playback, scrubbing, replay analysis, integrity/signature policy, storage/retention, cross-runtime parity and server-side verification remain open.
- Post-merge CircleCI for `25c56f2` had not yet reported a status at checkpoint time; the exact PR head was green.


## Latest verified implementation checkpoint — 2026-12-20

- PR #55, independent Sprint 40 golden replay, merged at `3054000b35802c23060f25146cd66eacb4238845`. It adds the independent Python reference verifier, golden replay fixture and TypeScript integration tests.
- PR #56, replay playback controls, squash-merged at `5afbf05b67247ea482e9a7c63c555281232a1045`. It adds play/pause, one-tick stepping, reset and scrubbing to the local replay inspector, using deterministic playback sessions and tick-based board rendering.
- CircleCI passed on PR #56's exact head `4b680e83f9f9a3b84cf1ce2e455477dee255cb01`, and also passed on PR #55's merge commit `3054000b35802c23060f25146cd66eacb4238845`. CircleCI on the new PR #56 merge commit was pending at the time of this checkpoint; verify its final status before treating the merge commit itself as green.
- GitHub Actions run 214 on `3054000b35802c23060f25146cd66eacb4238845` failed before executing any job steps (empty steps, runner ID 0 and no runner name). This is not evidence of a failing test assertion; the exact cause is not confirmed.
- PR #56's branch was five commits ahead and one behind `main`; GitHub reported it cleanly mergeable. It was squash-merged only after exact-head CircleCI passed and the current `main` commit's CircleCI status was green.
- No deployment, paid service, overage, public visibility change or media modification was made. Repository remains private and personal/non-commercial; no paid spend is authorised.
- Next: verify CircleCI on merge commit `5afbf05b67247ea482e9a7c63c555281232a1045`; then review replay playback behaviour for edge cases and add automated browser-level coverage where practical. Continue replay analytics, integrity/privacy policy, cross-runtime parity, server verification and browser/device/accessibility acceptance. Do not deploy until explicitly authorised and release checks are complete.


## Latest CI and replay-test checkpoint — 2026-12-20

- PR #57, `test: strengthen deterministic replay playback contracts`, was squash-merged to `main` at `d1de4e80cacffa8692cdecaef60c824bd5224478`.
- Exact PR head `f14fb0d5a25c0e5aa46a5073a2c2259999b2fce3` reported `ci/circleci: test = success` before merge. The PR added three tests in `packages/sim-core/test/replay.test.ts`: non-sequential seek equivalence against canonical execution, invalid-seek cursor stability/end-step idempotence, and detached board/state snapshots.
- PR #57 changed tests only. It did not change production code, simulation rules, dependencies, assets or deployment settings. It had one commit ahead, zero behind, no review submissions or inline review threads, and GitHub reported it mergeable.
- The post-merge CircleCI status for merge commit `d1de4e80cacffa8692cdecaef60c824bd5224478` had no status entry at the time of this update. The exact PR head is green; do not describe the merge commit's own status as green until verified.
- **CI policy:** the owner has confirmed the GitHub Actions budget is exhausted. Use CircleCI as the CI/test gate; do not rely on GitHub Actions or ask the owner to restore its budget. The repository remains private. Do not incur paid spend or CI overages.
- The next implementation milestone is replay-derived analytics. First inspect replay/event/state semantics and define only metrics that can be derived reliably and explained clearly. Add tested derivation logic and a focused UI increment. Avoid speculative finesse or skill scores until their definitions are defensible.
- Continue keeping one focused PR in flight, merge coherent milestones only after exact-head CircleCI succeeds, and update this state and session log after substantial changes.
- Existing constraints remain: personal/non-commercial use, R0/no overages, no deployment without explicit approval, and preserve all original media.


## Replay analytics milestone — 2026-12-20

- PR #58, `feat: add replay-derived analytics summary`, squash-merged to `main` at `e72ede5e789ea2d35a68e991c9e148931ead758f`.
- Exact PR head `5d9ea5d797a6cea7edb35f29dd171fb3f4e630f8` passed CircleCI (`ci/circleci: test = success`) before merge. It adds `packages/sim-core/src/replay-analytics.ts`, focused analytics tests, and a responsive summary in the local replay inspector.
- Metrics: recorded duration/status, lines cleared, pieces locked, lines per piece, and counts of left/right/soft-drop key-down activations, rotation inputs, hard-drop inputs, hold inputs, and total action inputs. The UI explains that key-down counts are activations rather than DAS/ARR repeats, and action inputs do not prove successful effects.
- During CI diagnosis, the first test expectation was corrected: a hard-drop locks the piece during that same simulation tick, so the analytics fixture correctly expects one locked piece and zero lines after its hard-drop event. The corrected exact PR head and subsequent commits passed CircleCI.
- PR #58 changed replay analytics, tests and the local inspector only. No gameplay rules, dependencies, assets, backend, uploads, telemetry or deployment settings changed.
- The post-merge CircleCI status on `e72ede5e789ea2d35a68e991c9e148931ead758f` had no status entry at the time of this update. The exact PR head is green; do not claim post-merge validation until it is reported.
- **CI policy remains:** GitHub Actions budget is exhausted; use CircleCI only as the CI/test gate. Do not rely on GitHub Actions, ask the owner to restore its budget, make the repository public, or incur paid CI/overages.
- Next: build on replay analytics with robust metrics that are derived from authoritative simulation state, then consider comparing multiple locally saved runs. Avoid subjective finesse/skill scoring until definitions are defensible.
- Existing constraints remain: personal/non-commercial use, private repository, R0/no overages, no deployment without explicit approval, and preserve all original media.


## Local run comparison milestone — 2026-12-20

- PR #59, `feat: compare recent local sprint runs`, squash-merged to `main` at `41913a7492bacbfbde913175098fdd0a4ce2f9e3`.
- Exact PR head `4fda67ea8f9df2d89407261575c652964cd08e18` passed CircleCI (`ci/circleci: test = success`) before merge. The change adds a summary for up to ten locally recorded runs: clear count/rate, average clear time and best clear time, plus the recent-run list with lines, pieces locked and elapsed time.
- Failed runs remain in the clear-rate denominator; only completed runs contribute to average and best clear-time calculations. Tests cover mixed, empty and all-failed histories.
- All data remains in the existing local-only progress store. No network, account, telemetry, backend, gameplay, dependency, asset or deployment changes.
- Post-merge CircleCI on `41913a7492bacbfbde913175098fdd0a4ce2f9e3` was pending at this checkpoint; verify its final status before calling the merge commit green.
- CI policy remains: GitHub Actions budget exhausted; CircleCI only. Keep the repository private, avoid paid spend/overages, and do not deploy without explicit approval.
- UT-010 remains in progress; browser end-to-end/accessibility/real-device validation, npm lockfile, storage reset UX and native iPhone client remain outstanding. UT-002/UT-003 conformance, integrity/storage policy and cross-runtime work remain as previously recorded.


## Local training-data reset milestone — 2026-12-20

- PR #60 (`feat: add safe local training data reset`) squash-merged to `main` at `fa28972615d6f48d6d3ecb3e734348deb02f3e42`.
- Exact PR head `ee580456b217fa7392a310913174f07f98c2cf92` passed CircleCI (`ci/circleci: test = success`) before merge; GitHub reported the PR cleanly mergeable with no review submissions or inline review threads.
- The local profile menu now offers a confirmation-protected reset of local Sprint run history, aggregate progress and personal best while retaining player name and avatar. Reset is blocked during an active or paused run. No backend, account, network, telemetry, dependency, asset or deployment changes.
- Post-merge CircleCI on `fa28972615d6f48d6d3ecb3e734348deb02f3e42` had not yet reported a status at documentation time; verify separately.
- CI policy: CircleCI only; GitHub Actions budget exhausted. Keep repository private; no paid spend/overages and no deployment without explicit approval.


## CI close-out — 2026-12-20

PR #60's merge commit `fa28972615d6f48d6d3ecb3e734348deb02f3e42` and the previously latest `main` commit `c7d3a797a61d78fe8fa00eccd87ab89c6726bffa` both now report CircleCI `ci/circleci: test = success`. The job includes `npm test` and the Vite production build. This closes the post-merge validation item for PR #60. The next active validation priority is browser-level interaction/accessibility testing, beginning with a review of the current app and available no-cost test options. No deployment or paid CI spend is authorised.


## Browser validation checkpoint — 2026-12-20

- Latest known `main` baseline `aee529b2c49ea58dacc263c64f0f2bae7e08ffdf` has a successful CircleCI `ci/circleci: test` status. The configured job runs the repository Node test suites and Vite production build.
- This is not browser E2E evidence. The current test suite does not launch a browser or exercise rendered DOM, pointer capture, focus isolation, localStorage integration or responsive layout.
- Added `docs/WEB_CLIENT_VALIDATION.md`, a 16-case manual/automation matrix. Desktop browser, mobile Safari/touch and automated browser E2E are explicitly recorded as not run/not implemented.
- UT-010 remains in progress. No browser automation dependency, paid service, deployment, public visibility change or media change was introduced.


## Latest validation state — 2026-12-20

- `main` is `fbc2f2263bf39965fa62b6f78e1d2af7dab4773d` (PR #62).
- CircleCI `ci/circleci: test` is **success** on the PR #62 merge commit. The exact PR head was also green before merge.
- The web client remains local-only and not release-ready. Browser validation cases WEB-001–WEB-016 are documented but not executed; desktop browser, mobile Safari/touch and browser E2E remain outstanding.
- `package-lock.json` is absent. CircleCI uses `npm install`; next reproducibility step is to generate a lockfile from an exact checkout and change CI to `npm ci` only after validating it.
- No new browser automation dependency was selected. The current working environment cannot resolve the npm registry, so no synthetic or guessed lockfile was produced.
- Keep CircleCI as the sole CI gate, repository private, no paid spend/overages, no deployment without explicit approval, and preserve all existing assets.


## PR #63 post-merge validation — 2026-12-20

- PR #63 documentation close-out merged to `main` at `6d08a04cfb0c51def2ef84db54af1e6662f187f9`.
- CircleCI `ci/circleci: test` now reports **success** on that exact merge commit. The post-merge CI gate is closed.
- The repository remains private and CircleCI remains the only CI provider. GitHub Actions budget is exhausted; no paid spend/overages or deployment is authorised.
- The reproducibility gap is unchanged: `package-lock.json` is absent and CircleCI uses `npm install`. A real lockfile must be generated from a network-enabled exact checkout before changing CI to `npm ci`; no guessed lockfile is acceptable.
- Browser validation cases WEB-001–WEB-016 remain a plan, not execution evidence. Desktop browser, mobile Safari/touch and automated browser E2E remain outstanding.


## 2026-12-20 — npm dependency lockfile (PR #65 in progress)

- A genuine `package-lock.json` was generated by CircleCI on the exact Node 22.16.0 checkout and committed to the PR branch. It is valid JSON, lockfile version 3, and its root package metadata matches `package.json`, including pinned Vite 8.4.4.
- CircleCI configuration now uses `npm ci --no-audit --no-fund`; temporary lockfile generation and artifact upload steps have been removed.
- PR #65 remains open pending CircleCI validation of the updated exact head. Do not merge until that status is explicitly successful; verify the merge commit after merge.
- Browser validation remains a separate outstanding task. Repository remains private; CircleCI only; no paid spend/overages; no deployment without explicit approval.


## Reproducible npm install close-out — 2026-12-20

- PR #65 was squash-merged to `main` at `5a0c1c9e89b3a730f70792edc763e2ac8636dcbb`.
- The genuine committed `package-lock.json` is lockfile version 3; its root dependency declarations match `package.json` (Vite 8.4.4).
- `.circleci/config.yml` now installs with `npm ci --no-audit --no-fund`, then runs `npm test` and `npm run build`. Temporary artifact generation/upload steps are no longer present.
- CircleCI `ci/circleci: test` reports **success** on both the final PR head `65366dfb94aef8acd0680a084aaf898e3a7bb894` and merge commit `5a0c1c9e89b3a730f70792edc763e2ac8636dcbb`.
- This closes the npm dependency reproducibility task. Browser validation WEB-001–WEB-016 remains unexecuted; no browser E2E, mobile Safari, device, accessibility or release-readiness claim is implied.
- Existing constraints remain: private repository, CircleCI only (GitHub Actions budget exhausted), no paid spend/overages, no deployment without explicit approval, and preserve original media.


## Replay playback control correction — 2026-12-20

- Source review found that the STEP +1 replay control remained visually enabled during continuous playback even though its click handler silently ignored the action. The control now disables while playback is running and re-enables when playback is paused; it remains disabled at the end of the replay.
- Added a focused pure-logic test for the enabled/disabled state combinations. This is a UI-state regression test, not browser E2E evidence.
- Browser matrix WEB-001–WEB-016 remains unexecuted. CircleCI remains the sole CI gate; no paid service, public repository change, deployment or asset change is involved.


## PR #68 post-merge validation — 2026-12-20

- PR #68 was squash-merged at 403744696d191290474f9526f8fffdc49ff610f0 after CircleCI success on exact PR head 54e4edf4ab63d45994aefd2ff20203f5c5d06680.
- CircleCI ci/circleci: test also reports success on the exact merge commit. The post-merge gate is closed.
- Replay STEP +1 now disables during continuous playback and at the replay end; it is available only while paused before the end. Four state combinations have Node regression coverage.
- Browser matrix WEB-001–WEB-016 remains unexecuted. The unit test does not constitute browser E2E or device validation.


## Chromium browser E2E pilot — 2026-12-20

- Added a focused Playwright 1.66.0 Chromium pilot covering Sprint start/pause, profile input focus safety, profile persistence, reset cancellation/acceptance and active/paused guards, valid golden replay import/playback controls, and malformed replay rejection.
- CircleCI browser job uses the pinned Playwright Docker image and one worker on the medium resource class; it is restricted to main and web/* branches. No third-party browser cloud or paid service is used.
- The genuine root package-lock.json is committed (lockfile v3; @playwright/test 1.66.0 and Vite 8.4.4). Both CircleCI jobs use npm ci --no-audit --no-fund; no temporary lockfile generation or upload remains.
- CircleCI reports both ci/circleci: test and ci/circleci: browser-e2e as success on PR #70 head 31769de14090af583e2b0546c92885c229a6fbb1. The merge-commit checks must still be verified separately.
- Browser matrix WEB-001–WEB-016 remains only partially automated. Mobile Safari/touch and manual responsive/accessibility/runtime checks remain outstanding.


## PR #69 post-merge validation — 2026-12-20

- Documentation close-out PR #69 merged at dec268182588f48ab588ab208b7a2ef97c182116.
- CircleCI ci/circleci: test reports success on that exact merge commit. The documentation close-out gate is complete.


## CI provider cleanup — 2026-12-20

- Removed the legacy .github/workflows/sim-core.yml workflow. It was still configured to trigger on package.json and sim-core changes, creating failed GitHub Actions runs despite the project policy that CircleCI is the sole CI provider.
- The observed GitHub Actions run failed before any job step started; no job logs or steps were available, so its precise cause is unconfirmed. It is not used as a validation signal.
- CircleCI remains the only configured CI provider. No paid service or deployment was introduced.


## Browser pilot defect found and corrected — 2026-12-20

- The first Playwright run executed seven tests: six passed and one failed. The failing pause test exposed a real keyboard-focus defect, not a test timing issue.
- After mouse activation, the start button retained focus. Its keydown handler stopped propagation for every key, preventing Escape from reaching the global pause handler.
- Fixed the handler to stop propagation only for Enter/Space, preserving native button activation without swallowing Escape. Strengthened the E2E test to assert the start button is focused before Escape is pressed.
- CircleCI must rerun the exact updated PR head before this fix can be considered verified.


## Chromium E2E lockfile and CircleCI cleanup — 2026-12-20

- Retrieved the owner's `package-lock 2.json` from `test/circleci-lockfile-artifact`; verified lockfile version 3 and root dependency declarations for `@playwright/test@1.66.0` and `vite@8.4.4` against the pilot branch manifest.
- Committed it as root `package-lock.json` on `web/browser-e2e-pilot` in `b37b2d97b19454f93600be9bd1419359711af0d3`.
- Removed the temporary lockfile-generation and lockfile artifact-upload steps from both CircleCI jobs. Both the Node/build job and Chromium E2E job now install with `npm ci --no-audit --no-fund`.
- Updated `docs/WEB_CLIENT_VALIDATION.md` to record the genuine lockfile and the remaining browser validation boundary.
- CircleCI rerun on the resulting exact branch head is required. No test result is claimed yet; no deployment, paid service, public visibility change or media modification.


## PR #70 post-merge CI close-out — 2026-12-20

- PR #70 is merged to `main` at `df59227e649ad988fe4375b0058e1047c5f60ef2`.
- CircleCI reports `ci/circleci: test = success` and `ci/circleci: browser-e2e = success` on that exact merge commit. This closes the post-merge validation gate for the Chromium E2E pilot.
- The browser suite contains seven Chromium E2E tests. It exposed and verified the fix for Escape being swallowed while the START button retained focus.
- UT-010 remains in progress: Chromium automation does not complete the manual desktop matrix, mobile Safari/touch, full keyboard accessibility review, responsive checks at all target widths, or runtime resilience matrix.
- CircleCI only; private repository; no paid service/overages; no deployment without explicit approval; preserve all media.


## PR #72 — narrow viewport and accessible-control smoke coverage

- Added two Playwright Chromium checks: touch-control accessible names/visibility at 320px, and no horizontal document/body overflow at 320px while the playfield remains visible.
- These checks are deliberately narrow smoke coverage, not a full accessibility audit or mobile Safari/touch validation.
- PR #72 first browser run: 8/9 tests passed. The single failure was a test locator treating the native profile `<summary>` as a button; the app already labels the summary accessibly. The assertion now checks the summary element's visibility and computed accessible name directly. A fresh exact-head CircleCI run is required; no corrected-run result is claimed yet.
- Main baseline before this PR: `62b07d0dd2d931d094206ace39fbeea6bd251f5c`. CircleCI only; private repo; no paid services or deployment.


## PR #72 second browser failure diagnosis — 2026-12-20

- User-provided Playwright output: eight of nine tests passed. The accessible-control smoke test reached its final run-status assertion, where `getByRole("status")` matched both `#run-status` and `#replay-import-status`, causing a strict-mode violation.
- This is a test locator ambiguity, not an application accessibility defect: both status regions correctly expose the status role. Changed the assertion to target `#run-status` explicitly and verify `READY` there.
- The 320px overflow test and the seven pre-existing browser tests passed in that run. Both CircleCI jobs must pass on the new exact PR head before merge; no rerun result is claimed.


## PR #72 post-merge validation — 2026-12-20

PR #72 is merged to `main` at `20a1fa6cf73c7b106cce67152bbbc2cbe91e3f8a`. CircleCI reports both `ci/circleci: test = success` and `ci/circleci: browser-e2e = success` on that exact merge commit. The nine-test Chromium suite includes the corrected narrow-viewport accessible-control assertions and 320px overflow check. UT-010 remains in progress; manual desktop, broader responsive, keyboard-only accessibility, physical touch/mobile Safari and runtime-resilience validation remain outstanding. No deployment or paid service was used.


## PR #76 — responsive viewport smoke coverage (2026-12-20)

- Added one Playwright test that checks 375px phone, 768px tablet, 1280px desktop and 844×390 landscape layouts for horizontal document/body overflow and playfield visibility.
- This extends Chromium layout smoke coverage beyond the existing 320px check. It is not a visual design review, full responsive acceptance, keyboard accessibility audit, physical touch test or mobile Safari validation.
- PR head validation and post-merge validation remain pending until CircleCI reports both configured jobs successful on their respective exact SHAs.
- No application runtime code, dependencies, assets, storage, backend, paid services or deployment changed. Repository remains private; CircleCI only.


## PR #76 responsive viewport smoke coverage — merged and validated

- PR #76 exact head `aa19e3aa65ecd396ddba7f1e90f744cf0b4208a8` passed CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e` before merge.
- Squash-merged to `main` at `53ea2817a083285bad17871a9c8f6ee3c239f374`; `main` was verified at that SHA.
- Both CircleCI jobs independently report success on the exact merge commit.
- The ten-test Chromium suite includes responsive layout smoke checks at 375px, 768px, 1280px and 844×390 landscape. It checks horizontal overflow and playfield visibility, not visual quality or device ergonomics.
- Manual desktop review, intermediate viewport widths, keyboard accessibility, physical touch/mobile Safari, pointer-cancellation and runtime-resilience checks remain outstanding. UT-010 remains in progress.
- Repository remains private; CircleCI only; no paid spend/overages or deployment; preserve all original media.


## PR #78 — hidden-document runtime resilience smoke test (pending)

- Added a Playwright Chromium test for the existing visibility-change pause behaviour: active run pauses when the document becomes hidden, simulation time remains stable, and visibility restoration requires explicit resume.
- This is a simulated browser visibility event, not evidence from real mobile backgrounding or Safari. Storage-denied mode and reload recovery remain outstanding.
- Branch: `web/visibility-resilience-e2e`. Exact-head CircleCI validation is pending; no result is claimed yet.


## PR #78 hidden-document resilience — merged and validated (2026-12-20)

- PR #78 was squash-merged to `main` at `7735ad2cbc703a16f7c8f79e7bf087dcab77f6b0`.
- CircleCI `ci/circleci: test = success` and `ci/circleci: browser-e2e = success` on that exact merge commit.
- The Chromium test simulates `document.hidden` and `visibilitychange`; it verifies an active Sprint pauses, its timer stays stable, and restoring visibility does not auto-resume.
- This does not validate real operating-system backgrounding, mobile Safari, storage-denied/private mode or reload recovery. UT-010 remains in progress.
- Next browser-risk increment: verify pointer-cancel/lost-pointer-capture releases held controls without leaving input stuck. Inspect the current event handling and design a deterministic test before changing code.
- Repository remains private; CircleCI only; no paid services/overages; no deployment without explicit approval; preserve original media.


## PR #80 pointer-release coverage — merged and validated (2026-12-20)

- PR #80 was squash-merged to `main` at `ea5297b526221f86c7b68b983c597af173163f7d`; `main` was verified at that exact SHA.
- CircleCI `ci/circleci: test = success` and `ci/circleci: browser-e2e = success` on the exact merge commit.
- The 14-test Chromium suite includes two pointer lifecycle cases: a held horizontal touch control is released on synthetic `pointercancel` and on synthetic `lostpointercapture`. Each case verifies movement while held and stable position after release.
- The tests use synthetic pointer events and stub `setPointerCapture`; they do not prove physical touch behaviour or browser-generated pointer capture on real devices. Manual desktop review, keyboard-only accessibility, physical touch/mobile Safari, real OS backgrounding, storage-denied/private mode and reload recovery remain outstanding.
- UT-010 remains in progress. Next product increment should prioritise replay-backed learning/drills rather than expanding low-value smoke coverage indefinitely.
- Repository remains private; CircleCI only; GitHub Actions budget exhausted; no paid spend/overages; no deployment without explicit approval; preserve original media.


## Latest validation checkpoint — PR #82

- PR #82, `Wait for fully visible piece in pointer-release E2E`, was squash-merged to `main` at `009297dad695f45c2a3e69075658bbf81067824b`.
- The exact merge commit reports CircleCI `ci/circleci: test = success` and `ci/circleci: browser-e2e = success`.
- The two pointer-release tests now wait until all four active tetromino cells are visible before taking horizontal-position baselines. This avoids mistaking a piece becoming fully visible as horizontal movement.
- The 14-test Chromium suite is green on the merge commit. Pointer tests still use synthetic events and stub `setPointerCapture`; they do not prove physical touch or native browser pointer-capture behaviour.
- Next product increment: design and implement a focused replay-backed Sprint learning drill. Keep feedback limited to facts supported by verified replay data; do not infer finesse or skill ratings from input counts.

## Sprint Foundations — initial learning increment in progress

- Added a first learning surface explaining a three-step loop: play a 40-line Sprint, verify its captured replay against the current simulation build, then compare later clear times against the original verified baseline.
- The baseline is stored locally and is immutable once established. Failed or partial runs cannot establish or replace it. The comparison is strictly elapsed time; piece count is contextual only and is not presented as a skill/finesse score.
- The app records the baseline only in the run-finish path after deterministic replay execution and analytics derivation succeed. The existing reset-training-data action clears this lesson baseline alongside local Sprint history and personal best.
- Added unit tests for the baseline model and Chromium coverage for lesson rendering, stored-baseline display and reset. CI validation on the feature branch is pending; do not treat this increment as validated until exact-head CircleCI checks pass.
- Closed by PR #86: deterministic Chromium E2E now drives a complete seeded live 40-line run through replay capture, production verification and first-baseline persistence. This is fixture-driven automation, not human-input usability validation.
- Local-only, private repo, CircleCI only, no paid services/overages, no deployment without explicit approval; preserve all original media.

## Sprint Foundations replay-verification integration coverage — in progress

- The live run-finish path now delegates replay execution, analytics derivation and lesson baseline recording to a shared `verifySprintFoundationsReplay` helper.
- A new Node integration test feeds the independently derived 40-line golden replay through that same helper and checks the verified terminal result, analytics and persisted baseline.
- Negative cases assert that an expected-result mismatch and a replay without a terminal result cannot establish a baseline.
- PR #86 subsequently added the full seeded live-run browser path. This helper-level test remains useful for focused verification and negative cases.
- CircleCI exact-head and post-merge validation must be checked separately. Private repository, CircleCI only, no paid spend/overages, no deployment without explicit approval; preserve original media.

## Live Sprint-to-baseline Chromium coverage — in progress

- Added a Playwright-only deterministic input seam, compiled only when Vite runs in `e2e` mode. The production build defines it as disabled; it is not a production control surface.
- The new browser case starts a Sprint through the real START button, supplies the independent golden fixture's seed and tick-indexed input events to the normal pending-input queue, then lets the ordinary animation-frame loop advance the live simulation.
- The test is intended to exercise actual browser-side run completion, replay capture, shared deterministic verification, local progress and first-baseline persistence. It does not use the replay inspector or directly inject a terminal simulation state.
- PR #86 exact head `c82c62bd9d98e22bf4915df071e6e77e3f731039` passed both CircleCI jobs. Merge `4c9299dfe214687e407cb6a2670c4d5e584105cc` also passed both jobs. The fixture-driven input schedule is deterministic browser automation, not a human-speed keyboard or physical-device test.
- Keep this increment local-only. No gameplay changes, dependencies, accounts, backend, telemetry, paid services or deployment.


## PR #86 — live Sprint completion and verified baseline persistence (2026-12-20)

- PR #86 head: `c82c62bd9d98e22bf4915df071e6e77e3f731039`; CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e` both passed on that exact head.
- Squash-merged to `main` at `4c9299dfe214687e407cb6a2670c4d5e584105cc`; both CircleCI jobs also passed on that exact merge commit.
- Added a Chromium E2E that starts via the real UI, schedules the independent golden fixture's canonical actions through an E2E-only Vite-mode seam, runs the normal frame loop, captures and verifies the replay, and checks first-baseline plus local run-history persistence.
- The deterministic input seam is enabled only in Vite `e2e` mode and disabled in ordinary development/production builds. This is fixture-driven browser integration, not human-speed keyboard or physical-device validation.
- Sprint Foundations now has a tested end-to-end seeded completion path. Remaining browser/device acceptance gaps include manual desktop and keyboard-only accessibility review, physical touch/mobile Safari, real OS backgrounding, storage-denied/private-mode behaviour and reload recovery.
- Next product work: build a focused replay-backed learning drill with a measurable objective and feedback derived only from verified replay facts. Do not infer skill/finesse ratings from aggregate input counts.
- Constraints unchanged: private repository, CircleCI only, no paid services/overages, no deployment without explicit approval, preserve original media.


## PR #88 — replay-backed Hold Swap drill (2026-12-20)

- PR #88 head `95dc483eefbd9ce837c6bbc1a0df366a0fc84ee4` passed both CircleCI checks: `ci/circleci: test` and `ci/circleci: browser-e2e`.
- Squash-merged to `main` at `cd60854676521076bb6c5c0f1b455f84571ef3aa`; both post-merge CircleCI checks passed on that exact SHA.
- Added a reusable replay inspection helper that walks the canonical simulation once and records HOLD swaps only when the state confirms a successful swap: the piece moves into the hold slot and the hold-used state changes while the run remains active.
- Added the first focused replay-backed learning drill in the replay inspector. It requires one confirmed HOLD state transition in an imported replay; a supplied expected result is checked separately and its verification status is disclosed. The drill explains the first observed piece transition, while a replay with no hold swap receives explicit retry guidance.
- Added unit tests for a successful swap, no hold input and repeated hold while the same piece has already used hold. Chromium E2E covers the no-swap guidance using the independently verified golden replay.
- The drill is a first measurable mechanic exercise, not a general skill/finesse score. PR #90 now covers both no-swap guidance and successful swap state in Chromium; the successful-path test uses a partial replay without an expected terminal result. Physical-device/manual validation gaps remain as listed in `docs/WEB_CLIENT_VALIDATION.md`.
- Constraints unchanged: private repository, CircleCI only, no paid services/overages, no deployment without explicit approval, preserve original media.


## PR #90 — successful Hold Swap drill browser coverage (2026-12-20)

- PR #90 head `24d8306e4b812ab1092eac20efec10bdb257eea2` passed both CircleCI jobs: `ci/circleci: test` and `ci/circleci: browser-e2e`.
- Squash-merged to `main` at `edb001fe64b99f7941e7379212e06c05a03c4b3a`; both post-merge CircleCI checks passed on that exact SHA.
- Refined the Hold Swap drill to focus on the mechanic itself: one successful replayed HOLD transition is sufficient; a full 40-line clear is not required. The UI distinguishes a replay executed against this build from one whose supplied expected result also matches.
- Added a Chromium test using a one-tick partial replay with a HOLD input. It confirms the piece moved into the hold slot and the replacement piece became active, while explicitly noting that no expected terminal result was supplied. The golden replay without a hold continues to receive retry guidance.
- The suite now contains 17 Chromium E2E tests. Manual keyboard/device validation gaps remain open.
- Constraints unchanged: private repository, CircleCI only, no paid services/overages, no deployment without explicit approval, preserve original media.


## PR #96 — Rotation and Placement replay-backed drill (2026-12-20)

- PR #96, [Make Rotation and Placement a replay-verified drill](https://github.com/sixtoast/UTetris/pull/96), passed CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e` on exact PR head `547010a7749444670d186471869a7946057ed413`.
- Squash-merged to `main` at `602559a497dbf7c3fc82d90e37a4b4168565c675`; verified `main` points to that exact SHA. Both CircleCI jobs subsequently passed on the exact merge commit.
- Rotation Fundamentals now requires replay evidence that a non-O piece's orientation actually changed and that the same piece subsequently locked. A rotation press/orientation change alone does not pass; HOLD or replacement of the candidate piece invalidates it.
- The UI reports the rotation direction/orientation transition and subsequent lock step, or gives retry guidance. Added Chromium cases for successful rotated-piece placement, rotation-only failure, and updated prior assertions to the new criterion.
- The browser tests use imported deterministic replays; they do not establish human-speed input usability or physical-device behaviour. Manual desktop/keyboard accessibility, physical touch/mobile Safari, real OS backgrounding, storage-denied/private mode and reload recovery remain outstanding.
- Current main checkpoint: `602559a497dbf7c3fc82d90e37a4b4168565c675`. Repository remains private; CircleCI only; no paid spend/overages; no deployment without explicit approval; preserve original media.


## PR #97 — replay-verified Line Clear drill (2026-12-20)

- PR #97 head `10351ea72610402deb439f7582e4cba271565f59` passed CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e` on that exact PR head.
- Squash-merged to `main` at `1cba2ce40d2d33cfd75b6c7fe6974880e67c9109`; verified the live `main` branch points to that exact SHA. Both post-merge CircleCI checks subsequently passed on the exact merge commit.
- Added `inspectReplayLineClears` in sim-core. A successful event requires both a piece-lock count increase and a cumulative cleared-line increase on the same deterministic simulation tick; a hard-drop/lock input alone is insufficient.
- Added the Line Clear Fundamentals drill to the replay inspector. It reports the piece, lock step, lines added and resulting cumulative total, or gives retry guidance when no line clear is present. If no expected terminal result is supplied, the UI explicitly distinguishes replay execution from expected-result verification.
- Added unit coverage using the independent 40-line golden replay and a negative lock-without-clear case. Added Chromium E2E for a verified clear and a lock that clears no lines.
- The suite now contains 21 Chromium E2E tests (19 existing plus two Line Clear cases). These are deterministic imported-replay tests, not human-speed input or physical-device validation.
- Remaining acceptance gaps: manual desktop and keyboard-only accessibility, physical touch/mobile Safari, real OS backgrounding, storage-denied/private mode and reload recovery. See `docs/WEB_CLIENT_VALIDATION.md`.
- Next: continue the learning curriculum with a distinct, replay-verifiable objective and explanatory feedback. Keep criteria tied to actual state transitions; do not infer skill/finesse ratings from aggregate input counts.
- Constraints unchanged: repository private; CircleCI only; GitHub Actions allowance exhausted; no paid spend/overages; no deployment without explicit approval; preserve original media.


## PR #98 — replay-verified Multi-line Clear drill (2026-12-20)

- PR #98, [Add replay-verified multi-line clear drill](https://github.com/sixtoast/UTetris/pull/98), passed CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e` on exact PR head `9285f4589db58a67c84f997f32927e097947b1b9`.
- Squash-merged to `main` at `a5670b39e3d2fd4f915c94da8b7ea82817243e11`; verified the live `main` branch points to that exact merge commit.
- Added `inspectReplayMultiLineClears`, reusing deterministic line-clear inspection and retaining only placements where a single lock increases the cleared-line count by at least two.
- Added Multi-line Clear Fundamentals to the replay inspector. Success feedback identifies the tick, piece, rows cleared in one placement and cumulative total. Single-line clears and locks without a clear do not pass.
- Added sim-core tests using the independent 40-line golden replay plus a negative lock-without-clear case, and two Chromium E2E cases for positive golden-replay evidence and a no-clear replay.
- The successful PR-head CI run reran the complete suite; the suite contains 23 Chromium E2E tests (21 existing plus two new cases). This is imported deterministic replay coverage, not human-speed keyboard or physical-device validation.
- Post-merge CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e` both passed on exact merge commit `a5670b39e3d2fd4f915c94da8b7ea82817243e11`.
- Remaining acceptance gaps: manual desktop/keyboard accessibility, physical touch/mobile Safari, real OS backgrounding, storage-denied/private mode and reload recovery. Product direction remains learning and solo competition; do not infer skill/finesse ratings from aggregate input counts.
- Constraints unchanged: repository private; CircleCI only; GitHub Actions allowance exhausted; no paid spend/overages; no deployment without explicit approval; preserve original media.


## PR #99 — replay-verified Hard Drop lesson (2026-12-20)

- PR #99 head `438f664548eddf14c346a14ddff971c027ffb212` passed CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e` on the exact PR head.
- Squash-merged to `main` at `b3608ae9c9678668b5a3fd19a4956c4eaeb2f6a0`; verified `main` points to that exact merge commit. Both post-merge CircleCI checks passed on the exact merge SHA.
- Added `inspectReplayHardDrops` in sim-core. Evidence is recorded only when a replay contains a hard-drop press and the canonical simulation's locked-piece count increases on that same tick. The input alone is insufficient.
- Added Hard Drop Fundamentals as DRILL 05 in the replay inspector, with tick/piece evidence on success and retry guidance when no same-tick lock is observed.
- Added positive and negative sim-core tests plus two Chromium E2E cases. The browser cases import deterministic replays; they do not establish human-speed keyboard usability or physical-device behaviour.
- The Chromium suite now contains 25 tests (23 existing plus two Hard Drop cases).
- Remaining acceptance gaps: manual desktop and keyboard-only accessibility, physical touch/mobile Safari, real OS backgrounding, storage-denied/private mode and reload recovery. See `docs/WEB_CLIENT_VALIDATION.md`.
- Constraints unchanged: private repository; CircleCI only; GitHub Actions allowance exhausted; no paid spend/overages; no deployment without explicit approval; preserve original media.

## 2026-12-20 — PR #100 merged; Soft Drop drill added

- PR #100 exact head `3a5555982fa5aac38e8febe28f4a7f0129a66212` passed CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e`; no review submissions or inline review threads were outstanding and GitHub reported the PR mergeable.
- Squash-merged PR #100 to `main` at `af0292e1fdb1bd4ef9d58a5a0eca55d4d080c14a`; independently verified the live `main` ref points to that merge SHA.
- Added `inspectReplaySoftDrops` in sim-core. It requires canonical replay state to show the active piece descending exactly one row while soft drop remains held, without a piece lock or piece change. A key press alone does not count.
- Added Soft Drop Fundamentals (DRILL 06), reporting the tick, piece and row transition, with retry guidance when no scheduled movement is confirmed.
- Added three sim-core cases (successful scheduled step, insufficient hold duration, early release) and two Chromium E2E cases (success and insufficient hold). The two browser tests wait for the golden replay import before reading its simulation build ID, avoiding a test timing race.
- Post-merge CircleCI checks on the exact merge SHA were not yet reported at the time of this documentation update; see GitHub commit status before treating the merge as fully validated. The browser suite is expected to contain 27 tests after the two additions, subject to CI confirmation.
- Scope remains local replay analysis. No backend, accounts, networked competition, telemetry, paid services, deployment, GitHub Actions or asset changes. Repository remains private and CircleCI-only.


## PR #100 validation close-out — 2026-12-20

- PR #100 head `3a5555982fa5aac38e8febe28f4a7f0129a66212` passed CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e`.
- Merge commit `af0292e1fdb1bd4ef9d58a5a0eca55d4d080c14a` is on `main`; both post-merge CircleCI checks passed on that exact SHA.
- Soft Drop Fundamentals (DRILL 06) is implemented as replay-backed evidence: a one-row active-piece descent while soft drop is held, with no lock or piece change. Three sim-core tests and two Chromium E2E cases cover positive and negative conditions, including early release in unit coverage.
- The Chromium suite now contains 27 tests (25 before PR #100 plus two new cases), confirmed by the successful exact-head and post-merge CI runs.
- The E2E tests wait for golden replay import confirmation before extracting the simulation build ID.
- This remains local replay inspection; no backend, accounts, networking, telemetry, paid services, deployment, GitHub Actions or asset changes. Repository remains private and CircleCI-only.
## PR #101 — replay-verified DAS / ARR Fundamentals (2026-12-20)

- PR #101 exact head `2017fb4c3e60f716bb7322c27016f41eb061d567` passed CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e`.
- Squash-merged to `main` at `fc3bf0a5c26f7d834c7d99acb2184afcced2b72f`. Both post-merge checks passed on that exact merge SHA.
- Added `inspectReplayHorizontalRepeats` and DAS / ARR Fundamentals (DRILL 07). Success requires a scheduled horizontal repeat to be due and canonical replay state to show the active piece moving exactly one column, without a lock or piece change. Immediate key-down movement alone does not count.
- Added three sim-core tests (due repeat, early release, immediate movement) and two Chromium E2E cases (success and early release). The browser suite now has 29 tests.
- This is deterministic imported-replay coverage, not human-speed keyboard usability or physical-device acceptance. Manual desktop/keyboard accessibility, physical touch/mobile Safari, real OS backgrounding, storage-denied/private mode and reload recovery remain outstanding.
- Constraints unchanged: private repository; CircleCI only; GitHub Actions allowance exhausted; no paid spend/overages; no deployment without explicit approval; preserve original media.
- Next: follow the task tracker and inspect the replay/simulation model for the next distinct learning objective. Keep drill criteria grounded in canonical state transitions; do not infer skill/finesse ratings from aggregate input counts.


## PR #102 — Clean Stacking Fundamentals validated (2026-12-20)

- PR #102, Clean Stacking Fundamentals (DRILL 08), was squash-merged to `main` at `5af8a4a4bb9b3c7a5c88ae50220dfe381d136b12`.
- Both post-merge CircleCI checks passed on that exact merge SHA: `ci/circleci: test` and `ci/circleci: browser-e2e`.
- The drill uses replay-derived board-hole counts before and after a single piece lock. It accepts a placement only when exactly one piece locks, no line clear occurs on that tick, and the hole count does not increase. Line-clearing placements are excluded because row removal can conceal hole creation.
- Added three sim-core cases (clean placement, hole-increasing placement rejected, line-clear placement excluded) and two Chromium E2E cases (success and no-placement negative).
- The board-hole count is a board-shape observation, not a skill rating. These are deterministic imported-replay checks, not human-input or physical-device acceptance.
- Next learning objective per roadmap: Finesse. First inspect the canonical simulation/replay state for sufficient trustworthy placement evidence; do not derive finesse grades from aggregate key counts or invent technique ratings.
- Remaining manual acceptance gaps: desktop/keyboard accessibility, physical touch/mobile Safari, real OS backgrounding, storage-denied/private mode and reload recovery. Repository remains private; CircleCI only; no paid spend/overages; no deployment without explicit approval.


## Finesse evidence — placement segmentation in progress

- PR #103's Finesse evidence model is merged at `f93a6b2ef34fe72d0d2065ff58874d5d2c6dcedc`; both CircleCI Node/build and Chromium E2E checks passed on that exact merge SHA.
- The follow-up branch `feat/finesse-placement-evidence` adds `inspectReplayPiecePlacements` to sim-core. It segments replayed piece lifecycles from initial spawn or successful HOLD replacement to confirmed lock and preserves the start state, board, event segment and lock tick.
- Exact locked cells are exposed only for non-line-clearing board deltas with exactly four newly occupied cells. Line-clear compaction, same-tick HOLD-and-lock and unexpected deltas are explicitly marked unavailable; no finesse score is produced.
- Added a basic one-tick hard-drop fixture and sim-core tests for confirmed lock, HOLD replacement, unresolved segments and ambiguous same-tick HOLD/lock.
- This branch has not yet been validated by CircleCI. The broader independent fixture matrix and bounded reference search remain outstanding. No browser UI or manual-device acceptance is claimed.


## PR #104 — Finesse placement evidence validated (2026-12-20)

- PR #104, `feat/finesse-placement-evidence`, was squash-merged to `main` at `6618da43cee0ee358d179b74a462df8b3a2be177`.
- CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e` both passed on the exact PR head `f542879f7727d985ecb365173e0a5c760a8de381` and subsequently both passed on the exact merge commit `6618da43cee0ee358d179b74a462df8b3a2be177`.
- `inspectReplayPiecePlacements` segments canonical replay piece lifecycles from initial spawn or successful HOLD replacement through confirmed lock. It preserves start tick/event sequence, piece identity/state, starting board, ordered segment events and lock tick.
- Exact locked-cell geometry is withheld when line-clear compaction, ambiguous same-tick HOLD/lock or unexpected board deltas prevent reliable attribution. A basic hard-drop fixture and unit coverage exercise normal lock, HOLD replacement, unresolved placement and same-tick ambiguity.
- No finesse grade, optimality claim, reference search or UI was introduced. The independent fixture matrix and bounded reference search remain outstanding.
- Next: expand independent placement fixtures across all seven pieces, legal orientations, SRS kicks, stack/boundary cases and DAS/ARR timing, then prototype deterministic bounded reference search with explicit completeness reporting.
- Existing manual acceptance gaps remain: human-speed keyboard usability, desktop/keyboard accessibility, physical touch/mobile Safari, real OS backgrounding, storage-denied/private mode and reload recovery.
- Constraints unchanged: private repository; CircleCI only; GitHub Actions allowance exhausted; no paid spend/overages; no deployment without explicit approval; preserve original media.

## 2026-12-20 — Independent finesse placement orientation matrix

- Added a 28-case fixture for all seven tetrominoes in all four orientations at a fixed interior anchor, with explicit expected locked-cell coordinates.
- Added sim-core tests for piece-cell geometry, board locking and collision against an occupied mino cell. This validates static geometry only; it does not establish spawn-to-target reachability or a finesse score.
- Existing SRS kick/boundary/stack and DAS/ARR fixtures remain separate mechanics suites and are referenced by the new fixture manifest.
- CircleCI validation is required on the PR head and exact merge SHA before this increment is treated as verified.



## 2026-12-20 — PR #106 merged; observed replay-path fixtures started

- PR #106 head `8c2c5802a9efd41a514006bd8f307635c80cc70f` passed CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e`. It was squash-merged at `ee6892b81ad5b929a0bbb7fe1fd474c6f55eeac7`; both post-merge CircleCI checks passed on that exact SHA.
- Started `test/replay-placement-path-fixtures` from the validated merge commit.
- Added two hand-derived replay-path cases for seed-A I: unobstructed clockwise rotation then hard drop; and rightward immediate movement plus the first DAS repeat at tick 40 followed by hard drop at tick 41.
- Added sim-core assertions comparing replay segmentation, initial piece state, event ownership, lock tick and exact locked-cell coordinates against the fixture.
- The rotation case uses the zero-offset SRS candidate; non-zero kick, stack and boundary path fixtures remain outstanding. No reference search, finesse cost, score, UI, backend or deployment was added.
- CircleCI has not yet run on this new branch. The fixture and test are pending exact-head validation.
- Constraints unchanged: private repository; CircleCI only; GitHub Actions allowance exhausted; no paid spend/overages; no deployment without explicit approval; preserve original media.


## 2026-12-20 — PR #107 validated; replay ARR boundary follow-up

- PR #107 merge commit `257d9ce4153ff100c0344c71acbd2541f86d5774` has verified CircleCI `ci/circleci: test = success` and `ci/circleci: browser-e2e = success` on the exact merge SHA.
- Follow-up branch `test/replay-arr-placement-path` adds an independently derived I-piece replay placement through immediate movement, DAS at tick 40, ARR at tick 48 and hard drop at tick 49. Expected locked cells are explicitly recorded at x=6..9, row 39.
- The new branch still awaits CircleCI validation. Non-zero SRS kick and stack/boundary replay placements remain the next evidence gap; finesse grading remains blocked on observed/reference parity.
- No UI, backend, paid service or deployment changes. Repository remains private; CircleCI only.


## PR #108 validation close-out — 2026-12-20

- PR #108, `test: cover ARR repeat in replay placement paths`, was squash-merged at `e8582c43843a298121e4aef74ef69fe6f6d21c46`.
- CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e` both passed on exact PR head `8ed4deac253c43e54b5e4cbadc565563e4a55806` and exact merge SHA `e8582c43843a298121e4aef74ef69fe6f6d21c46`.
- The observed I-piece replay fixture now covers immediate movement on tick 0, DAS repeat on tick 40, ARR repeat on tick 48 and hard drop on tick 49; expected locked cells are x=6..9 on row 39.
- No reviews or review threads were returned. No UI, backend, finesse score, reference search, paid service or deployment was added.
- Next evidence gap: independently derived replay paths that force non-zero SRS kick outcomes and stack/boundary placements. HOLD/reference parity remains required before bounded reference search or any finesse grade.
- Constraints unchanged: private repository; CircleCI only; no paid spend/overages; no deployment without explicit approval; preserve original media.


## 2026-12-20 — observed replay floor-kick fixture added

- Started `test/replay-floor-kick-path` from the fully CI-validated PR #109 merge SHA `6d92544bb19e4a77fd72a2bedf518f1b7043c965`.
- Added an independently hand-derived seed-A I-piece replay path that reaches the floor using soft-drop timing, then requires the fourth 0>R I-piece SRS kick candidate.
- The fixture records the intermediate active-piece state after rotation and the same-tick soft-drop step (orientation R, origin 4,36), then the confirmed lock cells x=6, y=36..39.
- Added a fixture-driven sim-core assertion for the intermediate state and final piece-placement segment. No production simulation code, UI, finesse score, reference search, backend, paid service or deployment changed.
- This covers a non-zero floor-boundary kick. Stack-obstructed replay kicks and HOLD/reference parity remain outstanding; no optimality or finesse-cost claim is made.



## 2026-12-20 — stack-obstructed replay kick fixture in review

- PR #110 is merged at `294b3eba02bc3e4d71007ba4f0fa4fa27c602cbe`; both CircleCI test and browser-E2E checks passed on that exact merge SHA.
- Added a hand-derived seed-A replay path in the next increment: I locks on the floor, O creates stack blockers, and Z uses the second non-zero 0>R kick candidate after candidates 0 and 1 are blocked.
- The replay fixture/test asserts the intermediate rotated state, blocker geometry, three piece lifecycle segments and exact final locked cells.
- HOLD/reference parity, bounded reference search and finesse cost remain outstanding. No finesse score, UI, backend, paid service or deployment is introduced.

## Latest engineering checkpoint — 2026-12-20

- PR #111 is merged at `d3b85f448d773b92f2a20ca6d44b5eceead7b713`; CircleCI `test` and `browser-e2e` both passed on that exact merge SHA.
- The observed replay placement fixture now covers an unobstructed rotation, DAS/ARR boundaries, a non-zero floor kick and a stack-obstructed non-zero kick.
- Current focused increment: add a seed-A empty-HOLD replacement path and assert the held piece's lifecycle ends, the replacement segment starts at the HOLD event sequence, and its confirmed lock geometry matches the independent fixture.
- This increment is being validated on a short-lived branch. Do not claim it passes until both CircleCI checks are green on its exact PR head and again on its merge SHA.
- Remaining finesse evidence gaps include occupied-HOLD swap placement parity and the full declared input-profile/reference matrix. No reference solver, finesse score, UI or backend is authorised by this evidence increment.


## 2026-12-20 — PR #112 merged and occupied-HOLD evidence started

- PR #112 empty-HOLD replacement fixture passed both CircleCI checks on exact PR head `7b7d203ea726f51b7c4be97273bd77dd3673af4b` and exact merge SHA `4d3338387740f390b6423b7d9f6ed63bedc94ed7`.
- Started `test/replay-occupied-hold-continuity` from that validated merge commit.
- Added an independently derived seed-A occupied-HOLD replay: I is stored, O locks, then Z is swapped for stored I; the restored I locks above the O stack.
- The new fixture/test asserts four lifecycle segments, the second HOLD event boundary, the replacement's canonical spawn state, the O-occupied starting board and exact I lock cells.
- Existing simulation fixtures already cover due DAS repeat after HOLD and soft-drop-held interval restart after HOLD. The broader timing/reference matrix remains incomplete.
- No production simulation, UI, backend, paid service, GitHub Actions, deployment or media assets changed. CircleCI only; no local test execution is claimed.


## 2026-12-20 — occupied-HOLD ARR continuity replay increment

- Started `test/replay-hold-arr-continuity` from the post-merge-validated PR #113 commit `23f98d6a479f8debf546f0816233c83d70a48e86`.
- Added an independently derived seed-A replay that preserves a held left direction and its scheduled ARR repeat through an empty-HOLD replacement, an O lock and an occupied-HOLD swap.
- The restored I piece is asserted at x=2 after the tick-48 ARR repeat and locks above the O stack on tick 49; the test also checks all four piece lifecycle segments, HOLD event boundaries and the replacement's starting board.
- This extends one observed HOLD/timing path only. The broader mechanics/reference matrix and finesse cost/search contract remain incomplete.
- CircleCI exact-head validation is pending. No local test execution is claimed; no production simulation, UI, backend, paid service, GitHub Actions, deployment or media assets changed.


## 2026-12-20 — opposite-direction fallback replay increment

- Verified PR #114 merge SHA `4fc44d25a6281620f83ff352db71d72ec9243bed`: CircleCI test and browser-E2E both passed on the exact merge commit.
- Reviewed the roadmap, task backlog, replay contract and finesse evidence gate. The next uncovered timing interaction was most-recent-direction fallback after an occupied-HOLD replacement.
- Started `test/replay-opposite-direction-fallback-hold` from the validated PR #114 merge.
- Added an independently derived seed-A replay: left is held, right takes priority, O is locked between empty and occupied HOLD transitions, then releasing right falls back to left with a fresh DAS deadline at tick 87.
- The restored I moves left on tick 87 and locks above O on tick 88. The fixture/test assert held-state priority, deadline, four lifecycle segments, occupied starting board and exact lock geometry.
- Exact-head CircleCI validation is pending. No local test execution is claimed. No production simulation, UI, backend, paid service, GitHub Actions, deployment or media assets changed.


## Latest validated engineering state — 2026-12-20

- PR #115 (`test: cover opposite-direction fallback across occupied HOLD`) was squash-merged to `main` at `c15fb064119d8bbe73c316ad6dd7f3907e045717`.
- CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e` both passed on that exact merge SHA.
- The replay-placement evidence now includes observed rotation, DAS/ARR, floor-kick, stack-obstructed kick, empty-HOLD, occupied-HOLD, ARR continuity across occupied HOLD and opposite-direction fallback across occupied HOLD paths.
- Remaining observed/reference matrix gaps include soft-drop combined with horizontal fallback, lock-delay interactions and other key-transition/timing combinations. Bounded reference search and finesse grading remain blocked until the full mechanics matrix, explicit cost model and search-completeness contract are reviewed and accepted.
- No production simulation code, UI, backend, paid service, deployment, GitHub Actions workflow or original media changed in PR #115. CircleCI remains the CI provider; no paid spend or overages.


## Combined soft-drop and blocked-fallback evidence — 2026-12-20

- Extended the seed-A occupied-HOLD I/O/Z/I replay to hold soft drop across the empty-HOLD replacement, O lock and occupied-HOLD swap.
- The restored I reaches row 37 on tick 286 but is not yet grounded; it can descend once more at the right wall. Releasing right falls back to still-held left with a fresh DAS deadline at tick 326.
- The tick-326 fallback repeat is blocked by the wall and the O stack. The scheduler consumes the due repeat without moving the piece; the test asserts no lock-delay reset is consumed and grounded elapsed time reaches 28 ticks by the end of tick 326 (ground contact begins on tick 298).
- Hard drop on tick 327 confirms the replacement I lock at columns 6–9, row 39. Expected intermediate state and final cells are authored in the replay fixture, not generated by the test.
- This is a single combined timing case and does not demonstrate a successful grounded reset. The broader key-transition/timing matrix, reference-search completeness contract and explicit cost model remain outstanding. No production simulation, UI, backend, paid service, deployment, GitHub Actions or original media changed. CircleCI is the only CI provider; no local test execution is claimed.


## Combined soft-drop and blocked-fallback evidence — 2026-12-20

- Extended the seed-A occupied-HOLD I/O/Z/I replay to hold soft drop across the empty-HOLD replacement, O lock and occupied-HOLD swap.
- The restored I reaches row 37 on tick 286 but is not yet grounded; it can descend once more at the right wall. Releasing right falls back to still-held left with a fresh DAS deadline at tick 326.
- The tick-326 fallback repeat is blocked by the wall and the O stack. The scheduler consumes the due repeat without moving the piece; the test asserts no lock-delay reset is consumed and grounded elapsed time reaches 28 ticks by the end of tick 326 (ground contact begins on tick 298).
- Hard drop on tick 327 confirms the replacement I lock at columns 6–9, row 39. Expected intermediate state and final cells are authored in the replay fixture, not generated by the test.
- This is a single combined timing case and does not demonstrate a successful grounded reset. The broader key-transition/timing matrix, reference-search completeness contract and explicit cost model remain outstanding. No production simulation, UI, backend, paid service, deployment, GitHub Actions or original media changed. CircleCI is the only CI provider.


## 2026-12-20 — replay-level grounded lock-reset cap increment

- PR #117 merge SHA `87e2776bd9da30c8c2c1353d96981553e8d39a1f` now has both CircleCI checks passing on the exact merge commit: `ci/circleci: test` and `ci/circleci: browser-e2e`.
- Started `test/replay-grounded-lock-reset-cap` from that validated merge.
- Added a hand-derived seed-A replay that soft-drops the initial I to grounded contact at tick 252, then performs 16 successful grounded horizontal movements across ticks 253–268.
- The replay expects movement 1 and movement 15 to consume lock resets, with the timer at zero; movement 16 remains successful but cannot consume reset 16, so grounded elapsed time advances to one tick.
- Hard drop on tick 269 confirms the final I placement at columns 3–6, row 39. Added explicit fixture expectations and a dedicated replay-playback/placement-segmentation test.
- No production simulation code changed. No local test execution is claimed; exact-head CircleCI validation is required. No UI, backend, paid service, deployment, GitHub Actions or original media changed.


## 2026-12-20 — Same-tick opposite-direction replay ordering

A paired canonical replay test now covers opposite sequence orders for a same-tick left key-down/key-up while right remains held. The test checks resulting active direction, held flags, immediate movement, DAS deadline and the next scheduled repeat. This is one targeted event-order case, not completion of the broader timing matrix or the finesse evidence gate. Reference search and finesse grading remain blocked on broader mechanics parity, an explicit cost model and a search-completeness contract. Exact-head and post-merge CircleCI checks are required before calling this increment validated.


> **Current working increment:** selected replay-level same-tick clockwise rotation/hard-drop ordering in both event orders, with literal locked-cell oracles. Held horizontal/soft-drop continuity and rotation/HOLD orderings remain open.


## Current working increment — same-tick HOLD / rotation replay ordering

A new canonical replay integration test covers HOLD → clockwise rotation and clockwise rotation → HOLD. It verifies that the replacement T piece is rotated only when rotation follows HOLD, and checks held-piece type, queue state and elapsed tick. This is selected R-level evidence; it does not establish held-piece orientation retention or complete the event-order matrix. Exact-head and post-merge CircleCI validation remain required.
