# Recovery checkpoint — 2026-12-20

**Repository:** https://github.com/sixtoast/UTetris  
**Base:** `main` at `9723c6d11a29aecfc65f8c8152b55fbc74cfc8c0` (after PR #14).  
**Checkpoint branch:** `docs/adr0005-merge-checkpoint`  
**Privacy/cost:** repository remains private; no paid CI or new infrastructure.

## Owner constraints
- GitHub Actions hosted-runner allowance is exhausted.
- The owner has no computer available for local Node execution or a self-hosted runner.
- Do not ask the owner to install tools, keep a computer running, make the repository public, or pay for CI.
- Continue with source review, fixture review and documentation while clearly marking runtime tests as not run.

## Current pull requests
- PRs #1–#7, #9–#10, #13 and #14 are merged.
- PR #8 is closed as superseded; its original `engine/line-clear` branch is preserved.
- PRs #11 and #12 are closed as superseded by PR #14; both original branches remain preserved and unmodified.
- PR #14 merged at `9723c6d11a29aecfc65f8c8152b55fbc74cfc8c0` and is the canonical ADR-0005 decision.

## Same-tick semantics — accepted v0.1 contract

ADR-0005 was accepted and merged in PR #14 at `9723c6d11a29aecfc65f8c8152b55fbc74cfc8c0`. The single canonical decision is in `docs/DECISIONS/ADR-0005-same-tick-input-semantics.md` and is reflected in the ruleset, replay contract, simulation state-machine design and conformance plan.

- Accepted hard drop is a same-tick movement cutoff: later key-down/press events are ignored, later key-up events still clear held state, and due DAS/ARR plus vertical movement are suppressed. Lock resolves in phase 5.
- Hold is immediate and ordered with external events. Later same-tick events and a due horizontal repeat target the replacement piece.
- Physical left/right held state and DAS/ARR deadlines persist across hold and ordinary lock/spawn. A new piece spawned in phase 5 cannot move until the next tick.
- Soft-drop held state persists across replacement but its per-piece interval restarts: T+12 after hold; T+13 after ordinary spawn at tick T.
- Hold-spawn collision is terminal immediately.
- Five hand-authored scenarios are tracked by CF-044–CF-048 in `docs/fixtures/same-tick-integration-sprint40-v0.1.json`. They remain unexecuted; no runtime conformance is claimed.

PR #11's competing hold-cutoff proposal and PR #12's original review were closed as superseded. Their branches and commit histories remain preserved.

## Live branch audit against main at `fb366a1e6be6ec3df5b09d55ca7224fe70ad5c46`
The following refs were found. Ahead/behind counts reflect Git commit ancestry; squash-merged branches can appear divergent even when their code is already present on main.

| Branch | Ahead | Behind | Audit disposition |
|---|---:|---:|---|
| `docs/product-foundation` | 166 | 11 | Historical foundation/media branch; preserve, do not merge wholesale. |
| `docs/recovery-ci-budget` | 5 | 5 | Historical recovery documentation branch; PR #7 is merged. Preserve. |
| `docs/same-tick-semantics` | 4 | 0 | Alternate, more detailed hold/event-order ADR and fixture; review against PR #11 before selection. |
| `docs/tick-semantics-v0.1` | 9 | 0 | PR #11 head; conflicting hold/DAS policy; keep open pending reconciliation. |
| `engine/board-collision` | 9 | 9 | Historical board/piece implementation; PR #3 merged. Preserve. |
| `engine/drop-timing` | 13 | 7 | Historical gravity/soft-drop implementation; PR #5 merged. Preserve. |
| `engine/line-clear` | 12 | 5 | Historical line-clear branch; PR #8 superseded. Preserve. |
| `engine/line-clear-clean` | 6 | 2 | Historical line-clear branch; PR #9 merged. Preserve. |
| `engine/lock-delay` | 10 | 6 | Historical lock-delay implementation; PR #6 merged. Preserve. |
| `engine/srs-rotation` | 13 | 8 | Historical SRS implementation; PR #4 merged. Preserve. |
| `engine/tick-state-machine-spec` | 5 | 1 | Historical integration specification branch; inspect before reuse. |
| `integration/tick-state-audit` | 7 | 2 | Historical audit plan; stale base and implementation inventory needs reconciliation. |
| `spike/typescript-sim-core` | 17 | 10 | Historical randomiser spike; PR #2 merged. Preserve. |

No historical branch was deleted, force-pushed, rebased, cherry-picked or merged during this audit.

## Current main implementation boundary
The merged core includes randomiser, pieces/board, SRS rotation, gravity/soft-drop timing, lock delay and line-clear helpers. The full run state machine is still missing:
- deterministic queue/run-state ownership;
- horizontal DAS/ARR scheduler;
- hold lifecycle;
- hidden-row and spawn top-out orchestration;
- canonical one-tick transition function;
- replay execution and full-run golden fixtures.

The existing line-clear helper is merged, but its exact merged implementation has not been runtime-tested in the current environment. Do not treat historical reconstructed test runs as fresh evidence.

## Test and validation status
- No tests were run during this checkpoint.
- GitHub Actions is unavailable because the hosted allowance is exhausted.
- No local runtime is available.
- Static review and fixture inspection are not runtime test evidence.

## Next actions
1. Implement the horizontal DAS/ARR helper against the frozen ADR-0005 and existing DAS/ARR fixtures.
2. Implement the hold helper against ADR-0005 and the five same-tick integration fixtures.
3. Add queue/run-state ownership and the canonical tick orchestrator only after both helpers are reviewed.
4. Add full-run completion and top-out replay fixtures independently of the production engine.
5. Keep commits small, pushed and documented. Do not claim unexecuted tests passed.

## Media preservation
No media files were changed. Preserve the seven original uploaded assets and their checksums as documented in `docs/MEDIA_ASSET_REGISTER.md`. Never delete, overwrite, rename or replace originals without explicit owner approval.


## Update — 2026-12-20, after PR #14 and during PR #16

- Current `main` SHA: `5940153e96e19522bb13296bf6440f9799c06d53`.
- PR #14 is merged; ADR-0005 is canonical. PRs #11 and #12 are closed unmerged as superseded. Any earlier checkpoint sentence saying PR #11 remains open is stale.
- PR #16, [deterministic horizontal DAS/ARR scheduler](https://github.com/sixtoast/UTetris/pull/16), is open as a draft. The branch adds one pure scheduler module and 13 authored tests. Static review only; tests have not run. The PR must remain draft until all tests pass against its exact head commit.
- The older `engine/das-arr` and active `engine/horizontal-repeat` branches diverge from the same main base and overlap in helper paths. Preserve both; PR #16 is the active review candidate. Do not delete or merge the older branch automatically.
- Vercel CI is the preferred CI alternative to investigate. The connected `sixtoast` Vercel team is Hobby; current published Hobby CI allowance is 200 CPU-minutes/month. Vercel CI supports private GitHub repos without a deployment project, but it is beta and requires Turborepo 2.11.7+, Vercel CLI 64.3.1+ and `vercel ci enable` from a repository clone.
- Vercel CI has **not** been enabled. No local computer is available, and the connected Vercel tools do not expose the enable operation. No paid sandbox, upgrade or overage is authorised. Full evaluation: `docs/CI_PROVIDER_EVALUATION.md`.
- No tests were run in this update. No runtime pass is claimed.


## Update — clean horizontal-repeat branch, 2026-12-20

- Current `main` SHA is `e68626b572163604369deecc64d468958c4008da` after PR #17.
- Created `engine/horizontal-repeat-clean` from current main and ported the scheduler, tests, six-case same-tick fixture and aligned specification files. This avoids the old PR #16 branch's one-commit divergence and stale historical documentation tail.
- The scheduler test file contains **13 test cases**, not 14. The previous assistant message and PR #16 description overstated the count; treat 13 as authoritative.
- JSON parsing and six unique fixture IDs were checked structurally. The 13 Node tests have not been executed.
- Vercel CI is documented in `docs/CI_PROVIDER_EVALUATION.md` but is not enabled. No paid sandbox, plan change or overage has been used or authorised.


## Update — local scheduler test run, 2026-12-20

- Node.js v22.16.0 is available in the assistant's isolated container. It was used without owner setup or paid services.
- The scheduler source and test file on engine/horizontal-repeat-clean were recreated byte-for-byte and matched their GitHub blob SHAs.
- npm test in the isolated scheduler harness: **13 passed, 0 failed**.
- Harness fixtures were reconstructed with the exact fields read by the tests; DAS=40, ARR=8, six unique same-tick cases and CF-049 expected values were checked. This was not a full repository checkout and does not establish the full sim-core suite passes.
- PR #19 remains draft pending full-suite/CI validation and tick-loop integration. PRs #16 and #18 are closed as superseded; their branches remain preserved.

- Vercel CI invocation lookup for `sixtoast/UTetris` returned no runs. The CI integration remains inactive; the 13-test result is from an isolated Node 22 harness only.


## Update — scheduler milestone acceptance, 2026-12-20

- The isolated horizontal scheduler run passed 13/13 on Node v22.16.0; source and test file blobs matched the exact GitHub versions. Fixture fields consumed by tests were reconstructed and value-checked; no full repository checkout was tested.
- The helper is standalone with no imports into existing runtime modules. PR #19 is being accepted as an isolated primitive milestone; this does not establish full sim-core suite conformance or canonical tick-loop integration.
- Vercel CI remains inactive (zero invocations). No paid services or deployment were used.


## Update — PR #19 merge, 2026-12-20

- Current main SHA: `8162fc21baf7a26f54f9e2493f94a2a9421a8513`.
- PR #19 merged the standalone horizontal DAS/ARR helper, 13 tests, CF-049 fixture and aligned specification updates.
- Isolated Node v22.16.0 run: 13 passed, 0 failed. The scheduler source/test blobs matched GitHub exactly; reconstructed fixture JSON supplied the exact fields consumed by the tests. This was not a full repository checkout/full-suite run.
- Horizontal helper is on main but not integrated into the canonical tick loop. Queue/run-state and hold lifecycle remain outstanding; UT-002 is not complete.
- PR #16 and #18 are closed as superseded; their branches remain preserved. Vercel CI remains inactive; no paid services or deployment were used.


## Queue and hold recovery update — 2026-12-20

- Current main base inspected: `22e8cfe31e08ae35d71b04dffcfc54e6f9293244`; active documentation branch: `docs/queue-preview-semantics`.
- PR #19 is merged at `8162fc21baf7a26f54f9e2493f94a2a9421a8513`. Horizontal DAS/ARR helper is a standalone primitive; canonical tick-loop integration remains outstanding.
- PR #20 (`engine/hold-transition-clean`) is open/draft and unmerged. Nine tests passed only in an isolated harness with reconstructed test/fixture/dependency content; no full repository test run is claimed.
- ADR-0006 clarifies that a complete seven-piece bag is dealt into the pending queue, while each piece is consumed from the queue head into active play. Refill complete bags whenever fewer than five upcoming pieces remain. See `docs/DECISIONS/ADR-0006-seven-bag-queue-preview.md`.
- Queue owner must persist pending piece order and the four-word PRNG state after the last generated bag. Test initial fill, cross-bag preview, normal spawn refill, empty-hold refill, occupied-hold non-consumption and snapshot/restore.
- Product sequence: deterministic queue/run state → canonical tick integration → first playable solo Sprint → lessons/drills and replay analytics/progression → asynchronous solo challenges/leaderboards. No live multiplayer.
- Do not merge PR #20 or future simulation PRs until exact repository tests can be executed and reviewed. Vercel CI remains inactive; do not spend money or make the repository public.


## Deterministic queue helper update — 2026-12-20

- Current main after PR #21: `7b018ba3918136ad5c7d44b52bdf857411bc5e18`.
- Active branch: `engine/deterministic-queue`.
- Queue semantics are frozen in ADR-0006. Maintain at least five pending pieces beyond the active piece; display the first five. Append complete bags in deterministic order when the pending queue would fall below five.
- Implemented `Xoshiro128StarStar.snapshot()` and `packages/sim-core/src/queue.ts`; queue snapshots persist ordered pending pieces and PRNG state after the last generated bag.
- Added three-seed queue golden vectors and 12 tests. Node v22.16.0 isolated harness passed 12/12; all four source/test/fixture blobs matched GitHub exactly. Not a full checkout/full suite.
- Queue helper is standalone. Canonical run state, hold integration, tick orchestration and replay execution remain outstanding. PR #20 hold helper remains draft/unmerged.
- Next milestone: integrate queue, hold, spawn/lock/clear, DAS/ARR and vertical timing into one canonical deterministic run state; then build the first playable solo Sprint.
- Product scope remains solo training and competition on web + iPhone, followed by lessons/drills, replay analytics/progression and asynchronous solo challenges/leaderboards. No live multiplayer.
- No Actions/Vercel CI, paid services, deployment or repository visibility changes. Preserve all original media.


## Current queue pull request — 2026-12-20

- PR #22: https://github.com/sixtoast/UTetris/pull/22 — open, draft, mergeable, not merged.
- Branch: `engine/deterministic-queue`, based on main at `7b018ba3918136ad5c7d44b52bdf857411bc5e18`; one commit ahead of main, zero behind (single squashed milestone commit).
- Includes standalone PRNG snapshot and deterministic queue helpers, three-seed golden vectors, CF-050–CF-056 and 12 passing isolated Node v22.16.0 tests. Exact source/test/fixture blob hashes were checked.
- Full repository suite and canonical tick integration remain outstanding. Keep draft; do not merge until the complete test suite can be executed and the hold/queue ownership boundary is reviewed.


## Canonical simulation orchestrator — 2026-12-20

- Branch: `engine/canonical-simulation`, based on the squashed queue PR #22 head `91524c0d8130e8014c7c000eb868bc8a32f81dbc`; stacked draft work, not merged.
- Added `packages/sim-core/src/simulation.ts` to compose the deterministic queue, ordered tick events, hold, SRS rotation, DAS/ARR, gravity/soft drop, lock delay, hard-drop cutoff, line clear, completion, hidden-row top-out and spawn.
- Added thirteen initial simulation tests. They are not executed.
- Static review only. No TypeScript compile, Node run, full-suite result or replay conformance is claimed. Queue helper's prior isolated 12/12 result does not validate this new orchestrator.
- Next: detailed source review, exact-branch Node 22 execution, integration fixture coverage, deterministic replay executor, then first playable solo Sprint UI. Keep all PRs draft until runtime tests pass.
- Preserve the complete UTetris goal: web + native iPhone solo play, lessons/drills, replay analytics/progression and asynchronous solo challenges/leaderboards. No live multiplayer, no paid services, no public repository, and no media changes.


## Current canonical simulation pull request — 2026-12-20

- PR #23: https://github.com/sixtoast/UTetris/pull/23 — open, draft, stacked on PR #22.
- PR #22 queue branch has been consolidated to one commit from main; canonical simulation branch is one commit ahead of that queue branch.
- Added `packages/sim-core/src/simulation.ts` and `packages/sim-core/test/simulation.test.ts`; 13 authored tests cover initial state, hard-drop/hold ordering, soft drop, DAS continuity, lock expiry, completion precedence and hidden-row top-out.
- These 13 tests have not been run. No compile, full-suite or replay conformance result is claimed.
- Keep PR #22 and #23 draft until exact-checkout runtime tests can be run; do not merge unvalidated orchestration.
- Next: exact Node 22 test run, resolve all failures, expand same-tick/line-clear/spawn cases, implement replay executor, then first playable solo Sprint UI.


## CI diagnosis and exact current validation status — 2026-12-20

- Latest inspected run: GitHub Actions run #50554599402 for PR #23 head `2a6b1abfac37d31a76c96722a1b3db195f4d55cc`.
- The job failed after about eight seconds. GitHub's job record has `logs_url: null` and `steps: null`; the steps endpoint returned an empty array and log download returned 404. No evidence shows checkout, Node setup or `npm test` executed.
- This is consistent with the previously documented hosted-runner allowance/availability blocker, but the exact platform error is not exposed. Do not label this as a code-test failure; do not claim success. All 13 canonical simulation tests remain unexecuted.
- Avoid repeated source pushes until a no-cost runner path is available. Vercel CI is not enabled, and no sandbox, paid service, upgrade, overage or deployment was used.
- PR #22 and #23 remain open/draft. PR #23 is one commit ahead of its queue base. No merge.
- Static review follow-ups: fix the test whose title says five previews but currently asserts six pending queue entries; assert `getPreviewPieces` returns exactly five. Add orchestrator-level hold-spawn collision, rotation/lock-reset, queue bag-boundary and soft-drop-through-spawn tests.


## Branch consolidation note — 2026-12-20

- Consolidated the canonical simulation branch history to one implementation commit directly on the queue PR #22 head `91524c0d8130e8014c7c000eb868bc8a32f81dbc`, preserving the exact tree and all seven changed files.
- The branch head is now `3cf6408613f9851edde4f648d218ca3eb5e0aefd`; PR #23 remains draft and mergeable, with one commit ahead of its base before this documentation-only checkpoint.
- The force-push caused GitHub Actions push run #50555224767. It also failed with `logs_url: null` and `steps: null`; the job record exposes no evidence that any step ran. This reinforces the runner-start blocker, not a test assertion failure.
- No cancellation action is exposed by the connected GitHub integration. Avoid additional source pushes while this runner route remains unavailable.


## Latest recovery checkpoint — 2026-12-20

- Current PR #22 head: 91524c0d8130e8014c7c000eb868bc8a32f81dbc (open, draft, unmerged).
- Current PR #23 head after documentation-only review checkpoints: 58b3551b6847753aac77dcada2f8f9305098a338 (open, draft, unmerged; stacked on PR #22). The two latest commits update SESSION_LOG and PROJECT_STATE only; no simulation source or fixture changed.
- Current static-review result: no confirmed runtime defect in the reviewed canonical tick composition. The five-preview test needs to assert getPreviewPieces() rather than equating visible preview count with internal pending queue length (six is expected after the initial draw).
- Add integration tests for hold-spawn collision, rotation/lock-reset composition, bag-boundary refill and soft-drop timing through ordinary lock/spawn once a no-cost exact-checkout Node 22 runner is available.
- Current GitHub Actions PR jobs for PR #22/#23 have no exposed steps or logs; Vercel CI invocation query is empty. Exact GitHub runner failure cause is unconfirmed. No runtime test, compile, full-suite or replay conformance result is claimed.
- Keep both PRs draft and unmerged. Repository remains private; no paid compute, deployment or original media changes. Avoid source pushes that merely retrigger unavailable CI.


## 2026-12-20 — CircleCI verification and clean canonical branch

- CircleCI is connected to the private repository on the Free plan. Bootstrap PR #24 merged at `d3f4183e5b6b4af4efcf2a765889f2de6056d407`.
- Deterministic queue PR #22 merged at `6b675168c77689c2a5e2fef102aea9635232a90a`; the full `npm test` job passed on `cd126ca6a1e6bdd44b0054a0873d34d218d555db`.
- Canonical simulation's initial commit `21dda2511d67a7dfd0830a517006b6de09aea5de` passed full `npm test`. An expanded test commit failed; detailed logs were unavailable. Static review corrected the grounded-rotation setup from y=37 to y=38.
- Corrected canonical simulation commit `d52cf9eba68acb924feed1e7d9bf6ba4b91c3a5a` passed CircleCI.
- The clean review branch is based directly on main and excludes queue code/configuration already merged separately.
- Replay execution, independent full-run/top-out golden traces, broader fixture conformance, browser UI and native iPhone client remain outstanding.
- No paid CI, overage, public repository change, deployment or media mutation was used.


---

## 2026-12-20 — Recovery checkpoint: replay executor merged; browser client started

**Current repository:** https://github.com/sixtoast/UTetris  
**Current main before browser work:** `6bd3d846569df3f0f9672b27fb6d62f06c501cfc`  
**Working branch:** `web/first-playable-sprint`  
**CI:** CircleCI Free; exact main commit above reports `ci/circleci: test` success. Failure notifications are emailed; passing builds do not generate Gmail notifications.

### Current durable state
- PR #25 canonical simulation is merged at `9f64d47313459f1f123b6e55564694620874ca16`.
- The bounded deterministic replay executor is also merged in commit `6bd3d846569df3f0f9672b27fb6d62f06c501cfc`; its exact main commit reports CircleCI success.
- PRs #20 and #23 are closed, unmerged and superseded. No open PRs were present before this web slice.
- Main contains simulation, replay execution, deterministic queue, board/piece/SRS/drop/lock/line-clear primitives and the original seven incoming image assets.
- Original media remains unchanged.

### Browser client slice
- Vite 8.4.4 is pinned as the only web build dependency; Node 22.16.0 is the CircleCI image.
- Vanilla TypeScript keeps this first client lean and imports the canonical simulation modules directly; it does not add a second engine or a React dependency.
- Gameplay uses exact 240 Hz integer ticks; animation frames only render and schedule tick advancement.
- Interface includes 10×20 visible board, ghost piece, hold, five-piece preview, timer, 40-line progress, personal-best local storage, keyboard and touch input, pause/restart and terminal states.
- Uses supplied app icon, hero and grid texture by reference only.
- CircleCI config now installs the pinned web tool, runs `npm test` and builds the web bundle for main and web branches.

### Explicit validation gaps
- Browser branch changes are not yet committed/CI-validated at this checkpoint.
- No committed npm lockfile yet; must add before production readiness.
- No real-browser, mobile Safari, accessibility or iPhone performance testing yet.
- No deployment or Vercel project was created.
- Replay upload/UI, accounts, cloud sync, lessons, drills, analytics and leaderboards remain future work.

### Recovery sequence
1. Inspect the exact branch tree and source before committing.
2. Confirm CircleCI passes the exact web branch head for both full `npm test` and `npm run build`.
3. Fix build/runtime issues before marking the PR ready.
4. Add reproducible lockfile and browser-level tests; test keyboard, touch, pause, hidden-tab behaviour, completion/top-out and personal-best persistence.
5. Continue independent replay golden traces and conformance tests.
6. Keep changes on short-lived branches, merge focused green PRs, and update this checkpoint/session log after each milestone.


---

## 2026-12-20 — Browser client CI result and follow-up changes

- Exact commit `d4b00c35eb9692e961bdec3579541188d2420477` passed CircleCI's configured job, including the complete `npm test` suite and `npm run build` production bundle.
- The subsequent follow-up adds an explicit restart control, pause-time held-key release, immediate PB display refresh and deterministic tick catch-up after long animation-frame stalls. Re-run CircleCI on the new exact head before merge.
- Source review corrected terminal rendering to avoid calling `hardDrop` on a colliding terminal spawn/hold piece.
- The PR's full documentation history is preserved; no original media is modified.
- Outstanding release gates: npm lockfile, browser interaction tests, mobile Safari/touch, keyboard accessibility, real-device performance and ruleset conformance.


---

## 2026-12-20 — First browser client exact-head CI green

- Current browser branch head `6748407a27549454adaa51b0cbb37b833800e34d` passed CircleCI's `ci/circleci: test` job.
- The configured job installs pinned Vite, runs full `npm test`, and runs the production `npm run build`.
- PR #27 is four commits ahead of main and zero behind; its code and documentation diff is focused and does not delete historical docs or alter original media.
- Remaining before release readiness: browser interaction, mobile Safari/touch, accessibility, real iPhone performance, a committed dependency lockfile and full conformance gates. No deployment has been made.

 
---

## 2026-12-20 — Recovery checkpoint after web Sprint and replay fixture merge

**Repository:** https://github.com/sixtoast/UTetris  
**Main SHA:** `8ff783c2abadafe257ba482b21a62ccd3a75766c`  
**Open PRs:** PR #41 documentation checkpoint (this recovery update)  
**Next branch:** create from this exact main SHA.

### Verified merged milestones
- PR #25 canonical Sprint simulation merged at `9f64d47313459f1f123b6e55564694620874ca16`.
- Bounded deterministic replay executor is present on main at `6bd3d846569df3f0f9672b27fb6d62f06c501cfc`.
- PR #27 first local browser Sprint merged at `b190a8b251b5a018ffbe7af609c9d14c9a2b3af8`; exact PR head `07cd1cf91bd8dad461516cff04952b5f0daef54c` passed CircleCI core tests and production build.
- PR #28 independent replay checkpoint test and CircleCI test-branch filter merged at `8ff783c2abadafe257ba482b21a62ccd3a75766c`; exact PR head `86426afd404e347082e7a934cf2d0e7ec2ece53e` passed CircleCI.

### Current product/client state
- The browser client is an early local-only 40-line Sprint, built with Vite 8.4.4 and vanilla TypeScript over the shared simulation.
- It has a visible 10×20 board, active/ghost pieces, hold, five previews, timer, progress, session metrics, keyboard/touch input, pause/restart and device-local personal best.
- It does not have accounts, backend, cloud sync, replay UI/upload, lessons, drills, online leaderboards or native iPhone app.
- Original seven image assets remain unchanged and are referenced non-destructively.
- The project is personal/non-commercial for now. Keep the repo private and spend R0; no paid services, overages, public release or deployment without explicit approval.

### CI and notification position
- CircleCI Free is connected. The workflow runs `npm test` and `npm run build` on main, engine/*, web/*, test/* and bootstrap.
- Gmail contains failure notifications only in the searched period; no pass email was found. Check GitHub commit statuses for successful runs.
- Exact PR heads #27 and #28 were green. The post-merge main status for `8ff783c2abadafe257ba482b21a62ccd3a75766c` had not yet returned a status when this checkpoint was written; check it before relying on a main-branch build signal.

### Acceptance gaps / next sequence
1. Add more independently authored replay checkpoints and a terminal/top-out golden trace. Do not derive expected boards from the production engine.
2. Execute broader fixture-driven conformance against the canonical tick loop; keep CF-001–CF-049 status honest.
3. Add a committed npm lockfile before release.
4. Add browser-level interaction tests and validate keyboard focus, pointer cancel/release, pause/hidden-tab, restart, completion/top-out and personal-best persistence.
5. Perform mobile Safari and real iPhone performance checks before native architecture decisions or deployment.
6. Continue architecture evaluation; no final framework/backend choice is accepted yet.
7. Update project state/session log after each milestone.

No local Node runtime, self-hosted runner, paid compute, Vercel deployment or media edit was used in this checkpoint.


---

## 2026-12-20 — Recovery checkpoint after hidden-row fixture integration

**Main SHA:** `be61bb37b493fc0a3c408caf39161c9b6dd557b6`  
**Open PRs:** none at checkpoint  
**Latest merged test:** PR #31, exact head `2e7a80824b320a5148399e966bca96ac57898003` passed CircleCI before squash merge.

### Verified coverage
- PR #27 local browser Sprint is merged; exact head passed full core tests and Vite production build.
- PR #28 independent 42-tick DAS/hard-drop replay checkpoint is merged; exact head passed CircleCI.
- PR #30 independent 11-hard-drop hidden-row top-out replay is merged; exact head passed CircleCI.
- PR #31 executes both hidden-row clear/top-out fixture cases through the canonical run loop; exact head passed CircleCI.
- Main after PR #30 had a successful CircleCI status. Main after PR #31 subsequently returned a successful CircleCI status.

### Remaining next steps
1. Add fixture-driven coverage for the remaining same-tick and spawn-boundary scenarios.
2. Continue independent replay golden traces; complete 40-line Sprint trace remains outstanding.
3. Audit CF-001–CF-056 against the actual executed tests, not just fixture presence.
4. Add npm lockfile before release and browser interaction tests.
5. Validate browser, mobile Safari, accessibility and real-device performance.
6. No Vercel deployment until those gates and explicit approval. Personal/non-commercial only, private repo, R0/no overages.
7. Preserve all seven original media assets unchanged.


---

## 2026-12-20 — Recovery checkpoint after PR #34

**Repository:** https://github.com/sixtoast/UTetris  
**Main SHA:** `79a7878311fa8cb4946f62b54672cf7106b9be4e`  
**Open PRs:** none at checkpoint  
**Main CircleCI:** `ci/circleci: test` success on the exact main SHA.

### Verified merged milestones
- PR #27 first local web Sprint client; exact head passed full `npm test` and production `npm run build`.
- PR #28 independent 42-tick horizontal-DAS/hard-drop replay checkpoint; exact head passed CircleCI.
- PR #30 independent 11-hard-drop hidden-row top-out replay, including full 40×10 expected board; exact head passed CircleCI.
- PR #31 executes both hidden-row clear/top-out fixture cases through the canonical run loop; exact head passed CircleCI.
- PR #33 executes all six ADR-0005 same-tick fixture cases through the canonical run loop; exact head passed CircleCI.
- PR #34 executes all 14 spawn-collision cases and four defensive spawn-boundary cases; exact head passed CircleCI.
- PR #32 corrects the documentation after the replay/top-out milestones.

### Remaining acceptance gates
1. Complete a full deterministic 40-line Sprint golden replay with independently derived expected output.
2. Audit every CF-001–CF-056 requirement against actual tests; fixture presence alone is not execution evidence.
3. Add property/fuzz tests and cross-runtime parity before claiming deterministic conformance.
4. Commit a reproducible npm lockfile and add browser-level interaction tests.
5. Validate keyboard accessibility, touch/pointer cancel/release, pause/hidden-tab, restart, completion/top-out, local personal-best persistence, mobile Safari and real-device performance.
6. Keep the native iPhone target and wider learning/community features on the roadmap; no backend or paid infrastructure is approved.
7. No Vercel deployment until the release gates are met and explicit approval is given.

### Project constraints
- Repository remains private.
- Personal/non-commercial use only for now.
- R0 budget; no paid plans, overages, trials or external spend.
- Preserve all seven original user-generated media assets unchanged.
- CircleCI failure-only Gmail notifications are expected; use the exact GitHub commit status as the build signal.


---

## 2026-12-20 — Recovery checkpoint after fixture-consumption milestone

**Main SHA:** `ae11e165a7474428a75bd9b6672110f14f09536b`  
**Open PRs:** none at checkpoint  
**Latest merged PR:** #37 first-piece replay fixture; exact head `2dfba9e7ee8ed17728c3f536cf5bf894f07b2b7e` passed CircleCI.

### Current verification position
- PR #33: six ADR-0005 same-tick scenarios executed through the canonical run loop.
- PR #34: all 14 canonical spawn-collision and four defensive spawn-boundary cases executed against board collision.
- PR #35: all five hold fixture scenarios executed through the canonical run loop.
- PR #37: independent first-piece replay checkpoint executed through replay executor.
- Together with earlier PR #28 and #30, three independent replay fixtures execute: one-tick first-piece, 42-tick horizontal DAS/hard drop, and terminal hidden-row top-out.
- Every JSON file currently in `docs/fixtures/` is referenced by at least one test. Some fixture tests are helper-level; do not call this full CF conformance.

### Next priorities
1. Audit CF-001–CF-056 one by one against concrete tests and evidence; do not infer completion from fixture references.
2. Design and independently validate a complete 40-line Sprint golden replay. This remains a major outstanding verification milestone.
3. Add cross-runtime parity and property/fuzz tests.
4. Add a committed npm lockfile and browser interaction tests.
5. Validate keyboard accessibility, mobile Safari/touch and real-device performance before native iPhone work or deployment.
6. Keep the repository private, personal/non-commercial and R0/no-overages. No Vercel deployment without explicit approval.
7. Preserve all original media assets unchanged.


---

## 2026-12-20 — Recovery checkpoint after seeded invariant testing

**Main SHA:** `008360d8c81c04d078ba6478af052c2476c009ae`  
**Open PRs:** none at checkpoint

### New deterministic invariant coverage
- PR #40: 20 deterministic seeds, up to 480 ticks each, multi-event same-tick streams, per-tick board/piece/queue/timer/lock/counter invariants and repeated-run state parity. Exact head passed CircleCI.
- PR #38: 32 deterministic seeds, up to 1,000 ticks each, four-mino uniqueness, active collision/bounds, queue/PRNG validity and deep state parity after every tick. Exact head passed CircleCI.
- Combined, these provide 52 bounded reproducible action streams; they are not exhaustive fuzzing.

### Remaining priorities
1. Complete the CF-001–CF-056 evidence audit.
2. Design and independently validate a complete 40-line Sprint golden replay.
3. Add cross-runtime parity and deeper property/fuzz tests.
4. Add npm lockfile and browser interaction tests.
5. Validate keyboard accessibility, mobile Safari/touch and real-device performance before native iPhone work or deployment.
6. Keep repo private, personal/non-commercial and R0/no-overages; no deployment without explicit approval.
7. Preserve original media assets unchanged.


---

## 2026-12-20 — Recovery checkpoint after local profile/progress milestones

**Main SHA:** ff7ecf453791d543cb14f7702fe5a11ace450fb8  
**Open PRs:** PR #46 documentation checkpoint.

### Current web client
- Local-only Sprint 40 web client with deterministic engine and fixed-step tick loop.
- Keyboard and coarse-pointer/touch controls; keyboard input mapping and accessible tap timing have automated unit tests.
- Four original selectable avatars and editable local player name.
- Local-only progression: runs started, completed Sprints, total lines, total pieces and ten recent terminal runs.
- Personal best and profile/progress data persist in browser local storage only.
- CircleCI runs simulation, web input/profile/progress tests and Vite production build; feat/* branches are included.
- No browser end-to-end or real-device validation yet; no npm lockfile yet.

### Next priorities
1. Audit CF-001–CF-056 and produce a complete 40-line golden replay.
2. Add browser end-to-end tests for gameplay, profile controls, local storage, keyboard/touch, pause/restart and accessibility.
3. Commit a reproducible npm lockfile and keep the CircleCI pipeline green.
4. Add cross-runtime parity and deeper fuzz/property coverage.
5. Continue the lessons/drills/progression experience after the Sprint foundation is validated.
6. Build the native iPhone client after web interaction contracts stabilise.
7. Keep repository private, strictly personal/non-commercial, R0/no overages; do not deploy without explicit approval.
8. Preserve all original media assets unchanged.


---

## 2026-12-20 — Recovery checkpoint after replay export

**Main SHA:** 6f52a3fca0ccfde02516a4bbcbe28c2e478213fa  
**Open PRs:** PR #49 documentation checkpoint.

### Current web client
- Deterministic local Sprint 40 using the shared 240 Hz simulation.
- Keyboard and coarse-pointer/touch controls; keyboard input mapping, delayed touch-release sequencing and terminal cutoff have unit tests.
- Four original selectable avatars, editable local display name, personal best and local progression counters/history.
- Terminal runs produce a build-bound replay JSON export, verified by the canonical replay executor before download.
- Profile/progress remain browser-local; replay files exclude profile data.
- CircleCI runs simulation, web input/profile/progress/replay tests and Vite production build; feature branches are included.
- No replay import/playback/analysis UI, independent 40-line golden trace, browser end-to-end/device validation or committed npm lockfile yet.

### Next priorities
1. Produce a full independently authored 40-line golden replay and expected terminal board/state. Do not generate its expected result using production simulation or replay executor.
2. Implement replay import, validation and playback/analysis UI against the existing replay contract.
3. Add browser end-to-end tests for gameplay, profile controls, local storage, keyboard/touch, pause/restart and accessibility.
4. Commit a reproducible npm lockfile when a network-enabled environment is available.
5. Add cross-runtime parity and deeper fuzz/property coverage.
6. Continue lessons/drills and native iPhone client after the web/replay contracts stabilise.
7. Keep repository private, strictly personal/non-commercial, R0/no overages; do not deploy without explicit approval.
8. Preserve all original media assets unchanged.


---

## 2026-12-20 — Recovery checkpoint after independent 40-line replay

**Main SHA:** `9c6037e869bbded5ef8c2528aabc1b91c5c72308` (PR #50 merged; post-merge CircleCI pending at checkpoint creation).

### New verified replay milestone
- PR #50's exact head passed CircleCI before squash merge.
- Independent Python reference generator: `tools/reference/sprint40_40line.py`.
- Golden trace fixture: `docs/fixtures/replay-40line-sprint40-v0.1.json`.
- Result: seed A, 100 pieces, 40 lines, 100 ticks, 634 canonical events, empty final board.
- The reference generator independently checks each placement's reachability and computes the expected board/result without production simulation/replay imports. The test expands the compact trace and runs the canonical replay executor.

### Updated priorities
1. Verify post-merge CircleCI on the new main commit.
2. Design replay integrity/signature, storage, retention and privacy policy before any untrusted replay sharing or ranked use.
3. Implement replay import, validation, playback and analysis UI.
4. Add cross-runtime parity and deeper property/fuzz coverage; close the remaining partial/missing CF evidence.
5. Add browser end-to-end, accessibility, mobile Safari and target-iPhone validation; commit an npm lockfile when a network-enabled environment is available.
6. Continue lessons/drills and native iPhone client after the web/replay contracts stabilise.
7. Keep the repository private, personal/non-commercial, R0/no overages; no deployment without explicit approval; preserve all original media unchanged.


---

## 2026-12-20 — Recovery checkpoint after replay import inspector

**Main SHA:** `25c56f258a332787a670754589dcee5bc12fec42` (PR #52 merged; exact PR head passed CircleCI; post-merge check had not yet reported at checkpoint time).

### Replay import milestone
- Files: `apps/web/src/replay-import.ts`, `apps/web/test/replay-import.test.ts`, Sprint inspector markup in `apps/web/src/main.ts`, styles in `apps/web/src/style.css`.
- Local-only JSON import; 2 MiB file limit; canonical replay validation/re-execution against exact current simulation build ID; 1,000,000-tick caller budget; final metrics and visible 20-row board.
- No upload, account integration or replay persistence. Older/incompatible build IDs are rejected.
- PR: https://github.com/sixtoast/UTetris/pull/52

### Current priorities
1. Verify post-merge CircleCI on `25c56f2`.
2. Implement deterministic replay playback snapshots and bounded tick stepping, then pause/scrub UI and replay analysis.
3. Define replay integrity/signature, storage, retention and privacy policy before any sharing or ranked use.
4. Add cross-runtime parity and deeper property/fuzz coverage; close remaining partial/missing CF evidence.
5. Complete browser end-to-end, accessibility, mobile Safari and target-iPhone validation; add npm lockfile when a network-enabled environment is available.
6. Continue lessons/drills and native iPhone client after web/replay contracts stabilise.
7. Preserve private repository, personal/non-commercial scope, R0/no overages, no deployment without explicit approval and all original media unchanged.
