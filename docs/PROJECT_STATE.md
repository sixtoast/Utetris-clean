## 2027-01-02 — Finesse browser progression test correction

- Exact previous head `7bad3a2f7873840b40def91969ce31a774f98488`, PR #26, was tested by GitHub Actions [run #459](https://github.com/sixtoast/Utetris-clean/actions/runs/52561559363).
- Simulation/web-input tests passed; production browser build passed; Chromium E2E finished with 60 passed and one failed.
- The sole failure was a test-journey assumption: the E2E attempted to advance through Lessons 03–08 without completing them. The trainer intentionally reveals Next Lesson only after the current placement is confirmed. This is not evidence of a gameplay defect.
- Corrected the E2E to execute each lesson's documented rotation/movement/drop sequence, assert TARGET MATCHED, then advance. It also asserts Next Lesson is hidden after the final lesson.
- Correction commit: `2b7fd8588328b0f4b00ea05348b610a71c384210`. Exact-head CI is pending. No source gameplay or sim-core changes, merge, deployment or physical-device test.

## 2026-12-29 — Finesse curriculum expansion and GitHub Actions validation

- Owner has explicitly scoped this conversation to Finesse. The Finesse branch remains isolated from Downstack and other training workstreams.
- GitHub Actions is the sole repository CI provider. .github/workflows/ci.yml runs simulation/web-input tests, production build and Chromium E2E for pull requests to main, pushes to main, and manual dispatch. .circleci/config.yml is removed from the Finesse branch.
- Exact CI migration head 816b7b6c4a1df830b93484abb02459d26d00ffdd passed GitHub Actions [run #452](https://github.com/sixtoast/Utetris-clean/actions/runs/52418563327): dependency installation, simulation/web-input tests, browser build and Chromium E2E all completed successfully.
- Since that run, the Finesse curriculum has expanded from two mirrored T-piece lessons to eight guided lessons covering all seven tetrominoes. New unit coverage executes every reference route through canonical sim-core and checks exact four-cell locks; keyboard E2E now checks navigation through all eight lessons.
- Expanded curriculum exact-head validation is pending. Do not reuse run #452 as evidence for the newer source changes.
- PR [#26](https://github.com/sixtoast/Utetris-clean/pull/26) remains draft/open/unmerged. No merge or deployment has been authorised. Physical iPhone Safari validation remains outstanding.
- No Downstack source, shared simulation/input code, replay-review code, paid service or dependency was changed in this Finesse increment.

## 2026-12-29 — CI platform standardised on GitHub Actions

- Owner explicitly changed the project CI preference from CircleCI to GitHub Actions.
- `.github/workflows/ci.yml` is the canonical validation workflow. It runs simulation/web-input tests, the browser production build and Chromium E2E on pull requests to `main` and pushes to `main`; a manual `workflow_dispatch` trigger is available.
- Removed the obsolete `.circleci/config.yml` from this branch so it cannot reintroduce a competing CircleCI pipeline.
- Exact PR #26 head `55d071696cf64b1edc3b9fb026b0b30c8039357a` passed GitHub Actions run [#450](https://github.com/sixtoast/Utetris-clean/actions/runs/52417613507): 564 simulation tests, 91 web-input tests, 14 adapter tests, Vite production build and 61/61 Chromium E2E.
- PR #26 remains draft/open/unmerged. The latest source validation does not include the CI migration commit below; validate that new exact head before treating the branch as ready.
- No production deployment or merge is authorised by this CI change. Downstack coaching remains incomplete.

## Research update — 2026-12-29 (FOUR reference audit)

- Full visible FOUR catalogue audit documented in [docs/FOUR_REFERENCE_RESEARCH.md](./FOUR_REFERENCE_RESEARCH.md): 60 topic pages plus the About page (61 linked pages in total), spanning openers, mid-game methods, finesse, stacking, perfect clears, SRS, Tetris Effect and miscellaneous topics.
- FOUR is adopted as a long-term learning/research reference, not as an implementation spec. Its mechanics and routes must be checked against UTetris sim-core and handling/ruleset. Its About page reserves all rights; no content/media/code was copied.
- Future learning-path candidates include T-Spin/SRS teaching, Tetris counting, donation/skimming, stacking, queue-aware openers, solver-backed PC drills and advanced optional combo/challenge modes. These do not change the current validation gate or the priority of core playability.
- Research limitations: visual examples/videos not independently replayed; success percentages not independently recomputed; some pages explicitly incomplete or theoretical; source freshness needs rechecking.

## Authoritative current status — 2026-12-27 (mobile post-run fix merged; Cloudflare production deployed)

- **Repository:** `sixtoast/Utetris-clean`; `main` includes merge commit `55c5ded13a0366823ce54004fa3c416ec0ba71e0` (PR #21).
- **PR #21:** [Keep post-run actions visible on mobile](https://github.com/sixtoast/Utetris-clean/pull/21) merged after explicit owner approval. Exact PR head `c190ab20f39202aa29f9132c5baa118697399141`; GitHub Actions [run #180](https://github.com/sixtoast/Utetris-clean/actions/runs/52021234869) passed simulation/web-input tests, production browser build and Chromium E2E, including 390px viewport checks for failed Sprint and terminal Cheese.
- **Player-facing change:** terminal Sprint/Cheese screens use a compact mobile layout, scroll the result panel into view, and show **Run It Back** plus **Export Replay** when replay capture verifies. Run It Back starts a new run; it does not resume the ended run.
- **Cloudflare Pages:** existing project `utetris` now connects to `sixtoast/Utetris-clean`, production branch `main`; existing build settings preserved (`npm run build`, output `dist/web`, root `/`). Production auto-deploy is enabled. Site address: https://utetris.pages.dev.
- **Production deployment:** Cloudflare deployment `3b0d8e29-087a-49ab-841c-32a4c6a0072b` completed successfully (queue, initialize, clone, build and deploy all succeeded). Canonical production URL: https://utetris.pages.dev; version URL: https://3b0d8e29.utetris.pages.dev. Deployment was built from main commit `92bc6c7b3f60a4364e02a85208be51b7526221df`.
- **Vercel:** remains blocked by its free build-rate limit; no paid upgrade used.
- **Validation limits:** Chromium mobile viewport E2E passed; physical iPhone/mobile Safari testing has not been performed. Re-test the loss screen on the user's iPhone after deployment.
- **Downstack:** real-player Cheese replay collection and human review across 10L/18L/100L remain outstanding. Downstack coaching is not complete; do not move to finesse.

---

## Authoritative current status — 2026-12-27 (mobile post-run actions in progress)

- **Repository:** `sixtoast/Utetris-clean`; `main` is `2123f878c3338ef373865c0a97792c380ceb9fc4`.
- **PR #20:** merged at `2123f878c3338ef373865c0a97792c380ceb9fc4`. Post-merge GitHub Actions [run #178](https://github.com/sixtoast/Utetris-clean/actions/runs/52020441301) passed simulation/web-input tests, production browser build and Chromium E2E.
- **Current fix branch:** `fix/mobile-post-run-actions`. The mobile result layout now has a dedicated terminal state, scrolls the loss/result overlay into view, and exposes the verified replay export beside the retry action. Sprint and Cheese terminal E2E assertions now require both actions to be visible in the mobile viewport. This work is awaiting PR creation and exact-head CI.
- **Release state:** no deployment. Vercel's recent free build-rate limit remains a separate release blocker. No physical iPhone/mobile Safari validation is claimed.
- **Downstack evidence:** real-player Cheese replay collection and human review across 10L/18L/100L remain outstanding. Downstack coaching is not complete; do not move to finesse.

---

## Authoritative current status — 2026-12-26 (PR #20 CI passed; awaiting owner merge approval)

- **Repository:** `sixtoast/Utetris-clean`; branch: `feat/local-coaching-feedback`; PR: [#20](https://github.com/sixtoast/Utetris-clean/pull/20); validated code head: `7e22206a9571ecf72d8d7a1ce48c0bdf4a2aed6c`.
- **PR #19:** merged at `ae2520d3c22fd0fbb0dee85bb6dc8e13befe0b00`. Post-merge workflow [#51985002509](https://github.com/sixtoast/Utetris-clean/actions/runs/51985002509) passed simulation/web-input tests, browser build and Chromium E2E.
- **Current change:** adds a local-only human review panel to the Replay Inspector. Reviewers can mark the selected coaching explanation accurate, unclear, misleading or unsupported, add an optional note, and export versioned JSON. Feedback remains in memory until export; no network request or persistent storage is added.
- **Export privacy:** an explicit allow-list excludes replay payloads, board/queue state, seeds and generated player/profile identifiers. Tick, move number and coaching text identify the reviewed explanation. User-written notes are exported verbatim; the UI warns against including personal details.
- **Exact-head validation:** GitHub Actions [run #175](https://github.com/sixtoast/Utetris-clean/actions/runs/51985569734) passed on `7e22206a9571ecf72d8d7a1ce48c0bdf4a2aed6c`: simulation/web-input tests, browser production build and Chromium E2E. No local test execution is claimed.
- **Release state:** PR #20 is open and mergeable, with no review submissions or outstanding review threads. The Vercel status is blocked by the free build-rate limit; this is separate from code CI. No deployment was initiated. No physical iPhone/mobile Safari test is claimed.
- **Evidence limits:** feedback exports are human-review annotations, not a replay corpus. Reviewers still need the corresponding consented replay to verify exact board/queue evidence. No real-player corpus or completed human review exists yet. **Downstack coaching is not complete.**
- **Next:** request explicit owner approval before merging PR #20. Then continue collecting consented 10L/18L/100L Cheese replays and reviewing route fidelity, placement counts, counterfactual claims and clarity. Do not move to finesse until the downstack completion standard is met.

---

## Authoritative current status — 2026-12-26 (post-PR #18)

- **Repository:** `sixtoast/Utetris-clean`; PRs #10–#18 are merged into `main`. PR #18 merge commit: `6445eea003d6b1f964822ae08aa74cbf51549ae5`.
- **PR #18 delivery:** complete Blockfish multi-placement replay with exact queue/HOLD transitions, 100L refill handling, partial-prefix reporting and later landing-divergence reporting.
- **Exact-head validation:** UTetris CI [run #171](https://github.com/sixtoast/Utetris-clean/actions/runs/51981230089) passed simulation/web-input tests, browser build and Chromium E2E on `185ae51e3baf58876e3426d7b4ef545bc330c943`. Blockfish adapter smoke [run #100](https://github.com/sixtoast/Utetris-clean/actions/runs/51981230102) and 30-position benchmark [run #65](https://github.com/sixtoast/Utetris-clean/actions/runs/51981230075) passed on the same head.
- **Benchmark limits:** 537/537 first placements reproduced and applied; 13/537 complete sequences finished within UTetris's known queue; 524/537 ended at Blockfish's terminal HOLD-only extension. Exact-refill/no-refill later landing divergence occurred in 85/537. All 30 bounded bottom-row route searches exhausted their 512-node budgets without retaining a route. This is inconclusive, not proof of impossibility.
- **Evidence limits:** the corpus is synthetic. It does not establish move quality, optimality, human-player performance or coaching effectiveness. No real-player replay corpus or human coaching review has been completed. **Downstack coaching is not complete.**
- **Release status:** Vercel's separate check is blocked by its free build-rate limit. No manual deployment was initiated; no physical iPhone/mobile Safari testing is claimed.
- **Next priority:** build and review a consented, privacy-safe sample of real-player Cheese replays across 10L/18L/100L; report sample coverage by target, garbage generator, ruleset/mechanics version and outcome; human-review explanations against canonical replay evidence. Do not move to finesse until the documented downstack completion standard is met.

---

## Authoritative current status — 2026-12-26

- **Repository:** `sixtoast/Utetris-clean`; PR #18 targets `main` from `feat/blockfish-multi-placement-replay`.
- **Merged delivery:** PRs #10–#17 are merged. PR #18 adds complete Blockfish multi-placement replay with queue/HOLD transitions and exact 100L refill handling; it remains open pending owner approval to merge.
- **PR #18 source head:** `b601973065cfa1a57fd275057e2722daf0f99b61`. Exact-head GitHub Actions run [#170](https://github.com/sixtoast/Utetris-clean/actions/runs/51979129241) passed simulation/web-input tests, production browser build and Chromium E2E. Dedicated 30-position benchmark [run](https://github.com/sixtoast/Utetris-clean/actions/runs/51979129267) and adapter smoke [run](https://github.com/sixtoast/Utetris-clean/actions/runs/51979129286) passed.
- **Benchmark evidence:** 537/537 first-placement paths reproduced and fully applied. Complete-line replay completed 13/537 suggestions; 524/537 ended at Blockfish's terminal HOLD-only extension after the known UTetris queue was exhausted. All 537 replayed prefixes were fully applied. Exact-refill/no-refill replay had 85/537 later landing divergences. All 30 UTetris bottom-row searches exhausted their 512-node budgets; no route was retained, which is inconclusive.
- **Interpretation:** the corpus is synthetic. This validates compatibility and replay behaviour, not move quality, optimality or human-player performance. Human replay evaluation and human review remain outstanding. Downstack is not complete.
- **Deployment:** Vercel's status check is blocked by its build-rate limit. No manual deployment was initiated. No physical iPhone/mobile Safari test is claimed.
- **Release control:** repository `AGENTS.md` requires explicit owner approval before merge. Do not merge PR #18 without that approval.
- **Next priority:** after the documentation follow-up is validated and PR #18 is approved/merged, move towards consented, privacy-safe real-player replay evaluation and human-reviewed downstack coaching. Do not start finesse until the downstack completion standard is met.
---

## Preserved project-state history
# UTetris Project State

**Last updated:** 2026-12-24  
**Canonical repository:** https://github.com/sixtoast/Utetris-clean  
**Working branch:** `main`  
**Port source:** `sixtoast/UTetris` commit `ec10b90b13c5505a7a1b2b0cd3423c4bc692c4b2`  
**Port commit:** `d3ebad668eafaa9c67e3ae088927b01617df2eba`

## Current status

The clean repository contains the verified 152-file source snapshot from legacy main commit `ec10b90b13c5505a7a1b2b0cd3423c4bc692c4b2`; paths and Git blob SHAs were compared, including all seven original images. The complete historical `docs/SESSION_LOG.md` has been ported byte-for-byte and is linked from the README. The original repository remains untouched as a fallback.

No legacy branch history was recreated. The focused worker changes from old PR #268 and prepared-training work from old PRs #213–#217 are consolidated in clean PR #1 on `feat/cheese-downstack-worker`. PR #1 adds off-thread Cheese downstack analysis, two deterministic lessons, progressive hints, replayable solutions and concrete replay-placement comparisons. The replay-position jump (#262) and original-garbage opening-change feedback (#267) were already present in the baseline and were not duplicated.

PR #1 was squash-merged into `main` at `9177af15045eb129db71729165e2845b7f88e852` after the source-matched GitLab Beta mirror passed the complete Node 22, Vite and Chromium validation pipeline.

PR #2 added replay-level downstack focus, bounded practice challenges from the player's exact Cheese replay positions, and concrete geometric route guidance. It was squash-merged at `e79ca5b1c5b86d5705ab0261be0955fe87f465ae`.

## Player-facing implementation present in the port

- Browser Sprint 40 with keyboard and touch input, pause/resume, local profile and progress.
- Deterministic simulation core with versioned rules, SRS, queue/randomiser, gravity, lock delay, line clears and garbage handling.
- Replay capture, export/import, deterministic playback and replay-derived analysis.
- Focused practice drills, prepared scenarios, Cheese Race 10L/18L/100L, and replay-derived downstack practice from real Cheese positions.
- Stacking and downstack observations, including original-garbage provenance and replay review.

These capabilities are present in the clean port. The merged source passed GitLab CI, including deterministic simulation/web-input tests, the production build and all 54 browser E2E tests. This does not establish physical-device or production readiness.

## Validation and release state

- **Port integrity:** verified; the 152-file source snapshot matches legacy main by Git blob SHA. The GitLab validation mirror contains the 157-file PR source tree; the latest changed client and E2E files were synced from GitHub.
- **PR #1 CI:** passed on GitLab Beta pipeline [3243672060](https://gitlab.com/six-group5701852/utetris/-/pipelines/3243672060), mirror commit `2c5a1979be0d3f108f1d0678cd7c219d91e8d198`; all 14 changed PR files were verified byte-for-byte against the GitHub head. The final documentation update also passed [pipeline 3243688950](https://gitlab.com/six-group5701852/utetris/-/pipelines/3243688950).
- **PR #2 CI:** passed on source-matched GitLab Beta pipeline [3243790304](https://gitlab.com/six-group5701852/utetris/-/pipelines/3243790304), mirror commit `90cbfada1dc8af437f091ca65b1a07300aa864e7`. Results: 519 simulation tests, 58 web tests, production build and 54/54 Chromium Playwright E2E tests. All 11 changed files were verified byte-for-byte against the merged GitHub PR head.
- **Simulation tests:** 519 passed, 0 failed.
- **Web input tests:** passed.
- **Production build:** passed.
- **Browser E2E:** 54 passed, 0 failed, using Chromium and one Playwright worker. This includes the worker deserialisation-fallback path, pause/resume focus, replay playback, seeded Sprint and Cheese runs, mobile layouts, and both prepared lessons.
- **Local tests:** not run; validation evidence is from the GitLab CI runner.
- **Physical iPhone/mobile Safari:** not tested.
- **Deployment:** none from the clean repository. No deployment is authorised without explicit approval.
- **CI constraints:** CircleCI usage budget remains exhausted; do not trigger CircleCI. GitLab Beta is the approved no-cost validation route.

The clean port and the replay-derived downstack coaching increment are merged and CI-validated, but they are not deployed, physically device-tested or production-ready.

## Current product priorities

1. Continue downstack coaching using sustained Cheese runs, real piece sequences, garbage patterns and replay evidence. PR #2 added replay-level next-practice focus, replay-derived one-to-three-piece practice and concrete route guidance. PR #4 added exact-position attempt history and a cautious repeat prompt, squash-merged at `c4414f0c3fb3bc705b646d58c49defd159e57d55`. PR #6 then made the challenge identity ruleset-, ruleset-version- and randomiser-version-aware, and shows exact-position evidence during practice; it was squash-merged at `f7d72fab96776c4b72f03ff31a2de8c7aa585b29`. Source-matched GitLab Beta pipeline [3244073724](https://gitlab.com/six-group5701852/utetris/-/pipelines/3244073724) passed on mirror commit `4016fea8cf7685053813fa3e8e60e9de25fd8608`: 519 simulation tests, 65 web tests, production build and 54/54 Chromium E2E tests. All five changed files matched the mirror by Git blob SHA. This remains exact-position repeatability evidence, not cross-run skill grading or a completion standard.
2. Cross-run downstack evidence across varied Cheese seeds is implemented in PR #8, squash-merged at `cdf8e8c18dc17d551e2154ad4843e2c4b0943136`. Samples are separated by witness window, Cheese target (10L, 18L or 100L), garbage generator and mechanics version. Source-matched GitLab Beta pipeline [3244187652](https://gitlab.com/six-group5701852/utetris/-/pipelines/3244187652) passed 519 simulation tests, 64 web tests, production build and 54/54 Chromium E2E tests. This remains descriptive evidence, not a skill rating. Next define a defensible downstack completion standard. Current observations are bounded and untimed; they are not a validated skill grade, optimal-route solver or complete adaptive lesson.
3. Only after downstack coaching is complete, move to finesse, then lookahead, then T-spins/openers and other advanced modules.
4. Keep improving the complete player journey: start, play, controls, feedback, finish, results and restart.

## Product and engineering constraints

- Learning and solo competitive play have equal priority; live human multiplayer, matchmaking and online lobbies are excluded. Offline computer-controlled opponents are approved as a future direction.
- Keep one active feature branch wherever possible. Reuse it for related changes, integrate and merge useful work promptly, and avoid stacked or abandoned draft PRs.
- Prioritise useful player-facing improvements over unnecessary refactoring, tests, documentation or infrastructure.
- Keep validation proportionate. Do not claim tests passed if they were not run.
- Initial budget is R0. No paid services or deployments without explicit approval.
- Preserve original media, attribution and provenance. Do not expose private account information or precise locations in public rankings.
- Use UK English and consider South African conditions and costs.

## Migration approach

The new repository is the sole development destination once its build and core player journeys are verified. The old repository remains an untouched fallback during this transition. Port only useful, reviewed changes from its open PRs; do not reproduce its branch history. Do not delete or archive the old repository until the new one has been validated.

## Historical implementation record

The sections below are retained as dated engineering history from the legacy repository. Their branch names, PR states, CI results and repository references describe the old repository at the time they were written; they are not current instructions or status for the clean repository.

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
- Legacy-repository PR #8 was closed as superseded; its original branch remains preserved. Do not treat that legacy branch's historical 46-test reconstruction as verified test evidence.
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


---

## Recent branch updates — 2026-12-24 to 2026-12-25

## 2026-12-25 — Sprint native keyboard button activation

- The global game-key handler previously prevented native Enter/Space activation on focused buttons. This could leave Pause/Resume and other button controls unusable with standard keyboard activation.
- Focused buttons now retain native Enter activation. Space also retains native activation except while the run is active and focus is on Pause, where Space remains the hard-drop shortcut; while paused, Space activates Resume.
- The Sprint controls E2E now covers active Space hard drop, Enter pause, Space resume, Escape pause and visible Start-button resume. This is authored coverage only: no test/build/E2E execution or physical-device validation is claimed.


## 2026-12-24 — Sprint keyboard-start focus coverage

- The Sprint start/pause/resume E2E now starts the run by focusing the visible Start button and pressing Enter. It then asserts that the run starts and focus moves to the visible pause control, covering the keyboard-start path as well as subsequent pause/resume behaviour.
- This test change is authored but not executed. It does not establish browser or device validation.

## 2026-12-24 — Sprint start focus hand-off

- Starting a run from the overlay now transfers focus to the visible pause control after the overlay is hidden. The old Start button is inside a visibility-hidden overlay and cannot reliably retain focus.
- The change is limited to starts where the overlay was visible; restarting an already-active run does not steal focus from the restart control.
- Updated the visible-controls/keyboard Sprint E2E expectation accordingly. This is an authored regression check, not an executed result. Build, tests, browser E2E and physical device validation remain unverified.

## 2026-12-24 — synthetic corpus outcome reporting expanded

- The nine-case test diagnostic now includes discovered route depths and per-run target, lock count, original garbage rows cleared and terminal status, alongside route/direct-clear/fallback selection counts.
- These fields make future test output more informative without treating synthetic runs as player evidence. No runtime result is claimed; the test remains unexecuted.

## 2026-12-24 — synthetic replay evaluation made measurable

- The nine-case 10L/18L/100L solver-guided fixture now reports the number of placements sourced from multi-piece routes, direct-clear witnesses and hard-drop fallback. It checks that these categories cover all observed locks and that at least one witness-guided placement occurs.
- Per-replay duration validation now uses that replay's actual tick duration rather than the unrelated 20-tick default. This is a test-fixture correction, not a production simulation change.
- No execution results are claimed; the fixture is authored but unexecuted.

## 2026-12-24 — solver-guided Cheese replay evaluation authored

- Added a nine-case synthetic replay corpus (three fixed seeds × 10L/18L/100L). For up to three locks per case, the policy prefers a bounded multi-piece route's first input path, then a direct garbage-clear witness, then a hard-drop fallback.
- Paths run through the canonical simulation tick engine; the generated event stream is replayed and the replay-derived coach observations are checked for deterministic repeatability.
- These are solver-guided synthetic traces, not human play or evidence of strategic quality. The test is authored, not executed; no test/build/E2E result is claimed.

## 2026-12-24 — alternative route outcomes added to replay review

- Alternative first-placement panels now pair the post-lock board with the full retained witness outcome: original-garbage rows cleared, placements to first clear, total lines, peak maximum-height increase and remaining holes.
- This is descriptive evidence, not a ranking or recommendation. All alternatives share the same sampled start/preview and remain subject to node/candidate/route caps.
- UI source updated in commit `df1dad1e4cb46f33cf6b6b2f2499e8be9bf92fc0`. No browser test, build or E2E was run; no merge/deployment.

## 2026-12-24 — primary route excluded from alternative board strip

- Corrected the alternative first-placement strip to exclude the primary displayed route before collecting alternatives. It now shows up to three genuinely different first landings, including a single alternative when only one is retained.
- This prevents the primary route from being misleadingly labelled as its own alternative. Tests/build/E2E remain unexecuted.

## 2026-12-24 — alternative first-placement boards added to replay review

- The longer-route replay review now displays up to three distinct retained first-placement alternatives from the same sampled search, alongside the existing board-by-board snapshots for the first demonstrated route.
- Each alternative shows the piece, landing column/orientation and resulting post-lock board, with counts of original holes still open and holes covered by that first placement. The heading explicitly identifies these as alternatives from the same starting board and preview.
- The display is limited to three retained witnesses and inherits the search's candidate/node/route limits. It does not show every legal first move, routes that failed to reach a garbage clear, or a best/optimal choice. These are static board snapshots; no route is claimed to be timed or executable at the shown speed.
- Added responsive layout grouping for the alternatives heading and a guard against missing comparison records.
- Tests/build/E2E remain **not run**. Desktop, narrow viewport and physical iPhone visual checks remain unverified. Next: inspect the actual rendered replay-review panel when an execution environment is available, then expand varied garbage-directed replay evaluation and human review.

## 2026-12-24 — same-position first-placement access comparisons added

- Each retained multi-piece route comparison now records the status of every original garbage hole after that route's first placement: initially covered, still open, covered by the first placement, cleared with its garbage row on that placement, or not observed.
- The replay review groups retained route witnesses by distinct first landing and, when more than one exists, reports the observed range of initially open holes left accessible/covered and the placement range to the first garbage clear. Every route uses the same replay starting board and exact known preview; 100L still uses the exact recorded refill sequence.
- This is a bounded, same-position comparison of retained geometric witnesses, not an exhaustive counterfactual. It does not infer that fewer covered holes are always better, that a route is optimal, or that one move caused a measurable extra-piece cost. Candidate sampling, node and route limits still apply.
- Regression coverage extends the two-O setup fixture: the first O temporarily covers some opening columns while others remain open, and the second O clears the original garbage row. The direct-clear comparison fixture also verifies holes cleared on the first placement are reported distinctly.
- Tests are authored but **not executed**. Build, browser E2E, responsive/mobile review and physical iPhone testing remain unverified. Next: evaluate these comparisons on varied garbage-directed traces and real player replays; review route trade-offs and false/misleading coaching examples before completion.

## 2026-12-24 — per-hole residue evidence connected to route comparison and replay review

- Every bounded multi-piece route comparison now includes `residueTraces`, generated from that exact route's post-lock boards and original-garbage provenance. Each trace follows its original hole through line-clear compaction and 100L refill and records initial cover, residue observations, first observed residue removal, whether a line clear caused it, and whether the garbage row itself was cleared.
- The replay review's four-/five-piece route explanation now reads the first displayed route's residue traces and reports only supported facts: a line clear removed observed residue; residue remains above the hole; residue disappeared but its cause is not established; or the original garbage row itself was cleared. It explicitly avoids calling an earlier cover efficient or inefficient based on residue alone.
- The route-comparison regression now checks that all six original hole columns in its one-row fixture have trace records and that the route clears each tracked garbage row on its first placement.
- This is **per-hole evidence**, not a counterfactual estimate of how many extra placements a cover caused. It does not rank routes or prove a temporary cover was beneficial. A route can only trace holes present in its exact starting position.
- Tests are authored but **not executed**. UI rendering, build, E2E, and mobile layout remain unverified. The next step is a counterfactual same-position/same-queue comparison for covered versus uncovered holes, with no opaque weighted score, followed by varied garbage-directed replay evaluation and human review.

## 2026-12-24 — deterministic multi-lock Cheese replay fixtures added

- Added nine versioned replay fixtures in `packages/sim-core/test/replay-downstack.test.ts`: three fixed seeds each for 10L Cheese, 18L Cheese and 100L Cheese Race. Each replay executes three canonical lock ticks with alternating one-cell horizontal inputs and hard drops, then runs the existing replay downstack analysis over all three confirmed locks.
- The test checks 27 lock observations, exact lock ticks, opening counts, placement-impact evidence, deterministic repeated analysis and the 100L replay's preserved hole sequence/refill progress.
- These are **controlled deterministic input traces**, not human-played runs, a skill benchmark, or a representative player corpus. The simple left/right + hard-drop policy is only a repeatable way to exercise the multi-lock replay path. It does not validate that the coach's recommendations improve player decisions.
- The test is authored but **not executed**. Still required: varied multi-lock traces with deliberate garbage-directed placements, realistic player replay corpus, outcome/route coverage reporting, route-cost human review and exact-head test/build/E2E validation.
- No Blockfish integration was added. It remains a possible external benchmark after matching UTetris and Blockfish rules/queue assumptions.

## 2026-12-24 — deterministic seeded Cheese position corpus added

- Added a 12-case deterministic position corpus in `packages/sim-core/test/replay-downstack.test.ts`: four fixed seeds each initialise 10L Cheese, 18L Cheese and 100L Cheese Race states through the canonical simulation factories.
- Each position is analysed twice through the same replay-position route-search entry point. The fixture compares route status, known-piece horizon, route witnesses, route comparisons and search counters for deterministic repeatability; it also checks node/candidate bounds and that 100L positions carry the exact 100-hole sequence and generated-row cursor.
- This is a reproducible **seeded starting-position corpus**, not a corpus of played replays. It does not yet measure player decisions, route quality after locks, successful clears, upstack choices or outcome diversity. It is not evidence that downstack coaching is complete.
- The test is authored but **not executed**. The next evaluation layer must add deterministic multi-lock player replays across 10L/18L/100L and report outcome/coverage distributions before any Blockfish comparison.
- Blockfish remains **not implemented**: no binary, copied code, runtime package or adapter has been added. Its role remains a future optional 100L benchmark after UTetris can export reproducible, rules-aligned positions.

## 2026-12-24 — exact replay-position route adapter extracted

- Extracted `inspectReplayPositionMultiPieceDownstackRoute` as the shared seam used by sampled replay analysis. It reads the active piece and up to four exact queued pieces from one post-lock `SimulationState`, passes the active pose to canonical placement enumeration, and passes the exact 100L hole sequence plus generated/cleared cursor when present. Incomplete 100L state returns no route rather than receiving synthetic refill data.
- The sampled replay adapter now calls this helper after the existing one-/two-/three-piece checks; its production search limits remain 96 discovered nodes, 12 candidates per node and eight route witnesses.
- Added a deterministic adapter-level test that starts from a replay-reconstructed Cheese Race state, supplies a controlled but realistic Cheese row (nine original-garbage cells and one hole), and checks the active I piece clears it and feeds the exact next generated hole (`garbageHoles[10]`) into the bottom row. This validates the replay-state-to-search-to-refill seam on a realistic one-row shape; it is still a controlled fixture, not a varied-run evaluation.
- The test is authored but **not executed**. Type-checking, test execution, realistic 10L/18L/100L corpus evaluation, residue-cost comparisons and human review remain outstanding. Blockfish remains an external benchmark candidate only; no Blockfish binary, package or runtime integration was added.

## 2026-12-24 — genuine five-placement route fixture added

- Added a second synthetic route-depth fixture with one original-garbage cell and nine open cells in the target row. The known queue is four O pieces followed by an I: the four O placements fill eight open cells, then a vertical I fills the final cell and clears the original-garbage row.
- The test asserts the exact five-piece sequence, that the first four placements do not clear the row, that the fifth does, and that search counters stay within the configured budget.
- This proves only the intended synthetic route shape if the test passes; it is not yet executed and does not establish natural Cheese performance. The search may still truncate on more complex real boards.
- Post-lock 100L replay refill-state coverage is also authored but unexecuted. End-to-end proof that a sampled replay route uses the next generated hole, varied-run evaluation and runtime validation remain outstanding.

## 2026-12-24 — 100L replay refill-state seam covered

- Extracted `getDownstackRouteRefill` as the single adapter helper that copies the exact 100L hole sequence and carries the generated-row cursor, already-cleared-row count and 100L target into bounded route search. It returns `null` when any required field is absent; it does not invent a refill queue.
- The replay test now reconstructs a Cheese Race replay through `createReplayPlayback`, processes a real hard-drop lock, and asserts the post-lock state retains the exact 100-hole sequence and that the adapter helper copies the actual generated-row cursor, cleared-row count and target=100. It also checks non-100L state returns `null`.
- This covers the post-lock replay refill-state adapter seam, but it does **not yet** prove that a multi-piece witness consumes the next generated hole or that a sampled replay opportunity invokes a found route with this cursor. That end-to-end route-witness assertion remains outstanding.
- The four-placement synthetic witness and this new 100L state test are authored but **not executed**. No runtime result is claimed.

## 2026-12-24 — genuine four-placement route fixture added

- Added a deterministic simulation regression fixture with an original-garbage row containing eight consecutive empty cells and a known queue of four O pieces. Each O placement can fill two cells in that row, so a first-clear witness requires four placements; the test asserts the route length and per-placement garbage-clear sequence.
- This closes the earlier gap where a five-piece preview fixture only demonstrated a two-placement route. It does not yet prove a genuine five-placement route.
- The new test is authored but **not executed**. The fixture uses a deliberately constructed multi-opening row to isolate route depth; it is not a representative natural Cheese garbage row or evidence of general solver performance.
- Exact 100L replay-adapter integration and varied real-run evaluation remain outstanding. No test/build/E2E, merge or deployment is claimed.

## 2026-12-24 — coverage audit after longer-route integration

- Re-read `AGENTS.md`, the current PR #10 state, project state, tasks, downstack plan, replay-review specification, simulation search and its tests.
- Static review confirmed that the existing test named “five-piece known preview” uses five known pieces but finds a two-placement route (`O → O`). It therefore does not prove that the search can return a genuine four- or five-placement witness. Added this explicitly to the acceptance gap rather than treating preview length as route depth.
- The replay adapter passes the active replay pose, exact pending pieces and the complete 100L refill state only when all refill fields exist. However, no dedicated end-to-end replay-position fixture currently proves that integration path; the lower-level helper's refill test is not a substitute.
- Corrected stale status text in the downstack plan and replay-review documentation. Replay integration is now recorded as partial; exact 100L integration, true four-/five-placement fixtures, residue-cost coaching and varied-run evaluation remain outstanding.
- At audit start, PR #10's source head was `e82ef8b8b32bdc809884b19a9aad48cb5ce621c7`; five documentation-only commits then updated the plan, review spec, project state, task list and session log. The latest documentation head is `1f6af65ab38249cd9cd661954d7c84eaf3f6fa40`. The PR remains open/unmerged; the latest PR API read returned `mergeable: null` / `mergeable_state: unknown` while GitHub recalculates. The branch is 282 commits ahead and zero behind `main`, with 19 changed files; the repository has 12 branches.
- Exact-head tests/build/E2E remain **not run**. GitHub Actions reports no pull-request runs; the only commit status is Vercel's deployment daily-limit failure, not a test result. The previous GitLab validation pipeline was quota-blocked before runner startup. Connected TestMu has no jobs and no job-submission action. No deployment or merge.
- Next: add a true four-/five-placement deterministic witness fixture and a dedicated exact 100L replay integration fixture; then evaluate real seeded Cheese replays across 10L/18L/100L. Do not declare downstack complete or move to finesse.
## 2026-12-24 — longer-route replay coaching integration

- Sampled Cheese replay analysis now searches for four-/five-piece recovery witnesses when shorter route searches find none and at least four known pieces remain.
- Uses the actual active piece pose and exact 100L refill state when present. No future HOLD is searched.
- Replay review can surface a longer-route key moment and show post-lock board snapshots for each route placement. Tests are authored but not executed; exact 100L integration and varied-run review remain open.

## 2026-12-24 — residue trace correctness refinement

- Residue tracing now includes original hole columns even when already covered by player-built cells, and records whether each hole was initially open.
- Trace status reflects the final observed board; historical residue-clear placement remains separately recorded if a later placement rebuilds residue.
- Tests added for both cases; not executed.

## 2026-12-24 — original-hole residue tracing

- Added `inspectDownstackRouteResidue` to track player-built cells above each initial garbage-row opening through route line clears and 100L refill compaction.
- It records hole openness and residue counts per placement, and identifies residue removed by a line clear above the tracked garbage row. It does not yet prove an extra-piece penalty or appear in replay UI.
- Regression fixtures are authored for natural residue removal and refill row tracking; tests have not run.

## 2026-12-24 — bounded route alternatives and factual comparisons

- Extended the multi-piece downstack search to collect distinct route witnesses (default eight, maximum 32) and compare them from the same initial board and known queue. Each route ends at its first original-garbage clear.
- Added per-route placement count, line/garbage clear totals, remaining openings, occupied cells above remaining openings, and initial/final/peak aggregate/max-height and hole measurements.
- Equivalent states are deduplicated only when their observable line-clear and peak-height histories also match, preserving routes with different temporary-upstack costs; distinct input paths with identical signatures may still be merged. Search-route truncation is explicit. Metrics are observations, not grades; they do not yet prove that residue above a hole costs another placement.
- Added regression tests for distinct routes and route-cap handling. Tests have not been executed. No replay UI or real-run corpus integration yet.

## 2026-12-24 — first bounded multi-piece downstack search prototype

- Implemented `inspectMultiPieceDownstackRoute` in `packages/sim-core/src/replay-downstack.ts`: one-to-five known-piece search, deterministic candidate sampling, a hard cap on total discovered states including queued frontier entries, board/provenance state deduplication, reproducible landing/input-path witnesses and explicit incomplete-search wording.
- Optional 100L refill uses the exact supplied hole sequence, generated-row cursor and already-cleared-row count, preserving the canonical clear-objective-before-top-out/refill ordering. It does not invent pieces or garbage holes.
- This stops at the first original-garbage clear. It does not yet model HOLD, compare full route costs, continue through subsequent clears or appear in replay UI.
- Regression tests were added but have not run. This is implemented source, not validated behaviour. Continue downstack work; do not advance to finesse.

## 2026-12-24 — external downstack solver assessment

- Added `docs/DOWNSTACK_SOLVER_RESEARCH.md` comparing Blockfish, Cold Clear 2, Tetr Online, Zetris and ZetrisV2. Blockfish remains the closest Cheese-specific reference, but is not a runtime dependency or unquestionable oracle. Its old formal release history is a support concern; later repository activity means release age alone does not prove the source has been untouched for five years.
- Decision: implement bounded, inspectable route analysis against UTetris's canonical simulation; use Blockfish only as an optional benchmark when rules, garbage, queue and objective align. No alternative is proven to replace it for Cheese coaching.
- Source review only. No solver was executed or benchmarked; no code/dependency integration and no exact-head validation occurred.


## 2026-12-27 — Cheese result actions merged

- PR #23 (`fix/cheese-result-actions`) was squash-merged to `main` at `46a286d805358aea003e7fa7a48a891aaba1b998` after exact-head GitHub Actions passed simulation/web-input tests, browser production build and Chromium E2E.
- Cheese retry now explicitly restarts the same seeded challenge. Canonically verified replay export is exposed before optional coaching inspection, so a coaching failure does not discard a valid replay.
- The 390×844 Chromium regression journey verified retry and replay download. No local tests or physical iPhone test were run. No production deployment has been performed; owner approval is still required.


## Active issue — Cheese result actions on mobile

PR #24 (`fix/cheese-result-actions`) is still open and unmerged. Its initial exact-head CI run `52029872918` passed simulation/web-input tests and browser build, but the Chromium E2E run failed in two new 10L/18L journeys; 56 browser tests passed and the 100L journey did not run. The immediate test defect was an overly narrow `TOP OUT` assertion that ignored the valid `CHEESE CLEARED` terminal state. Commit `ee764afc2b40096e7a690c5661f70ddb6e146e14` updates the assertion to accept either terminal result and prevents context teardown from masking failures. Re-run exact-head CI. Physical iPhone Safari verification remains required; no merge or deployment is authorised by this status update.


### PR #24 follow-up — CI harness correction

- Run `52030649983`: simulation/web-input tests passed (88 tests), browser build passed, and 56 Chromium E2E tests passed. The first new mobile Cheese test failed before interacting with the app because its manually-created Playwright context remained on `about:blank`; 18L and 100L cases did not run.
- Commit `b115fce1273f6cc22cc58d2e84147ba239965904` now sets the context base URL and calls `page.goto("/")` before the touch journey.
- Await exact-head CI. PR #24 remains open/unmerged; physical iPhone Safari verification remains outstanding. No merge or deployment is authorised.


## 2026-12-27 — PR #24 CI passed; replay status wording corrected

- Exact-head run `52032098601` passed on `74495cd0c4defcb1be728845da578f1c5bb5b48a`: simulation/web-input tests, browser production build and Chromium E2E, including separate touchscreen-emulated Cheese 10L, 18L and 100L export/retry journeys.
- Review of `packages/sim-core/src/replay.ts` confirmed that `createReplayPlayback()` validates the replay structure and constructs the initial state, but canonical result verification only occurs after playback reaches `duration_ticks` and `assertReplayExpectedResult()` succeeds.
- Corrected the Cheese result copy and E2E assertions to call the record **captured** until terminal playback verifies it. This avoids claiming full canonical replay verification before it has run.
- A follow-up commit is now being validated by CI. PR #24 remains open/unmerged. Chromium touchscreen emulation is not physical iPhone Safari testing; no production deployment or merge has occurred.

---

## 2026-12-29 — Finesse Foundations isolated implementation awaiting valid test execution

- **Repository:** `sixtoast/Utetris-clean`; branch `feat/finesse-foundations`; PR [#26](https://github.com/sixtoast/Utetris-clean/pull/26) is open, draft and mergeable.
- **Current source head before this documentation checkpoint:** `860e4f2c2c02f4bffade1e827e0f6347c2660db2`.
- **Owner decision:** finesse training is authorised to proceed concurrently with Downstack. This is an explicit exception to the normal sequencing gate, not a declaration that Downstack is complete. Keep the branches and source changes isolated.
- **Scope review:** the PR currently changes only `apps/web/e2e/finesse.spec.ts`, `apps/web/index.html`, `apps/web/src/finesse-scenarios.ts`, `apps/web/src/finesse-training.ts`, `apps/web/test/finesse-scenarios.test.ts` and `docs/FINESSE_TRAINING_PLAN.md`. No main game loop, shared simulation/input module, replay review or Downstack implementation is changed.
- **Implemented:** first guided T-piece open-field lesson; target generated and verified through canonical simulation; exact four-cell lock check; keyboard/touch controls; isolated modal input capture; retry and versioned local attempt/pass history. No speed score or optimality claim.
- **Tests:** focused unit tests and keyboard/touch Playwright E2E have been authored. They have **not** been executed locally or validated in CI.
- **CI constraints:** repository records say CircleCI usage is exhausted. The GitLab Beta mirror project currently has no matching Finesse branch; its latest validation pipeline failed immediately with `ci_quota_exceeded` before a runner started. Do not treat that as a test failure or passing evidence. A GitHub Actions run exists but is not accepted as project CI because UTetris instructions prohibit using GitHub Actions.
- **Environment:** a local clone attempt was blocked because this execution environment could not resolve `github.com`; no local test result is claimed.
- **Preview:** Vercel status for the source head was `success` and its preview deployment reached `READY`; this proves preview build availability only, not test correctness. Preview: https://utetris-clean-qzdk7h5qi-sixtoast1.vercel.app.
- **Not done:** no merge, no production deployment, no physical iPhone Safari test. No paid service was used.
- **Next:** obtain an approved no-cost runner or local execution path, run the focused unit test, browser build and keyboard/touch E2E on the exact updated head, fix failures, then review the final diff. Do not expand lesson coverage until this first milestone is validated. Downstack work must continue independently.


## 2026-12-29 — Finesse now reuses the gameplay touch panel

The Finesse lesson temporarily moves the existing Sprint `.touch-controls` element into its modal and restores that same element on close. Capture-phase input routing sends touch events to the isolated lesson simulation before main-game handlers can enqueue them. The full existing control set remains available, including left/right, soft drop, both rotations, HOLD and hard drop. Shared `controlTapReleaseTick` timing is used for soft-drop taps. An E2E regression now checks panel relocation, target completion and restoration.

Source commit: `61f27319cbb8b03682088fc508deffe1d6a31f76`. E2E update: `7b20b45e197a979bf6e30ba8b3e38aba7ac29ced`. Research/implementation note: `docs/FINESSE_TRAINING_PLAN.md`.

Tests remain authored but unexecuted; no local test run or accepted CI validation is claimed. No merge or production deployment. Downstack work was not modified and remains incomplete.


## 2026-12-29 — Finesse lesson keyboard accessibility correction

Static event-flow review found that the lesson's window-capture key handler stopped Enter/Space before focused native lesson buttons could receive their activation. The handler now allows those two keys through for focused buttons; the main game's existing key handler already ignores Enter/Space on focused buttons, preventing accidental gameplay actions. Escape and gameplay keys remain isolated while the modal is open. The keyboard E2E journey now focuses Retry and activates it with Enter before continuing the successful placement route.

This is a targeted source/test correction. The regression is authored but has not been executed; no runtime validation is claimed.


## 2026-12-29 — keyboard E2E focus handoff

The keyboard regression now explicitly returns focus from the Retry button to the lesson board after verifying native Enter activation. This ensures the following X / ArrowRight / Space sequence is interpreted as gameplay input rather than a second native button activation. The E2E is authored only; it has not been executed.


## 2026-12-29 — Finesse mobile touch controls stay docked

Player feedback confirmed that, although the reused Sprint touch-control element worked inside Finesse, it scrolled away with the lesson content. Root cause: the main game's fixed-bottom mobile rule is scoped to `.main-content:has(#run-status.status-running) .controls-section .touch-controls`; moving the same element into the Finesse modal means it no longer matches that selector.

The Finesse modal now uses a full-viewport mobile layout with a separately scrolling lesson body and a fixed-bottom touch-control dock. It mirrors Sprint/Cheese spacing, button sizing, dark dock treatment and `env(safe-area-inset-bottom)` handling. The existing shared touch panel and input routing are unchanged. The mobile E2E journey now checks computed fixed positioning, viewport-bottom alignment before and after scrolling the lesson body, then completes the placement and checks that the panel is restored on close.

The regression and CSS correction are committed but remain unexecuted. No runtime or physical-device validation is claimed.


## 2026-12-29 — Finesse Foundations current-head review

- **Repository:** `sixtoast/Utetris-clean`; branch `feat/finesse-foundations`; PR [#26](https://github.com/sixtoast/Utetris-clean/pull/26) remains open, draft and mergeable.
- **Exact reviewed head:** `691df76cadca313d392bb9b7aa7b947ecc84fdf5`. The PR currently contains the isolated Finesse module, canonical-simulation T-piece scenario, keyboard/touch Playwright coverage, and mobile fixed-bottom dock regression.
- **Code review:** re-read root `AGENTS.md`, the Finesse source/scenario, focused scenario tests, E2E tests, training plan, and current project/task/session records. No source changes were made to Downstack, replay review, the main game loop or shared simulation/input modules.
- **Test coverage present:** deterministic target generation and exact four-cell lock unit tests; keyboard wrong-attempt/retry/pass journey; mobile panel relocation, fixed viewport docking before/after lesson scrolling, touch placement and restoration on close.
- **Execution status:** these tests remain authored but unexecuted in an accepted environment. CircleCI is still recorded as quota-exhausted; no CircleCI result is available for this head. GitHub Actions run [#403](https://github.com/sixtoast/Utetris-clean/actions/runs/52414457929) reports success, but GitHub Actions is explicitly not an accepted UTetris CI provider and is not counted as validation.
- **Preview status:** Vercel's latest READY preview for this branch is commit `ba5e718daf606ce2514cd01026f44d4d1ccbfac9`, which predates the fixed-bottom dock and latest keyboard correction. The exact reviewed head has a Vercel failure status due to the free build-rate limit. Do not present the older preview as containing the current changes.
- **Review state:** PR #26 has no outstanding inline review threads. It remains unmerged; no production deployment or physical iPhone Safari validation is claimed.
- **Next Finesse action:** obtain an approved no-cost execution path for the focused unit test, production build and Playwright E2E on the exact head. Do not expand the lesson set until this first lesson is validated. Downstack remains a separate, incomplete workstream.


## 2026-12-29 — Finesse keyboard E2E initial focus correction

Static browser-behaviour review found that `dialog.showModal()` moves focus into the modal, normally to its first focusable element. In this lesson that is the Close button, so the keyboard E2E's first Space press could activate Close rather than send a hard-drop input to the simulation. The test now explicitly focuses the focusable lesson canvas before its first gameplay key. The later Retry/Enter native-button activation and return-to-board handoff remain covered.

This corrects the test's initial focus assumption; it is not a runtime test result. The updated Playwright test remains unexecuted pending an approved no-cost runner. No gameplay source change was needed.


## 2026-12-29 — Finesse Foundations progression

PR #26's exact prior head `691df76cadca313d392bb9b7aa7b947ecc84fdf5` received a successful supplementary GitHub Actions run on merge ref `76ca114114c5760bcf078f7ff7180c1449af2d0b`: `npm test`, the Vite production build and 61 Playwright E2E tests passed, including both Finesse Lesson 01 keyboard and mobile-dock journeys. This is not accepted CircleCI validation. The local execution environment still cannot resolve GitHub, and CircleCI usage remains recorded as exhausted.

The Finesse branch now adds a second canonical-simulation-generated mirrored T-piece lesson (counter-clockwise rotation + one left movement). Exact four-cell lock verification remains unchanged; the unit and keyboard E2E coverage for Lesson 02 is authored but not yet executed. No merge, production deployment or physical iPhone test is claimed.


## 2026-12-29 — Finesse research update

- Durable research register: [`docs/FINESSE_GUIDE_RESEARCH.md`](./FINESSE_GUIDE_RESEARCH.md). It reviews TetrisWiki, Hard Drop, How to Tetris, TETR.IO community handling guidance, Orz's finesse tutorial, d-002's trainer, FOUR situational finesse, Galactoid and Tetris skill-acquisition research.
- The current two open-field T-piece lessons are a useful guided-lesson prototype, not a complete finesse foundations course. They cover two simple T placements and both rotation directions, but not the seven-piece movement vocabulary, broad column offsets, DAS charge, tap-back, wall/floor/stack kicks or timing cases.
- Adopted progression: all seven pieces in canonical open-field placements; both rotations and combined movement/rotation; wall charge/tap-back; kick, obstruction and timing cases; then mixed hint-hidden practice integrated into Sprint-like play.
- External finesse tables are handling/gravity-specific references. UTetris sim-core remains the source of truth; all reference routes must be independently verified by canonical simulation and exact four-cell lock. No grade or global optimality claim.
- No external code/media/dependencies copied. Licence caveats and research limitations are documented.
- Research documentation commits are on `feat/finesse-foundations`; PR #26 remains open and draft. Current-head tests have not been executed in an accepted environment. No merge, production deployment or physical iPhone Safari validation is claimed.


## 2026-12-29 — Finesse research expansion 2

- Research register expanded with practical trainer design, handling fidelity, SRS kick explanation and learning/transfer evidence: [`docs/FINESSE_GUIDE_RESEARCH.md`](./FINESSE_GUIDE_RESEARCH.md).
- New distinction: exact correct placement, consistent technique and minimum-input finesse are separate outcomes. Only the last requires a declared cost model and complete reference search. Do not mark correct but non-minimal placement as a failed placement.
- Existing practice-tool references support retrying a missed drill, progressive/requested hints, first-try/assisted/no-hint tracking, deterministic mirrored variations and later mixed practice. These are candidates for UTetris, not proven outcomes.
- Current UTetris handling source confirms 240 Hz, immediate first shift, DAS 40 ticks (~166.7 ms), ARR 8 ticks (~33.3 ms), and a fresh DAS interval when control falls back to the opposite held direction. This must be used instead of importing TETR.IO/Jstris assumptions.
- Future test matrix must include DAS/ARR boundary and release/reversal cases, deterministic mirrored generation and exact-cell canonical verification.
- No code or dependencies changed in this research increment; no player study, external trainer execution, merge, deployment or physical iPhone testing claimed.


## 2026-12-29 — Finesse current-head continuation checkpoint

- Repository: `sixtoast/Utetris-clean`; branch: `feat/finesse-foundations`; PR [#26](https://github.com/sixtoast/Utetris-clean/pull/26).
- Exact reviewed head at checkpoint: `2678dacfe37e714d3c44f9f24ce35c09b8fe9e1d`.
- The research register `docs/FINESSE_GUIDE_RESEARCH.md` contains the two completed research passes (21 source-register entries), including mechanics applicability, evidence limits, licensing/reuse decisions and the UTetris 240 Hz / DAS 40 / ARR 8 source audit.
- Re-read `AGENTS.md`, the Finesse plan, task/state/session records, scenario generator, lesson input routing, focused unit tests and Playwright journeys. Static review found no sufficiently evidenced defect to justify a source edit. The lesson corpus remains at two guided T-piece placements; no seven-piece expansion was made because the first milestone's exact-head validation gate is still unmet.
- Live repository check: default branch is `main`; PR #26 is open, draft and currently reported mergeable; PR #25 remains the separate Downstack workstream. No review threads were returned for PR #26.
- Exact-head combined status currently reports only the Vercel `build-rate-limit` failure. No accepted CircleCI result is available for this head. GitHub Actions run [#441](https://github.com/sixtoast/Utetris-clean/actions/runs/52416388709) was in progress at the time of inspection, but GitHub Actions is not an accepted UTetris CI provider and is not counted as validation.
- The authored Finesse unit and browser tests have not been executed on this exact head in an accepted environment. No local build/test, CircleCI pass, physical iPhone Safari test, merge or deployment is claimed.
- No source code, dependencies, paid services or deployment settings were changed in this checkpoint. This was a review/documentation continuation only.
- Next action: establish an approved no-cost execution path for the existing focused unit test, production build and keyboard/touch Playwright journey on the exact current head. Fix any reproduced failures, then reassess whether to expand the deterministic seven-piece scenario set. Keep Downstack separate and do not merge or deploy without the required approval.
## 2026-12-29 — Finesse curriculum expansion and GitHub Actions validation

- Owner has explicitly scoped this conversation to Finesse. The Finesse branch remains isolated from Downstack and other training workstreams.
- GitHub Actions is the sole repository CI provider. .github/workflows/ci.yml runs simulation/web-input tests, production build and Chromium E2E for pull requests to main, pushes to main, and manual dispatch. .circleci/config.yml is removed from the Finesse branch.
- Exact CI migration head 816b7b6c4a1df830b93484abb02459d26d00ffdd passed GitHub Actions [run #452](https://github.com/sixtoast/Utetris-clean/actions/runs/52418563327): dependency installation, simulation/web-input tests, browser build and Chromium E2E all completed successfully.
- Since that run, the Finesse curriculum has expanded from two mirrored T-piece lessons to eight guided lessons covering all seven tetrominoes. New unit coverage executes every reference route through canonical sim-core and checks exact four-cell locks; keyboard E2E now checks navigation through all eight lessons.
- Expanded curriculum exact-head validation is pending. Do not reuse run #452 as evidence for the newer source changes.
- PR [#26](https://github.com/sixtoast/Utetris-clean/pull/26) remains draft/open/unmerged. No merge or deployment has been authorised. Physical iPhone Safari validation remains outstanding.
- No Downstack source, shared simulation/input code, replay-review code, paid service or dependency was changed in this Finesse increment.

## 2026-12-29 — CI platform standardised on GitHub Actions

- Owner explicitly changed the project CI preference from CircleCI to GitHub Actions.
- `.github/workflows/ci.yml` is the canonical validation workflow. It runs simulation/web-input tests, the browser production build and Chromium E2E on pull requests to `main` and pushes to `main`; a manual `workflow_dispatch` trigger is available.
- Removed the obsolete `.circleci/config.yml` from this branch so it cannot reintroduce a competing CircleCI pipeline.
- Exact PR #26 head `55d071696cf64b1edc3b9fb026b0b30c8039357a` passed GitHub Actions run [#450](https://github.com/sixtoast/Utetris-clean/actions/runs/52417613507): 564 simulation tests, 91 web-input tests, 14 adapter tests, Vite production build and 61/61 Chromium E2E.
- PR #26 remains draft/open/unmerged. The latest source validation does not include the CI migration commit below; validate that new exact head before treating the branch as ready.
- No production deployment or merge is authorised by this CI change. Downstack coaching remains incomplete.

## Research update — 2026-12-29 (FOUR reference audit)

- Full visible FOUR catalogue audit documented in [docs/FOUR_REFERENCE_RESEARCH.md](./FOUR_REFERENCE_RESEARCH.md): 60 topic pages plus the About page (61 linked pages in total), spanning openers, mid-game methods, finesse, stacking, perfect clears, SRS, Tetris Effect and miscellaneous topics.
- FOUR is adopted as a long-term learning/research reference, not as an implementation spec. Its mechanics and routes must be checked against UTetris sim-core and handling/ruleset. Its About page reserves all rights; no content/media/code was copied.
- Future learning-path candidates include T-Spin/SRS teaching, Tetris counting, donation/skimming, stacking, queue-aware openers, solver-backed PC drills and advanced optional combo/challenge modes. These do not change the current validation gate or the priority of core playability.
- Research limitations: visual examples/videos not independently replayed; success percentages not independently recomputed; some pages explicitly incomplete or theoretical; source freshness needs rechecking.

## Authoritative current status — 2026-12-27 (mobile post-run fix merged; Cloudflare production deployed)

- **Repository:** `sixtoast/Utetris-clean`; `main` includes merge commit `55c5ded13a0366823ce54004fa3c416ec0ba71e0` (PR #21).
- **PR #21:** [Keep post-run actions visible on mobile](https://github.com/sixtoast/Utetris-clean/pull/21) merged after explicit owner approval. Exact PR head `c190ab20f39202aa29f9132c5baa118697399141`; GitHub Actions [run #180](https://github.com/sixtoast/Utetris-clean/actions/runs/52021234869) passed simulation/web-input tests, production browser build and Chromium E2E, including 390px viewport checks for failed Sprint and terminal Cheese.
- **Player-facing change:** terminal Sprint/Cheese screens use a compact mobile layout, scroll the result panel into view, and show **Run It Back** plus **Export Replay** when replay capture verifies. Run It Back starts a new run; it does not resume the ended run.
- **Cloudflare Pages:** existing project `utetris` now connects to `sixtoast/Utetris-clean`, production branch `main`; existing build settings preserved (`npm run build`, output `dist/web`, root `/`). Production auto-deploy is enabled. Site address: https://utetris.pages.dev.
- **Production deployment:** Cloudflare deployment `3b0d8e29-087a-49ab-841c-32a4c6a0072b` completed successfully (queue, initialize, clone, build and deploy all succeeded). Canonical production URL: https://utetris.pages.dev; version URL: https://3b0d8e29.utetris.pages.dev. Deployment was built from main commit `92bc6c7b3f60a4364e02a85208be51b7526221df`.
- **Vercel:** remains blocked by its free build-rate limit; no paid upgrade used.
- **Validation limits:** Chromium mobile viewport E2E passed; physical iPhone/mobile Safari testing has not been performed. Re-test the loss screen on the user's iPhone after deployment.
- **Downstack:** real-player Cheese replay collection and human review across 10L/18L/100L remain outstanding. Downstack coaching is not complete; do not move to finesse.

---

## Authoritative current status — 2026-12-27 (mobile post-run actions in progress)

- **Repository:** `sixtoast/Utetris-clean`; `main` is `2123f878c3338ef373865c0a97792c380ceb9fc4`.
- **PR #20:** merged at `2123f878c3338ef373865c0a97792c380ceb9fc4`. Post-merge GitHub Actions [run #178](https://github.com/sixtoast/Utetris-clean/actions/runs/52020441301) passed simulation/web-input tests, production browser build and Chromium E2E.
- **Current fix branch:** `fix/mobile-post-run-actions`. The mobile result layout now has a dedicated terminal state, scrolls the loss/result overlay into view, and exposes the verified replay export beside the retry action. Sprint and Cheese terminal E2E assertions now require both actions to be visible in the mobile viewport. This work is awaiting PR creation and exact-head CI.
- **Release state:** no deployment. Vercel's recent free build-rate limit remains a separate release blocker. No physical iPhone/mobile Safari validation is claimed.
- **Downstack evidence:** real-player Cheese replay collection and human review across 10L/18L/100L remain outstanding. Downstack coaching is not complete; do not move to finesse.

---

## Authoritative current status — 2026-12-26 (PR #20 CI passed; awaiting owner merge approval)

- **Repository:** `sixtoast/Utetris-clean`; branch: `feat/local-coaching-feedback`; PR: [#20](https://github.com/sixtoast/Utetris-clean/pull/20); validated code head: `7e22206a9571ecf72d8d7a1ce48c0bdf4a2aed6c`.
- **PR #19:** merged at `ae2520d3c22fd0fbb0dee85bb6dc8e13befe0b00`. Post-merge workflow [#51985002509](https://github.com/sixtoast/Utetris-clean/actions/runs/51985002509) passed simulation/web-input tests, browser build and Chromium E2E.
- **Current change:** adds a local-only human review panel to the Replay Inspector. Reviewers can mark the selected coaching explanation accurate, unclear, misleading or unsupported, add an optional note, and export versioned JSON. Feedback remains in memory until export; no network request or persistent storage is added.
- **Export privacy:** an explicit allow-list excludes replay payloads, board/queue state, seeds and generated player/profile identifiers. Tick, move number and coaching text identify the reviewed explanation. User-written notes are exported verbatim; the UI warns against including personal details.
- **Exact-head validation:** GitHub Actions [run #175](https://github.com/sixtoast/Utetris-clean/actions/runs/51985569734) passed on `7e22206a9571ecf72d8d7a1ce48c0bdf4a2aed6c`: simulation/web-input tests, browser production build and Chromium E2E. No local test execution is claimed.
- **Release state:** PR #20 is open and mergeable, with no review submissions or outstanding review threads. The Vercel status is blocked by the free build-rate limit; this is separate from code CI. No deployment was initiated. No physical iPhone/mobile Safari test is claimed.
- **Evidence limits:** feedback exports are human-review annotations, not a replay corpus. Reviewers still need the corresponding consented replay to verify exact board/queue evidence. No real-player corpus or completed human review exists yet. **Downstack coaching is not complete.**
- **Next:** request explicit owner approval before merging PR #20. Then continue collecting consented 10L/18L/100L Cheese replays and reviewing route fidelity, placement counts, counterfactual claims and clarity. Do not move to finesse until the downstack completion standard is met.

---

## Authoritative current status — 2026-12-26 (post-PR #18)

- **Repository:** `sixtoast/Utetris-clean`; PRs #10–#18 are merged into `main`. PR #18 merge commit: `6445eea003d6b1f964822ae08aa74cbf51549ae5`.
- **PR #18 delivery:** complete Blockfish multi-placement replay with exact queue/HOLD transitions, 100L refill handling, partial-prefix reporting and later landing-divergence reporting.
- **Exact-head validation:** UTetris CI [run #171](https://github.com/sixtoast/Utetris-clean/actions/runs/51981230089) passed simulation/web-input tests, browser build and Chromium E2E on `185ae51e3baf58876e3426d7b4ef545bc330c943`. Blockfish adapter smoke [run #100](https://github.com/sixtoast/Utetris-clean/actions/runs/51981230102) and 30-position benchmark [run #65](https://github.com/sixtoast/Utetris-clean/actions/runs/51981230075) passed on the same head.
- **Benchmark limits:** 537/537 first placements reproduced and applied; 13/537 complete sequences finished within UTetris's known queue; 524/537 ended at Blockfish's terminal HOLD-only extension. Exact-refill/no-refill later landing divergence occurred in 85/537. All 30 bounded bottom-row route searches exhausted their 512-node budgets without retaining a route. This is inconclusive, not proof of impossibility.
- **Evidence limits:** the corpus is synthetic. It does not establish move quality, optimality, human-player performance or coaching effectiveness. No real-player replay corpus or human coaching review has been completed. **Downstack coaching is not complete.**
- **Release status:** Vercel's separate check is blocked by its free build-rate limit. No manual deployment was initiated; no physical iPhone/mobile Safari testing is claimed.
- **Next priority:** build and review a consented, privacy-safe sample of real-player Cheese replays across 10L/18L/100L; report sample coverage by target, garbage generator, ruleset/mechanics version and outcome; human-review explanations against canonical replay evidence. Do not move to finesse until the documented downstack completion standard is met.

---

## Authoritative current status — 2026-12-26

- **Repository:** `sixtoast/Utetris-clean`; PR #18 targets `main` from `feat/blockfish-multi-placement-replay`.
- **Merged delivery:** PRs #10–#17 are merged. PR #18 adds complete Blockfish multi-placement replay with queue/HOLD transitions and exact 100L refill handling; it remains open pending owner approval to merge.
- **PR #18 source head:** `b601973065cfa1a57fd275057e2722daf0f99b61`. Exact-head GitHub Actions run [#170](https://github.com/sixtoast/Utetris-clean/actions/runs/51979129241) passed simulation/web-input tests, production browser build and Chromium E2E. Dedicated 30-position benchmark [run](https://github.com/sixtoast/Utetris-clean/actions/runs/51979129267) and adapter smoke [run](https://github.com/sixtoast/Utetris-clean/actions/runs/51979129286) passed.
- **Benchmark evidence:** 537/537 first-placement paths reproduced and fully applied. Complete-line replay completed 13/537 suggestions; 524/537 ended at Blockfish's terminal HOLD-only extension after the known UTetris queue was exhausted. All 537 replayed prefixes were fully applied. Exact-refill/no-refill replay had 85/537 later landing divergences. All 30 UTetris bottom-row searches exhausted their 512-node budgets; no route was retained, which is inconclusive.
- **Interpretation:** the corpus is synthetic. This validates compatibility and replay behaviour, not move quality, optimality or human-player performance. Human replay evaluation and human review remain outstanding. Downstack is not complete.
- **Deployment:** Vercel's status check is blocked by its build-rate limit. No manual deployment was initiated. No physical iPhone/mobile Safari test is claimed.
- **Release control:** repository `AGENTS.md` requires explicit owner approval before merge. Do not merge PR #18 without that approval.
- **Next priority:** after the documentation follow-up is validated and PR #18 is approved/merged, move towards consented, privacy-safe real-player replay evaluation and human-reviewed downstack coaching. Do not start finesse until the downstack completion standard is met.
---

## Preserved project-state history
# UTetris Project State

**Last updated:** 2026-12-24  
**Canonical repository:** https://github.com/sixtoast/Utetris-clean  
**Working branch:** `main`  
**Port source:** `sixtoast/UTetris` commit `ec10b90b13c5505a7a1b2b0cd3423c4bc692c4b2`  
**Port commit:** `d3ebad668eafaa9c67e3ae088927b01617df2eba`

## Current status

The clean repository contains the verified 152-file source snapshot from legacy main commit `ec10b90b13c5505a7a1b2b0cd3423c4bc692c4b2`; paths and Git blob SHAs were compared, including all seven original images. The complete historical `docs/SESSION_LOG.md` has been ported byte-for-byte and is linked from the README. The original repository remains untouched as a fallback.

No legacy branch history was recreated. The focused worker changes from old PR #268 and prepared-training work from old PRs #213–#217 are consolidated in clean PR #1 on `feat/cheese-downstack-worker`. PR #1 adds off-thread Cheese downstack analysis, two deterministic lessons, progressive hints, replayable solutions and concrete replay-placement comparisons. The replay-position jump (#262) and original-garbage opening-change feedback (#267) were already present in the baseline and were not duplicated.

PR #1 was squash-merged into `main` at `9177af15045eb129db71729165e2845b7f88e852` after the source-matched GitLab Beta mirror passed the complete Node 22, Vite and Chromium validation pipeline.

PR #2 added replay-level downstack focus, bounded practice challenges from the player's exact Cheese replay positions, and concrete geometric route guidance. It was squash-merged at `e79ca5b1c5b86d5705ab0261be0955fe87f465ae`.

## Player-facing implementation present in the port

- Browser Sprint 40 with keyboard and touch input, pause/resume, local profile and progress.
- Deterministic simulation core with versioned rules, SRS, queue/randomiser, gravity, lock delay, line clears and garbage handling.
- Replay capture, export/import, deterministic playback and replay-derived analysis.
- Focused practice drills, prepared scenarios, Cheese Race 10L/18L/100L, and replay-derived downstack practice from real Cheese positions.
- Stacking and downstack observations, including original-garbage provenance and replay review.

These capabilities are present in the clean port. The merged source passed GitLab CI, including deterministic simulation/web-input tests, the production build and all 54 browser E2E tests. This does not establish physical-device or production readiness.

## Validation and release state

- **Port integrity:** verified; the 152-file source snapshot matches legacy main by Git blob SHA. The GitLab validation mirror contains the 157-file PR source tree; the latest changed client and E2E files were synced from GitHub.
- **PR #1 CI:** passed on GitLab Beta pipeline [3243672060](https://gitlab.com/six-group5701852/utetris/-/pipelines/3243672060), mirror commit `2c5a1979be0d3f108f1d0678cd7c219d91e8d198`; all 14 changed PR files were verified byte-for-byte against the GitHub head. The final documentation update also passed [pipeline 3243688950](https://gitlab.com/six-group5701852/utetris/-/pipelines/3243688950).
- **PR #2 CI:** passed on source-matched GitLab Beta pipeline [3243790304](https://gitlab.com/six-group5701852/utetris/-/pipelines/3243790304), mirror commit `90cbfada1dc8af437f091ca65b1a07300aa864e7`. Results: 519 simulation tests, 58 web tests, production build and 54/54 Chromium Playwright E2E tests. All 11 changed files were verified byte-for-byte against the merged GitHub PR head.
- **Simulation tests:** 519 passed, 0 failed.
- **Web input tests:** passed.
- **Production build:** passed.
- **Browser E2E:** 54 passed, 0 failed, using Chromium and one Playwright worker. This includes the worker deserialisation-fallback path, pause/resume focus, replay playback, seeded Sprint and Cheese runs, mobile layouts, and both prepared lessons.
- **Local tests:** not run; validation evidence is from the GitLab CI runner.
- **Physical iPhone/mobile Safari:** not tested.
- **Deployment:** none from the clean repository. No deployment is authorised without explicit approval.
- **CI constraints:** CircleCI usage budget remains exhausted; do not trigger CircleCI. GitLab Beta is the approved no-cost validation route.

The clean port and the replay-derived downstack coaching increment are merged and CI-validated, but they are not deployed, physically device-tested or production-ready.

## Current product priorities

1. Continue downstack coaching using sustained Cheese runs, real piece sequences, garbage patterns and replay evidence. PR #2 added replay-level next-practice focus, replay-derived one-to-three-piece practice and concrete route guidance. PR #4 added exact-position attempt history and a cautious repeat prompt, squash-merged at `c4414f0c3fb3bc705b646d58c49defd159e57d55`. PR #6 then made the challenge identity ruleset-, ruleset-version- and randomiser-version-aware, and shows exact-position evidence during practice; it was squash-merged at `f7d72fab96776c4b72f03ff31a2de8c7aa585b29`. Source-matched GitLab Beta pipeline [3244073724](https://gitlab.com/six-group5701852/utetris/-/pipelines/3244073724) passed on mirror commit `4016fea8cf7685053813fa3e8e60e9de25fd8608`: 519 simulation tests, 65 web tests, production build and 54/54 Chromium E2E tests. All five changed files matched the mirror by Git blob SHA. This remains exact-position repeatability evidence, not cross-run skill grading or a completion standard.
2. Cross-run downstack evidence across varied Cheese seeds is implemented in PR #8, squash-merged at `cdf8e8c18dc17d551e2154ad4843e2c4b0943136`. Samples are separated by witness window, Cheese target (10L, 18L or 100L), garbage generator and mechanics version. Source-matched GitLab Beta pipeline [3244187652](https://gitlab.com/six-group5701852/utetris/-/pipelines/3244187652) passed 519 simulation tests, 64 web tests, production build and 54/54 Chromium E2E tests. This remains descriptive evidence, not a skill rating. Next define a defensible downstack completion standard. Current observations are bounded and untimed; they are not a validated skill grade, optimal-route solver or complete adaptive lesson.
3. Only after downstack coaching is complete, move to finesse, then lookahead, then T-spins/openers and other advanced modules.
4. Keep improving the complete player journey: start, play, controls, feedback, finish, results and restart.

## Product and engineering constraints

- Learning and solo competitive play have equal priority; live human multiplayer, matchmaking and online lobbies are excluded. Offline computer-controlled opponents are approved as a future direction.
- Keep one active feature branch wherever possible. Reuse it for related changes, integrate and merge useful work promptly, and avoid stacked or abandoned draft PRs.
- Prioritise useful player-facing improvements over unnecessary refactoring, tests, documentation or infrastructure.
- Keep validation proportionate. Do not claim tests passed if they were not run.
- Initial budget is R0. No paid services or deployments without explicit approval.
- Preserve original media, attribution and provenance. Do not expose private account information or precise locations in public rankings.
- Use UK English and consider South African conditions and costs.

## Migration approach

The new repository is the sole development destination once its build and core player journeys are verified. The old repository remains an untouched fallback during this transition. Port only useful, reviewed changes from its open PRs; do not reproduce its branch history. Do not delete or archive the old repository until the new one has been validated.

## Historical implementation record

The sections below are retained as dated engineering history from the legacy repository. Their branch names, PR states, CI results and repository references describe the old repository at the time they were written; they are not current instructions or status for the clean repository.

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
- Legacy-repository PR #8 was closed as superseded; its original branch remains preserved. Do not treat that legacy branch's historical 46-test reconstruction as verified test evidence.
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


---

## Recent branch updates — 2026-12-24 to 2026-12-25

## 2026-12-25 — Sprint native keyboard button activation

- The global game-key handler previously prevented native Enter/Space activation on focused buttons. This could leave Pause/Resume and other button controls unusable with standard keyboard activation.
- Focused buttons now retain native Enter activation. Space also retains native activation except while the run is active and focus is on Pause, where Space remains the hard-drop shortcut; while paused, Space activates Resume.
- The Sprint controls E2E now covers active Space hard drop, Enter pause, Space resume, Escape pause and visible Start-button resume. This is authored coverage only: no test/build/E2E execution or physical-device validation is claimed.


## 2026-12-24 — Sprint keyboard-start focus coverage

- The Sprint start/pause/resume E2E now starts the run by focusing the visible Start button and pressing Enter. It then asserts that the run starts and focus moves to the visible pause control, covering the keyboard-start path as well as subsequent pause/resume behaviour.
- This test change is authored but not executed. It does not establish browser or device validation.

## 2026-12-24 — Sprint start focus hand-off

- Starting a run from the overlay now transfers focus to the visible pause control after the overlay is hidden. The old Start button is inside a visibility-hidden overlay and cannot reliably retain focus.
- The change is limited to starts where the overlay was visible; restarting an already-active run does not steal focus from the restart control.
- Updated the visible-controls/keyboard Sprint E2E expectation accordingly. This is an authored regression check, not an executed result. Build, tests, browser E2E and physical device validation remain unverified.

## 2026-12-24 — synthetic corpus outcome reporting expanded

- The nine-case test diagnostic now includes discovered route depths and per-run target, lock count, original garbage rows cleared and terminal status, alongside route/direct-clear/fallback selection counts.
- These fields make future test output more informative without treating synthetic runs as player evidence. No runtime result is claimed; the test remains unexecuted.

## 2026-12-24 — synthetic replay evaluation made measurable

- The nine-case 10L/18L/100L solver-guided fixture now reports the number of placements sourced from multi-piece routes, direct-clear witnesses and hard-drop fallback. It checks that these categories cover all observed locks and that at least one witness-guided placement occurs.
- Per-replay duration validation now uses that replay's actual tick duration rather than the unrelated 20-tick default. This is a test-fixture correction, not a production simulation change.
- No execution results are claimed; the fixture is authored but unexecuted.

## 2026-12-24 — solver-guided Cheese replay evaluation authored

- Added a nine-case synthetic replay corpus (three fixed seeds × 10L/18L/100L). For up to three locks per case, the policy prefers a bounded multi-piece route's first input path, then a direct garbage-clear witness, then a hard-drop fallback.
- Paths run through the canonical simulation tick engine; the generated event stream is replayed and the replay-derived coach observations are checked for deterministic repeatability.
- These are solver-guided synthetic traces, not human play or evidence of strategic quality. The test is authored, not executed; no test/build/E2E result is claimed.

## 2026-12-24 — alternative route outcomes added to replay review

- Alternative first-placement panels now pair the post-lock board with the full retained witness outcome: original-garbage rows cleared, placements to first clear, total lines, peak maximum-height increase and remaining holes.
- This is descriptive evidence, not a ranking or recommendation. All alternatives share the same sampled start/preview and remain subject to node/candidate/route caps.
- UI source updated in commit `df1dad1e4cb46f33cf6b6b2f2499e8be9bf92fc0`. No browser test, build or E2E was run; no merge/deployment.

## 2026-12-24 — primary route excluded from alternative board strip

- Corrected the alternative first-placement strip to exclude the primary displayed route before collecting alternatives. It now shows up to three genuinely different first landings, including a single alternative when only one is retained.
- This prevents the primary route from being misleadingly labelled as its own alternative. Tests/build/E2E remain unexecuted.

## 2026-12-24 — alternative first-placement boards added to replay review

- The longer-route replay review now displays up to three distinct retained first-placement alternatives from the same sampled search, alongside the existing board-by-board snapshots for the first demonstrated route.
- Each alternative shows the piece, landing column/orientation and resulting post-lock board, with counts of original holes still open and holes covered by that first placement. The heading explicitly identifies these as alternatives from the same starting board and preview.
- The display is limited to three retained witnesses and inherits the search's candidate/node/route limits. It does not show every legal first move, routes that failed to reach a garbage clear, or a best/optimal choice. These are static board snapshots; no route is claimed to be timed or executable at the shown speed.
- Added responsive layout grouping for the alternatives heading and a guard against missing comparison records.
- Tests/build/E2E remain **not run**. Desktop, narrow viewport and physical iPhone visual checks remain unverified. Next: inspect the actual rendered replay-review panel when an execution environment is available, then expand varied garbage-directed replay evaluation and human review.

## 2026-12-24 — same-position first-placement access comparisons added

- Each retained multi-piece route comparison now records the status of every original garbage hole after that route's first placement: initially covered, still open, covered by the first placement, cleared with its garbage row on that placement, or not observed.
- The replay review groups retained route witnesses by distinct first landing and, when more than one exists, reports the observed range of initially open holes left accessible/covered and the placement range to the first garbage clear. Every route uses the same replay starting board and exact known preview; 100L still uses the exact recorded refill sequence.
- This is a bounded, same-position comparison of retained geometric witnesses, not an exhaustive counterfactual. It does not infer that fewer covered holes are always better, that a route is optimal, or that one move caused a measurable extra-piece cost. Candidate sampling, node and route limits still apply.
- Regression coverage extends the two-O setup fixture: the first O temporarily covers some opening columns while others remain open, and the second O clears the original garbage row. The direct-clear comparison fixture also verifies holes cleared on the first placement are reported distinctly.
- Tests are authored but **not executed**. Build, browser E2E, responsive/mobile review and physical iPhone testing remain unverified. Next: evaluate these comparisons on varied garbage-directed traces and real player replays; review route trade-offs and false/misleading coaching examples before completion.

## 2026-12-24 — per-hole residue evidence connected to route comparison and replay review

- Every bounded multi-piece route comparison now includes `residueTraces`, generated from that exact route's post-lock boards and original-garbage provenance. Each trace follows its original hole through line-clear compaction and 100L refill and records initial cover, residue observations, first observed residue removal, whether a line clear caused it, and whether the garbage row itself was cleared.
- The replay review's four-/five-piece route explanation now reads the first displayed route's residue traces and reports only supported facts: a line clear removed observed residue; residue remains above the hole; residue disappeared but its cause is not established; or the original garbage row itself was cleared. It explicitly avoids calling an earlier cover efficient or inefficient based on residue alone.
- The route-comparison regression now checks that all six original hole columns in its one-row fixture have trace records and that the route clears each tracked garbage row on its first placement.
- This is **per-hole evidence**, not a counterfactual estimate of how many extra placements a cover caused. It does not rank routes or prove a temporary cover was beneficial. A route can only trace holes present in its exact starting position.
- Tests are authored but **not executed**. UI rendering, build, E2E, and mobile layout remain unverified. The next step is a counterfactual same-position/same-queue comparison for covered versus uncovered holes, with no opaque weighted score, followed by varied garbage-directed replay evaluation and human review.

## 2026-12-24 — deterministic multi-lock Cheese replay fixtures added

- Added nine versioned replay fixtures in `packages/sim-core/test/replay-downstack.test.ts`: three fixed seeds each for 10L Cheese, 18L Cheese and 100L Cheese Race. Each replay executes three canonical lock ticks with alternating one-cell horizontal inputs and hard drops, then runs the existing replay downstack analysis over all three confirmed locks.
- The test checks 27 lock observations, exact lock ticks, opening counts, placement-impact evidence, deterministic repeated analysis and the 100L replay's preserved hole sequence/refill progress.
- These are **controlled deterministic input traces**, not human-played runs, a skill benchmark, or a representative player corpus. The simple left/right + hard-drop policy is only a repeatable way to exercise the multi-lock replay path. It does not validate that the coach's recommendations improve player decisions.
- The test is authored but **not executed**. Still required: varied multi-lock traces with deliberate garbage-directed placements, realistic player replay corpus, outcome/route coverage reporting, route-cost human review and exact-head test/build/E2E validation.
- No Blockfish integration was added. It remains a possible external benchmark after matching UTetris and Blockfish rules/queue assumptions.

## 2026-12-24 — deterministic seeded Cheese position corpus added

- Added a 12-case deterministic position corpus in `packages/sim-core/test/replay-downstack.test.ts`: four fixed seeds each initialise 10L Cheese, 18L Cheese and 100L Cheese Race states through the canonical simulation factories.
- Each position is analysed twice through the same replay-position route-search entry point. The fixture compares route status, known-piece horizon, route witnesses, route comparisons and search counters for deterministic repeatability; it also checks node/candidate bounds and that 100L positions carry the exact 100-hole sequence and generated-row cursor.
- This is a reproducible **seeded starting-position corpus**, not a corpus of played replays. It does not yet measure player decisions, route quality after locks, successful clears, upstack choices or outcome diversity. It is not evidence that downstack coaching is complete.
- The test is authored but **not executed**. The next evaluation layer must add deterministic multi-lock player replays across 10L/18L/100L and report outcome/coverage distributions before any Blockfish comparison.
- Blockfish remains **not implemented**: no binary, copied code, runtime package or adapter has been added. Its role remains a future optional 100L benchmark after UTetris can export reproducible, rules-aligned positions.

## 2026-12-24 — exact replay-position route adapter extracted

- Extracted `inspectReplayPositionMultiPieceDownstackRoute` as the shared seam used by sampled replay analysis. It reads the active piece and up to four exact queued pieces from one post-lock `SimulationState`, passes the active pose to canonical placement enumeration, and passes the exact 100L hole sequence plus generated/cleared cursor when present. Incomplete 100L state returns no route rather than receiving synthetic refill data.
- The sampled replay adapter now calls this helper after the existing one-/two-/three-piece checks; its production search limits remain 96 discovered nodes, 12 candidates per node and eight route witnesses.
- Added a deterministic adapter-level test that starts from a replay-reconstructed Cheese Race state, supplies a controlled but realistic Cheese row (nine original-garbage cells and one hole), and checks the active I piece clears it and feeds the exact next generated hole (`garbageHoles[10]`) into the bottom row. This validates the replay-state-to-search-to-refill seam on a realistic one-row shape; it is still a controlled fixture, not a varied-run evaluation.
- The test is authored but **not executed**. Type-checking, test execution, realistic 10L/18L/100L corpus evaluation, residue-cost comparisons and human review remain outstanding. Blockfish remains an external benchmark candidate only; no Blockfish binary, package or runtime integration was added.

## 2026-12-24 — genuine five-placement route fixture added

- Added a second synthetic route-depth fixture with one original-garbage cell and nine open cells in the target row. The known queue is four O pieces followed by an I: the four O placements fill eight open cells, then a vertical I fills the final cell and clears the original-garbage row.
- The test asserts the exact five-piece sequence, that the first four placements do not clear the row, that the fifth does, and that search counters stay within the configured budget.
- This proves only the intended synthetic route shape if the test passes; it is not yet executed and does not establish natural Cheese performance. The search may still truncate on more complex real boards.
- Post-lock 100L replay refill-state coverage is also authored but unexecuted. End-to-end proof that a sampled replay route uses the next generated hole, varied-run evaluation and runtime validation remain outstanding.

## 2026-12-24 — 100L replay refill-state seam covered

- Extracted `getDownstackRouteRefill` as the single adapter helper that copies the exact 100L hole sequence and carries the generated-row cursor, already-cleared-row count and 100L target into bounded route search. It returns `null` when any required field is absent; it does not invent a refill queue.
- The replay test now reconstructs a Cheese Race replay through `createReplayPlayback`, processes a real hard-drop lock, and asserts the post-lock state retains the exact 100-hole sequence and that the adapter helper copies the actual generated-row cursor, cleared-row count and target=100. It also checks non-100L state returns `null`.
- This covers the post-lock replay refill-state adapter seam, but it does **not yet** prove that a multi-piece witness consumes the next generated hole or that a sampled replay opportunity invokes a found route with this cursor. That end-to-end route-witness assertion remains outstanding.
- The four-placement synthetic witness and this new 100L state test are authored but **not executed**. No runtime result is claimed.

## 2026-12-24 — genuine four-placement route fixture added

- Added a deterministic simulation regression fixture with an original-garbage row containing eight consecutive empty cells and a known queue of four O pieces. Each O placement can fill two cells in that row, so a first-clear witness requires four placements; the test asserts the route length and per-placement garbage-clear sequence.
- This closes the earlier gap where a five-piece preview fixture only demonstrated a two-placement route. It does not yet prove a genuine five-placement route.
- The new test is authored but **not executed**. The fixture uses a deliberately constructed multi-opening row to isolate route depth; it is not a representative natural Cheese garbage row or evidence of general solver performance.
- Exact 100L replay-adapter integration and varied real-run evaluation remain outstanding. No test/build/E2E, merge or deployment is claimed.

## 2026-12-24 — coverage audit after longer-route integration

- Re-read `AGENTS.md`, the current PR #10 state, project state, tasks, downstack plan, replay-review specification, simulation search and its tests.
- Static review confirmed that the existing test named “five-piece known preview” uses five known pieces but finds a two-placement route (`O → O`). It therefore does not prove that the search can return a genuine four- or five-placement witness. Added this explicitly to the acceptance gap rather than treating preview length as route depth.
- The replay adapter passes the active replay pose, exact pending pieces and the complete 100L refill state only when all refill fields exist. However, no dedicated end-to-end replay-position fixture currently proves that integration path; the lower-level helper's refill test is not a substitute.
- Corrected stale status text in the downstack plan and replay-review documentation. Replay integration is now recorded as partial; exact 100L integration, true four-/five-placement fixtures, residue-cost coaching and varied-run evaluation remain outstanding.
- At audit start, PR #10's source head was `e82ef8b8b32bdc809884b19a9aad48cb5ce621c7`; five documentation-only commits then updated the plan, review spec, project state, task list and session log. The latest documentation head is `1f6af65ab38249cd9cd661954d7c84eaf3f6fa40`. The PR remains open/unmerged; the latest PR API read returned `mergeable: null` / `mergeable_state: unknown` while GitHub recalculates. The branch is 282 commits ahead and zero behind `main`, with 19 changed files; the repository has 12 branches.
- Exact-head tests/build/E2E remain **not run**. GitHub Actions reports no pull-request runs; the only commit status is Vercel's deployment daily-limit failure, not a test result. The previous GitLab validation pipeline was quota-blocked before runner startup. Connected TestMu has no jobs and no job-submission action. No deployment or merge.
- Next: add a true four-/five-placement deterministic witness fixture and a dedicated exact 100L replay integration fixture; then evaluate real seeded Cheese replays across 10L/18L/100L. Do not declare downstack complete or move to finesse.
## 2026-12-24 — longer-route replay coaching integration

- Sampled Cheese replay analysis now searches for four-/five-piece recovery witnesses when shorter route searches find none and at least four known pieces remain.
- Uses the actual active piece pose and exact 100L refill state when present. No future HOLD is searched.
- Replay review can surface a longer-route key moment and show post-lock board snapshots for each route placement. Tests are authored but not executed; exact 100L integration and varied-run review remain open.

## 2026-12-24 — residue trace correctness refinement

- Residue tracing now includes original hole columns even when already covered by player-built cells, and records whether each hole was initially open.
- Trace status reflects the final observed board; historical residue-clear placement remains separately recorded if a later placement rebuilds residue.
- Tests added for both cases; not executed.

## 2026-12-24 — original-hole residue tracing

- Added `inspectDownstackRouteResidue` to track player-built cells above each initial garbage-row opening through route line clears and 100L refill compaction.
- It records hole openness and residue counts per placement, and identifies residue removed by a line clear above the tracked garbage row. It does not yet prove an extra-piece penalty or appear in replay UI.
- Regression fixtures are authored for natural residue removal and refill row tracking; tests have not run.

## 2026-12-24 — bounded route alternatives and factual comparisons

- Extended the multi-piece downstack search to collect distinct route witnesses (default eight, maximum 32) and compare them from the same initial board and known queue. Each route ends at its first original-garbage clear.
- Added per-route placement count, line/garbage clear totals, remaining openings, occupied cells above remaining openings, and initial/final/peak aggregate/max-height and hole measurements.
- Equivalent states are deduplicated only when their observable line-clear and peak-height histories also match, preserving routes with different temporary-upstack costs; distinct input paths with identical signatures may still be merged. Search-route truncation is explicit. Metrics are observations, not grades; they do not yet prove that residue above a hole costs another placement.
- Added regression tests for distinct routes and route-cap handling. Tests have not been executed. No replay UI or real-run corpus integration yet.

## 2026-12-24 — first bounded multi-piece downstack search prototype

- Implemented `inspectMultiPieceDownstackRoute` in `packages/sim-core/src/replay-downstack.ts`: one-to-five known-piece search, deterministic candidate sampling, a hard cap on total discovered states including queued frontier entries, board/provenance state deduplication, reproducible landing/input-path witnesses and explicit incomplete-search wording.
- Optional 100L refill uses the exact supplied hole sequence, generated-row cursor and already-cleared-row count, preserving the canonical clear-objective-before-top-out/refill ordering. It does not invent pieces or garbage holes.
- This stops at the first original-garbage clear. It does not yet model HOLD, compare full route costs, continue through subsequent clears or appear in replay UI.
- Regression tests were added but have not run. This is implemented source, not validated behaviour. Continue downstack work; do not advance to finesse.

## 2026-12-24 — external downstack solver assessment

- Added `docs/DOWNSTACK_SOLVER_RESEARCH.md` comparing Blockfish, Cold Clear 2, Tetr Online, Zetris and ZetrisV2. Blockfish remains the closest Cheese-specific reference, but is not a runtime dependency or unquestionable oracle. Its old formal release history is a support concern; later repository activity means release age alone does not prove the source has been untouched for five years.
- Decision: implement bounded, inspectable route analysis against UTetris's canonical simulation; use Blockfish only as an optional benchmark when rules, garbage, queue and objective align. No alternative is proven to replace it for Cheese coaching.
- Source review only. No solver was executed or benchmarked; no code/dependency integration and no exact-head validation occurred.


## 2026-12-27 — Cheese result actions merged

- PR #23 (`fix/cheese-result-actions`) was squash-merged to `main` at `46a286d805358aea003e7fa7a48a891aaba1b998` after exact-head GitHub Actions passed simulation/web-input tests, browser production build and Chromium E2E.
- Cheese retry now explicitly restarts the same seeded challenge. Canonically verified replay export is exposed before optional coaching inspection, so a coaching failure does not discard a valid replay.
- The 390×844 Chromium regression journey verified retry and replay download. No local tests or physical iPhone test were run. No production deployment has been performed; owner approval is still required.


## Active issue — Cheese result actions on mobile

PR #24 (`fix/cheese-result-actions`) is still open and unmerged. Its initial exact-head CI run `52029872918` passed simulation/web-input tests and browser build, but the Chromium E2E run failed in two new 10L/18L journeys; 56 browser tests passed and the 100L journey did not run. The immediate test defect was an overly narrow `TOP OUT` assertion that ignored the valid `CHEESE CLEARED` terminal state. Commit `ee764afc2b40096e7a690c5661f70ddb6e146e14` updates the assertion to accept either terminal result and prevents context teardown from masking failures. Re-run exact-head CI. Physical iPhone Safari verification remains required; no merge or deployment is authorised by this status update.


### PR #24 follow-up — CI harness correction

- Run `52030649983`: simulation/web-input tests passed (88 tests), browser build passed, and 56 Chromium E2E tests passed. The first new mobile Cheese test failed before interacting with the app because its manually-created Playwright context remained on `about:blank`; 18L and 100L cases did not run.
- Commit `b115fce1273f6cc22cc58d2e84147ba239965904` now sets the context base URL and calls `page.goto("/")` before the touch journey.
- Await exact-head CI. PR #24 remains open/unmerged; physical iPhone Safari verification remains outstanding. No merge or deployment is authorised.


## 2026-12-27 — PR #24 CI passed; replay status wording corrected

- Exact-head run `52032098601` passed on `74495cd0c4defcb1be728845da578f1c5bb5b48a`: simulation/web-input tests, browser production build and Chromium E2E, including separate touchscreen-emulated Cheese 10L, 18L and 100L export/retry journeys.
- Review of `packages/sim-core/src/replay.ts` confirmed that `createReplayPlayback()` validates the replay structure and constructs the initial state, but canonical result verification only occurs after playback reaches `duration_ticks` and `assertReplayExpectedResult()` succeeds.
- Corrected the Cheese result copy and E2E assertions to call the record **captured** until terminal playback verifies it. This avoids claiming full canonical replay verification before it has run.
- A follow-up commit is now being validated by CI. PR #24 remains open/unmerged. Chromium touchscreen emulation is not physical iPhone Safari testing; no production deployment or merge has occurred.

---

## 2026-12-29 — Finesse Foundations isolated implementation awaiting valid test execution

- **Repository:** `sixtoast/Utetris-clean`; branch `feat/finesse-foundations`; PR [#26](https://github.com/sixtoast/Utetris-clean/pull/26) is open, draft and mergeable.
- **Current source head before this documentation checkpoint:** `860e4f2c2c02f4bffade1e827e0f6347c2660db2`.
- **Owner decision:** finesse training is authorised to proceed concurrently with Downstack. This is an explicit exception to the normal sequencing gate, not a declaration that Downstack is complete. Keep the branches and source changes isolated.
- **Scope review:** the PR currently changes only `apps/web/e2e/finesse.spec.ts`, `apps/web/index.html`, `apps/web/src/finesse-scenarios.ts`, `apps/web/src/finesse-training.ts`, `apps/web/test/finesse-scenarios.test.ts` and `docs/FINESSE_TRAINING_PLAN.md`. No main game loop, shared simulation/input module, replay review or Downstack implementation is changed.
- **Implemented:** first guided T-piece open-field lesson; target generated and verified through canonical simulation; exact four-cell lock check; keyboard/touch controls; isolated modal input capture; retry and versioned local attempt/pass history. No speed score or optimality claim.
- **Tests:** focused unit tests and keyboard/touch Playwright E2E have been authored. They have **not** been executed locally or validated in CI.
- **CI constraints:** repository records say CircleCI usage is exhausted. The GitLab Beta mirror project currently has no matching Finesse branch; its latest validation pipeline failed immediately with `ci_quota_exceeded` before a runner started. Do not treat that as a test failure or passing evidence. A GitHub Actions run exists but is not accepted as project CI because UTetris instructions prohibit using GitHub Actions.
- **Environment:** a local clone attempt was blocked because this execution environment could not resolve `github.com`; no local test result is claimed.
- **Preview:** Vercel status for the source head was `success` and its preview deployment reached `READY`; this proves preview build availability only, not test correctness. Preview: https://utetris-clean-qzdk7h5qi-sixtoast1.vercel.app.
- **Not done:** no merge, no production deployment, no physical iPhone Safari test. No paid service was used.
- **Next:** obtain an approved no-cost runner or local execution path, run the focused unit test, browser build and keyboard/touch E2E on the exact updated head, fix failures, then review the final diff. Do not expand lesson coverage until this first milestone is validated. Downstack work must continue independently.


## 2026-12-29 — Finesse now reuses the gameplay touch panel

The Finesse lesson temporarily moves the existing Sprint `.touch-controls` element into its modal and restores that same element on close. Capture-phase input routing sends touch events to the isolated lesson simulation before main-game handlers can enqueue them. The full existing control set remains available, including left/right, soft drop, both rotations, HOLD and hard drop. Shared `controlTapReleaseTick` timing is used for soft-drop taps. An E2E regression now checks panel relocation, target completion and restoration.

Source commit: `61f27319cbb8b03682088fc508deffe1d6a31f76`. E2E update: `7b20b45e197a979bf6e30ba8b3e38aba7ac29ced`. Research/implementation note: `docs/FINESSE_TRAINING_PLAN.md`.

Tests remain authored but unexecuted; no local test run or accepted CI validation is claimed. No merge or production deployment. Downstack work was not modified and remains incomplete.


## 2026-12-29 — Finesse lesson keyboard accessibility correction

Static event-flow review found that the lesson's window-capture key handler stopped Enter/Space before focused native lesson buttons could receive their activation. The handler now allows those two keys through for focused buttons; the main game's existing key handler already ignores Enter/Space on focused buttons, preventing accidental gameplay actions. Escape and gameplay keys remain isolated while the modal is open. The keyboard E2E journey now focuses Retry and activates it with Enter before continuing the successful placement route.

This is a targeted source/test correction. The regression is authored but has not been executed; no runtime validation is claimed.


## 2026-12-29 — keyboard E2E focus handoff

The keyboard regression now explicitly returns focus from the Retry button to the lesson board after verifying native Enter activation. This ensures the following X / ArrowRight / Space sequence is interpreted as gameplay input rather than a second native button activation. The E2E is authored only; it has not been executed.


## 2026-12-29 — Finesse mobile touch controls stay docked

Player feedback confirmed that, although the reused Sprint touch-control element worked inside Finesse, it scrolled away with the lesson content. Root cause: the main game's fixed-bottom mobile rule is scoped to `.main-content:has(#run-status.status-running) .controls-section .touch-controls`; moving the same element into the Finesse modal means it no longer matches that selector.

The Finesse modal now uses a full-viewport mobile layout with a separately scrolling lesson body and a fixed-bottom touch-control dock. It mirrors Sprint/Cheese spacing, button sizing, dark dock treatment and `env(safe-area-inset-bottom)` handling. The existing shared touch panel and input routing are unchanged. The mobile E2E journey now checks computed fixed positioning, viewport-bottom alignment before and after scrolling the lesson body, then completes the placement and checks that the panel is restored on close.

The regression and CSS correction are committed but remain unexecuted. No runtime or physical-device validation is claimed.


## 2026-12-29 — Finesse Foundations current-head review

- **Repository:** `sixtoast/Utetris-clean`; branch `feat/finesse-foundations`; PR [#26](https://github.com/sixtoast/Utetris-clean/pull/26) remains open, draft and mergeable.
- **Exact reviewed head:** `691df76cadca313d392bb9b7aa7b947ecc84fdf5`. The PR currently contains the isolated Finesse module, canonical-simulation T-piece scenario, keyboard/touch Playwright coverage, and mobile fixed-bottom dock regression.
- **Code review:** re-read root `AGENTS.md`, the Finesse source/scenario, focused scenario tests, E2E tests, training plan, and current project/task/session records. No source changes were made to Downstack, replay review, the main game loop or shared simulation/input modules.
- **Test coverage present:** deterministic target generation and exact four-cell lock unit tests; keyboard wrong-attempt/retry/pass journey; mobile panel relocation, fixed viewport docking before/after lesson scrolling, touch placement and restoration on close.
- **Execution status:** these tests remain authored but unexecuted in an accepted environment. CircleCI is still recorded as quota-exhausted; no CircleCI result is available for this head. GitHub Actions run [#403](https://github.com/sixtoast/Utetris-clean/actions/runs/52414457929) reports success, but GitHub Actions is explicitly not an accepted UTetris CI provider and is not counted as validation.
- **Preview status:** Vercel's latest READY preview for this branch is commit `ba5e718daf606ce2514cd01026f44d4d1ccbfac9`, which predates the fixed-bottom dock and latest keyboard correction. The exact reviewed head has a Vercel failure status due to the free build-rate limit. Do not present the older preview as containing the current changes.
- **Review state:** PR #26 has no outstanding inline review threads. It remains unmerged; no production deployment or physical iPhone Safari validation is claimed.
- **Next Finesse action:** obtain an approved no-cost execution path for the focused unit test, production build and Playwright E2E on the exact head. Do not expand the lesson set until this first lesson is validated. Downstack remains a separate, incomplete workstream.


## 2026-12-29 — Finesse keyboard E2E initial focus correction

Static browser-behaviour review found that `dialog.showModal()` moves focus into the modal, normally to its first focusable element. In this lesson that is the Close button, so the keyboard E2E's first Space press could activate Close rather than send a hard-drop input to the simulation. The test now explicitly focuses the focusable lesson canvas before its first gameplay key. The later Retry/Enter native-button activation and return-to-board handoff remain covered.

This corrects the test's initial focus assumption; it is not a runtime test result. The updated Playwright test remains unexecuted pending an approved no-cost runner. No gameplay source change was needed.


## 2026-12-29 — Finesse Foundations progression

PR #26's exact prior head `691df76cadca313d392bb9b7aa7b947ecc84fdf5` received a successful supplementary GitHub Actions run on merge ref `76ca114114c5760bcf078f7ff7180c1449af2d0b`: `npm test`, the Vite production build and 61 Playwright E2E tests passed, including both Finesse Lesson 01 keyboard and mobile-dock journeys. This is not accepted CircleCI validation. The local execution environment still cannot resolve GitHub, and CircleCI usage remains recorded as exhausted.

The Finesse branch now adds a second canonical-simulation-generated mirrored T-piece lesson (counter-clockwise rotation + one left movement). Exact four-cell lock verification remains unchanged; the unit and keyboard E2E coverage for Lesson 02 is authored but not yet executed. No merge, production deployment or physical iPhone test is claimed.


## 2026-12-29 — Finesse research update

- Durable research register: [`docs/FINESSE_GUIDE_RESEARCH.md`](./FINESSE_GUIDE_RESEARCH.md). It reviews TetrisWiki, Hard Drop, How to Tetris, TETR.IO community handling guidance, Orz's finesse tutorial, d-002's trainer, FOUR situational finesse, Galactoid and Tetris skill-acquisition research.
- The current two open-field T-piece lessons are a useful guided-lesson prototype, not a complete finesse foundations course. They cover two simple T placements and both rotation directions, but not the seven-piece movement vocabulary, broad column offsets, DAS charge, tap-back, wall/floor/stack kicks or timing cases.
- Adopted progression: all seven pieces in canonical open-field placements; both rotations and combined movement/rotation; wall charge/tap-back; kick, obstruction and timing cases; then mixed hint-hidden practice integrated into Sprint-like play.
- External finesse tables are handling/gravity-specific references. UTetris sim-core remains the source of truth; all reference routes must be independently verified by canonical simulation and exact four-cell lock. No grade or global optimality claim.
- No external code/media/dependencies copied. Licence caveats and research limitations are documented.
- Research documentation commits are on `feat/finesse-foundations`; PR #26 remains open and draft. Current-head tests have not been executed in an accepted environment. No merge, production deployment or physical iPhone Safari validation is claimed.


## 2026-12-29 — Finesse research expansion 2

- Research register expanded with practical trainer design, handling fidelity, SRS kick explanation and learning/transfer evidence: [`docs/FINESSE_GUIDE_RESEARCH.md`](./FINESSE_GUIDE_RESEARCH.md).
- New distinction: exact correct placement, consistent technique and minimum-input finesse are separate outcomes. Only the last requires a declared cost model and complete reference search. Do not mark correct but non-minimal placement as a failed placement.
- Existing practice-tool references support retrying a missed drill, progressive/requested hints, first-try/assisted/no-hint tracking, deterministic mirrored variations and later mixed practice. These are candidates for UTetris, not proven outcomes.
- Current UTetris handling source confirms 240 Hz, immediate first shift, DAS 40 ticks (~166.7 ms), ARR 8 ticks (~33.3 ms), and a fresh DAS interval when control falls back to the opposite held direction. This must be used instead of importing TETR.IO/Jstris assumptions.
- Future test matrix must include DAS/ARR boundary and release/reversal cases, deterministic mirrored generation and exact-cell canonical verification.
- No code or dependencies changed in this research increment; no player study, external trainer execution, merge, deployment or physical iPhone testing claimed.


## 2026-12-29 — Finesse current-head continuation checkpoint

- Repository: `sixtoast/Utetris-clean`; branch: `feat/finesse-foundations`; PR [#26](https://github.com/sixtoast/Utetris-clean/pull/26).
- Exact reviewed head at checkpoint: `2678dacfe37e714d3c44f9f24ce35c09b8fe9e1d`.
- The research register `docs/FINESSE_GUIDE_RESEARCH.md` contains the two completed research passes (21 source-register entries), including mechanics applicability, evidence limits, licensing/reuse decisions and the UTetris 240 Hz / DAS 40 / ARR 8 source audit.
- Re-read `AGENTS.md`, the Finesse plan, task/state/session records, scenario generator, lesson input routing, focused unit tests and Playwright journeys. Static review found no sufficiently evidenced defect to justify a source edit. The lesson corpus remains at two guided T-piece placements; no seven-piece expansion was made because the first milestone's exact-head validation gate is still unmet.
- Live repository check: default branch is `main`; PR #26 is open, draft and currently reported mergeable; PR #25 remains the separate Downstack workstream. No review threads were returned for PR #26.
- Exact-head combined status currently reports only the Vercel `build-rate-limit` failure. No accepted CircleCI result is available for this head. GitHub Actions run [#441](https://github.com/sixtoast/Utetris-clean/actions/runs/52416388709) was in progress at the time of inspection, but GitHub Actions is not an accepted UTetris CI provider and is not counted as validation.
- The authored Finesse unit and browser tests have not been executed on this exact head in an accepted environment. No local build/test, CircleCI pass, physical iPhone Safari test, merge or deployment is claimed.
- No source code, dependencies, paid services or deployment settings were changed in this checkpoint. This was a review/documentation continuation only.
- Next action: establish an approved no-cost execution path for the existing focused unit test, production build and keyboard/touch Playwright journey on the exact current head. Fix any reproduced failures, then reassess whether to expand the deterministic seven-piece scenario set. Keep Downstack separate and do not merge or deploy without the required approval.
