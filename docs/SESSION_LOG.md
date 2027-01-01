## 2027-01-02 — Finesse eight-lesson browser progression correction

- GitHub Actions run [#459](https://github.com/sixtoast/Utetris-clean/actions/runs/52561559363) completed on PR #26's prior head. Simulation/web-input tests and the production browser build passed. Chromium E2E reported 60 passed and one failed.
- The failure was in the test journey, not the trainer: after Lesson 02, the test attempted to click Next Lesson for Lessons 03–08 without completing each placement. The product correctly keeps Next Lesson hidden until the current lesson records a confirmed exact-target lock.
- Updated `apps/web/e2e/finesse.spec.ts` to execute the documented keyboard reference route for each remaining lesson, require the exact-target success state before advancing, and verify Next Lesson is hidden after Lesson 08. This preserves the product's progression gate instead of weakening it.
- Correction commit: `2b7fd8588328b0f4b00ea05348b610a71c384210`. A new exact-head GitHub Actions run is required; this correction has not yet been validated.
- The separate mobile touch-controls E2E passed in run #459. No gameplay source, simulation, Downstack or replay-review code was changed. No merge, deployment or physical iPhone Safari testing is claimed.

## 2026-12-29 — Finesse seven-piece open-field curriculum

- Re-read AGENTS.md, Finesse plan, current task/state/session records, scenario generator, trainer UI, focused unit test, and Playwright E2E. Confirmed the workstream is isolated on feat/finesse-foundations / PR #26.
- Corrected the repository CI standard to GitHub Actions per owner request. Exact migration head 816b7b6c4a1df830b93484abb02459d26d00ffdd passed [workflow run #452](https://github.com/sixtoast/Utetris-clean/actions/runs/52418563327); all workflow steps completed successfully, including npm test, production build and Chromium E2E.
- Expanded the scenario catalogue from two T-piece lessons to eight lessons covering I/J/L/O/S/T/Z. The two T lessons remain mirrored; O uses movement only because its occupied cells do not change with rotation. Every target is derived from canonical simulation execution.
- Added a parameterised unit test that replays every reference event sequence through sim-core, requires a confirmed four-cell lock, checks deterministic target generation and verifies all seven piece types. Added E2E progression assertions for all eight lessons and O-piece guidance.
- New source commits are on the same existing branch; no new branch or PR was created. No Downstack, shared sim-core/input, main game loop or replay-review code was edited.
- Current expanded exact-head CI has not yet been returned. Run #452 validates only the preceding CI-migration head, not this curriculum expansion. Local execution and physical iPhone Safari validation are not claimed.
- No merge, deployment, paid service or new dependency. Next: inspect exact-head GitHub Actions results, fix any reproduced route/type/E2E failures, then consider mirrored offsets and wall-charge/tap-back lessons.

---

## 2026-12-29 — owner switches CI to GitHub Actions (Finesse branch)

- Owner explicitly requested GitHub Actions instead of CircleCI.
- Mirrored the CI migration on `feat/finesse-foundations`: added `workflow_dispatch`, documented GitHub Actions as the sole CI provider, and removed `.circleci/config.yml`.
- Before this migration, exact PR #26 head `55d071696cf64b1edc3b9fb026b0b30c8039357a` passed GitHub Actions run #450: 564 simulation tests, 91 web-input tests, 14 adapter tests, production build and 61/61 Chromium E2E.
- The migration itself is a new commit and requires its own exact-head validation. No gameplay code changed in this CI migration. No merge, deployment or physical-device validation is claimed.

## 2026-12-27 — PR #21 merged; Cloudflare Pages production release succeeded

**Repository:** `sixtoast/Utetris-clean`  
**PR:** [#21](https://github.com/sixtoast/Utetris-clean/pull/21)  
**Merge commit:** `55c5ded13a0366823ce54004fa3c416ec0ba71e0`  
**Validated PR head:** `c190ab20f39202aa29f9132c5baa118697399141`

- Owner explicitly approved merge and deployment. PR #21 was squash-merged.
- Exact PR-head GitHub Actions [run #180](https://github.com/sixtoast/Utetris-clean/actions/runs/52021234869) passed simulation/web-input tests, browser production build and Chromium E2E. Mobile-width E2E assertions cover failed Sprint and terminal Cheese result actions at 390px.
- The fix keeps the terminal result overlay visible in the mobile layout and adds **Export Replay** beside **Run It Back**, using the existing verified replay download handler. Export is shown only after replay capture verifies.
- Cloudflare Pages project `utetris` was reconnected from the legacy repository to `sixtoast/Utetris-clean`, production branch `main`. Existing build settings were preserved: `npm run build`, output `dist/web`, root `/`. Production auto-deploy is enabled. Public site: https://utetris.pages.dev.
- The merge commit predated reconnection, so a documentation-only main commit `92bc6c7b3f60a4364e02a85208be51b7526221df` triggered the Git-integrated production build. Cloudflare deployment `3b0d8e29-087a-49ab-841c-32a4c6a0072b` completed successfully: queue, initialize, clone, build and deploy stages all succeeded. Canonical production URL: https://utetris.pages.dev; immutable version URL: https://3b0d8e29.utetris.pages.dev.
- Vercel reports `Deployment rate limited — retry in 24 hours`; Cloudflare is the fallback. No paid upgrade.
- No physical iPhone/mobile Safari testing has been performed. Automated Chromium viewport checks do not establish device behaviour.
- Downstack remains incomplete; real-player replay collection and human review remain the next substantive product priority.

---

## 2026-12-26 — PR #20 exact-head validation passed

**Repository:** `sixtoast/Utetris-clean`  
**Branch:** `feat/local-coaching-feedback`  
**PR:** [#20](https://github.com/sixtoast/Utetris-clean/pull/20)  
**Validated code head:** `7e22206a9571ecf72d8d7a1ce48c0bdf4a2aed6c`

- Re-read root `AGENTS.md` on both `main` and the feature branch. It requires explicit owner approval before merging and prohibits deployment without approval.
- Exact-head GitHub Actions [run #175](https://github.com/sixtoast/Utetris-clean/actions/runs/51985569734) completed successfully: simulation/web-input tests, browser production build and Chromium E2E all passed.
- Inspected the complete PR patch, including the local-only review panel, allow-listed feedback export, unit tests, Chromium E2E and documentation. PR is open and mergeable; no review submissions or outstanding review threads.
- Vercel's separate status remains blocked by its free build-rate limit. This is not a code-test failure. No deployment, local test execution or physical iPhone/mobile Safari test is claimed.
- PR #20 is not merged. Waiting for explicit owner approval before merge.
- Feedback export is an annotation, not a replay corpus. It excludes replay payload, board/queue state, seed and generated player/profile identifiers, but includes user-authored notes verbatim. Human review still requires the matching consented replay.
- Downstack coaching remains incomplete. Next priority remains consented 10L/18L/100L Cheese replay collection and evidence-based human review; do not move to finesse until the documented completion standard is met.

---

## 2026-12-26 — local human review panel for downstack coaching

**Repository:** `sixtoast/Utetris-clean`  
**Branch:** `feat/local-coaching-feedback`  
**Base:** `ae2520d3c22fd0fbb0dee85bb6dc8e13befe0b00`

- Read root `AGENTS.md`, checked current `main`, branches and open PRs. No PRs were open; created one focused feature branch from the merged PR #19 documentation commit.
- Added `apps/web/src/replay-review-feedback.ts` with a versioned, allow-listed feedback record and JSON export. It validates assessment, tick/move identity, text bounds, duplicate ticks and export size.
- Added the optional review panel to the existing Replay Inspector. It follows the selected placement, retains assessments per replay tick in memory, and allows JSON export or clearing. It does not persist feedback or transmit data.
- Added a privacy notice: exported fields exclude replay payload, board/queue state, seed and generated player/profile identifiers. The user's optional note is exported as written and may contain personal information; the UI explicitly warns against including names or personal details.
- Added unit tests for schema, allow-list privacy, bounds, sorting and invalid input, plus a Chromium E2E covering the player-facing save/export/restore flow.
- **Not yet validated:** no exact-head CI result exists for this branch at this checkpoint. The earlier PR #19 post-merge run [#51985002509](https://github.com/sixtoast/Utetris-clean/actions/runs/51985002509) had passed simulation/web-input tests and build, while Chromium E2E was still running.
- **Not merged/deployed/device-tested.** No deployment was requested or initiated.
- **Next:** run exact-head CI, inspect E2E results and the final diff, fix any failures, update docs with evidence, then ask for explicit merge approval. The feature supports human review but does not create a real-player replay corpus. Downstack remains incomplete.

---

## 2026-12-26 — PR #18 merged; Blockfish multi-placement replay integrated

**Repository:** `sixtoast/Utetris-clean`  
**PR:** [#18](https://github.com/sixtoast/Utetris-clean/pull/18)  
**Validated PR head:** `185ae51e3baf58876e3426d7b4ef545bc330c943`  
**Merge commit:** `6445eea003d6b1f964822ae08aa74cbf51549ae5`

- PR #18 was merged after explicit owner approval and exact-head validation. No review threads were outstanding.
- UTetris CI [run #171](https://github.com/sixtoast/Utetris-clean/actions/runs/51981230089) passed simulation/web-input tests, browser build and Chromium E2E. Blockfish adapter smoke [#100](https://github.com/sixtoast/Utetris-clean/actions/runs/51981230102) and 30-position benchmark [#65](https://github.com/sixtoast/Utetris-clean/actions/runs/51981230075) also passed.
- The 30-position synthetic benchmark replayed 537 suggestions: 537/537 first placements reproduced and were applied; 13/537 full sequences completed within the known UTetris queue; 524/537 ended at Blockfish's terminal HOLD-only extension. Exact-refill/no-refill replay showed 85 later landing divergences. All 30 bounded UTetris bottom-row searches exhausted the 512-node budget without a retained route; this is inconclusive.
- Vercel's separate status check remained blocked by its free build-rate limit. No manual deployment was initiated. No physical device testing is claimed.
- **Next:** real-player, consented 10L/18L/100L replay evaluation and human review. Synthetic solver evidence is not human-play evidence. Downstack coaching remains incomplete.

---

## 2026-12-26 — Complete Blockfish multi-placement replay validated (PR #18)

**Repository:** `sixtoast/Utetris-clean`  
**Branch:** `feat/blockfish-multi-placement-replay`  
**PR:** [#18](https://github.com/sixtoast/Utetris-clean/pull/18)  
**Source head validated:** `b601973065cfa1a57fd275057e2722daf0f99b61`

- Implemented full multi-placement replay of Blockfish suggestions through UTetris's canonical placement/lock/line-clear/provenance engine, carrying preview and HOLD state across locks and applying exact 100L refill holes/cursors.
- The 30-position synthetic benchmark processed 537 suggestions: all 537 first-placement paths reproduced and were fully applied; 13 full sequences completed within the known queue, while 524 ended at Blockfish's terminal HOLD-only extension after queue exhaustion. All 537 replayed prefixes were fully applied. No-refill versus exact-refill replay showed 85 later landing divergences.
- All 30 bounded UTetris bottom-row searches exhausted their 512-node budgets without a retained route. This is inconclusive, not proof that no route exists. All 30 Blockfish searches reached the 50,000-node frontier cap. The corpus is synthetic; this is compatibility evidence, not move-quality or human-player evidence.
- Exact-head GitHub Actions run [#170](https://github.com/sixtoast/Utetris-clean/actions/runs/51979129241) passed simulation/web-input tests, browser build and Chromium E2E. Dedicated benchmark [#51979129267](https://github.com/sixtoast/Utetris-clean/actions/runs/51979129267) and adapter smoke [#51979129286](https://github.com/sixtoast/Utetris-clean/actions/runs/51979129286) passed.
- Vercel status remains blocked by its build-rate limit; no manual deployment was initiated. No physical-device testing is claimed.
- PR #18 remains open. Repository `AGENTS.md` requires explicit owner approval before merge. Next focus after integration: consented real-player replay evaluation and human-reviewed downstack coaching. Downstack is not complete.

---
## 2026-12-26 — bottom-row objective benchmark and exact-head validation completed

**Repository:** `sixtoast/Utetris-clean`  
**Base:** `f30678ce7c18df01c50627f60a76efca27cbe23d`  
**Branch:** `feat/blockfish-30-position-benchmark`  
**PR:** [#16](https://github.com/sixtoast/Utetris-clean/pull/16)  
**Validated code head:** `296ea51a071fa2d2cec5aa8e48669a865a7c035e`

- Read the repository Agent Working Agreement and checked the live PR/branch state before continuing. The root `AGENTS.md` is authoritative; no package-specific AGENTS files exist.
- Added an opt-in `initial-bottom-garbage-row-clear` route objective that follows the identity of the initial bottom-most garbage row through line clears and exact 100L refill. The existing default `first-original-garbage-clear` objective is unchanged.
- Added a regression for the upper-row-then-bottom-row recovery sequence, exact successive refill-hole cursor advancement and rejection of a target clear that immediately tops out.
- Exact-head UTetris CI [run #144](https://github.com/sixtoast/Utetris-clean/actions/runs/51974050626) passed 555 simulation tests, 83 web-input tests, 12 Blockfish adapter/corpus tests, production build and 56/56 Chromium E2E. PR #16 was squash-merged at `686ecf12243257c47c64f1aaf5e6ce2e4d340fd2`; post-merge main CI [run #145](https://github.com/sixtoast/Utetris-clean/actions/runs/51974839782) passed the same checks.
- Pinned Blockfish 30-position benchmark [run #44](https://github.com/sixtoast/Utetris-clean/actions/runs/51974050613) processed 30 synthetic positions and 537 suggestions. All 537 suggestions reproduced and were fully applied; zero blocked input paths. The bottom-row route search ran for all positions but exhausted the 512-node budget in all 30, found no retained route and completed exhaustively in none. This is not proof that no route exists.
- Real pinned-solver smoke [run #79](https://github.com/sixtoast/Utetris-clean/actions/runs/51974050579) passed its three-seed batch: 45/45 suggestions reproduced and were fully applied; all three route searches exhausted their node budgets.
- No player-facing coaching UI was added. Merging PR #16 triggered the connected Vercel integration's automatic production deployment `dpl_JAB2RSR54yuJu9iSN27d6Gba3VSV`, which reached READY at `https://utetris-clean.vercel.app`; no manual deployment action was invoked. The docs-only PR #17 preview check is blocked by the free daily deployment limit. No physical-device gameplay test is claimed.
- Remaining work: full Blockfish multi-placement replay with exact queue/HOLD/refill state; varied real-player 10L/18L/100L replay evaluation; coverage reporting and human review. Downstack remains incomplete.

---

## 2026-12-26 — Blockfish benchmark aligned to the current bottom-row objective

**Repository:** `sixtoast/Utetris-clean`  
**Main base:** `f30678ce7c18df01c50627f60a76efca27cbe23d`  
**Branch:** `feat/blockfish-30-position-benchmark`  
**PR:** [#16](https://github.com/sixtoast/Utetris-clean/pull/16)

- PR #15 is merged. Exact-head run [#78](https://github.com/sixtoast/Utetris-clean/actions/runs/51967147798) and post-merge run [#79](https://github.com/sixtoast/Utetris-clean/actions/runs/51967764082) passed 538 simulation tests, 83 web-input tests, seven Blockfish adapter tests, production build and 56/56 Chromium E2E.
- PR #16 adds a deterministic three-seed 100L corpus, exact UTetris refill-hole sequence/cursor metadata, pinned offline Blockfish batch analysis and canonical replay of every returned first placement.
- The route comparison now filters retained UTetris routes by residue traces for the initial bottom-most garbage row, aligning the positive-match criterion with Blockfish's current-bottom-row objective. It compares only no-HOLD first placements; HOLD, blocked paths and HOLD-classification mismatches are excluded.
- Three-seed real-solver smoke [#61](https://github.com/sixtoast/Utetris-clean/actions/runs/51972305305): 45/45 suggestions reproduced, fully applied and matched geometric opportunities; zero rejected, blocked or HOLD-classification-mismatched paths. No retained route cleared the initial bottom row. All three route searches hit node, candidate-sampling and route-retention limits.
- Objective-aligned 30-position benchmark [#26](https://github.com/sixtoast/Utetris-clean/actions/runs/51972305285): 537/537 suggestions reproduced, fully applied and matched geometric opportunities; zero rejected, blocked or HOLD-classification-mismatched paths. Seven positions had routes clearing some original-garbage row, but none had a retained route clearing the initial bottom row. All 30 route searches exhausted node and candidate-sampling limits, four hit the route-retention limit, and none completed exhaustively. All 30 Blockfish searches reached the 50,000-node frontier cap.
- Important correction: earlier unfiltered comparison runs reported route-witness matches for routes clearing any original-garbage row. Those were not objective-aligned with Blockfish's bottom-row goal and are superseded; they must not be interpreted as move-quality matches.
- The current UTetris route search stops at its first original-garbage clear. The bottom-row filter therefore only recognises routes where that first clear is the initial bottom row; it cannot continue through an upper-row clear and then clear the bottom row. The next focused task is an optional bottom-row-targeted search mode that tracks the target row through compaction/refill, without changing the existing coaching default.
- Full Blockfish multi-placement line replay, real-player 10L/18L/100L replay evaluation and human review remain outstanding. No move grades or optimality claims are made.
- UTetris CI run [#126](https://github.com/sixtoast/Utetris-clean/actions/runs/51972305379) was cancelled before a job started; an exact-head rerun is still required. The real-solver smoke and 30-position benchmark passed. No local test execution, manual deployment or physical iPhone/mobile Safari test is claimed.

---

## 2026-12-26 — canonical Blockfish first-placement comparison smoke passed

**Repository:** `sixtoast/Utetris-clean`  
**Main base:** `afa343a8f66bf197bb8febd4dff5c8cb6a50ff6a`  
**Branch:** `feat/blockfish-first-placement-comparison`  
**PR:** [#15](https://github.com/sixtoast/Utetris-clean/pull/15)

- PR [#14](https://github.com/sixtoast/Utetris-clean/pull/14) is merged at `3cf3d3f4af284203f5a62cb85596a5f671c9f757`; its exact-head CI passed 538 simulation tests, 83 web-input tests, six adapter tests, production build and 56/56 Chromium E2E. Post-merge main run [#69](https://github.com/sixtoast/Utetris-clean/actions/runs/51965202678) also passed.
- Automatic Vercel production deployment `dpl_4LXW1zpD13ntjTBg3HfixZDAGVrB` reached READY. No manual deployment was initiated.
- Added `packages/sim-core/src/blockfish-interop.ts` to replay Blockfish first-placement inputs through canonical UTetris SRS, lock and garbage-provenance logic. It handles one HOLD, tracks hold/preview transitions, and treats Blockfish `SD` as a sonic drop to landing rather than a one-cell soft drop.
- Added `scripts/blockfish-compare.mjs` to replay every returned suggestion and report placement-opportunity matching, blocked inputs, original-garbage clears and whether a move is comparable to the current route-search model.
- Real-solver comparison smoke [#14](https://github.com/sixtoast/Utetris-clean/actions/runs/51965924116) succeeded: 32/32 suggestions reproduced, 32/32 matched UTetris's geometric placement-opportunity set, zero rejected and zero blocked input paths. There were 19 HOLD and 13 no-HOLD suggestions. The top HOLD (rank 1) and top no-HOLD (rank 4) both cleared the original bottom garbage row.
- The solver still reached its 50,000 queued-node cap (1,225 iterations, 77 ms). This is one synthetic position and a compatibility result, not a representative benchmark or proof of move quality.
- PR #15 exact-head main CI is pending. The smoke workflow passed; do not merge until simulation tests, build and Chromium E2E pass on the exact head.
- Next: review the full suggestion set, run at least 30 queue/rules-aligned 100L positions across three deterministic seeds, then add real-player Cheese replays and human review. Downstack is not complete.

---
## 2026-12-26 — Blockfish offline benchmark adapter

**Repository:** `sixtoast/Utetris-clean`  
**Base:** `549ceed4258234122b300fb1cb531b3f795f9b32`  
**Branch:** `feat/blockfish-benchmark-harness`  
**PR:** [#14](https://github.com/sixtoast/Utetris-clean/pull/14), merged at `3cf3d3f4af284203f5a62cb85596a5f671c9f757`

- Re-audited the existing downstack implementation before adding work. The main branch already has bounded multi-piece routes, same-position first-placement opening comparisons and per-hole residue traces; no duplicate search feature was added.
- Inspected Blockfish's public protobuf service and search implementation. Its returned rating is an abstract lower-is-preferred value within one analysis. The search objective is clearing the current bottom row, and the AI snapshot does not carry UTetris's future 100L refill sequence.
- Added `scripts/blockfish-benchmark.mjs`, an optional offline adapter using Node built-ins only. It serializes a post-lock 100L board, active piece, four previews and hold state; records engine version, suggestions, first-placement inputs and search statistics.
- Added strict exclusions for hold-used positions, invalid garbage provenance, a non-garbage bottom row, full rows and empty rows inside the occupied stack. Blockfish rows are encoded bottom-up.
- Added deterministic mock-protocol and position-validation tests to the standard `npm test` command. These verify the adapter contract, not the external solver itself.
- Added `docs/BLOCKFISH_BENCHMARK.md` with the fair-comparison procedure and the later chess-style coach direction. Blockfish is not bundled, linked or made a runtime dependency; its declared LGPL-2.1 licence is recorded.
- Added a path-filtered GitHub Actions smoke workflow that builds the pinned Blockfish service in an ephemeral runner and runs a synthetic one-row 100L position through the real adapter. This does not replace the seeded replay benchmark.
- Smoke run [#8](https://github.com/sixtoast/Utetris-clean/actions/runs/51964016854) succeeded using source commit `739953f9331b7648f269fc52cff5aae330108ccd`: 32 suggestions, 19 HOLD and 13 no-HOLD; top suggestion `hold, ccw, ccw, hd`; highest-returned no-HOLD suggestion `ccw, hd`; 50,000 queued nodes, 1,225 iterations and 103 ms. The configured frontier cap was reached, so this is not an exhaustive result.
- Added `packages/sim-core/test/blockfish-benchmark.test.ts` to reproduce the no-HOLD `ccw, hd` path with UTetris's canonical SRS engine and verify that it clears one original-garbage row. This is one synthetic cross-engine match, not general benchmark validation.
- No Blockfish binary was available in the model runtime; the real executable ran in the ephemeral CI runner. No gameplay or player-facing UI code changed.
- Exact-head CI, the representative 30-position 100L benchmark, wider canonical first-placement comparison and human replay review remain outstanding. Downstack is not complete.

## 2026-12-26 — PR #13 merged; Sprint record integrity confirmed

- PR [#13](https://github.com/sixtoast/Utetris-clean/pull/13) was squash-merged at `549ceed4258234122b300fb1cb531b3f795f9b32`.
- Exact final-head GitHub Actions run [#48](https://github.com/sixtoast/Utetris-clean/actions/runs/51937981874) passed 537 simulation tests, 83 web-input tests, production Vite build and 56/56 Chromium E2E.
- The Vercel production deployment `dpl_Bs2hAnpAkDqrpXmWiTjLKVAC7MpY` for the merge commit reached READY at https://utetris-clean.vercel.app.
- The test-only regression confirms a valid slower 40-line completion is retained without replacing the faster PB or verified Sprint Foundations baseline.
- No local test execution or physical iPhone/mobile Safari testing is claimed.

## 2026-12-26 — PR #13 CI failure isolated and timer assertion corrected

- Initial run [#45](https://github.com/sixtoast/Utetris-clean/actions/runs/51937199149) passed 537 simulation tests, 83 web-input tests and the production Vite build. The new slower-success Sprint regression passed.
- Chromium E2E result was 55/56. The only failure was the previously added timer lifecycle test asserting exact `00:00.00` after restart; the trace showed the timer had already advanced while the assertion waited, so the exact-zero expectation was not stable for a running timer.
- Updated the test to assert a restarted timer value below 0.5 seconds instead of waiting for an exact zero frame. This is a test-only correction; no gameplay runtime code changed.
- Exact-head CI must be rerun and pass before PR #13 can be merged. No local test execution or physical iPhone/mobile Safari testing is claimed.

## 2026-12-26 — PR #12 merged; slower-success record audit added

- PR [#12](https://github.com/sixtoast/Utetris-clean/pull/12) was squash-merged at `3a7f1737ade07bd1a6d174507bc1d9197f559697` after exact-head GitHub Actions run [#43](https://github.com/sixtoast/Utetris-clean/actions/runs/51936413522) passed: 537 simulation tests, 83 web-input tests, production build and 55/55 Chromium E2E.
- The new timer journey confirms the Sprint timer advances, freezes while paused, resumes and resets on restart.
- Vercel production deployment `dpl_AYBCKyZwzyKPMWr5sDqFcLmU6EfM` for the merge commit reached READY at https://utetris-clean.vercel.app.
- Added a separate E2E-only regression for a valid slower 40-line completion. It must be retained in recent history without replacing a faster PB or the existing verified Foundations baseline. Exact-head CI is pending.
- No local test execution or physical iPhone/mobile Safari testing is claimed. Downstack remains incomplete pending varied real-player Cheese replays, representative coverage, human review and fair optional Blockfish comparison.

## 2026-12-26 — PR #11 merged; Sprint timer lifecycle audit continued

- PR [#11](https://github.com/sixtoast/Utetris-clean/pull/11) was squash-merged at `58780d69880a2e9d77f2b46a0f669de5ad788157` after exact-head GitHub Actions run [#39](https://github.com/sixtoast/Utetris-clean/actions/runs/51935576492) passed: 537 simulation tests, 83 web-input tests, production build and 54/54 Chromium E2E.
- The failed-run regression confirms that a failed attempt is counted and retained, the prior PB and verified Sprint Foundations baseline are unchanged, and the failed replay remains verified/exportable.
- Vercel production deployment `dpl_4FFf4MgpBAJH84UaYr8Q8oEV5MPm` for the merge commit reached READY at https://utetris-clean.vercel.app.
- Continued the Sprint timer audit with PR [#12](https://github.com/sixtoast/Utetris-clean/pull/12), adding a browser journey for timer advance, pause freeze, resume progression and restart reset. Exact-head CI is pending.
- No local test execution or physical iPhone/mobile Safari testing is claimed. Downstack remains incomplete pending varied real-player Cheese replays, representative coverage, human review and fair optional Blockfish comparison.

## 2026-12-26 — PR #10 merged and production deployment verified; Sprint audit resumed

- PR [#10](https://github.com/sixtoast/Utetris-clean/pull/10) was squash-merged after exact final head `546d38c7952ede0f5c5073384e6d6e1c92f511be` passed GitHub Actions run [#38](https://github.com/sixtoast/Utetris-clean/actions/runs/51934494694): 537 simulation tests, 83 web-input tests, production build and 54/54 Chromium E2E.
- Merge commit: `9c1f1a5aaa1b5553825100864e51ca3eb91f64a6`. Vercel production deployment `dpl_AEpiZA7KZDp6NcsvbPpByNNAKpcU` for that exact commit reached READY; alias https://utetris-clean.vercel.app.
- No physical iPhone/mobile Safari testing is claimed. Downstack remains incomplete pending varied real-player Cheese replays, representative coverage, human review and fair optional Blockfish comparison.
- Resumed the documented Sprint experience audit. The first focused check protects result integrity: failed runs should increment starts and appear in recent history, but must not overwrite the personal best or verified Sprint Foundations baseline. The failed replay should remain verified and exportable.
- No paid compute or service used. CI evidence remains GitHub Actions because CircleCI quota is exhausted; do not claim CircleCI validation.

## 2026-12-26 — replay-inspector visibility root cause fixed and exact-head CI passed

- Traced the replay-export visibility regression to the CSS rule hiding the whole Replay Inspector whenever `#run-status.status-running` was present. Replay-derived practice also has a running status, so the export button could be enabled in JavaScript while its parent inspector remained hidden.
- Fixed the narrow cause by keeping the inspector visible during active status only when it has a verified source replay (`.has-source-replay`). Ordinary active gameplay still hides it. The class is set for replay-derived Cheese practice and cleared when starting ordinary runs or unrelated HOLD/Rotation practice.
- Exact-head GitHub Actions run [#36](https://github.com/sixtoast/Utetris-clean/actions/runs/51933561534) passed on `c6eff8e1bdae7ba8edc58b555cf3fada567712d8`: 537 simulation tests, 83 web-input tests, production build and 54/54 Chromium E2E tests.
- The previously recurring Sprint keyboard start/pause/resume focus test passed. The replay-derived Cheese practice/export visibility journey also passed.
- Validation is CI-only; no local execution or physical iPhone/mobile Safari test is claimed. No deployment or merge occurred.
- Downstack remains incomplete pending varied real-player replay evaluation, representative corpus coverage, human review and fair optional Blockfish comparison. Blockfish remains an offline benchmark candidate, not a runtime dependency; Cold Clear 2 remains a separate future bot reference.

## 2026-12-25 — bounded depth-first downstack route search

- Replaced the actual breadth-first frontier loop (which had been incorrectly described as depth-first) with a recursive depth-first traversal bounded by the existing node budget. Equivalent states are deduplicated per depth; candidate sampling and node/route limits remain explicit.
- Ordered the sampled candidates by how many currently open cells they fill in rows containing original garbage. This is solely a search-order heuristic; returned routes remain unranked and are not described as optimal.
- Corrected the distinct-route O-piece fixtures. The previous single row with four holes could not be cleared by one O piece; the new fixture has two separate garbage rows, each with a two-cell opening, so either O placement can independently clear one row and produce a distinct witness.
- Updated the node-budget regression for depth-first traversal.
- Commits: `d2cfb7c69fdabfa2d779bd31657a409775194ec4` (search) and `f98bffe77d15b68e7037948ccc68fb5aa36b4779` (fixtures/tests).
- Exact-head GitHub Actions run [#17](https://github.com/sixtoast/Utetris-clean/actions/runs/51771880384) is in progress. Dependency installation passed; Chromium installation was still running. No simulation test, build or browser-test result is claimed yet.

## 2026-12-25 — Sprint Space resume isolation regression

- Extended the Sprint keyboard journey test to record the locked-piece count before Space resumes a paused run and assert that the count remains unchanged. This guards against Space both activating the native Resume button and leaking through to the gameplay hard-drop action.
- Test is authored but unexecuted; no runtime result is claimed.


## 2026-12-25 — restore project-state history after PR diff audit

- Full PR diff review found that `docs/PROJECT_STATE.md` had been reduced from 1,009 lines on the base to 162 lines on the feature branch, dropping the historical implementation and validation record.
- Restored the complete base history, retained the recent branch updates, and added a clearly labelled authoritative status section at the top with the current PR head, Sprint accessibility task, validation limits and CI constraints.
- This is a documentation integrity correction. It does not change runtime code or validate the Sprint changes.


## 2026-12-25 — Sprint keyboard activation correction

- The Sprint audit found that the global keyboard handler called preventDefault for Enter and Space even when a native button had focus. That suppressed browser button activation.
- Updated the handler to preserve native Enter on buttons and native Space activation on buttons, while keeping Space as hard drop when the active Pause button has focus. Once paused, Space activates Resume.
- Extended the existing Sprint controls journey test to cover Space hard drop, Enter pause, Space resume and Escape pause, while retaining the start-overlay focus hand-off check.
- Static source review only. No exact-head tests/build/browser E2E ran; physical iPhone validation remains outstanding. Depot CI is available as a connected option, but no compute run was started because account usage does not establish a free allowance and the project budget remains R0.


## 2026-12-24 — Sprint keyboard-start focus coverage

- Updated the existing Sprint controls journey test to start from the ready overlay using Enter rather than a mouse click. It checks that keyboard-start reaches RUNNING and focus is handed to the visible pause control, then continues through pause/resume checks.
- This is one focused Sprint accessibility task. Test execution remains unavailable; no build, E2E, merge or deployment result is claimed.

## 2026-12-24 — Sprint start focus hand-off

- Fixed the keyboard focus hand-off when a run starts from the board overlay. The overlay's Start button becomes visibility-hidden, so focus now moves to the visible pause control on the next animation frame. Restarts initiated elsewhere do not take focus away from their initiating control.
- Updated the Sprint start/pause/resume E2E assertion to check the visible pause control after starting. The test has not been executed; no build, E2E, merge or deployment result is claimed.
- This is a small Sprint accessibility/reliability fix while the broader downstack evidence work remains open. Next product priority is a wider Sprint completion audit and the next meaningful solo-play/training milestone, not another round of synthetic downstack-only instrumentation.

## 2026-12-24 — synthetic corpus route depth and outcomes

- Extended the nine-case test diagnostic to report each discovered route witness depth and each run's target, confirmed locks, original-garbage rows cleared and terminal status. Existing policy counters still distinguish multi-piece route, direct-clear and fallback placements.
- This is measurement instrumentation for a synthetic solver-guided fixture only. No test execution, build, E2E, merge or deployment is claimed.

## 2026-12-24 — synthetic route-policy coverage made measurable

- Added counters for multi-piece-route placements, direct-clear-witness placements and hard-drop fallbacks, with a test diagnostic showing the distribution. The test verifies the categories account for every observed lock and at least one witness-guided placement is exercised.
- Fixed the fixture's replay validation options to allow the actual generated duration instead of the unrelated 20-tick default, so longer multi-lock input paths are not rejected by the test harness.
- No production simulation behaviour changed. Test source and docs are committed but not executed; no build/E2E/merge/deployment is claimed.

## 2026-12-24 — solver-guided garbage-directed Cheese replay fixture

- Added a deterministic nine-case corpus across 10L, 18L and 100L Cheese, using three fixed seeds. At each lock, the test prefers the bounded route search's first-step input path, then a direct garbage-clear witness, with hard drop as an explicit fallback.
- Inputs are executed through `advanceSimulationTickWithTransitions`; the exact events are reconstructed through `createReplayPlayback`; replay-derived downstack observations are compared against a second independent reconstruction for determinism.
- The fixture checks each selected placement advances exactly one lock. It is synthetic solver-guided play, not a human corpus, a skill-quality metric or proof that any route is optimal.
- Test source is committed but **not executed**. No build/E2E, merge or deployment is claimed.

## 2026-12-24 — alternative route outcomes added to replay review

- Added complete-witness outcome context to each retained alternative first-placement board: original-garbage rows cleared, placements to first clear, total lines, peak maximum-height increase and remaining holes.
- This makes the distinction between the first-placement snapshot and its demonstrated continuation explicit. It does not score or rank the route.
- Source commit: `df1dad1e4cb46f33cf6b6b2f2499e8be9bf92fc0`. Documentation updated in the following commits. No tests/build/E2E executed; no merge/deployment.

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
## 2026-12-24 — covered-hole correction and longer-route replay integration checkpoint

- Corrected residue tracing to enumerate hole columns from original-garbage provenance, including holes already covered by player cells before the route starts. Added `initialHoleOpen`; historical residue removal is kept separately from current/final residue status so later placements can correctly report a rebuild.
- Connected the bounded four-/five-piece search to sampled Cheese replay analysis. It runs only when shorter one-/two-/three-piece searches have no witness and at least four exact known pieces remain. It starts from the replay's active pose and passes complete 100L hole/cursor/target state only when all fields are present.
- Replay key moments now identify longer recovery witnesses. The review panel displays post-lock board snapshots in a keyboard-focusable, horizontally scrollable route strip. Search limits are stated in the coaching copy.
- Added tests for covered original holes, residue rebuilt after natural removal, replay route evidence exposure and four-piece key-moment labelling. Tests remain authored but **not executed**.
- Latest source branch head: `95d3d3746a575c5a272085f75948aaaec2732de2`. PR #10 remains open/unmerged. GitHub currently reports `mergeable: true` but `mergeable_state: unstable`; the only reported status is Vercel build-rate-limit failure. GitHub Actions has zero runs; GitLab's mirror is still stale and its previous pipeline failed before runner startup with `ci_quota_exceeded`; TestMu has zero jobs and no job-submission action. No exact-head unit tests, build or browser E2E have run.
- The branch is 276 commits ahead of main, zero behind, with 19 changed files. Repository still has 12 branches. Do not merge until exact-head tests/build/E2E and required checks are resolved. No deployment.
- Next: obtain a free exact-head validation path, then add a dedicated 100L replay integration fixture and evaluate route/residue coaching across varied real Cheese runs before declaring downstack complete.

## 2026-12-24 — integrate longer downstack routes into replay review

- Extended sampled Cheese replay analysis to attempt the bounded multi-piece search only when immediate, two-piece and three-piece searches find no witness and at least four exact upcoming pieces remain.
- Uses the replay's actual active-piece pose (including any HOLD already performed) and up to four exact queued pieces. It does not search future HOLD. 100L positions pass the exact replay hole sequence, generated-row cursor, cleared-row count and target into the search.
- Replay key-moment analysis can now label four-/five-piece recovery witnesses. The Cheese review panel renders the post-lock board after each placement in a horizontally scrollable route strip; copy explains search limits and avoids best-route claims.
- Search remains bounded to at most eight sampled replay positions, 96 nodes, 12 landing candidates per node and eight route witnesses. It is outside the live input loop.
- Added regression coverage for four-piece key-moment labelling and replay observation exposure. Tests have not been executed. A dedicated exact 100L replay integration fixture and varied-run evaluation remain outstanding.

## 2026-12-24 — correct covered-hole and rebuilt-residue analysis

- Static review found two coaching risks in the residue helper: it enumerated only currently empty cells (omitting already-covered original holes), and its status could remain "residue-cleared" after a later placement rebuilt blocks above that hole.
- Corrected hole enumeration to use original-garbage provenance. The trace now includes covered original holes and records `initialHoleOpen` separately from player-built cells above the hole.
- Corrected status semantics: status describes the latest board; `residueClearedAtPlacement` and `residueClearedByLineClear` retain the first historical clear event. Later rebuilt residue reports `residue-remains`.
- Added regression fixtures for a covered original hole and residue rebuilt after a natural clear. Tests have not been executed.

## 2026-12-24 — residue-trace validation checkpoint

- Added `inspectDownstackRouteResidue` to follow player-built cells above each initially open original-garbage hole through exact route snapshots. It uses `clearedRows` and `garbageRowsFed` to follow row positions through compaction/refill, records whether the hole remains open, and reports when residue disappears after a line clear above the row.
- Regression fixtures now include a physically consistent T placement clearing a player-built row above a garbage hole, plus a separate T downstack clear and 100L refill while an upper original-garbage row survives.
- The source/test changes were committed through `74df9149b9b1956aeeeabd4f7df4b60341418797`; documentation changes through `9ab7d41aa4e920fe30ac70981602471b4badabce` preceded this log update.
- Static review also clarified that equivalent route states with the same observable signature may merge different input histories. `searchComplete` therefore applies to the retained deduplicated search, not every possible input path.
- Validation remains blocked: GitLab mirror branch is stale at `3c421fb6407fc7d2de1e85d5f6c510d9e8e652ef`; its last pipeline [3244563783](https://gitlab.com/six-group5701852/utetris/-/pipelines/3244563783) failed before runner startup with `ci_quota_exceeded`. GitHub Actions has no runs for the new source, TestMu HyperExecute has no jobs and no job-submission tool, and Vercel reports only a build-rate-limit failure. Unit tests, build and E2E are not run on the exact head.
- PR #10 remains open/unmerged and has most recently reported `mergeable: false`. No new branch/PR, merge or deployment.
- Next: obtain a free exact-head test runner, then connect the multi-route comparison and residue trace to exact replay positions. Counterfactual extra-placement cost and varied-run evaluation remain the next analysis requirements.

## 2026-12-24 — trace residue above original garbage holes

- Added `inspectDownstackRouteResidue` to the simulation package. It follows each initial original-garbage row/opening through `clearedRows` compaction and recorded 100L refill rows, counts player-built cells above the original hole at each placement, and records whether the hole stays open.
- It distinguishes a garbage-row clear from player residue clearing before the garbage row, remaining residue, no observed residue and a row shifting out. A residue-cleared event is only a geometric/line-clear observation; it does not claim a counterfactual extra-piece cost.
- Added tests using a reproducible T placement to clear a player-built row above a garbage hole and a separate original row tracked through a bottom-row garbage clear plus refill. Tests are authored but not executed.
- Next: review the trace helper statically, then connect the route comparisons and residue trace to exact replay positions before building board-stepped route review.

## 2026-12-24 — validation and handover for multi-route comparison prototype

- Code and regression-test changes were present at branch head `88b26b94c323fcbe8c282f511676a8055e3fabb6`; subsequent documentation-only updates brought the branch to `8a675e793e0ec1fc7aa17a755c602bd2c1a6bae1` before this log entry.
- Rechecked the GitLab validation mirror. Its corresponding branch still points to older commit `3c421fb6407fc7d2de1e85d5f6c510d9e8e652ef`, which does not contain this multi-route implementation. Its last pipeline, [3244563783](https://gitlab.com/six-group5701852/utetris/-/pipelines/3244563783), failed before runner startup with `ci_quota_exceeded`; it is not evidence about this source head.
- GitHub Actions has no runs for the current source head. TestMu HyperExecute has no jobs and the connected HyperExecute tools expose no job-submission operation. Vercel's status is a build-rate-limit failure, not a test result.
- Therefore unit tests, production build and browser E2E remain **not run** on the exact source head. No runtime validation is claimed.
- PR #10 remains open and unmerged; latest mergeability check reported `mergeable: false`. The repository has 12 branches; no new branch or PR was created. No merge or deployment was performed.
- Next: secure a free validation runner for the exact head, resolve any reported mergeability issue, then implement exact residue-lineage and extra-placement analysis before replay-review integration.

## 2026-12-24 — collect and compare bounded downstack route alternatives

- Continued on PR #10's existing branch after re-reading `AGENTS.md`, project state, tasks, the downstack plan and current simulation implementation. No new branch or PR.
- Extended `inspectMultiPieceDownstackRoute` so it no longer returns at the first garbage clear. It now retains up to eight distinct terminal board/provenance witnesses by default (maximum 32), ordered by piece depth and deterministic candidate order. Each route still ends at its first original-garbage clear.
- Added side-by-side factual metrics for placement count, total lines, original-garbage rows, non-garbage rows cleared, remaining garbage openings, occupied cells above surviving openings, and initial/final/peak aggregate and maximum stack heights with explicit peak/final deltas plus initial/final holes.
- Deduplicates terminal states only when board/provenance, piece depth, total line clears and peak aggregate/maximum height history match; routes with different measured temporary-upstack histories remain available for comparison. A route cap hit is reported and prevents `searchComplete` from being true. Different input paths with the same signature may still be merged, so `searchComplete` is scoped to the retained deduplicated search states, not every possible input history.
- Added tests for multiple distinct routes from the same starting position and explicit route-cap truncation. Tests have not been executed; no runtime, build, E2E or CI validation is claimed.
- Important limitation: these are descriptive comparisons, not an opaque score. Non-garbage rows cleared are not necessarily residue above a specific hole; occupied cells above a surviving opening do not prove an additional placement is required. Exact residue lineage, replay UI integration and varied-run evaluation remain outstanding.

## 2026-12-24 — bound total discovered downstack search states

- Static review found that the initial node budget limited expanded states but not the queued frontier. A high branching factor could therefore retain many unexpanded states despite the nominal node cap.
- Changed the budget to cap total unique discovered states, including the initial position and queued frontier. The result now exposes both `nodesExpanded` and `nodesDiscovered`; both remain within the configured budget.
- Added assertions for the discovered-state bound and updated the search specification/task status. The test has not been executed; this is a static-review correction, not validated runtime behaviour.
- Exact head after the implementation, regression-test and documentation commits: `5aef176ee18a31b857894580ac451cb2c7da7ad6`. PR #10 remains the sole active PR; no merge or deployment.

## 2026-12-24 — first bounded multi-piece downstack search prototype

- Re-read `AGENTS.md`, the downstack specification, project state, tasks, latest session notes and existing canonical placement/garbage-provenance code before implementation. Continued on the existing PR #10 branch; no new branch or PR.
- Added `inspectMultiPieceDownstackRoute` to `packages/sim-core/src/replay-downstack.ts`. It searches the supplied exact one-to-five-piece sequence in piece-depth order, deduplicates board + provenance states, samples candidates deterministically and enforces configurable node/candidate budgets.
- Each found step records the piece, landing pose, untimed input path, post-resolution board and garbage mask, lines cleared, original-garbage rows cleared, 100L refill rows fed, remaining garbage rows and top-out status.
- 100L refill is applied only from the exact supplied hole sequence/cursor/target and already-cleared-row count; the implementation was corrected to preserve the canonical engine's objective-completion-before-top-out/refill ordering. The search does not generate hidden future pieces or holes. HOLD is not searched; the caller must supply the replay's actual post-HOLD sequence.
- The prototype stops at the first original-garbage clear. It does not yet compare complete routes, compute residue cost, continue after the clear, or integrate with replay review. No route within a bounded search is explicitly not proof that none exists; found routes are not ranked or called optimal.
- Added tests for a multi-piece witness with a five-piece preview, exact 100L refill, budget-limited no-route wording and horizon validation. Tests have not been executed. No test/build/E2E/CI result is claimed.
- Next: obtain a safe no-cost validation path for this exact head, fix any failures, then add route-cost comparisons for natural residue removal and useful temporary upstack before wiring route inspection into the Chess.com-style replay coach.

## 2026-12-24 — Blockfish maintenance assessment and alternatives review

- Rechecked the concern that Blockfish's last formal release is old. The repository's release history and source activity are distinct; the GitHub organisation listing reports Blockfish updated 13 July 2025. This reduces the force of the “five years untouched” claim but does not prove current solver quality, compatibility or release support.
- Reviewed Cold Clear 2 (Apache-2.0/MIT; versus search), Tetr Online (deterministic Guideline engine and solo AI), Zetris (MisaMino-based TETR.IO/PPT bot; BSD-3-Clause), and ZetrisV2. None is evidenced as a drop-in Cheese downstack coach.
- Added `docs/DOWNSTACK_SOLVER_RESEARCH.md` and linked it from the multi-piece analysis plan. Recommendation: UTetris owns deterministic route witnesses; Blockfish is a benchmark candidate only after exact rules/queue alignment. No external code/dependency added.
- No candidate was executed, no performance or quality benchmark was run, and no runtime validation is claimed. Continue on the existing PR #10 branch; no new branch or PR.

## 2026-12-24 — distinguish downstack clear objective from run survival

- Preserved the existing training rule: clearing the target original-garbage row completes the clear objective, even if the same lock also tops out.
- Improved objective and player-facing feedback so a same-lock top-out is explicitly disclosed as "objective complete, run topped out", rather than implying the player survived.
- Corrected the regression fixture to use the simulation's real terminal status, `failed`, and assert the explanatory message.
- This is a focused UX/test clarification; no simulation rules, replay format, or pass-history semantics changed.
- Exact-head tests and browser E2E have not run. PR #10 remains open and unmerged.

## 2026-12-24 — cover Cheese Race refill fidelity in downstack practice

- Added a regression test for replay-derived downstack challenges created from the 100-line Cheese Race ruleset.
- The test asserts preservation of the 100-row target, garbage generator version, complete future hole sequence and generated-row cursor. It also asserts that changing a future refill hole changes the canonical practice-position identity.
- This closes a coverage gap: replay-placement retries already had a 100L refill-sequence test, but downstack challenges did not.
- This is authored test coverage only; the current exact PR head has not been executed because available CI runners are quota-blocked and no confirmed free cloud runner is configured.

## 2026-12-24 — verify replay downstack HOLD behaviour

- Added a player-behaviour regression test: pressing HOLD in a replay-derived challenge whose source turn already used HOLD must leave the active piece, held piece and queue unchanged.
- This supplements the earlier state-copy and position-identity assertions; it proves the canonical simulation engine enforces the preserved restriction during the retry.
- Exact-head test execution remains blocked; this is authored coverage, not a passing test result.

## 2026-12-24 — preserve HOLD availability in replay-derived downstack practice

- Static review found that replay-derived downstack drills rebuilt the board, garbage field and queue but inherited the fresh-scenario default for `holdUsedThisPiece`. A position reached after using HOLD could therefore offer an extra HOLD during practice, and the position identity did not distinguish the two HOLD states.
- The drill now carries the selected position's HOLD-used flag into its initial state and includes that flag in its canonical scenario key. Regression coverage asserts both exact state preservation and distinct identity for different HOLD availability.
- Updated `docs/REPLAY_GAME_REVIEW.md` to record the preserved state.
- Commit: `1f7e5585e08dc1926e0528e597f29ee4e3075b14`. Exact-head unit tests, browser E2E and build have **not** run. PR #10 remains unmerged; do not treat this static fix as validated.
- Depot was checked as a possible validation route: no UTetris repository or CI runs are registered in the connected Depot organisation, and the usage endpoint did not expose an included allowance or plan status. No Depot job was started to avoid risking charges under the R0 constraint.

## 2026-12-24 — Replay review links key moments to real downstack evidence

- Continued the existing PR #10 branch; no new branch or PR created.
- Extended key-moment classification with Cheese replay evidence from inspectReplayDownstackOpportunities, not predetermined piece permutations.
- Added navigable moment types for a reproducible immediate original-garbage clear, a two-piece setup witness, a bounded three-piece recovery witness, and an original-garbage opening narrowed or fully blocked by the observed lock.
- Route evidence takes precedence over generic line-clear/hole/height events at the same tick. A downstack event is included only when its exact tick exists in the sampled move list; this prevents navigation to an unselectable position.
- The status area now explains the active or upcoming moment. Detail copy states the queue sequence, route length, number of bounded witnesses or blocked openings, and rows cleared where available. It explicitly calls routes untimed geometric witnesses rather than fastest/best moves.
- Added unit tests for direct, two-piece, three-piece, blocked and narrowed evidence, route precedence, move-number preservation and ignoring unsampled ticks. Extended the seeded 100L Cheese E2E to assert that the key-moment navigator and its explanation are available.
- Updated REPLAY_GAME_REVIEW.md, TASKS.md, PROJECT_STATE.md, ROADMAP.md and this session log.
- Runtime validation remains blocked by GitLab runner/quota availability. No tests were run for this increment.
- Evaluated CI options: TestMu AI HyperExecute has a published free allowance of 300 minutes/month and two concurrent sessions and integrates with GitLab CI; its account concurrency was checked read-only, but remaining minutes were not available and no job was submitted. Trylle offers CI through its CLI but the CLI is not available here. No Sprite was created; Termalin and KernelCI are not suitable primary CI for this web game. No merge or deployment; physical iPhone/mobile Safari validation remains outstanding.
- Next: validate the exact latest PR head when no-cost CI is available, then improve the coach's progressive route explanations and add replay-derived practice prompts tied to selected key moments. Continue to withhold finesse until the downstack completion standard is met.

---

## 2026-12-24 — Replay review adds evidence-based key-moment navigation

- Continued the existing PR #10 branch; no new branch or PR created.
- Added a pure replay-review helper that identifies key moments only from sampled, canonical replay observations: confirmed line clears; hole-count changes where row compaction did not occur; and maximum-column-height changes when the hole count is unchanged.
- Added Previous / Next controls that jump to the nearest key moment and update the current moment / next moment label. Navigation destinations are guaranteed to be present in the sampled move list (maximum 200), so the selected move and board remain connected.
- Key moments are factual events, not quality grades. No arbitrary severity thresholds, best-move claims or blunder labels were introduced. Line clears are kept separate from hole/height deltas because row compaction makes those geometry changes non-attributable.
- Added unit tests for event classification, geometry exclusions, original move numbering and cursor boundaries. Extended the seeded live Sprint E2E journey to check forward/back navigation and the selected replay tick.
- Added responsive controls and updated REPLAY_GAME_REVIEW.md, TASKS.md, PROJECT_STATE.md and ROADMAP.md.
- PR #10 remains open on feat/downstack-position-first-attempt-evidence. PR #10 remains on the existing feature branch; the live pull-request record is the authoritative source for its current head SHA.
- Synced all 15 changed PR paths to the GitLab validation branch; all file contents match the GitHub branch exactly. The three follow-up validation-status documents were re-synced and their blob SHAs rechecked as well.
- Latest GitLab pipeline [3244554783](https://gitlab.com/six-group5701852/utetris/-/pipelines/3244554783) was rejected before runner startup with `ci_quota_exceeded`. No tests ran. Local tests were not run. The new unit/E2E coverage is authored but unexecuted.
- No merge or deployment. The new navigation has not been manually tested on desktop or iPhone/mobile Safari.
- Next: validate the exact latest PR head when no-cost CI quota returns; then make key moments include replay-derived downstack opportunities and verified route witnesses. Continue to withhold finesse until the downstack completion standard is met.

---

## 2026-12-24 — Replay review retry correctness and recovery

- Continued PR #10 on `feat/downstack-position-first-attempt-evidence`.
- Corrected replay-placement scenario preparation to preserve the exact pre-lock HOLD-used flag. This matters because the retry must not grant an extra HOLD that was unavailable in the recorded position. Existing unit coverage now exercises the held piece and HOLD-used state alongside Cheese garbage provenance and the 100L refill sequence.
- Made the replay retry action visible after a placement has been reviewed, and gave a top-out-before-lock a specific explanation and retry path. Added a browser assertion for the completed retry action and corrected the expected placement-progress label.
- Updated `REPLAY_GAME_REVIEW.md`, `FOCUSED_PRACTICE_IMPLEMENTATION.md`, `ROADMAP.md`, `TASKS.md` and this session log. The retry still does not update Sprint runs, personal bests, Foundations baselines or persisted practice history.
- PR #10: https://github.com/sixtoast/Utetris-clean/pull/10. Latest GitHub PR head: `9673e602ba159247dc66df0afc702fc388c2b59d`. The GitLab validation mirror was synced at `7518369d54bd22c9c1fc3a23bc156dd617106113`; all 15 changed PR file blob SHAs were compared and matched.
- Previous alternative-comparison snapshot passed GitLab Beta pipeline [3244443066](https://gitlab.com/six-group5701852/utetris/-/pipelines/3244443066): 519 simulation tests, 70 web tests, production build and 54/54 Chromium E2E. The subsequent retry increment pipeline [3244499666](https://gitlab.com/six-group5701852/utetris/-/pipelines/3244499666) was rejected before runner startup due to exhausted GitLab CI quota. The latest corrections have not been run in CI or locally.
- The Vercel free daily deployment limit also blocked a fresh preview; the available preview predates the retry work. No merge or production deployment was performed. Physical iPhone/mobile Safari validation remains outstanding.
- Next: when no-cost CI quota is available, validate the exact latest PR head; review the move-review/retry journey on a current preview and a narrow mobile viewport. Then continue key-moment navigation and progressive downstack coaching. Do not move on to finesse until the downstack completion standard is met.

---

## 2026-12-24 — Replay retry validation blocked by free-tier quotas

- The guided replay placement retry and return-to-review flow are implemented in PR #10, with unit coverage for Cheese/100L state and a seeded Sprint E2E path.
- GitHub head at this checkpoint: branch `feat/downstack-position-first-attempt-evidence`; the source-matched GitLab mirror has the same blobs for the 11 files changed in the retry increment.
- GitLab Beta pipeline [3244499666](https://gitlab.com/six-group5701852/utetris/-/pipelines/3244499666) was rejected immediately with `ci_quota_exceeded`; no runner started and no tests ran. This is a quota blocker, not a reported test failure.
- A new Vercel preview for the current branch was rejected with HTTP 402 because the free daily deployment allowance had been reached. The newest available preview predates the later retry-verification and return-flow fixes, so it is not treated as current validation.
- Local tests were not run. Do not merge PR #10 or claim the retry increment is CI-validated until an exact-head validation run is available.
- No production deployment or merge was performed. Physical iPhone/mobile Safari validation remains outstanding.

---

## 2026-12-24 — Replay review adds guided placement retry

- Added a Retry this placement action to the selected replay move. It starts from the exact pre-lock board, active piece, queue, held piece and HOLD-used state.
- Cheese and Cheese Race retry scenarios preserve original-garbage provenance, garbage counters, generator identity, and the 100L refill-hole sequence. Run clocks and input-repeat timing restart for a clean attempt.
- A retry is limited to one piece lock. Its inputs are re-executed through the canonical simulation tick engine; the resulting locked piece pose, line-clear count and complete post-lock board are compared with the selected original replay move.
- The coach reports whether the original landing was reproduced or a different landing was made, including hole and maximum-height context when the resulting boards differ. It does not assign a best-move or mistake grade.
- Retry does not alter Sprint run history, personal bests, Foundations baselines or persisted practice history. The player can return to the original replay at the selected tick.
- Added unit tests for exact Cheese state, HOLD-used state and 100L refill metadata, plus a seeded live Sprint browser journey covering retry, feedback, unchanged run records and return to review.
- Updated the replay-review specification, focused-practice implementation, active tasks, project state and roadmap. Exact-source GitLab Beta validation is pending for this increment; the previous comparison snapshot passed pipeline [3244443066](https://gitlab.com/six-group5701852/utetris/-/pipelines/3244443066).
- No merge or production deployment performed. Physical iPhone/mobile Safari validation remains outstanding.

---

## 2026-12-24 — Selected replay positions compare observed and alternative landings

- Extended the move-by-move replay review with a position-comparison workspace linked to the selected placement.
- The workspace shows the player's observed resulting board alongside distinct lowest- and highest-next-piece-option geometric alternatives, with immediate next-piece landing counts, hole counts and maximum heights.
- Alternative comparisons use the existing replay-derived untimed placement enumerator and are bounded to 12 sampled positions. Moves outside that sample are explicitly identified; the interface does not claim exhaustive search or strategic optimality.
- Added a browser assertion for selecting a seeded Sprint move and inspecting the resulting board comparison. The E2E assertion allows duplicate alternative candidates when the geometric extrema coincide.
- Updated the review specification, focused-practice implementation, task list and project-state checkpoint.
- Final exact-source mirror commit `1be50e3e034f03366ec10b6688a9c23b7b27b81e` matched all 13 changed GitHub file blobs. GitLab Beta pipeline [3244443066](https://gitlab.com/six-group5701852/utetris/-/pipelines/3244443066) passed 519 simulation tests, 70 web tests, production build and 54/54 Chromium E2E tests, including the live-Cheese alternative comparison. Vercel generated a ready PR preview, but it has not been manually tested. No merge or production deployment was performed; physical iPhone/mobile Safari validation remains outstanding.

---

## 2026-12-24 — Interactive replay game review added to the downstack evidence branch

- Researched Chess.com's published Game Review and Analysis interaction model: move-by-move navigation, key moments, coach feedback, board-linked variations and retry opportunities. Used it as an interaction reference, not as a source for copied branding or unsupported scoring.
- Added `apps/web/src/replay-review.ts` to turn canonical replay stacking observations into narrowly scoped coaching labels. The labels report line clears, measured hole-count changes or maximum-column-height changes; they do not claim move quality.
- Added a selectable move list for imported replays and verified live Sprint and Cheese runs. Selecting a lock seeks the deterministic replay to its post-lock tick and updates the board and coach panel. The list is bounded to 200 evenly distributed placements for very long replays.
- Added unit tests for factual labels, line-clear geometry exclusions and bounded sampling, plus a seeded Sprint browser E2E assertion for selection and board navigation.
- Added [REPLAY_GAME_REVIEW.md](REPLAY_GAME_REVIEW.md) and updated the focused-practice implementation, task list, roadmap and project-state record.
- The earlier position-balanced downstack evidence commit passed GitLab Beta pipeline [3244391568](https://gitlab.com/six-group5701852/utetris/-/pipelines/3244391568) on mirror commit `b7f79ff2082614e28a55111c5ee1d674da11f48d`.
- The first interactive-review snapshot passed GitLab Beta pipeline [3244414388](https://gitlab.com/six-group5701852/utetris/-/pipelines/3244414388): 519 simulation tests, 70 web tests, production build and 54/54 Chromium E2E tests. The source mirror matched all 13 changed files. This snapshot predates the later live-Cheese move-review integration and its browser assertion, so it is not the final branch validation.
- Added move review to live Cheese runs and an E2E check after pipeline 3244414388 started. Final exact-source mirror commit `3a143c89c00c7fe0ebdab97749688b314ac0bd69` contains all 13 changed files with matching GitHub/GitLab blob SHAs.
- Final GitLab Beta pipeline [3244425783](https://gitlab.com/six-group5701852/utetris/-/pipelines/3244425783) passed: 519 simulation tests, 70 web tests, production build and 54/54 Chromium E2E tests. The live 100L Cheese review test passed as E2E test 49.
- Vercel automatically generated a ready PR preview at https://utetris-clean-git-feat-downstack-position-firs-e57cb3-sixtoast1.vercel.app. It has not been manually tested. No production deployment was initiated; physical iPhone/mobile Safari testing remains outstanding. Local tests were not run.

---

## 2026-12-24 — Downstack cross-run evidence separates retries from position coverage

- Added a position-balanced companion measure to the existing attempt-weighted cross-run pass rate: for each exact replay-derived position, retain the earliest completed outcome still present in the bounded local history.
- Abandoned and unverified attempts remain excluded from completed outcomes. Repeated retries still count in the attempt-weighted view but cannot change the per-position first-completed result.
- The measure is explicitly limited to the latest 20 locally retained attempts and is not a lifetime first-attempt record, skill grade or mastery threshold.
- Added unit coverage for repeated retries and an E2E assertion for the profile evidence row.
- Validation is pending; do not claim test or CI success until run on the exact branch head.

---

## 2026-12-21 — Bounded local practice history started

- Added a small, version-tolerant local history model for HOLD swap and rotation-placement practice.
- Records passed, failed and abandoned attempts separately by exercise; caps retained history at 20 records.
- Displays per-exercise attempt totals and replay-confirmed passes only. It deliberately does not calculate a skill score or imply mastery.
- Uses local browser storage only; the existing training-data reset clears practice history.
- Added unit coverage for malformed input, bounds, serialisation and per-exercise summaries.
- Extended the rotation-practice browser E2E to verify history persistence across reload and reset behaviour.
- Exact-head CircleCI validation is pending; no local test execution is claimed.

---

## 2026-12-21 — Rotation-and-placement focused practice started

- Added a second Sprint Foundations exercise: rotate the active piece, then lock that same piece.
- Success is not awarded for a rotation input alone. The canonical replay inspector must confirm an orientation change and subsequent lock of the same piece.
- The exercise uses a bounded partial replay and does not create a Sprint result, update personal bests or change Foundations baselines.
- Added deterministic Chromium E2E coverage using the fixed seed whose first piece is I, followed by clockwise rotation and hard drop.
- Exact-head CircleCI validation and review are pending; no local test execution is claimed.
- Updated the focused-practice implementation note, roadmap, task backlog and project-state summary.

---

## 2026-12-21 — Founding player-coaching vision and skill evidence model documented

- Reaffirmed that helping players learn, identify weaknesses and improve across Tetris skills is UTetris's founding purpose, not a new product recommendation or scope change.
- Added `docs/PLAYER_SKILL_MODEL.md` with a staged taxonomy: stacking/board management; preview and queue planning; finesse/control efficiency; downstacking/recovery; advanced techniques; speed/execution; consistency/decision-making.
- Defined the evidence contract for each assessment: observable replay/state evidence, explicit metric and version, ruleset/input/scenario context, opportunity, sample size, confidence, limitations and a linked practice activity.
- Documented that a Sprint score or line-clear count is insufficient for broad skill diagnosis; raw key counts are not finesse; downstacking requires dedicated garbage scenarios; advanced techniques need supported mechanics and representative setups.
- Distinguished the existing foundation (deterministic simulation, placement evidence and eight live replay-backed drill categories) from unimplemented capabilities (cross-session diagnosis, calibrated ratings, queue/downstack/advanced-technique assessments, finesse solver, adaptive learning).
- Updated roadmap, task backlog and project state to reference the model. UT-012 tracks the staged player skill and evidence-based coaching work; no feature implementation is claimed.
- No gameplay code, simulation rules, replay schema, dependencies, backend, deployment, paid service or original media changed.

---

## 2026-12-21 — PR #174 merged; HOLD drill guidance corrected

**Main merge:** `806b4c3e318fab69d58f32d95e98a49fb4cd0e4d`  
**PR:** https://github.com/sixtoast/UTetris/pull/174

- Removed the obsolete instruction to export and re-import a completed replay from the HOLD drill's not-yet-passed feedback. Live Sprint results are analysed automatically.
- Exact PR-head CircleCI `test`, `browser-e2e` and Vercel checks all passed before merge.
- Post-merge Vercel succeeded; CircleCI `test` and `browser-e2e` remained pending at the latest check.
- This is a copy-only UX correction; no gameplay rules, dependencies, backend, paid services or media changed.

---

## 2026-12-21 — PR #173 merged; live Sprint drills now appear automatically

**Main merge:** `3e87ad8dafdd7fd743a5b2b9ece84df9fd47f338`  
**PR:** https://github.com/sixtoast/UTetris/pull/173

- Completed live Sprint runs now run the existing bounded replay inspectors and render all eight replay-backed drill categories without requiring the player to export and re-import the run.
- Extended the existing deterministic seeded 40-line Sprint browser test to assert the additional drill categories; avoided adding a duplicate full-run E2E.
- Corrected the live hard-drop renderer call to match its existing argument contract.
- Exact PR-head CircleCI `test`, `browser-e2e` and Vercel checks passed before merge.
- On merge commit `3e87ad8`, CircleCI `test`, `browser-e2e` and Vercel all passed on subsequent verification.
- PR #174 removes obsolete export/re-import instructions from the HOLD drill's not-yet-passed feedback. Its exact-head CircleCI `test`, `browser-e2e` and Vercel all passed; it was squash-merged at `806b4c3e318fab69d58f32d95e98a49fb4cd0e4d`. Post-merge CircleCI `test`, `browser-e2e` and Vercel all passed on subsequent verification.
- Next: make existing drill feedback actionable through focused practice, then complete manual desktop and physical iPhone validation. No local test run, manual production play-through or physical-device validation is claimed.

---

## 2026-12-21 — PR #168 merged; post-merge checks passed

**Main merge:** `b5f64cbf3443d553402f013b35b0e585da219936`  
**PR:** https://github.com/sixtoast/UTetris/pull/168  
**Production alias:** https://utetris.vercel.app

- Merged the pause/resume focus follow-up after CircleCI `test`, `browser-e2e` and Vercel passed on the exact PR head.
- Verified CircleCI `test`, `browser-e2e` and Vercel also passed on the exact merge commit.
- The overlay focus change is CI-validated; no manual browser play-through or physical iPhone/mobile Safari validation is claimed.
- Next: reconcile stale documentation PRs against this main commit, then return to the highest-value player-facing Sprint/training improvement.
- No paid services, dependencies, gameplay rules or original media changed.

---

## 2026-12-20 — PR #159 merged, deployed and awaiting final post-merge E2E

**Main merge:** `c640ab656a58942306c7cfa9f0cad014f067cb73`  
**PR head:** `546c5e7dc821901dfce34432e95481866e0e06a2`  
**PR:** https://github.com/sixtoast/UTetris/pull/159  
**Production deployment:** https://utetris.vercel.app — Vercel deployment READY for the exact merge SHA.

- PR #159 adds live Sprint multi-line-clear coaching using the existing replay-verified line-clear inspection output; it does not perform another playback pass.
- A placement counts as a multi-line clear only when a piece locks and the line count increases by at least two on that same tick. If the objective was not achieved, the UI presents a practice objective rather than false success.
- The seeded Chromium Sprint flow asserts that the coaching card appears and its feedback is grounded.
- CircleCI `test` and `browser-e2e` both passed on exact PR head `546c5e7`.
- On exact merge commit `c640ab656a58942306c7cfa9f0cad014f067cb73`, CircleCI `test` passed; `browser-e2e` was pending at the latest status check. Do not mark post-merge browser E2E complete until rechecked.
- Vercel production deployment for the exact merge SHA is READY. This is deployment evidence only; no manual browser journey or physical iPhone test is claimed.
- No simulation rules, scoring, replay schema, persistence, backend, dependencies, paid services, deployment configuration or original media changed.

---

## 2026-12-20 — PR #148 merged and post-merge validation completed

**Main merge:** `755a10a8cfbcda8e4d3467670ae9befa6c3df558`  
**PR head:** `8f2e031facac6c2071dec0ee9dbd77c32c754152`  
**PR:** https://github.com/sixtoast/UTetris/pull/148

- Confirmed CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e` both passed on the exact merge commit.
- Added selected replay-level evidence for a grounded I-piece 0>R floor-kick rotation. The test asserts the pre-rotation grounded state, post-rotation timer reset and reset count, active state at 119 subsequent grounded ticks, lock on the 120th, and independently specified final locked cells.
- Updated the mechanics conformance matrix and machine-readable case inventory. This is one selected I-piece floor-kick path, not completion of the grounded rotation/lock-delay matrix.
- Test and documentation reconciliation only; no production simulation rules, UI, backend, deployment, paid service, GitHub Actions or original media changed.
- Reference search/finesse grading remain blocked on broader mechanics parity, an approved input-cost model and a search-completeness contract.

---

## 2026-12-20 — PR #132 validation and conformance inventory reconciliation

**Base:** `e526d74f557887260a1d95235aceebaa3151be3a`  
**Branch:** `docs/reconcile-conformance-inventory`

- Confirmed PR #132 merged at `e526d74f557887260a1d95235aceebaa3151be3a`; CircleCI `test` and `browser-e2e` both passed on the exact PR head `e0b7cc241c36cfd7e2fd26ce102eda4f7e36a1ef` and exact merge SHA.
- Audited the current sim-core test directory, replay tests and golden fixtures before selecting the next conformance work.
- Corrected a stale matrix/task statement: the project already has an independently authored complete Sprint 40 golden replay and an independently authored terminal hidden-row top-out replay, both executed through the canonical replay path. The next gap is broader terminal/lifecycle coverage, not creating the first top-out replay.
- Added `docs/MECHANICS_CASE_INVENTORY_V0_1.json` with stable case IDs, evidence levels, test/fixture references, expected assertions and explicit gaps.
- Updated current-state documentation while preserving historical checkpoint notes. No simulation code, gameplay rules, replay schema, UI, backend, paid service or deployment changed.
- PR-head and post-merge CircleCI checks are required before this documentation update is treated as validated.

---

## 2026-12-20 — Same-tick opposite-direction event-order replay

**Base:** 5589d7c2c05eddc343e910f087743a7b3f4df576  
**Branch:** test/replay-same-tick-direction-order

- Confirmed PR #126 exact merge SHA has passing CircleCI test and browser-e2e checks.
- Re-read the roadmap, research register, replay event contract, task backlog and finesse evidence gate before selecting the next targeted timing gap.
- Added paired canonical replay traces with right held, left taking priority, then the same-tick left key-down/key-up ordered in opposite ways.
- The test checks immediate movement, active direction, both held flags, fresh DAS deadline and the subsequent tick-50 repeat direction.
- Exact PR-head and post-merge CircleCI validation required. No production simulation code, replay schema, UI, backend, paid service, deployment or media assets changed.

---

## 2026-12-20 — Same-tick horizontal re-press replay evidence

**Base:** `92a954bdb8c97299fb84ebc44347eee5c0cc23bd`  
**Branch:** `test/replay-same-tick-horizontal-repress`

- Added a canonical replay integration case for right key-down, followed by key-up and key-down in the same tick.
- Independently expected behaviour: immediate movement on initial press, immediate movement on re-press, a fresh DAS deadline 40 ticks after re-press, and the next repeat exactly on that deadline.
- No production simulation code or fixture schema changed. CircleCI validation required on the exact PR head and merge SHA.

---

## 2026-12-20 — Soft-drop and grounded fallback reset replay

**Base:** `0f991c7ef9b94c58a2f0282624d63e7aa8e7ac7e`  
**Branch:** `test/replay-soft-drop-grounded-fallback-reset`

- Added the hand-derived `i-piece-soft-drop-grounded-fallback-reset-replay` case to the observed placement-path fixture.
- The path combines left and soft drop held from spawn, right-direction priority, wall-blocked repeats, right release, fresh fallback DAS, a successful grounded movement and one lock-delay reset.
- Expected states are specified independently: grounded I at x=6/y=38 on tick 252; fallback move to x=5 on tick 260; reset count 1 and elapsed grounded time 0; hard-drop lock at x=5..8 on row 39 on tick 261.
- Replay-level test and CI validation pending. No production simulation code changed.

---

## 2026-12-20 — Terminal golden replay status precision

**Base:** `0496b1cf01259172b8598f09da07aa73e3717546`  
**Branch:** `docs/clarify-terminal-golden-replay-status`

- Audited the terminal replay evidence against `packages/sim-core/test/golden-sprint40.test.ts` and `packages/sim-core/test/replay.test.ts`.
- Confirmed an independently derived complete 40-line Sprint golden trace and an independently hand-derived hidden-row top-out terminal replay are both executed through the canonical replay executor with expected terminal results and boards.
- Corrected the current-state summaries in `docs/TASKS.md` and `docs/PROJECT_STATE.md`: these existing terminal cases are complete; additional independent terminal vectors and cross-runtime parity remain open.
- Historical checkpoints remain intact. No production code, fixtures, replay schema, or runtime behaviour changed.
- Documentation-only change; CircleCI validation is required on the exact PR head and merge SHA.

---

## 2026-12-20 — Current-state documentation reconciliation

**Base:** `c103f5e3b766a53cb05c6318615ff18d37900beb`  
**Branch:** `docs/reconcile-current-engine-state`

- Reviewed the roadmap, task backlog, project-state history and replay contract after PR #121's merge and post-merge validation.
- Found that the top-level project-state summary and several early UT-002/UT-003 backlog statements still described the canonical simulation and replay executor as unimplemented or untested, despite later merged milestones.
- Added clearly dated authoritative correction notes to `docs/PROJECT_STATE.md` and `docs/TASKS.md`, preserving historical checkpoint detail rather than rewriting old evidence.
- Re-stated current gates: full mechanics/input-timing parity, independent terminal golden traces and cross-runtime parity, replay integrity/privacy/server validation, iPhone/device acceptance, and the explicit cost/search-completeness gates before reference search or finesse grading.
- Documentation-only change. No tests run locally; CircleCI validation is required on the PR head and merge SHA.

---

## 2026-12-20 — Replay-level stack-obstructed SRS kick evidence

**Base:** `367bb414e7815bd418489f976ba48a8535181bec`  
**Branch:** `test/replay-srs-kick-integration`

### Work completed
- Added `packages/sim-core/test/replay-srs-kick-integration.test.ts`.
- Reuses the existing hand-derived seed-A Z-piece stack-obstruction fixture rather than inventing a new path.
- Executes the trace through the bounded canonical replay executor, checks the pre-rotation state, verifies SRS kick index 2, checks the post-rotation state and confirms the Z lock cells alongside the earlier I/O stack.
- Updated section 22 of `docs/FINESSE_EVIDENCE_MODEL.md` to record exactly what this path proves and what remains unproven.

### Validation
- The branch has not yet been run locally. CircleCI PR checks are required; no test pass is claimed at this point.
- No production simulation code or replay schema changed.
- This is one replay-level SRS path, not a complete rotation matrix, reference-optimal sequence, input-cost model or finesse grade.

### Next actions
1. Review the test against the fixture and run CircleCI on the exact PR head.
2. Merge only after both required CircleCI checks pass; verify both checks again on the merge SHA.
3. Continue expanding replay-level evidence across distinct rotation and lock interactions, while periodically reconciling the stale project-state/task documents with the current implementation.

---

## 2026-12-20 — Canonical simulation static review and CI diagnosis

**Repository:** https://github.com/sixtoast/UTetris  
**Branch:** `engine/canonical-simulation`  
**PR:** https://github.com/sixtoast/UTetris/pull/23 (draft; stacked on draft PR #22)

### Current implementation
- The branch contains `packages/sim-core/src/simulation.ts` and `packages/sim-core/test/simulation.test.ts`.
- The orchestrator composes queue/PRNG state, active piece and hold lifecycle, ordered same-tick input, rotation, horizontal DAS/ARR, gravity/soft drop, lock delay, line clear, completion, hidden-row top-out and spawn-collision top-out.
- Thirteen run-level tests are authored. They are not executed.
- PR #22 remains open/draft; PR #23 remains open/draft and is one commit ahead of its queue base. Neither has been merged.

### Validation diagnosis
- The latest PR #23 Actions run inspected was run **50554599402**, commit `2a6b1abfac37d31a76c96722a1b3db195f4d55cc`, on 2026-12-19.
- GitHub reports the `test` job failed after approximately eight seconds, but the job response has `logs_url: null` and `steps: null`. The steps endpoint returns an empty list; the logs download returns 404 because no job log blob exists.
- Therefore the job did not expose evidence that checkout, Node setup or `npm test` ever ran. This is consistent with the previously recorded hosted-runner availability/quota blocker, but the exact platform error cannot be confirmed from the available job record.
- **Do not describe this as a failing test suite. Equally, do not claim the tests passed.** The 13 orchestrator tests remain unexecuted. No TypeScript type-check, full repository suite, replay conformance or device test is claimed.
- Avoid further source pushes that would create more failed-run notifications until a usable no-cost runner path is available. Vercel CI remains documented but not enabled; no Vercel sandbox or paid service was used.

### Static review notes / follow-up
- The initial test titled “five previews” currently asserts the six-piece pending queue; add an explicit `getPreviewPieces` assertion for exactly five displayed previews.
- Add orchestrator-level coverage for hold-spawn collision, rotation and lock-reset composition, queue refill across a bag boundary, and soft-drop timing across ordinary lock/spawn.
- Reconcile the simulation contract's API names and module inventory with the implemented `createSimulation`, `advanceSimulationTick` and `getSimulationResult`.
- Keep both PRs draft until the exact branch can be run from a complete checkout.

### Next actions
1. Preserve the current branch and documentation; do not merge unvalidated simulation code.
2. Obtain a no-cost exact-checkout Node 22 test route without creating a paid sandbox or exceeding the existing plan allowance.
3. Fix the preview assertion and expand the run-level integration tests, then execute the complete `npm test` suite.
4. Implement replay execution and independently derived full-run/top-out golden traces.
5. Build the first playable solo Sprint web UI, then the native iPhone client; continue towards lessons/drills, replay analytics/progression and asynchronous solo challenges/leaderboards. Live multiplayer remains out of scope.

---

## 2026-12-20 — First canonical simulation orchestrator

**Repository:** https://github.com/sixtoast/UTetris  
**Branch:** `engine/canonical-simulation`  
**Base:** `91524c0d8130e8014c7c000eb868bc8a32f81dbc` (squashed queue PR #22 head; stacked draft)

### Work completed
- Added `packages/sim-core/src/simulation.ts` with `createSimulation`, `advanceSimulationTick` and `getSimulationResult`.
- Composed the seeded queue with active-piece lifecycle, hold, ordered logical input, SRS rotation, horizontal DAS/ARR, gravity/soft drop, lock delay, hard-drop cutoff, line clear, completion, hidden-row top-out and spawn-collision top-out.
- State transitions copy the incoming board, queue, piece and timing state; event batches are validated for current tick and strictly increasing sequence before state changes.
- Added `packages/sim-core/test/simulation.test.ts` with thirteen initial cases for initial queue/spawn, hard-drop lock/spawn, same-tick hold ordering, hard-drop cutoff and key-up cleanup, soft-drop first step, invalid event atomicity and terminal absorption.
- Updated the simulation contract and task/recovery records. PR #20's separate hold helper remains untouched; the orchestrator owns queue draw/refill to avoid split queue ownership.

### Validation and limits
- Static source review only. The new orchestrator and eight tests have **not** been executed. No TypeScript compile, Node runtime, full repository suite or replay conformance pass is claimed.
- Queue helper's earlier isolated harness result remains 12/12, but it is not evidence for the new orchestrator.
- The orchestrator is a first integration pass and requires detailed review plus full-checkout tests for line clear, lock expiry, top-out, spawn, DAS/ARR continuity and completion before merge.
- No media, privacy, cost, CI or deployment settings changed.

### Next actions
1. Review the new simulation module for semantic/type issues and execute the exact branch on Node 22 when a complete checkout route is available.
2. Add fixture-driven tests for all same-tick integration cases, lock expiry, line clear, hidden-row top-out, spawn collision and exact 40-line completion.
3. Implement deterministic replay execution and the first playable solo Sprint UI.
4. Continue the wider solo training and competition platform: lessons/drills, replay analytics/progression and asynchronous challenges/leaderboards. No live multiplayer.

---

## 2026-12-20 — Deterministic queue helper

**Repository:** https://github.com/sixtoast/UTetris  
**Branch:** `engine/deterministic-queue`  
**Base:** `7b018ba3918136ad5c7d44b52bdf857411bc5e18`  
**Pull request:** [#22](https://github.com/sixtoast/UTetris/pull/22) — open, draft, not merged.

### Work completed
- Added `Xoshiro128StarStar.snapshot()` to expose the current four-word xoshiro128** state as lowercase hexadecimal words.
- Added `packages/sim-core/src/queue.ts`: seeded initial seven-bag, immutable queue-head consumption, whole-bag refill to a minimum of five pending pieces, first-five preview accessor and validated JSON snapshot restoration.
- Added `docs/fixtures/queue-sprint40-v0.1.json` with three fixed seeds, first/second bag vectors, PRNG state after the first bag and first fourteen draws.
- Added 12 queue tests covering all three seeds, two-bag order, preview behaviour, empty-hold draw/refill, occupied-hold non-consumption boundary, immutability, snapshot/restore and invalid states.
- Updated the simulation integration design and task/project state to record the helper boundary.

### Validation
- Node.js v22.16.0 isolated harness: **12 passed, 0 failed**.
- Local source, queue helper, test and fixture files matched the exact GitHub blob SHAs byte-for-byte.
- This was a focused isolated harness, not a full repository checkout or full sim-core suite run. No GitHub Actions or Vercel CI run occurred.
- No canonical tick loop, hold integration, replay execution or UI was added. PR #20 remains separate, draft and unmerged.

### Next actions
1. Review queue snapshot validation and integrate it with the hold helper without duplicating queue ownership.
2. Implement the canonical immutable run state and one-tick orchestrator using ADR-0005/0006.
3. Add integration fixtures and execute the full sim-core suite when an authorised runner is available.
4. Build the first playable solo Sprint UI, then progress to lessons/drills, replay analysis/progression and asynchronous solo challenges/leaderboards. Do not add live multiplayer.

---

## 2026-12-20 — Seven-bag queue and five-preview semantics

**Repository:** https://github.com/sixtoast/UTetris  
**Branch:** `docs/queue-preview-semantics`  
**Base:** `22e8cfe31e08ae35d71b04dffcfc54e6f9293244`

### Work completed
- Audited current main, open pull requests and the latest simulation/ruleset documentation.
- Confirmed PR #19 is merged at `8162fc21baf7a26f54f9e2493f94a2a9421a8513`; its standalone horizontal scheduler is on main but not integrated into the canonical tick loop.
- Confirmed PR #20 remains open, draft and unmerged. Its hold helper remains standalone; the isolated harness result is not a full repository test run.
- Identified a ruleset ambiguity: generating the next bag only after the prior bag's pieces have all become active conflicts with maintaining five upcoming previews.
- Added proposed ADR-0006 and clarified the v0.1 ruleset: a complete bag is dealt into the pending queue; queue-head pieces are consumed into active play; generate another complete bag whenever fewer than five previews remain. This preserves complete bag order and deterministic PRNG sequence.
- Updated task backlog and project state with queue implementation requirements and the product milestone sequence.

### Validation and limits
- Documentation consistency checked against the existing PRNG implementation and golden bag contract.
- No PRNG, simulation or application code changed. No tests were run; no engine conformance claim is made.
- ADR-0006 is proposed, not accepted. The queue owner must persist pending pieces and the PRNG state after the last generated bag.
- No media was modified. Repository remains private. No paid services, CI overage, deployment or plan change used.

### Next actions
1. Review ADR-0006 and merge the focused documentation PR once reviewed.
2. Implement the serialisable deterministic queue with PRNG snapshot/restore and golden boundary/refill fixtures.
3. Integrate queue, hold, spawn/lock/clear and input helpers into the canonical tick state machine; then build the first playable solo Sprint UI.
4. Keep lessons/drills, replay analysis/progression and asynchronous solo challenges/leaderboards on the roadmap; do not add live multiplayer.
5. Do not merge implementation PRs without an actual test run and review.

---

## 2026-12-20 — Spawn collision fixture checkpoint

**Repository:** https://github.com/sixtoast/UTetris  
**Branch:** `docs/product-foundation`  
**PR:** [#1](https://github.com/sixtoast/UTetris/pull/1) — open, draft, unmerged.

### Work completed
- Added `docs/fixtures/spawn-collision-sprint40-v0.1.json`.
- Added two spawn cases for each of the seven tetrominoes: clear spawn and a single locked-cell overlap that must cause immediate top-out.
- The fixture contains 14 cases and uses the frozen v0.1 spawn masks/origins from the ruleset.
- Updated the conformance plan, task backlog and project state.
- Previously added SRS boundary fixtures remain checked in: 48 cases across all six rotating pieces and eight transitions.
- Recorded the owner's preference to deploy on Vercel when the application is ready; no Vercel project or deployment has been created.

### Validation limits
- Fixture definitions were generated directly from the written spawn masks and origins; they have not been executed against an engine.
- Out-of-bounds spawn cases, hidden-row lock top-out, lock reset, line clear and full-run replay fixtures remain outstanding.
- No gameplay implementation or application tests were run.

### Next actions
1. Add out-of-bounds spawn and hidden-row top-out cases.
2. Add lock-reset and line-clear fixtures, including multi-line clears and the 40-line completion boundary.
3. Add a deterministic complete 40-line replay fixture.
4. Continue UT-001 architecture evaluation; use Vercel for the first preview deployment only after a buildable, tested app exists and current plan limits are checked.

---

## 2026-12-20 — SRS boundary fixtures and Vercel deployment preference

**Repository:** https://github.com/sixtoast/UTetris  
**Branch:** `docs/product-foundation`  
**PR:** [#1](https://github.com/sixtoast/UTetris/pull/1) — open, draft, unmerged.

### Work completed
- Added `docs/fixtures/srs-boundary-sprint40-v0.1.json`.
- Added 48 board-boundary scenarios: one for each of J, L, S, T, Z and I across all eight SRS transitions.
- Scenarios begin with a valid active piece; candidate zero is out of bounds and a later kick is expected to be the first legal candidate.
- Cases cover left/right walls, ceiling and floor. A separate structural pass verified the expected first in-bounds candidate for all 48 cases using the frozen rotation masks and kick tables.
- Updated the conformance plan, task backlog and project state.
- Recorded the owner's instruction to use Vercel when deployment becomes appropriate. Vercel is a preferred target, not an immediate action; no project was provisioned and no charges incurred.
- No gameplay code was implemented and no production deployment was attempted.

### Validation limits
- Boundary fixtures isolate board-edge handling using an empty locked board; they do not replace stack-obstruction fixtures.
- The checks are structural fixture validation, not engine execution or an independently implemented conformance suite.
- Gameplay implementation, unit/property/replay tests and device benchmarks remain outstanding.

### Next actions
1. Add representative stack-obstruction and wall-plus-stack kick cases, reviewing the coordinate layouts.
2. Add spawn collision, lock reset, line clear, hidden-row top-out and complete 40-line replay fixtures.
3. Continue UT-001 architecture evaluation.
4. When the app builds and passes its initial checks, evaluate Vercel's then-current free-tier and region capabilities, create a preview deployment first, and only promote to production after explicit release readiness.

---

## 2026-12-20 — SRS kick fixture data checkpoint

**Repository:** https://github.com/sixtoast/UTetris  
**Branch:** `docs/product-foundation`  
**PR:** [#1](https://github.com/sixtoast/UTetris/pull/1) — open, draft, unmerged.

### Work completed
- Added `docs/fixtures/srs-kicks-sprint40-v0.1.json`.
- Encoded all eight SRS transitions for JLSTZ and I kick tables, preserving the v0.1 coordinate convention.
- Added fixture scenarios for every applicable piece (J, L, S, T, Z and I): unobstructed basic rotation, first kick succeeding after the basic candidate is blocked, and all five candidates failing.
- The file contains 48 piece/transition records and 144 scenario cases.
- Updated `docs/CONFORMANCE_TEST_PLAN.md`, `docs/TASKS.md` and `docs/PROJECT_STATE.md`.

### Validation performed
- The fixture-generation pass used the frozen rotation masks and kick tables, built blocker-cell sets that do not overlap the initial active piece, and checked that each generated scenario produces its declared first-success index (or no legal candidate) under the encoded collision rule.
- This is a structural self-check of fixture data, **not** execution against a production engine and not an independent implementation conformance test.
- Wall/floor boundary kick cases, stack-specific obstruction coverage, and full engine execution remain outstanding.
- No application code was implemented and no automated gameplay test suite was run.

### Next actions
1. Add wall/floor/stack boundary scenarios and manually review the generated board cells.
2. Add exact spawn collision, lock-reset, line-clear and hidden-row top-out fixtures.
3. Build deterministic full 40-line and top-out replay fixtures.
4. Continue UT-001 architecture evaluation and later benchmark on browser and actual iPhone hardware.

---

## 2026-12-20 — Initial visual asset review checkpoint

**Repository:** https://github.com/sixtoast/UTetris  
**Branch:** `docs/product-foundation`  
**PR:** [#1](https://github.com/sixtoast/UTetris/pull/1) — open, draft, unmerged.

### Work completed
- Opened and visually reviewed all seven original images from the repository's binary contents.
- Recorded a screening summary and practical design assessment in `docs/MEDIA_ASSET_REGISTER.md`.
- No obvious third-party logo, explicit Tetris wordmark or recognisable protected character was apparent in this initial visual pass.
- The logo/app icon, hero background, UI texture and four avatars form a cohesive visual direction suitable for internal prototype testing.
- No original image was modified, renamed, moved or deleted.

### Review findings and limits
- Hero background is 1344 × 756 with a central low-detail region; responsive crop and copy contrast still need testing in a real landing-page layout.
- UI texture is a restrained dark grid and should be tested at actual UI scale to ensure it does not compete with content.
- Four avatars are visually consistent futuristic helmet portraits with distinct colour/shape variations.
- PNGs are alpha-capable, but actual per-pixel transparency has not been verified.
- Visual screening is not a comprehensive trademark/copyright similarity search or legal clearance. Owner-reported generator rights and third-party reference-input rights still need documentation.

### Next actions
1. Record exact generator/model, dates, prompts and reference inputs.
2. Test image crops, contrast, readability and scaling in actual web/iPhone layouts.
3. Produce optimised derivatives only after layout requirements are known; preserve originals.
4. Resume UT-002 deterministic kick-case and gameplay golden fixtures.

---

## 2026-12-20 — Original image technical metadata checkpoint

**Repository:** https://github.com/sixtoast/UTetris  
**Branch:** `docs/product-foundation`  
**PR:** [#1](https://github.com/sixtoast/UTetris/pull/1) — open, draft, unmerged.

### Work completed
- Retrieved the seven exact original binary files from the current branch using GitHub's base64 file representation.
- Independently decoded the bytes, parsed PNG/JPEG image headers and calculated SHA-256 digests.
- Recorded byte lengths, dimensions, PNG alpha-channel presence and SHA-256 checksums in `docs/MEDIA_ASSET_REGISTER.md`.
- Updated `docs/PROJECT_STATE.md` to reflect that technical file integrity metadata is now recorded.
- No original file was changed; no derivative was created.

### Technical results
- Logo/app icon: 1024 × 1024 PNG, alpha channel present.
- Hero background: 1344 × 756 JPEG.
- UI texture: 1344 × 756 JPEG.
- Four profile avatars: 387 × 387 or 390 × 390 PNGs, alpha channel present.
- Full per-file SHA-256 values and byte lengths are recorded in the media register.

### Validation limits
- Header parsing verifies dimensions/format metadata, not visual quality or absence of third-party protected content.
- SHA-256 values provide integrity identifiers for the exact original bytes; they do not establish ownership or legal clearance.
- Exact AI generator/model, creation date, prompts, reference images and applicable terms remain unknown.
- No production derivatives or app integration were performed.
- No gameplay or application tests were run.

### Next actions
1. Obtain the generator/model, approximate creation date, prompts and reference-input details.
2. Perform visual review for third-party marks, recognisable protected characters and copied artwork.
3. Prepare separate derivatives only after visual review; never overwrite the incoming originals.
4. Resume UT-002 deterministic conformance fixtures and UT-001 technical evaluation.

---

## 2026-12-20 — AI asset provenance and preservation checkpoint

**Repository:** https://github.com/sixtoast/UTetris  
**Branch:** `docs/product-foundation`  
**PR:** [#1](https://github.com/sixtoast/UTetris/pull/1) — open, draft, unmerged.  
**Checkpoint:** this entry is committed as part of the current branch update; inspect the live branch ref for the exact resulting SHA.

### Owner confirmation
- The owner confirms all seven incoming images were AI-generated.
- The owner reports commercial-use permission based on Gemini guidance, subject to Google's terms and avoiding third-party trademark/copyright conflicts.
- This is recorded as the owner's reported understanding, not independent legal verification. Exact generator/model, creation date, applicable terms/version, prompts, and reference inputs remain to be recorded.
- Production release approval remains pending until provenance, reference-input rights and third-party-content checks are complete.

### Repository verification
- Inspected the live branch head and PR #1; the PR remains open, draft and unmerged.
- Recursive Git tree inspection at prior branch head `3f7290d41a64bbfc28697f51c2eda3dc6a2003ea` confirmed all seven original image binaries exist in `assets/incoming/`.
- Recorded their exact Git tree byte sizes in `docs/MEDIA_ASSET_REGISTER.md`. These are Git object size metadata, not SHA-256 checksums or image-dimension measurements.
- Original filenames and binary files were not renamed, edited, optimised, moved or deleted.
- Updated the media register, project state and incoming-folder README to reflect owner-reported AI provenance and the outstanding legal/technical checks.

### Validation limits
- No independent legal review was performed.
- Exact image dimensions, colour profiles and SHA-256 checksums have not yet been measured.
- No production derivatives were created.
- No automated gameplay or application tests were run in this documentation checkpoint.

### Next actions
1. Record the exact AI generator/model, creation dates, prompts and reference images for each asset.
2. Review the artwork for third-party logos, recognisable protected characters, copied art or other third-party content.
3. Inspect image dimensions/transparency and calculate SHA-256 checksums; preserve originals and make derivatives as new files only.
4. Resume UT-002's kick-case, lock-reset, line-clear, top-out and full-run golden fixtures.
5. Continue UT-001 architecture evaluation without selecting a final stack before measured evidence.

---

## 2026-12-24 — community-informed garbage-opening coaching

- Reviewed community downstack material: Tetris Concept's hole-covering/upstack-residue guidance, the TETRIS-FAQ Cheese guide's next-hole and preview-planning advice, and How to Tetris' discussion of connected downstack routes.
- Reviewed community tools: Blockfish (Cheese Race solver/practice bot), four-tris (field exploration/game review) and Fumen (field/solution notation). Blockfish is LGPL-2.1 and a separate Rust engine; it is retained as a future comparison reference, not copied or integrated. No new dependency was added.
- Improved replay focus selection so a recorded covered opening plus no immediate next-piece clear takes priority over generic alternative counts. Coach text names the covered columns and explains the possible extra upstack needed before reaching garbage, without calling the move a mistake.
- Added regression coverage for exact affected-column text. Tests/build/E2E were not run; CI remains quota-blocked. PR #10 remains unmerged and undeployed.

## 2026-12-24 — specify multi-piece downstack analysis

- Added `docs/DOWNSTACK_ANALYSIS_PLAN.md` defining bounded search over up to five known previews, original-garbage row tracking, real residue cost, temporary-upstack/dirty-route comparisons, replay board stepping and acceptance criteria.
- Rechecked community sources: Tetris Concept explains pieces-per-garbage-row and residue that may clear naturally; TETRIS-FAQ recommends planning around five previews; How to Tetris' advanced guide warns against universal "never cover holes" rules; Blockfish's README describes a 100L Cheese placement-evaluation bot and its repo declares LGPL-2.1; Four-tris references include randomized Cheese training.
- Updated replay-review and roadmap docs. Explicitly corrected the coaching nuance: a covered opening is only a cue to inspect; it can be cleared naturally or be part of a better dirty/temporary-upstack continuation.
- Documentation/specification only. No five-piece search, cost engine, external code or dependency was added. Exact-head tests/build/E2E remain unrun; PR #10 remains open and unmerged.

# UTetris Session Log

## 2026-12-23 — PR #254 merged; 18L Cheese Race added

- PR #254 was reviewed after both CircleCI unit and browser E2E checks passed on exact PR head `d8914366076ccae83c17845e84339ecff757c258`.
- Merged by squash using the expected head SHA. Resulting main commit: `e3a89b6090e9d9162b931843aa8c61fb8d89d9ea`.
- The feature adds an explicit 10L/18L Cheese length selector shown only in Cheese mode; 10L remains the default. It reuses the existing deterministic garbage generator, simulation and replay verification. Browser E2E checks the selected 18-row objective and garbage field before and after starting.
- Post-merge CircleCI unit and browser E2E both passed on the exact resulting main commit. Vercel check succeeded. This is CI validation, not production deployment confirmation.
- Updated README, roadmap, project state, task backlog and research register to record the merged short format, evidence and remaining 100L work.
- Next: verify post-merge CircleCI checks on the exact main commit, then design the continuous 100L queued-garbage model. Preserve deterministic replay, original-garbage provenance and legacy short-mode compatibility.
- Inspected the mainline Cheese implementation: the current generator creates a fixed bottom field of 1–20 rows using a dedicated garbage PRNG; simulation counts cleared rows containing original garbage, compacts the provenance mask, and has no refill queue. Cheese replay challenges currently reconstruct from the seed plus initial garbage height/generator version. A 100L extension therefore needs a new versioned challenge/generator contract, not a height-cap increase. Public Jstris sources do not specify its internal refill algorithm, so the proposed UTetris queue model must not be presented as exact Jstris parity.



This file records durable milestones and handovers. New entries go at the top. Use the repository commit as the recovery anchor.

## 2026-12-19 — Asset intake documentation checkpoint

**Repository:** https://github.com/sixtoast/UTetris  
**Branch:** `docs/product-foundation`  
**Commit:** `02fb0519fd7da82c8f95e3af247d66b3fb3783fb`  
**PR:** [#1](https://github.com/sixtoast/UTetris/pull/1) — open, draft, unmerged.

### Work completed

- Updated `assets/incoming/README.md` with the seven inspected files and owner-confirmed intended roles.
- Preserved all incoming filenames and original binary files.
- Updated the PR description to reflect the new incoming media inventory instead of the obsolete statement that no media assets exist.
- The media register already records the seven assets and their pending provenance/rights checks.

### Validation limits

- The seven images were visually inspected from the branch.
- Exact pixel dimensions, file sizes and SHA-256 checksums have not yet been independently recorded.
- Asset generation/source details and rights confirmation remain outstanding.
- No production derivatives have been created or approved.
- No automated application tests were run; this checkpoint changed documentation only.

### Next actions

1. Ask the owner to confirm creator/tool, creation date, prompts/reference sources and usage rights for the incoming images.
2. Record exact technical metadata and checksums when the original bytes can be inspected in a local working environment.
3. Create production derivatives as additional files only, retaining the incoming originals.
4. Resume the critical ruleset conformance fixture work; do not start the engine implementation before its acceptance gate is satisfied.

---

## 2026-12-19 — Incoming visual assets identified

**Task:** Media inventory and asset intake  
**Repository:** https://github.com/sixtoast/UTetris  
**Branch:** `docs/product-foundation`  
**Asset-register commit:** `fc260f2a2708313a8b5bd39b0474ccd4c57f1c78`

### Owner confirmations

- `assets/incoming/IMG_2386.png` is intended to serve as both the primary UTetris logo/brand mark and the app icon.
- `assets/incoming/IMG_2392.png`, `IMG_2393.png`, `IMG_2394.png` and `IMG_2395.png` are selectable player profile avatars.
- `assets/incoming/IMG_2387.jpeg` is the landing-page hero background.
- `assets/incoming/IMG_2388.jpeg` is the dark grid UI background texture.

### Preservation and follow-up

- All seven files were inspected from the GitHub branch and remain in `assets/incoming/` under their original filenames.
- No image was renamed, edited, moved, optimised or deleted.
- `docs/MEDIA_ASSET_REGISTER.md` now records all seven assets and their intended roles.
- Creator/tool, creation date, prompts/source references, rights confirmation, dimensions and checksums still need to be recorded before production approval.
- Production derivatives must be created as additional files; do not replace incoming originals.

### Next action

Continue asset review and verify source/usage rights with the owner. Then create appropriately sized production derivatives while retaining every original.

---

## 2026-12-19 — UT-002 deterministic vectors and preservation checkpoint

**Task:** UT-002 — initial 40-line solo ruleset and conformance tests  
**Repository:** https://github.com/sixtoast/UTetris  
**Branch:** `docs/product-foundation`  
**PR:** [#1](https://github.com/sixtoast/UTetris/pull/1)  
**Pre-checkpoint branch head:** `91d3ced4db4c175951275b421db554d9989d3040`  
**Status:** ruleset and initial deterministic fixtures documented; gameplay conformance and device validation remain outstanding.

### Additional ruleset details frozen

- PRNG: xoshiro128** with 128-bit non-zero state in `s0..s3` order.
- Bag shuffle: Fisher–Yates with rejection-based unbiased bounded sampling.
- Randomiser version: `xoshiro128ss-fy-v1`.
- Spawn masks and all four rotation-state masks for each of the seven pieces are stored in the golden fixture.
- Tick order is now explicit: external inputs in recorded order → DAS/ARR repeats → soft drop/normal gravity → grounded timer → lock/clear/completion/top-out/spawn.
- Hard drop resolves at the end of its tick; later same-tick gameplay inputs are ignored; a newly spawned piece accepts input on the next tick.

### Golden artefacts and independent verification

- `docs/fixtures/sprint40-v0.1.json` contains three fixed 128-bit seeds, the first eight PRNG outputs, ten 7-bags per seed, and all piece rotation masks.
- `tools/reference/sprint40_vectors.py` provides an independent Python-standard-library reference generator.
- The PRNG output streams and all 30 bag sequences were independently recomputed in a separate Python check and matched the checked-in fixture values.
- `docs/CONFORMANCE_TEST_PLAN.md` now references the fixed vectors and includes event-order tests.

### Media preservation

- Rechecked the current branch inventory after adding the JSON fixture and Python generator.
- No image, audio, video, animation or font assets are present in the current branch snapshot.
- No existing media files were modified, renamed or deleted.
- `docs/MEDIA_ASSET_REGISTER.md` now clarifies that the JSON fixture and Python script are source/data files, not media assets, and retains the asset-preservation rules.

### Files created earlier in this checkpoint

- `docs/RULESET_40L_SPRINT_V0_1.md`
- `docs/CONFORMANCE_TEST_PLAN.md`
- `docs/DECISIONS/ADR-0004-initial-solo-ruleset.md`
- `docs/MEDIA_ASSET_REGISTER.md`
- `docs/fixtures/sprint40-v0.1.json`
- `tools/reference/sprint40_vectors.py`

### Files updated

- `README.md`
- `docs/PROJECT_STATE.md`
- `docs/TASKS.md`
- `docs/RESEARCH_REGISTER.md`
- `docs/CONTINUITY_PROTOCOL.md`
- `docs/ROADMAP.md`
- `docs/SESSION_LOG.md`
- PR #1 description.

### Remaining work

1. Add rotation kick-case fixtures for all transitions, including first-success and all-fail cases.
2. Add spawn collision, lock-reset, line-clear and hidden-row top-out fixtures.
3. Create a deterministic full 40-line replay fixture and test event-order edge cases.
4. Benchmark the 240 Hz simulation and input handling on an actual iPhone and supported browser.
5. Complete UT-001 architecture evaluation and preserve its final recommendation as a separate decision.
6. Do not mark UT-002 verified until the conformance acceptance gate passes.

---

## 2026-12-19 — UT-002 ruleset and media-preservation checkpoint

**Task:** UT-002 — define the first solo ruleset and conformance tests  
**Repository:** https://github.com/sixtoast/UTetris  
**Branch:** `docs/product-foundation`  
**PR:** [#1](https://github.com/sixtoast/UTetris/pull/1)  
**Status:** ruleset contract drafted for prototype; conformance verification remains in progress.

### Decisions and specifications saved

- [ADR-0004 — Initial 40-line Sprint Ruleset](DECISIONS/ADR-0004-initial-solo-ruleset.md) selects a 40-line solo time trial for the first engine spike.
- [UTetris 40-Line Sprint Ruleset v0.1](RULESET_40L_SPRINT_V0_1.md) defines the objective, board, spawn masks/origins, 7-bag, preview, hold, SRS kick tables, gravity, soft drop, hard drop, lock delay, DAS/ARR, top-out and completion.
- [Conformance Test Plan](CONFORMANCE_TEST_PLAN.md) defines the deterministic, gameplay, replay and cross-runtime test inventory.
- [Media Asset Register](MEDIA_ASSET_REGISTER.md) records current asset inventory and preservation requirements.
- [Continuity Protocol](CONTINUITY_PROTOCOL.md) now requires media inventory checks and forbids overwriting original assets.

### Research recorded

- TETR.IO official site supports the 40-line time-trial objective.
- TETR.IO's official mechanics FAQ documents handling and SRS concepts specific to TETR.IO.
- Jstris official guide documents 7-bag, five previews and configurable lock/gravity mechanics.
- TetrisWiki's Guideline and SRS pages provide community-maintained reference material, not an official current complete specification.
- The UTetris ruleset is explicitly UTetris-authored and does not claim official Guideline certification or compatibility with TETR.IO/Jstris.

Sources and limitations are recorded in `docs/RESEARCH_REGISTER.md` and the ruleset document. All sources accessed 2026-12-19.

### Media preservation check

A recursive inspection of the current branch tree found README and Markdown documentation only. No image, audio, video, animation or font assets were present in this branch snapshot. No existing media was modified or deleted. The register records this snapshot and requires future assets to have source, creator, licence, attribution and checksum metadata.

### Important provisional choices

- Ruleset ID/version: `utetris.sprint40@0.1.0`.
- 240 Hz integer-tick simulation.
- 1 row/s gravity, 20 rows/s soft drop.
- 167 ms DAS, 33 ms ARR.
- 500 ms move-reset lock delay, capped at 15 resets.
- These are UTetris design choices. 240 Hz and input handling fairness require real-device measurement before ranked use.

### Remaining acceptance work

1. Freeze PRNG algorithm and seed encoding; generate independent golden sequences.
2. Freeze all rotation matrices/pivots and kick fixtures.
3. Define same-tick action/gravity/lock ordering.
4. Generate line-clear, hold, lock, top-out and complete-run golden replays.
5. Benchmark browser and actual iPhone performance/input.
6. Only then mark UT-002 verified and begin implementation under UT-003.

### Files created

- `docs/RULESET_40L_SPRINT_V0_1.md`
- `docs/CONFORMANCE_TEST_PLAN.md`
- `docs/DECISIONS/ADR-0004-initial-solo-ruleset.md`
- `docs/MEDIA_ASSET_REGISTER.md`

### Files updated

- `README.md`
- `docs/PROJECT_STATE.md`
- `docs/TASKS.md`
- `docs/RESEARCH_REGISTER.md`
- `docs/CONTINUITY_PROTOCOL.md`
- `docs/SESSION_LOG.md`

**Next action:** finish the deterministic PRNG/replay fixture contract and device spike; do not start feature implementation until the ruleset is testable.

---

## 2026-12-19 — Asynchronous leaderboard decision checkpoint

**Decision:** Retain asynchronous solo leaderboards and global rankings as an in-scope capability, secondary to personal improvement.  
**Decision record:** [ADR-0003 — Asynchronous solo leaderboards](DECISIONS/ADR-0003-asynchronous-solo-leaderboards.md)  
**Scope guardrail:** ADR-0002 remains in force; no live PvP or multiplayer infrastructure.  
**Branch:** `docs/product-foundation`  
**PR:** [#1](https://github.com/sixtoast/UTetris/pull/1)  
**Project-state commit:** `f72d3b35eec2dfa342b0cae63998f9263b6bfa22`

### Rationale
- Adds a meaningful competitive goal without live matches, matchmaking, lobbies or realtime opponent state.
- Preserves personal bests and learning as the primary feedback loop.
- Global comparison is only fair when runs share compatible mode, ruleset/version, scoring definition and material settings.
- Ranked scores must be independently reproducible from canonical replay/action data; a client-submitted score is not trusted.

### Product and integrity guardrails
- Public ranking is opt-in and uses a user-chosen display handle.
- Never expose private account data or precise location.
- Offline results remain local until successfully validated online.
- Use transparent per-mode metrics and published tie-break rules; do not invent one opaque universal rating.
- Suspicious scores can be flagged for review; weak heuristics alone must not cause automatic bans.
- Ranked launch is gated on replay validation, privacy controls and basic abuse handling. It must not delay the first playable solo mode.

### Files updated
- `docs/DECISIONS/ADR-0003-asynchronous-solo-leaderboards.md` (new)
- `docs/PRODUCT_REQUIREMENTS.md`
- `docs/PROJECT_STATE.md`
- `docs/TASKS.md` (UT-009 added)
- `docs/ROADMAP.md`
- `README.md`
- `docs/SESSION_LOG.md`
- PR #1 description updated to match the accepted scope and decisions.

### Next action
Continue Stage 0 work on UT-001 and UT-002. Specify exact mode/ruleset mechanics and deterministic replay before building the first engine spike; treat ranked leaderboard implementation as a later Stage 3 capability.

---

## 2026-12-19 — Solo-mode research checkpoint

**Task:** UT-001 / UT-002  
**Owner scope:** Single-player website only; multiplayer remains excluded by ADR-0002.  
**Project-state commit:** `7615b7cc54b6e3cef1c3cb7b2e713cd8c97407a1`

### Research findings
- TETR.IO's official website currently documents solo 40 Lines, Blitz, Zen and Custom modes. The official site describes 40 Lines as clearing 40 lines as quickly as possible and Blitz as a two-minute score challenge. Source: https://tetr.io/
- Jstris's official guide identifies itself as v1.40.1 and documents solo Sprint, Cheese Race, Ultra, Survival, Maps and 20TSD. It also describes replay generation for completed modes. Source: https://jstris.jezevec10.com/guide
- Jstris's About page describes 20/40/100/1000-line Sprint variants, Cheese Race, Ultra, Survival, Maps and 20TSD. Source: https://jstris.jezevec10.com/about
- These sources support the existence and variety of solo mode patterns; they do not provide a complete compatible rules specification for UTetris.

### Proposal recorded
A **40-line Sprint-style solo mode** is proposed as the first engine-spike target because its objective is clear and does not require attack, garbage, matchmaking or real-time opponent state. This is not yet an accepted ruleset. The exact randomiser, rotation, gravity, lock, hold, scoring, input and start/end semantics must be specified and versioned.

### Files updated
- `docs/RESEARCH_REGISTER.md`: primary-source solo-mode evidence.
- `docs/TASKS.md`: UT-002 now records 40-line Sprint as a proposal and lists ruleset work.
- `docs/PROJECT_STATE.md`: records the proposal and next steps.

### Next action
Review whether 40-line Sprint is the correct first solo mode, then define the precise ruleset contract and golden test vectors. Do not add multiplayer systems or features.

---

## 2026-12-19 — Single-player scope checkpoint

**Owner instruction:** Do not add multiplayer to the website; do not continue work in that area.  
**Decision:** [ADR-0002 — Single-player website scope](DECISIONS/ADR-0002-single-player-website-scope.md)  
**Task:** UT-001 — Technical architecture evaluation  
**Branch:** `docs/product-foundation`  
**PR:** [#1](https://github.com/sixtoast/UTetris/pull/1)  
**Project-state commit:** `62411597cecdd58fd3478753342c710a7797856d`

### Scope
Website competition means solo modes, drills, puzzles, personal bests, replay analysis, score validation, asynchronous leaderboards and time-limited solo challenges. Live PvP, matchmaking, lobbies, real-time match sessions and multiplayer tournaments are out of scope. Do not research, design, implement or provision multiplayer infrastructure unless the owner explicitly changes this decision.

Optional solo bot practice may be considered later; it is not a current implementation priority.

### Work saved
- Updated README, product requirements and stakeholder brief to use solo-competition language.
- Replaced the architecture diagram, boundaries, data model, API examples and test plan with a single-player model.
- Removed realtime match-room and multiplayer provider research from the architecture evaluation.
- Revised the roadmap to focus on solo play, replay analysis, score validation, asynchronous leaderboards, optional solo bots and learning-content sharing.
- Updated the research register, task backlog and project state.
- Added accepted ADR-0002 and linked it from README.

### Next pickup
1. Confirm available Mac/iPhone hardware and minimum iOS target.
2. Continue UT-001 only for client/game technology, solo score validation, persistence and replay storage.
3. Define UT-002's exact solo ruleset/mode and conformance tests.
4. Design the deterministic-core/replay spike.
5. Do not reintroduce multiplayer without a new explicit owner instruction.

### Historical note
Earlier session-log entries and ADR-0001 contain the original multiplayer-oriented product proposal. ADR-0002 supersedes that portion of the scope for the website. Those old entries are retained as historical records, not active requirements.

---

## 2026-12-19 — Website scope narrowed to single-player

**Owner direction:** Do not add multiplayer to the website. Do not spend time on multiplayer architecture or implementation.  
**Task:** UT-001 — Technical architecture evaluation  
**Branch:** `docs/product-foundation`  
**PR:** [#1](https://github.com/sixtoast/UTetris/pull/1)

### Scope decision
The website is a single-player product. In-scope competition means solo modes, drills, puzzles, personal bests, replay analysis, score validation and asynchronous leaderboards. Live PvP, matchmaking, lobbies, real-time match sessions and multiplayer tournaments are out of scope unless the owner explicitly changes the decision.

This instruction does not require removing solo bots from consideration. Optional solo bot practice may be evaluated later, but it is not a current implementation priority.

### Work completed
- Updated README, product requirements and stakeholder brief to define solo competition.
- Replaced the architecture diagram and system boundaries with a single-player model.
- Removed realtime match infrastructure from the architecture evaluation; retained backend research only for accounts, content, progress, scores and replay storage.
- Revised roadmap to remove multiplayer/matchmaking/tournament stages.
- Updated project state and task backlog.
- Added ADR-0002 to make this scope decision durable.

### Active work
UT-001 remains active, but its scope is now limited to the web + native iPhone client, deterministic solo game core, persistence, score validation, replay analysis and measured South African hosting options.

### Next steps
1. Check all project docs for leftover multiplayer assumptions and label any historical references as out of scope.
2. Continue UT-001 only on relevant single-player architecture questions.
3. Define UT-002's exact solo ruleset/mode and conformance tests.
4. Do not research, design, build or provision multiplayer services unless the owner explicitly reopens that scope.

---

## 2026-12-19 — Continuity records and first architecture research pass

**Task:** UT-001 — Technical architecture evaluation  
**Branch:** `docs/product-foundation`  
**PR:** [#1](https://github.com/sixtoast/UTetris/pull/1)

### Work completed
- Added `PROJECT_STATE.md`, `TASKS.md`, `SESSION_LOG.md` and `CONTINUITY_PROTOCOL.md`.
- Linked the continuity records from README.
- Corrected the research register: a prior Deep Research job is unverified because no retrievable task ID/result is available.
- Added `ARCHITECTURE_EVALUATION.md` with an initial official-source comparison of TypeScript/Expo, Rust/WASM, Godot, Unity, Supabase, Cloudflare Workers/Durable Objects/R2, Firebase and iOS distribution constraints.
- Added the evidence snapshot to `RESEARCH_REGISTER.md`.
- Recorded the provisional prototype candidate: TypeScript shared core + React web + React Native/Expo iPhone, with platform-specific presentation/input. This is **not an accepted final stack**.

### Findings worth carrying forward
- The shared simulation does not require a single UI/rendering framework.
- Supabase free projects pause after inactivity; Cloudflare free quotas are finite; free tiers are not production guarantees.
- Apple's Developer Program membership is US$99/year for TestFlight/App Store distribution; free-account on-device testing is available.
- Godot iOS export requires macOS + Xcode.
- South African cloud region presence is documented, but real latency and routing must be measured.

### Remaining work
- Verify exact native build constraints and available test hardware.
- Compare board-rendering/input technologies and benchmark TypeScript against one serious alternative.
- Fix a specific ruleset/mode for the spike (UT-002).
- Complete the solo authoritative score-validation design and operational cost assessment.
- Do not create an architecture ADR until prototype evidence and owner review.

### Recovery
Read `docs/PROJECT_STATE.md`, `docs/TASKS.md`, `docs/CONTINUITY_PROTOCOL.md` and `docs/ARCHITECTURE_EVALUATION.md`. Inspect the live PR and branch SHA before continuing.

---

## 2026-12-19 — Continuity protocol established

**Working branch:** `docs/product-foundation`  
**PR:** [#1](https://github.com/sixtoast/UTetris/pull/1)  
**Pre-checkpoint branch head inspected:** `49b661b57c323dc454571c5aa9f38aa63d096740`

### Work performed
- Re-inspected the repository tree, architecture, roadmap, research register and README.
- Confirmed PR #1 is open, draft and unmerged; GitHub reported it as mergeable.
- Confirmed `docs/DECISIONS/ADR-0001-product-direction.md` already exists.
- Established a persistent project state, task backlog and session handover log.
- Identified that the research register's statement about a Deep Research task being started cannot be independently verified from the currently available tools/context; it must not be treated as an active job without a task ID and returned result.

### Current active task
**UT-001 — Technical architecture evaluation.**

### Decisions made in this session
- GitHub is the canonical durable source of truth.
- Every substantial handover must include the exact branch and commit SHA.
- Work is committed incrementally; no relying on a final context dump.
- Existing PR #1 remains unmerged unless the owner explicitly instructs otherwise.
- No paid service or subscription may be activated without explicit approval.

### Next session pickup
1. Read `docs/PROJECT_STATE.md`, `docs/TASKS.md` and this log.
2. Inspect the live PR and branch SHA.
3. Continue UT-001 with current primary-source research and a weighted evaluation.
4. Record all findings in the research register and architecture evaluation before proposing ADR changes.

### Handover quality
This entry is a durable checkpoint. Update its commit reference after the continuity files have been committed.

## 2026-12-20 — Lock, line-clear and hidden-row fixture checkpoint

**Repository:** https://github.com/sixtoast/UTetris  
**Branch:** `docs/product-foundation`  
**PR:** [#1](https://github.com/sixtoast/UTetris/pull/1) — open, draft, unmerged.

### Work completed
- Added `docs/fixtures/spawn-boundary-sprint40-v0.1.json`: four defensive out-of-bounds I-piece placement cases. These deliberately altered origins are not canonical gameplay spawns; all seven canonical origins remain frozen in the ruleset.
- Added `docs/fixtures/hidden-row-topout-sprint40-v0.1.json`: one case where a locked hidden-row mino survives and causes top-out, and one where a simultaneous visible-row clear shifts that mino into the visible field before the top-out check.
- Added `docs/fixtures/line-clear-sprint40-v0.1.json`: no clear, one through four simultaneous lines, exact completion at 40, and overclear from 39 to 43.
- Added `docs/fixtures/lock-delay-sprint40-v0.1.json`: initial grounded expiry, 15 allowed resets and a non-resetting sixteenth move, failed movement, and ledge departure/re-grounding.
- Clarified the ruleset's lock timer semantics: initial contact, reset and re-grounding ticks set elapsed grounded time to zero and are not counted; 120 subsequent grounded ticks expire the timer. At the reset cap, a successful grounded move no longer resets and its tick counts normally.
- Updated the conformance plan, task backlog and project state.

### Structural checks performed
- Independently counted occupied cells per row in all seven line-clear fixtures; actual full rows match each declared clear set. Added expected post-clear cell coordinates and independently checked all seven row-collapse outputs.
- Verified the hidden-row test's target row contains all ten cells before clear and that its remaining hidden mino shifts from y=19 to y=20 after the clear.
- Verified all four spawn-boundary diagnostics contain at least one out-of-bounds mino.
- Inspected the lock fixture sequence: it includes 15 reset events and a sixteenth eligible move after the cap.
- These are structural checks of fixture definitions, **not** execution against a simulation engine. No gameplay implementation exists yet; no engine, browser or iPhone tests were run.

### Remaining UT-002 work
1. Add stack-obstruction SRS cases, hold sequences and DAS/ARR boundary fixtures.
2. Build deterministic top-out and complete 40-line replay fixtures after the replay event contract is settled.
3. Implement the engine only after the remaining contract/fixtures are reviewed, then execute unit, property and replay tests.
4. Benchmark 240 Hz simulation and input latency on browser and actual iPhone hardware.
5. Continue UT-001 architecture evaluation in parallel; no paid service or deployment has been activated.

## 2026-12-20 — Hold, input-repeat and stack-SRS fixture checkpoint

**Repository:** https://github.com/sixtoast/UTetris  
**Branch:** `docs/product-foundation`  
**PR:** [#1](https://github.com/sixtoast/UTetris/pull/1) — open, draft, unmerged.

### Work completed
- Added `docs/fixtures/srs-stack-sprint40-v0.1.json`: 46 stack-obstruction cases across the six rotating pieces and eight transitions. Each case blocks kick candidates 0 and 1 while leaving candidate 2 clear, forcing the expected kick selection.
- Two T-piece transitions (2>R and 2>L) are omitted from the stack-only fixture: no locked-cell blocker can invalidate their earlier candidates without also overlapping the initial active piece or target candidate. Wall/ceiling/floor cases remain in the separate boundary fixture.
- Added `docs/fixtures/hold-sprint40-v0.1.json`: empty hold, occupied swap, second-hold rejection, re-enabling after lock/spawn, and spawn-collision top-out.
- Added `docs/fixtures/das-arr-sprint40-v0.1.json`: immediate movement, first repeat at t+40, ARR every 8 ticks, key-up cancellation on a repeat deadline, most-recent-direction priority/fallback with fresh DAS, and same-tick hard-drop input rejection.
- Clarified the ruleset's exact DAS/ARR scheduling and release ordering.
- Updated conformance test IDs CF-044 through CF-050, task backlog and project state.

### Structural checks performed
- Verified all 46 SRS stack cases have no blocker overlapping the initial active piece or target candidate; every blocker set intersects both earlier candidate masks, forcing candidate index 2.
- Verified the hold-spawn collision cell overlaps the recalled L-piece's canonical spawn mask.
- Reviewed the DAS fallback schedule: after right is released at tick 20, the still-held left direction's fresh DAS expires at tick 60, followed by ARR at tick 68.
- These are structural fixture checks only. No engine implementation exists; no simulation, browser or iPhone tests were run.

### Remaining work
1. Settle the canonical replay event/serialization contract under UT-003, then define deterministic complete 40-line and top-out replays.
2. Finish UT-001 architecture evaluation and evidence-backed stack recommendation.
3. Implement the deterministic engine and run the full conformance suite.
4. Benchmark 240 Hz simulation/input latency on browser and actual iPhone hardware.
5. Continue preserving all original media; no assets were modified and no deployment or paid service was activated.

## 2026-12-20 — Canonical replay contract draft

**Repository:** https://github.com/sixtoast/UTetris  
**Branch:** `docs/product-foundation`  
**PR:** [#1](https://github.com/sixtoast/UTetris/pull/1) — open, draft, unmerged.

### Work completed
- Added `docs/REPLAY_EVENT_CONTRACT_V0_1.md`, a first draft of the canonical replay envelope and input event model.
- Defined replay version/ruleset/randomiser/build metadata, four-word seed representation, event tick and global sequence ordering, held-control key-down/up events, and discrete press events.
- Defined that DAS/ARR, soft drop, gravity, lock, queue, clears and terminal state are derived by the deterministic simulation; they are not duplicated as recorded inputs.
- Settled the elapsed-time convention: event ticks are zero-based, each processed tick adds one elapsed tick, and completion during tick N records N+1 elapsed ticks. Updated the ruleset and replay contract consistently.
- Clarified hard-drop same-tick behaviour: later key-down/press gameplay inputs are ignored, but later key-up events still clear held state without moving a piece. Added a matching fixture case.
- Added conformance checks CF-051 through CF-053 and moved UT-003 to In progress in the task backlog.

### Review/validation limits
- Reviewed the replay contract against the ruleset's input event ordering and current DAS/ARR fixtures.
- This is a specification draft, not an implemented parser or replay engine. No replay has been executed; no complete 40-line or top-out replay golden fixture is claimed.
- Integrity signatures, canonical hashing, compression, storage, retention, access control and upload limits remain UT-004/security design work.
- The final replay result remains untrusted until independently recomputed by a future authoritative validator.

### Next
1. Review the event contract for edge cases around soft-drop held timing, key-state transitions and terminal ticks.
2. Define a small independently hand-calculated event trace fixture before attempting a full run.
3. Continue UT-001 architecture evaluation, then implement the deterministic engine once contract review is sufficiently complete.

## 2026-12-20 — Soft-drop timing contract and fixtures

### Work completed
- Added `docs/fixtures/soft-drop-sprint40-v0.1.json` with five scenarios: first step at key-down + 12, 12-tick repeats, release cancellation, fresh interval after re-press, normal-gravity accumulator pause/resume, and blocked soft-drop behaviour while grounded.
- Clarified the ruleset: normal-gravity accumulation pauses (does not reset) while soft drop is held; first soft-drop movement is due 12 ticks after key-down; key-up is processed before a due step; re-press starts a fresh interval.
- Updated the replay event contract, conformance inventory (CF-054), task backlog and project state.

### Structural review
- Checked the re-press case: key-down at tick 8 schedules the first soft-drop step at tick 20.
- Checked the normal-gravity pause case: an accumulator at 239 remains paused during soft drop; after key-up at tick 13 it reaches 240 during that tick's gravity phase.
- Checked the grounded blocked-step case: ticks 0 through 12 advance grounded time by 13 ticks without consuming a lock reset.
- No engine exists yet; these are specification and fixture consistency checks, not simulation test results.

## 2026-12-20 — First hand-derived replay transition checkpoint

### Work completed
- Added `docs/fixtures/replay-traces-sprint40-v0.1.json`: seed A's first I piece receives a hard-drop press on tick 0, locks at the floor, and spawns the next O piece.
- The expected checkpoint records one elapsed tick, zero cleared lines, one locked piece, the 40×10 board, O spawn origin, and the next five-piece queue.
- Added conformance case CF-055 and linked the trace from the task backlog/project state.

### Structural validation
- Confirmed seed A's first bag is `IOZJLTS`, so I is active first and O is next.
- Confirmed the hard-dropped I occupies exactly x=3..6 on row 39; the board is 40 rows × 10 cells and contains exactly four locked minos.
- Confirmed the O spawn at (4,18) has four cells and does not overlap the locked I.
- Parsed all six relevant new/updated JSON fixture files and checked declared case counts: soft drop 5, DAS/ARR 6, hold 5, stack-SRS 46 and line clear 7.
- This trace is hand-derived and structurally checked, not executed against an engine. It is a one-tick transition checkpoint, not a completed 40-line replay.


## 2026-12-20 — Horizontal DAS replay checkpoint and merge cadence

### Work completed
- Added `docs/fixtures/replay-horizontal-das-sprint40-v0.1.json`, a second independently hand-derived replay checkpoint using seed A.
- The trace moves the first I piece right immediately at tick 0, applies the first DAS repeat at tick 40, hard-drops at tick 41, and processes the same-tick key-up only to clear held-control state.
- The expected checkpoint contains a 40×10 board with four locked minos at x=5..8 on the floor, one locked piece, 42 elapsed ticks, and the next O piece with the expected queue.
- Added conformance case CF-056 and linked the fixture from the test plan and task backlog.
- Recorded the owner's direction to merge coherent milestones rather than allow a long-lived branch to grow substantially ahead. The current documentation PR should be merged after review/checks; subsequent engine implementation should begin from the updated base in a separate focused branch.

### Structural validation and limits
- Parsed the new fixture as JSON; confirmed 40 rows, ten cells per row, exactly four occupied cells, and three ordered canonical events.
- Independently checked the event schedule: key-down at tick 0 moves I from x=3 to x=4; DAS at tick 40 moves it to x=5; hard drop at tick 41 locks x=5..8.
- The same-tick key-up is sequenced after hard drop and clears the held direction without affecting the newly spawned O.
- No simulation engine exists yet. This is structural and hand-derived fixture validation only, not an executed conformance test.


## 2026-12-20 — First TypeScript simulation-core implementation

**Repository:** https://github.com/sixtoast/UTetris  
**Branch:** `spike/typescript-sim-core` (created from merged `main` at `0a2212ce063ec644924d7b870369cd448d25b263`).

### Work completed
- Added `packages/sim-core/src/randomiser.ts` with the frozen xoshiro128** state transition, strict four-word seed parsing, rejection-based unbiased bounded sampling and Fisher–Yates 7-bag generation.
- Added `packages/sim-core/test/randomiser.test.ts`, loading the committed golden fixture directly.
- Added a dependency-free root `package.json` test command using Node 22's built-in TypeScript type stripping and `node:test`.
- Added a GitHub Actions workflow for the simulation-core test command. Declared the root package as ECMAScript modules and extracted bounded rejection sampling so its rejection path can be tested deterministically.
- Updated the project state, backlog and conformance plan to distinguish implemented randomiser coverage from the still-unimplemented engine.

### Local test results
- Executed `node --experimental-strip-types --test packages/sim-core/test/*.test.ts` on Node v22.16.0.
- **10 tests passed, 0 failed**, covering the randomiser version, three fixed PRNG streams, thirty ten-bag sequences, seven unique pieces per bag, malformed/all-zero seeds, invalid bounds and an explicit rejected-draw retry.
- This is a real local execution of the TypeScript test files against the golden vectors, not merely a structural check.

### CI status and limits
- The first GitHub Actions run was created and ended in failure with no runner assigned and no job steps reported. Its logs were not retrievable through the available GitHub response. No successful remote CI run is claimed; diagnose runner/workflow availability before relying on it.
- No board, movement, rotation, gravity, lock, line-clear, top-out, replay execution or UI has been implemented.
- No architecture final decision, paid service, deployment or media modification has occurred.

### Branch and merge cadence
- PR #1 was squash-merged into `main` as the documentation/product-foundation milestone.
- This new spike starts from the merged base and is intentionally limited to the first deterministic core component. Open a focused PR after resolving the CI failure and reviewing the implementation; merge it before expanding into the full tick engine.


## 2026-12-20 — Simulation-core milestone PR opened

- Opened [PR #2](https://github.com/sixtoast/UTetris/pull/2), targeting `main`, for the first deterministic TypeScript randomiser component.
- The branch is 15 commits ahead of `main`, with eight changed files; this is intentionally a narrow milestone, not the full game engine.
- PR remains draft because the GitHub Actions run failed before a runner was assigned. Local `npm test` passes all 10 tests on Node v22.16.0.
- Merge is deferred until the CI/runner issue is understood or a suitable reproducible check is available. The branch must not grow into the tick engine while this PR is pending; continue specification/CI investigation or open a separate branch only after this milestone is resolved.


## 2026-12-20 — Board and piece geometry implementation

**Repository:** https://github.com/sixtoast/UTetris  
**Branch:** `engine/board-collision`, created from updated `main` after PR #2 was squash-merged at `ecee1299d55f5518796bc62981614f524c26e50d`.

### Work completed
- Added `packages/sim-core/src/pieces.ts` with all seven frozen tetromino masks, four orientation masks per piece, canonical spawn origins and cell enumeration.
- Added `packages/sim-core/src/board.ts` with the 10×40 Uint8Array board, collision detection, integer movement, hard-drop landing and immutable board-copy locking.
- Added `packages/sim-core/test/board.test.ts` covering board dimensions, exact parity with all fixture rotation masks, all seven legal spawns, left/right walls, stack collision, ceiling bounds, hard drop and locking.
- Updated the task backlog and conformance plan to distinguish implemented primitives from the unimplemented full simulation.

### Local validation
- Executed `npm test` locally on Node v22.16.0.
- **19 tests passed, 0 failed** (9 board/piece tests and 10 randomiser tests).
- Confirmed a clear-board I hard drop lands at origin y=38 and locks four cells at x=3..6 on row 39.
- Confirmed a locked stack prevents the I from descending into an occupied row and that the source board remains unchanged by lock operations.
- Confirmed all seven spawn states are legal on an empty board and each orientation mask contains exactly four minos.

### Limits
- The implementation does not yet include rotation application/SRS kicks, gravity, soft drop, DAS/ARR, lock delay, line clearing, hold, top-out, run completion or replay execution.
- GitHub Actions runner availability remains unresolved; local tests are the only confirmed execution evidence for this checkpoint.
- No UI, backend, deployment, paid service or media changes.

### Merge cadence
- PR #1 and PR #2 were squash-merged as separate milestones.
- Keep this board/piece milestone isolated and merge it before beginning the tick-loop/state-machine milestone.


## 2026-12-20 — SRS rotation implementation and fixture validation

**Repository:** https://github.com/sixtoast/UTetris  
**Branch:** `engine/srs-rotation`, created from updated `main` after PR #3 was squash-merged at `e75368780a211c423f6b268729b5972be9ca070c`.

### Work completed
- Added `packages/sim-core/src/rotation.ts` with the exact JLSTZ and I kick tables, 90-degree clockwise/counter-clockwise transitions, first-legal-kick selection and the O-piece no-op.
- Added `packages/sim-core/test/rotation.test.ts`, which loads the three SRS fixture files and tests table parity, all kick scenarios, all boundary scenarios, all stack-obstruction scenarios and O rotation.
- Updated project state, task backlog and conformance documentation.

### Validation
- Executed an in-memory JavaScript validation harness against the exact committed rotation source and fixture data fetched from the repository.
- Checked all 16 transition tables against the canonical fixture.
- Executed 144 standard kick scenarios, 48 boundary scenarios and 46 stack-obstruction scenarios: **238 scenarios, zero mismatches**.
- This harness verified kick indices and, for stack fixtures, final piece origins. It is not a Node execution of the committed `rotation.test.ts` file.
- The previously executed local Node suite remains 19 passed, 0 failed for randomiser and board/piece primitives.

### Limits
- GitHub Actions continues to fail before assigning a runner; the committed Node SRS test file has not yet been executed by the workflow.
- No gravity, soft drop, DAS/ARR, lock delay, hold, line clears, top-out, run completion, replay execution or UI has been implemented.
- No paid service, deployment or media changes.

### Merge cadence
- PRs #1, #2 and #3 have been squash-merged as separate milestones.
- Keep SRS work isolated and merge it before the tick-loop/state-machine milestone.


## 2026-12-20 — SRS rotation PR opened

- Opened [PR #4](https://github.com/sixtoast/UTetris/pull/4) targeting `main`.
- The branch contains the SRS implementation, fixture-driven Node test file and continuity updates. It is intentionally limited to the rotation milestone.
- PR remains draft because GitHub Actions runners have not been assigned on recent runs. The 238-scenario in-memory validation is documented; the new Node test file has not yet been executed.
- Do not expand this branch into gravity/tick-loop work. Merge the SRS milestone after the test/runner limitation is addressed or the local validation route is accepted, then start the next milestone from updated `main`.


## 2026-12-20 — SRS local smoke execution

- Reconstructed the committed SRS module in a local Node 22.16.0 test harness and ran five representative smoke cases: basic clockwise rotation, first-kick selection, all-five-fail rejection, floor-boundary kick selection and O-piece no-op.
- The full local npm suite then reported **24 passed, 0 failed**: the earlier 19 randomiser/board tests plus these five SRS smoke cases.
- Separately, the in-memory repository-backed harness checked all 238 committed SRS fixture scenarios using the exact kick-table objects parsed from the committed `rotation.ts` source and the fixture masks. All 238 matched expected kick indices; stack scenarios also matched expected final origins.
- This does not mean the committed `rotation.test.ts` fixture-driven Node file was executed; that file remains pending a working remote runner or a local fixture checkout.


## 2026-12-20 — Gravity and soft-drop timing implementation

**Repository:** https://github.com/sixtoast/UTetris  
**Branch:** `engine/drop-timing`, created from updated `main` after PR #4 was squash-merged at `5f84ce9a6b9feb0615ba236729dea5140e729c7b1`.

### Work completed
- Added `packages/sim-core/src/drop-timing.ts` with integer tick-driven normal gravity and soft-drop scheduling.
- Soft-drop key-down schedules its first step at t+12; repeated steps occur every 12 ticks; key-up cancels a due step and re-press begins a fresh interval.
- Normal gravity pauses while soft drop is held and resumes from its previous accumulator after release.
- Blocked soft-drop attempts leave the piece unchanged and do not alter lock-delay state.
- Added an explicit blocked-normal-gravity policy: retain the due accumulator at 239 ticks and retry next tick; after support clears, movement occurs immediately. Added `docs/fixtures/gravity-sprint40-v0.1.json`.
- Added fixture-driven soft-drop and gravity tests; corrected the blocked-soft-drop test to start with a genuinely grounded I piece and to preserve the fixture's lock timer/reset counts.

### Local validation
- Executed `npm test` locally on Node v22.16.0 using the working checkout reconstruction.
- **31 passed, 0 failed**, including all five soft-drop scenarios, a 240-tick gravity step and blocked-gravity retry after support clears.
- Existing randomiser, board/piece and five SRS smoke tests also passed in the same run.

### Limits
- The new test file was run against the locally reconstructed fixture file, not through GitHub Actions. The remote runner issue remains unresolved.
- Drop timing is a pure phase helper, not yet integrated into a complete simulation tick loop. Same-tick input, DAS/ARR, lock-delay, hold, line-clear, top-out, completion and replay transitions remain outstanding.
- No UI, backend, paid service, deployment or media changes.

### Merge cadence
- PRs #1–#4 were squash-merged as separate milestones.
- Keep drop timing isolated and merge it before the lock/line-clear/tick-state-machine milestone.


## 2026-12-20 — Gravity and soft-drop PR opened

- Opened [PR #5](https://github.com/sixtoast/UTetris/pull/5), targeting `main`, for the pure gravity/soft-drop timing phase and its fixture.
- The branch is intentionally limited to timing primitives and documentation; no full tick orchestrator or gameplay loop is included.
- Local Node v22.16.0 run: 31 passed, 0 failed using the working checkout reconstruction.
- PR remains draft pending the same GitHub Actions runner issue; remote CI is not green. Do not expand this branch into lock delay or line-clear orchestration.


## 2026-12-20 — Lock-delay state implementation

**Repository:** https://github.com/sixtoast/UTetris  
**Branch:** `engine/lock-delay`, created from updated `main` after PR #5 was squash-merged at `df61f4623d3e6965477123ae8fe38a949e219868`.

### Work completed
- Added `packages/sim-core/src/lock-delay.ts` with 120-tick grounded lock timing, 15-reset cap, successful grounded-to-grounded action resets, failed-action neutrality, ledge departure suspension and re-grounding start.
- Reset and re-grounding ticks set elapsed grounded ticks to zero and are not counted.
- Added a guard so a no-op rotation/action cannot consume a reset, and only same-piece movement/rotation state changes are eligible.
- Added fixture-driven tests for the four lock-delay scenario groups plus invalid states and no-op reset neutrality.
- Updated project state, task backlog and conformance plan.

### Local validation
- Executed `npm test` locally on Node v22.16.0 using the working checkout reconstruction.
- **38 passed, 0 failed** across randomiser, board/piece, gravity/soft-drop, SRS smoke and lock-delay tests.
- The lock-delay tests exercise the 120-tick expiry, all 15 allowed resets, the 16th non-reset, failed movement, off-ledge suspension and re-grounding.
- The fixture-driven lock-delay test file was run against a locally reconstructed fixture matching the committed four scenario groups; GitHub Actions remains unavailable before runner assignment.

### Limits
- Lock-delay is a pure domain phase and is not yet orchestrated with movement, gravity, hard-drop, lock/clear/spawn in one canonical tick function.
- No line-clear engine, hold, top-out resolution, 40-line completion, replay execution, UI, backend or deployment.
- No paid service or media changes.

### Merge cadence
- PRs #1–#5 were squash-merged as separate milestones.
- Keep lock-delay isolated and merge it before the line-clear/hold/tick-orchestrator milestone.


## 2026-12-20 — Lock-delay PR opened

- Opened [PR #6](https://github.com/sixtoast/UTetris/pull/6), targeting `main`, for grounded lock-delay/reset state and fixture-driven tests.
- Branch is 8 commits ahead of `main`, with six changed files; scope is limited to lock-delay primitives and documentation.
- Local Node v22.16.0 reconstruction: 38 passed, 0 failed.
- PR remains draft while GitHub Actions runner availability is unresolved. Do not expand this branch into line-clear/hold or the complete tick orchestrator.


---

## 2026-12-20 — CI allowance and branch/recovery audit

**Repository:** https://github.com/sixtoast/UTetris  
**Base SHA inspected:** `2022543df26aec06d61c039878da8626fc5dedb9`  
**Working branch:** `docs/recovery-ci-budget`  
**PR:** [#7 — CI outage and recovery workflow](https://github.com/sixtoast/UTetris/pull/7).

### Owner constraints confirmed
- GitHub Actions hosted-runner allowance is exhausted.
- The owner has no computer available for local Node execution or a self-hosted runner.
- The repository should remain private. No paid CI, paid services or public exposure is authorised by this checkpoint.
- No user-side setup is required to continue documentation and source-review work.

### Live GitHub audit
- PRs #1–#6 are all closed and merged; PR #6 merged as the current `main` head at `2022543df26aec06d61c039878da8626fc5dedb9`.
- The merged main branch contains `rotation.ts`, `drop-timing.ts`, `lock-delay.ts` and the existing board/piece/randomiser implementation.
- Historical topic branches remain visible. Their ahead/behind counts reflect their original commit history versus squash-merged main, not necessarily missing work:
  - `engine/board-collision`: 9 ahead / 4 behind; changes are board/piece files and historical docs.
  - `engine/drop-timing`: 13 ahead / 2 behind; changes are gravity/soft-drop code, fixture and historical docs.
  - `engine/lock-delay`: 10 ahead / 1 behind; changes are lock-delay code/tests and historical docs.
  - `engine/srs-rotation`: 13 ahead / 3 behind; changes are SRS code/tests and historical docs.
  - `docs/product-foundation`: 166 ahead / 6 behind; contains the original documentation/media foundation and historical pre-squash history.
  - `spike/typescript-sim-core`: 17 ahead / 5 behind; contains the original randomiser implementation and workflow.
  - `engine/line-clear`: identical to `main`.
- No historical branch was deleted, force-pushed, cherry-picked or rewritten.
- `docs/PROJECT_STATE.md` previously described PR #6 as open/draft; that is stale. This checkpoint corrects the current status and records the latest SHA.

### CI/test evidence boundary
- No test suite was executed during this audit; no local computer/runtime is available to the owner and hosted Actions allowance is exhausted.
- The latest historical evidence remains the PR #6 report of 38 passing local Node tests in a reconstructed working checkout. Do not describe this as a fresh run.
- Static source review confirms the merged implementation files are present on `main`; this is not runtime validation.

### Recovery policy
- GitHub commits are the durable checkpoint; never rely on the chat as the only copy.
- Commit and push each coherent unit; update project state and session log with exact SHA, branch, test evidence, unexecuted checks and next action.
- Keep the repository private and incur no CI costs. Revisit hosted CI only when a no-cost, private-repository option is available or the Actions allowance resets.
- Next engineering task: audit the current merged simulation modules and design a complete tick/state-machine integration contract before adding more engine code.

### Media preservation
- No media paths, names, contents or checksums were changed during this audit.
- All seven original incoming assets remain subject to the preservation rules in `docs/MEDIA_ASSET_REGISTER.md`.


---

## 2026-12-20 — Line-clear milestone reconciled with current main

**Repository:** https://github.com/sixtoast/UTetris  
**Branch:** `engine/line-clear-clean` (created from current `main`).  
**Proposed PR:** #9.

### Implementation reviewed
- `packages/sim-core/src/line-clear.ts` implements immutable lock/clear resolution: lock a legal piece, detect all full rows simultaneously, compact non-full rows towards the floor, insert empty rows at the top and update cumulative line count.
- Completion is `cumulativeLinesAfter >= 40`, retaining overclear (39→43).
- `packages/sim-core/test/line-clear.test.ts` loads the committed seven-case fixture and checks cleared rows, resulting cells, totals, status and input-board immutability.

### Existing validation evidence (historical, not rerun in this session)
- Repository-backed in-memory harness: seven fixture cases, zero mismatches.
- Reconstructed local Node v22.16.0 suite on the original PR branch: 46 passed, 0 failed.
- GitHub Actions is unavailable due to exhausted hosted allowance; no test execution occurred during this session.

### Review boundary
- The helper intentionally does not perform hidden-row top-out or spawn orchestration; those belong in the upcoming full run state machine.
- The previous PR #8 branch had diverged from current main and was reported unmergeable after the recovery checkpoint was merged. This clean branch is based directly on current main and carries forward the reviewed source/test files plus reconciled documentation.
- No source code, fixture or media asset was changed during documentation reconciliation.
- Next: merge this isolated line-clear milestone, then start a focused branch for the canonical deterministic tick/run state machine.


---

## 2026-12-20 — Line-clear merge and simulation integration audit

**Repository:** https://github.com/sixtoast/UTetris  
**Current main after merge:** `4f44467c4e475ae0545e4f9f68c677a40c34bbd9`  
**PR #9:** merged. **PR #8:** closed as superseded; original branch preserved.  
**Working branch:** `engine/tick-state-machine-spec`.

### Line-clear milestone
- Reviewed `line-clear.ts` and its fixture-driven test file; PR #9 merged the helper at `4f44467c4e475ae0545e4f9f68c677a40c34bbd9`.
- Corrected PR #9's validation wording: the previously reported 46-test reconstructed run was not tied to a verified checkout of the exact merged commit, so it is not accepted as proof that the merged line-clear tests pass.
- No current runtime tests or GitHub Actions jobs were run; hosted allowance remains exhausted.

### Source audit
- Confirmed current `packages/sim-core/src` contains randomiser, pieces, board, rotation, drop-timing, lock-delay and line-clear modules.
- Confirmed no run-state orchestrator, queue lifecycle, horizontal DAS/ARR implementation, hold implementation, top-out resolver or replay executor exists.
- Hold and DAS/ARR fixtures are specifications only.
- Reviewed the ruleset and replay contract. Identified two same-tick ambiguities requiring explicit fixture-backed decisions before orchestration: derived DAS/gravity movement after hard-drop press, and held-control/input handling around hold/spawn.

### Design
- Added `docs/SIMULATION_STATE_MACHINE_V0_1.md` with proposed state ownership, one-tick API, canonical tick phases, queue/hold/top-out integration, replay boundary and implementation sequence.
- The document deliberately flags the two ambiguities instead of silently inventing behaviour.
- No source code, fixture JSON or media assets changed in this checkpoint.
- Next: settle the two edge-case rules and add golden fixtures, then implement DAS/ARR and hold helpers before the top-level orchestrator.

### Privacy/cost
- Repository remains private.
- No paid CI, hosted service, deployment or user-side setup.
- No media files were changed.


---

## 2026-12-20 — Live branch audit and same-tick conflict checkpoint

**Base:** `main` at `fb366a1e6be6ec3df5b09d55ca7224fe70ad5c46`.  
**Checkpoint branch:** `docs/recovery-checkpoint-2026-12-20`.

- Re-audited all 13 non-main branches against live main and recorded ahead/behind counts and preservation dispositions in `docs/RECOVERY_CHECKPOINT_2026-12-20.md`.
- Confirmed PRs #1–#7 and #9–#10 merged; PR #8 is superseded; PR #11 remains open.
- Reviewed PR #11's ADR and five-case fixture against the current simulation integration contract and the alternate `docs/same-tick-semantics` branch.
- Found a material conflict: PR #11 makes hold a same-tick cutoff and restarts horizontal DAS; the integration contract/alternate draft process later ordered events against the replacement piece and preserve horizontal scheduler state. Soft-drop replacement timing also differs.
- Added an audit comment to PR #11 (comment ID 7876198901). Did not merge either specification.
- No tests were run. Actions hosted allowance remains exhausted and no local runtime is available. Static inspection only; no test pass claimed.
- No source code, fixtures, media, paid services, deployment or repository visibility changed.
- Next: reconcile ADR-0005 across ruleset/replay/integration docs and fixtures, then implement DAS/ARR and hold helpers in separate small milestones.


---

## 2026-12-20 — Same-tick semantics reconciliation

- Reconciled the competing ADR-0005 proposals on `docs/same-tick-semantics-reconciled`, based on current `main` after PR #13.
- Selected ordered hold semantics consistent with the existing integration design: hold replaces the active piece immediately; later same-tick events and due DAS/ARR target the replacement. Hard drop remains a same-tick cutoff, with key-up cleanup only.
- Horizontal held state and DAS/ARR deadlines persist across hold and ordinary lock/spawn. Soft-drop held state persists but its interval restarts per active piece (T+12 after hold; T+13 after ordinary spawn in phase 5).
- Updated the ruleset, replay contract, simulation integration design, conformance plan, task backlog and five hand-authored fixtures; no source code changed.
- No runtime tests run. The fixtures remain unexecuted because hosted Actions is exhausted and no local runtime is available.
- PR #14 is open for review. PR #11 is the conflicting proposal and should be closed as superseded once PR #14 is accepted.


---

## 2026-12-20 — ADR-0005 merged and competing PRs closed

- Merged PR #14 at `9723c6d11a29aecfc65f8c8152b55fbc74cfc8c0`.
- The accepted v0.1 semantics are in `docs/DECISIONS/ADR-0005-same-tick-input-semantics.md`; ruleset, replay contract and simulation integration plan now agree.
- Added explicit conformance cases CF-044–CF-048 for hard-drop cutoff, ordered hold, due DAS after hold, ordinary lock/spawn carry-over and soft-drop per-piece timing.
- Closed PR #11 and PR #12 as superseded without merging. Their branches were preserved; no history was rewritten or deleted.
- No runtime tests were run. Hosted Actions allowance is exhausted and no local runtime is available. The five fixtures remain hand-authored and not engine-executed.
- No source code, media, deployment, paid services or infrastructure changed.
- Next: implement DAS/ARR and hold helpers as separate, small deterministic modules; then integrate queue/run state and the canonical tick state machine.


---

## 2026-12-20 — Vercel CI evaluation and PR #16 audit

- Inspected the connected Vercel team context: `sixtoast` is on Hobby; UTetris is not currently linked as a Vercel deployment project.
- Checked current Vercel CI documentation and pricing. Vercel CI supports private GitHub repositories without a linked Vercel project, is in public beta, requires Turborepo 2.11.7+ and Vercel CLI 64.3.1+, and has 200 CPU-minutes/month included on Hobby.
- Recommended Vercel CI as the next CI candidate, but did not enable it. The documented enable operation requires the Vercel CLI in a repository clone; no local computer is available and the connected Vercel tools do not expose the repository-enable action. No paid sandbox, plan upgrade or overage was used or authorised.
- Reviewed PR #16's horizontal-repeat scheduler and 13 authored tests statically. Corrected the stale count in `docs/TASKS.md` from 10 to 13 and added a PR comment. All 13 tests remain unexecuted; PR #16 remains draft.
- Audited `engine/das-arr` and `engine/horizontal-repeat`: they are divergent branches with overlapping helper files. Preserve both; use the PR #16 branch as the active candidate and do not merge/delete the duplicate branch without further comparison.
- Confirmed PRs #11 and #12 are closed unmerged; PR #14 is merged. Earlier project-state lines saying PR #11 remained open are historical and superseded.
- No simulation source code or original media changed in this checkpoint. No runtime tests run.


---

## 2026-12-20 — Clean horizontal-repeat review branch

- Compared `engine/horizontal-repeat` against current `main`: 21 commits ahead, one behind due to the later Vercel CI documentation merge. Created `engine/horizontal-repeat-clean` from current main SHA `e68626b572163604369deecc64d468958c4008da` and ported only the horizontal scheduler, its test file, the sixth same-tick fixture case and aligned ADR/ruleset/replay/conformance docs.
- Independently counted `test(` declarations in the test file: **13**, not 14. The earlier count of 14 in an assistant update and PR #16 body was incorrect. This is now corrected in the clean branch task record and will be stated accurately in its PR.
- Parsed the same-tick fixture JSON and confirmed six unique case IDs. This is a structural check, not engine execution.
- No runtime tests run. All 13 tests remain unexecuted. Vercel CI remains not enabled; no sandbox or paid usage was initiated.
- Next: open a focused draft PR from the clean branch, close PR #16 as superseded while preserving its branch, then implement hold lifecycle only after the scheduler is runtime-verified.


---

## 2026-12-20 — Local Node validation of horizontal scheduler

- Rechecked the execution environment and found Node.js v22.16.0 available in the assistant's isolated container. This is not the owner's computer and required no owner setup or spend.
- Recreated the horizontal scheduler source and test file in an isolated harness. Both files matched the exact GitHub blob SHAs on engine/horizontal-repeat-clean byte-for-byte: source b66aced5627c40f6323fd2ab2312bc99e9b7003d, test b84fdab617eda595d468ff044561b3d4b2f920a6.
- Ran npm test with the committed Node 22 test command: **13 passed, 0 failed**.
- The harness included reconstructed fixture JSON with the exact fields read by the tests. Separate checks confirmed DAS=40, ARR=8, six unique same-tick cases and the CF-049 expected values. The fixture copies were not byte-identical full repository files, so this is an isolated helper test, not a full checkout/full-suite result.
- Updated PR #19 validation notes. PR remains draft; full sim-core suite and canonical tick-loop integration remain outstanding.
- PR #16 was closed as superseded by the clean branch; PR #18 was closed as a stale checkpoint. Both branches remain preserved. No branches were deleted.

- Queried Vercel CI invocation history for `sixtoast/UTetris`: no invocations returned. Vercel CI has not been activated; the 13-test result came from the isolated Node container, not Vercel.


---

## 2026-12-20 — Horizontal scheduler milestone merge decision

- Reassessed the merge gate after the isolated Node v22.16.0 run passed all 13 scheduler tests and the exact source/test blob hashes were verified against GitHub.
- The helper is standalone and has no imports into existing runtime modules, so it can be merged as a small, isolated primitive without claiming that the full sim-core suite or canonical tick loop is verified.
- PR #19 is being marked ready and merged as an isolated helper milestone. UT-002 remains in progress; full repository tests, replay execution, and tick-loop integration remain outstanding.
- Vercel CI is inactive (no invocation exists for the repository). No paid service, sandbox, upgrade, overage, or deployment was used.


---

## 2026-12-20 — PR #19 merged: horizontal repeat helper

- Merged PR #19 by squash at `8162fc21baf7a26f54f9e2493f94a2a9421a8513`.
- Added the pure horizontal held-key/DAS/ARR helper, 13 tests, CF-049 fixture case and aligned ADR/ruleset/replay/conformance documentation.
- Validation: isolated Node v22.16.0 `npm test` harness passed 13/13. Scheduler source and test files matched the exact GitHub blob SHAs. Fixture JSON was reconstructed with the exact fields consumed by tests and checked for DAS=40, ARR=8, six unique same-tick cases and CF-049 expected values. This is not a full repository checkout/full-suite run.
- UT-002 remains in progress: queue/run-state, hold lifecycle and canonical tick orchestration are still outstanding. The horizontal helper is not integrated.
- PR #16 and #18 were closed as superseded; their branches remain preserved.
- Vercel CI remains inactive (no invocations); no paid services or deployment were used.


## Branch consolidation note — 2026-12-20

- Consolidated the canonical simulation branch history to one implementation commit directly on the queue PR #22 head `91524c0d8130e8014c7c000eb868bc8a32f81dbc`, preserving the exact tree and all seven changed files.
- The branch head is now `3cf6408613f9851edde4f648d218ca3eb5e0aefd`; PR #23 remains draft and mergeable, with one commit ahead of its base before this documentation-only checkpoint.
- The force-push caused GitHub Actions push run #50555224767. It also failed with `logs_url: null` and `steps: null`; the job record exposes no evidence that any step ran. This reinforces the runner-start blocker, not a test assertion failure.
- No cancellation action is exposed by the connected GitHub integration. Avoid additional source pushes while this runner route remains unavailable.


## 2026-12-20 — Canonical simulation source review continuation

- Re-read the current PR #23 simulation orchestrator, its 13 run-level tests, queue, drop timing, lock delay, horizontal repeat, rotation, board, piece masks and line-clear helpers against the v0.1 ruleset and ADR-0005.
- Static review found no confirmed runtime defect in the reviewed tick ordering or piece-transition timing. This is source inspection only; no runtime, compile, full-suite or replay-conformance result is claimed.
- Clarified the outstanding preview-test issue: the initial queue intentionally has six pending pieces after the first active piece is drawn, while getPreviewPieces() exposes exactly five. The test title says five previews but its current assertion checks the six-piece internal pending queue; it needs an explicit getPreviewPieces() assertion rather than changing queue behaviour.
- The remaining integration coverage gaps are hold-spawn collision, rotation/lock-reset composition, queue refill at the bag boundary, and soft-drop timing through ordinary lock/spawn.
- Live GitHub Actions checks for PR #22 head 91524c0d8130e8014c7c000eb868bc8a32f81dbc (run #50554440576) and PR #23 head 196879a08826d30d99e9c201bee34ab62f1e45e2 (run #50555274762) both report failed jobs with no steps and no log URL. No test execution is evidenced; the precise platform cause remains unconfirmed.
- Rechecked Vercel CI invocations for sixtoast/UTetris on engine/canonical-simulation; none exist. CI is not enabled. No sandbox, paid service, plan upgrade, overage or deployment was used.
- No source, fixture, media or branch history changed. PR #22 and #23 remain draft/unmerged; repository remains private.
- Next gate: obtain an authorised no-cost exact-checkout Node 22 test route. Until then, keep the PRs unmerged and avoid source pushes that would only retrigger the unavailable runner. Once testing is possible, correct the preview assertion and add the four integration scenarios above before replay execution.


---

## 2026-12-20 — CircleCI restored; deterministic queue merged; canonical simulation extended

- Connected CircleCI to the private `sixtoast/UTetris` repository on the Free plan. Updated PR #24's validation record and squash-merged the CI-only bootstrap at `d3f4183e5b6b4af4efcf2a765889f2de6056d407`. The bootstrap commit's CircleCI status is green.
- Added the same CircleCI config to the active engine branches so each exact branch checkout can run the repository's `npm test` command.
- PR #22's deterministic queue passed the full CircleCI job on branch commit `cd126ca6a1e6bdd44b0054a0873d34d218d555db` and was squash-merged to main at `6b675168c77689c2a5e2fef102aea9635232a90a`.
- PR #23's first canonical simulation commit `21dda2511d67a7dfd0830a517006b6de09aea5de` passed the full CircleCI job. This is the first full repository test execution for the canonical simulation branch; it is not a replay-conformance or complete ruleset certification result.
- Corrected the preview assertion and added four integration scenarios: hold-spawn collision, grounded rotation plus lock reset, seven-bag boundary refill, and soft-drop timing across ordinary lock/spawn. The updated branch requires a fresh CI run.
- PR #23 remains draft pending that run and final review. PR #20 remains a standalone hold helper and is not imported by the canonical orchestrator.
- No deployment, paid service, overage, public visibility change, media modification or branch deletion. Vercel remains the intended deployment target only after a playable app exists.


---

## 2026-12-20 — Expanded simulation test failure review

- CircleCI status for canonical simulation commit `0f7c54feed3edff6dc752b3d1f1513a425da3649` is failure. GitHub's status description is only “Job failed”; CircleCI logs are inaccessible through the connected tools, so the exact assertion and root cause are not confirmed.
- Static review found a likely faulty setup in the new rotation/lock-reset integration test: a T piece at y=37 is not grounded. Corrected the fixture position to y=38, where it begins grounded and the clockwise rotation must use a floor kick while remaining grounded.
- No engine defect is claimed from this review. A fresh CircleCI run on the corrected commit is required before merge.


## 2026-12-20 — CircleCI verification and clean canonical branch

- CircleCI is connected to the private repository on the Free plan. Bootstrap PR #24 merged at `d3f4183e5b6b4af4efcf2a765889f2de6056d407`.
- Deterministic queue PR #22 merged at `6b675168c77689c2a5e2fef102aea9635232a90a`; the full `npm test` job passed on `cd126ca6a1e6bdd44b0054a0873d34d218d555db`.
- Canonical simulation's initial commit `21dda2511d67a7dfd0830a517006b6de09aea5de` passed full `npm test`. An expanded test commit failed; detailed logs were unavailable. Static review corrected the grounded-rotation setup from y=37 to y=38.
- Corrected canonical simulation commit `d52cf9eba68acb924feed1e7d9bf6ba4b91c3a5a` passed CircleCI.
- The clean review branch is based directly on main and excludes queue code/configuration already merged separately.
- Replay execution, independent full-run/top-out golden traces, broader fixture conformance, browser UI and native iPhone client remain outstanding.
- No paid CI, overage, public repository change, deployment or media mutation was used.


---

## 2026-12-20 — Initial deterministic replay executor

- Added `duration_ticks` to the v0.1 replay envelope to make partial local captures deterministic and bound every event tick. Expected terminal results must report the same elapsed tick count.
- Added caller-supplied exact simulation build ID and maximum duration policy; the executor does not invent a global duration limit.
- Implemented `packages/sim-core/src/replay.ts`: strict envelope, version, seed, event, metadata and expected-result validation; bounded deterministic execution; final-board/result comparison.
- Updated the canonical simulation to reject same-tick external events after a terminal hold-spawn collision.
- Added replay executor and same-tick terminal-event tests. CircleCI full repository `npm test` passed on `449624f159a42503568c50d242aa0d2223026506`.
- Full terminal golden traces, independently authored final-board expectations, server ranked-submission integration and storage/integrity controls remain outstanding.


## 2026-12-20 — First browser Sprint client implementation

**Repository:** https://github.com/sixtoast/UTetris  
**Branch:** `web/first-playable-sprint`  
**Base:** `6bd3d846569df3f0f9672b27fb6d62f06c501cfc`  
**Scope:** first local browser client; no backend, paid service or deployment.

### Verified starting point
- PR #25 (canonical simulation) is merged; its exact head passed CircleCI full-repository `npm test`.
- Main then advanced with the bounded deterministic replay executor commit `6bd3d846569df3f0f9672b27fb6d62f06c501cfc`; its exact `ci/circleci: test` status is green.
- PRs #20 and #23 are closed, unmerged and superseded; no open PRs existed at the start of this slice.
- The repository had no browser client, framework or package dependencies.

### Implementation
- Add a Vite-powered vanilla TypeScript browser surface using the existing simulation modules directly; no second game engine and no React dependency in this first spike.
- Use fixed 240 Hz integer simulation ticks; requestAnimationFrame is presentation-only.
- Add board/ghost rendering, hold, five previews, timer, 40-line progress, session metrics, local personal best, keyboard and touch input, pause/restart and terminal overlays.
- Use the existing user-supplied icon, hero and grid-texture assets by reference; do not modify original files.
- Pin Vite to an exact version and extend CircleCI to run the full core suite plus the browser production build.

### Validation and limitations
- Pending exact branch CircleCI result. Do not claim the app builds or plays correctly until the exact commit is green and browser/device interaction testing is completed.
- No npm lockfile is yet committed; dependency reproducibility needs a lockfile before production release.
- No Vercel deployment, backend, accounts, online score submission, replay UI or native iPhone client is included.

### Next actions
1. Run CircleCI on the exact browser branch commit and fix any install, test or build failures.
2. Review the rendered client in a real browser; verify input event sequencing, touch release/cancel, pause/resume, terminal result and personal-best persistence.
3. Add a lockfile and browser-level automated tests before treating the client as release-ready.
4. Continue engine conformance/replay golden traces and architecture evaluation in focused follow-up PRs.


## 2026-12-20 — Browser client CI verification and input/time polish

- CircleCI passed the full `npm test` suite and Vite production build on exact browser branch commit `d4b00c35eb9692e961bdec3579541188d2420477`.
- Reviewed the full PR diff after restoring the complete historical `PROJECT_STATE.md` and `SESSION_LOG.md`; the final PR diff has no deletions from either history document.
- Static review found and fixed a terminal rendering edge case: failed spawn/top-out states can hold a colliding active-piece record, so ghost/active overlays are now drawn only while the simulation is active.
- Fixed pause input cleanup, ensured a newly achieved personal best is reflected immediately, replaced an invented level counter with the actual 240 Hz tick-rate display, added an explicit restart control, and stopped clamping large animation-frame deltas so accumulated simulation ticks catch up in bounded batches.
- The latest follow-up commit is not yet CI-validated; the previous green commit does not validate these newest changes.
- Browser/device validation, accessibility review, committed npm lockfile, replay UI and Vercel deployment remain outstanding.


## 2026-12-20 — First playable Sprint client: exact-head CI green

- CircleCI reports `ci/circleci: test = success` on exact branch head `6748407a27549454adaa51b0cbb37b833800e34d`.
- The CircleCI job definition installs the pinned Vite dependency, runs the full repository `npm test` suite, and runs `npm run build`; all steps completed successfully.
- The current PR #27 branch is four commits ahead of main and zero behind. The diff adds the first browser client and preserves all existing documentation/media.
- The branch is ready for code review, but browser/mobile interaction, keyboard accessibility, dependency lockfile and device performance remain explicit acceptance gaps. Do not claim production readiness or deploy to production.

 
## 2026-12-20 — First browser client and independent replay checkpoint merged

- PR #27 first local web Sprint merged at `b190a8b251b5a018ffbe7af609c9d14c9a2b3af8`. The exact PR head `07cd1cf91bd8dad461516cff04952b5f0daef54c` passed CircleCI's full `npm test` suite and `npm run build`.
- Static review confirmed the client uses the shared deterministic simulation, fixed 240 Hz ticks, frame-only rendering, keyboard and pointer/touch controls, pause/restart, local personal-best storage, and the original app icon/hero/grid assets by reference. No original media was modified.
- PR #28 added a test that executes the hand-derived `replay-horizontal-das-sprint40-v0.1.json` trace through `executeReplay`, comparing the full final board, active O piece/origin, next-five queue, hold state and gravity accumulator.
- The test branch was initially excluded by CircleCI's branch filters. Added ``test/*`` to `.circleci/config.yml`; the exact PR #28 head `86426afd404e347082e7a934cf2d0e7ec2ece53e` then passed `ci/circleci: test`.
- PR #28 squash-merged at `8ff783c2abadafe257ba482b21a62ccd3a75766c`. The repo had no open PRs immediately after merge.
- Gmail search found CircleCI failure notifications but no successful-build emails. Treat GitHub's exact commit status as authoritative; failure-only email behaviour is expected.
- Remaining: independent full-run and terminal/top-out golden traces, broader fixture execution, npm lockfile, browser/device and accessibility validation. No deployment, paid service, overage, visibility change or media mutation.


## 2026-12-20 — Hidden-row fixture integration merged

- PR #30 terminal replay golden trace merged at `9b9e1f4d81838dc9f9327bc24cace284b6016c32`. The exact PR head `c756af7bdd8ada1cfae403420d1c4d75d2ccf26e` passed CircleCI.
- PR #31 now executes both cases in `hidden-row-topout-sprint40-v0.1.json` through `advanceSimulationTick`: hidden-row top-out without a clear, and a hidden cell shifted into visible row 20 by a simultaneous clear.
- The first PR #31 attempt used an incorrect starting origin, then a second attempt omitted the two O-piece cells that survive and shift down after the clear. Both failures were confined to test setup/expectations; the corrected exact head `2e7a80824b320a5148399e966bca96ac57898003` passed CircleCI and merged at `be61bb37b493fc0a3c408caf39161c9b6dd557b6`.
- No production simulation logic changed in PR #31. The failure notifications were test failures, not evidence of an engine regression.
- The current conformance plan still has unexecuted cases; do not claim Guideline conformance or release readiness.


## 2026-12-20 — Same-tick and spawn fixture execution merged

- PR #32 documentation update merged at `28b8c34e979213858fbf87ada92625c4333313a8`.
- PR #33 executes all six cases in `same-tick-integration-sprint40-v0.1.json` through `advanceSimulationTick`; exact head `c340d7df5b68083f5892877025d7b3589179c7a6` passed CircleCI and merged at `237b6cfa2f060ddd6951b276d6a5c2e625f8054f`.
- PR #34 executes 14 spawn-collision fixture cases and four defensive spawn-boundary cases; exact head `2062577e4e31a999bbda2bb3d8ccd9a4f88e52c5` passed CircleCI and merged at `79a7878311fa8cb4946f62b54672cf7106b9be4e`.
- Main SHA `79a7878311fa8cb4946f62b54672cf7106b9be4e` has a successful CircleCI `ci/circleci: test` status.
- No production simulation rules changed in PR #33 or #34; both add fixture-driven tests.
- Conformance plan statements saying same-tick fixtures were unexecuted or spawn-boundary diagnostics were unused are now stale and must be corrected.
- Do not claim full ruleset conformance: the full CF-001–CF-056 audit, complete 40-line golden replay, property/fuzz tests and cross-runtime parity remain outstanding.
- Repo remains private and personal/non-commercial; R0/no overages; no deployment or media changes.


## 2026-12-20 — Spawn, hold and replay fixture suites merged

- PR #33 same-tick integration merged at `237b6cfa2f060ddd6951b276d6a5c2e625f8054f`; exact PR head `c340d7df5b68083f5892877025d7b3589179c7a6` passed CircleCI.
- PR #34 spawn-collision and defensive spawn-boundary fixtures merged at `79a7878311fa8cb4946f62b54672cf7106b9be4e`; exact PR head `2062577e4e31a999bbda2bb3d8ccd9a4f88e52c5` passed.
- PR #35 five hold fixture scenarios merged at `6f80cbe59197ab6de6919d7acb445374a2b72261`; exact PR head `6290ba6af5a6e4062ec2ee9f1096090620c63ea2` passed. The first attempt compared the fixture's immediate gravity reset to the full tick result; phase 3 correctly advanced gravity once, and the assertion was fixed. This was a test expectation correction, not a simulation code change.
- PR #37 first-piece replay trace fixture merged at `ae11e165a7474428a75bd9b6672110f14f09536b`; exact PR head `2dfba9e7ee8ed17728c3f536cf5bf894f07b2b7e` passed.
- All JSON fixture files under `docs/fixtures/` are now referenced by automated tests. This is fixture consumption, not full conformance; complete 40-line run, CF matrix audit, cross-runtime, deeper property/fuzz coverage and browser/device validation remain.


## 2026-12-20 — Seeded invariant/property-style tests merged

- PR #40 seeded action-stream invariants merged at `47293d330910d34d1034ce85c45d83340d4c33d9`; exact PR head `7399e4e6252ab1317838ad19799cdccb7526b3a2` passed CircleCI.
- PR #38 complementary longer invariant runs merged at `008360d8c81c04d078ba6478af052c2476c009ae`; exact PR head `eff86a2df4588574a51c3ab09c3913d3923fde83` passed CircleCI.
- PR #40 covers 20 seeds × up to 480 ticks, multiple ordered events and timer/lock/board/queue invariants, replayed twice for determinism.
- PR #38 covers 32 seeds × up to 1,000 ticks, four-mino uniqueness, queue PRNG validity and full state equality after every tick.
- The first PR #40 drafts failed because of invalid event names, events after terminal actions, numeric rather than hexadecimal seed words and a too-strict completion counter bound. Those test-harness issues were corrected; production engine code was not changed.
- This adds bounded property-style coverage, not exhaustive fuzzing or complete CF conformance.


## 2026-12-20 — Web profile and local progress milestones merged

- PR #43 web input/accessibility merged; exact head 26e38cf79feae54c2604f4f1838b4ddcf586e7d5 passed CircleCI. Added feature-branch CI coverage, touch controls on coarse-pointer devices, keyboard/assistive input handling and mapping tests.
- PR #44 local player profile merged; exact head 36d74a33ab13843a325cccaf0257184a6985d0de passed. Four original avatars selectable; name and avatar persist only in local storage.
- PR #45 local Sprint progress merged; exact head 1db70b52a6a7bb3ffa25ea36e6ec82d4ef36bb1b passed. Stores run starts, clears, total lines/pieces and last ten terminal runs.
- PR #45's first attempts exposed a timestamp/counter cap bug. A dedicated safe timestamp validator now preserves Date.now() values; five progress tests pass locally and full CircleCI is green. No production engine rules changed.
- Main after PR #45: ff7ecf453791d543cb14f7702fe5a11ace450fb8.
- All local profile/progress data remains device-local; no backend, authentication, cloud sync or external analytics.


## 2026-12-20 — Conformance audit and replay evidence review

- PR #42 merged the CF-001–CF-056 evidence audit at `97a2bb4ac14484386aa434b9ad97a1448c49293d`; the exact PR head passed CircleCI. Audit classification: 51 direct test-evidence entries, four partial entries (CF-025, CF-028, CF-031, CF-036), and CF-037 not implemented/tested. The document explicitly does not claim formal conformance.
- Reviewed the independent Python reference generator and replay tests. The Python tool generates PRNG/bag vectors and rotation masks; it is not a full board simulator. The terminal replay round-trip test constructs expected output using the production simulation, so it is a determinism/round-trip test rather than independent golden evidence.
- Full independently authored 40-line replay remains the next critical engineering milestone. Expected board and terminal result must be calculated independently of the engine under test.


## 2026-12-20 — Verified replay export merged

- PR #48 exact head c3a18f53758d0213c7983e0ea46c398282b6b29f passed CircleCI and merged as 6f52a3fca0ccfde02516a4bbcbe28c2e478213fa.
- Web client records only consumed events; global event sequence numbers are assigned as ticks are processed, preventing future-scheduled soft-drop releases from regressing replay sequence order.
- Same-tick terminal cutoff in the UI adapter prevents events after a terminal hard drop/hold from being submitted while preserving non-terminal hard-drop and successful-hold semantics.
- On run completion/top-out, the client builds a replay record and verifies it with the bounded replay executor before showing a JSON export button. Build ID is the Vercel/CircleCI/GitHub commit SHA or local-development fallback.
- The replay file contains seed, ruleset/randomiser/build metadata, canonical inputs and expected terminal board/result. It excludes profile name, avatar and progress data.
- The new terminal replay round-trip test is production-generated, not an independent golden trace. The full independently derived 40-line replay remains outstanding.


## 2026-12-20 — Independent complete 40-line Sprint replay

- PR #50 exact head `f6dad36317ed0868965e2ad115df5b4af8c4de71` passed CircleCI and was squash-merged as `9c6037e869bbded5ef8c2528aabc1b91c5c72308`.
- Added `tools/reference/sprint40_40line.py`, an independent Python standard-library reference for xoshiro128**, seven-bag, piece masks, collision, SRS kicks/rotations, spawn-state reachability, hard drop, lock and simultaneous line clear. It imports no production simulation/replay functions.
- Added `docs/fixtures/replay-40line-sprint40-v0.1.json`: fixed seed, compact per-tick action trace and independently calculated expected terminal result. The compact codec expands into 634 globally sequenced canonical events in the test.
- The independent model confirms 100 pieces locked, 40 lines cleared, completion after 100 ticks and an empty 40×10 final board. All 100 target placements are re-derived and checked reachable by the Python reference before fixture generation.
- The replay test passes the expanded trace through `executeReplay` and compares the result and complete final board. This is the first full independently derived completion replay; it replaces the earlier “full golden replay outstanding” status.
- Remaining: replay integrity/storage/privacy and import/playback/analysis, cross-runtime parity, server verification, partial/missing CF cases, broader fuzzing and browser/device acceptance.


## 2026-12-20 — Replay import and final-state inspector

- PR #52 exact head `0c3fe4b23de8bae360fdd55518adb02b9e5827ec` passed CircleCI and was squash-merged as `25c56f258a332787a670754589dcee5bc12fec42`.
- Added `apps/web/src/replay-import.ts` with a 2 MiB UTF-8 JSON size limit and canonical `executeReplay` validation. The UI uses the exact current simulation build ID and the existing 1,000,000-tick execution budget.
- Sprint page now accepts a local JSON file and, only after successful deterministic re-execution, displays completion/failure/partial status, run metrics and the final visible 20-row board. No upload or replay persistence is implemented.
- Added `apps/web/test/replay-import.test.ts` for valid partial capture, malformed/empty/oversized JSON, incompatible build ID and invalid duration policy. Exact PR-head CircleCI passed.
- Remaining playback milestone: deterministic tick stepping, immutable playback snapshots, pause/scrub controls and replay-derived analytics. Also pending: integrity/signature, storage/retention, cross-runtime parity and server verification.


---

## 2026-12-20 — Replay playback controls merged

- Before merging PR #56, CircleCI reported success on its exact head `4b680e83f9f9a3b84cf1ce2e455477dee255cb01`.
- The current `main` commit containing PR #55, `3054000b35802c23060f25146cd66eacb4238845`, also had a successful CircleCI status. PR #56 was one commit behind `main`, five commits ahead, and GitHub reported a clean merge.
- PR #56, **feat(web): add replay playback, stepping and scrubbing UI**, was squash-merged at `5afbf05b67247ea482e9a7c63c555281232a1045`.
- The feature adds play/pause, single-tick stepping, reset and scrubbing controls to the local replay inspector. Playback advances at a fixed simulation-tick rate and renders the board at the current replay tick. Keyboard events are isolated within the inspector.
- CircleCI on the new merge commit `5afbf05b67247ea482e9a7c63c555281232a1045` was pending immediately after merge; its final result is not yet confirmed.
- GitHub Actions run 214 on the prior `main` commit failed before executing any job steps (no runner assigned, empty step list). No test assertion failure was reported. The precise runner failure cause is not confirmed.
- No media, simulation rules, dependencies, repository visibility, deployment or paid services were changed in this PR.
- Next: verify post-merge CircleCI, then inspect replay playback edge cases and add browser-level tests. Replay analytics, integrity/privacy policy, cross-runtime parity, server-side verification and browser/device/accessibility validation remain outstanding.


---

## 2026-12-20 — Replay playback contract tests merged

- PR #57, `test: strengthen deterministic replay playback contracts`, squash-merged to `main` at `d1de4e80cacffa8692cdecaef60c824bd5224478`.
- Exact PR head `f14fb0d5a25c0e5aa46a5073a2c2259999b2fce3` passed CircleCI (`ci/circleci: test = success`) before merge.
- Added tests for non-sequential seek equivalence against canonical replay execution, invalid-seek cursor stability and idempotent stepping at the end, and snapshot isolation for both flat board and rendered rows. Tests only; no production code or dependencies changed.
- GitHub reported the PR cleanly mergeable, one commit ahead/zero behind, with no review submissions or inline review threads.
- Post-merge CircleCI status on `d1de4e80cacffa8692cdecaef60c824bd5224478` had no status entry immediately after merge. The exact PR head is green; merge-commit validation remains to be checked.
- Owner reconfirmed GitHub Actions allowance is exhausted. **Use CircleCI as the CI gate from now on.** Do not rely on Actions, ask the owner to replenish its allowance, make the repository public, or incur paid CI/overages.
- Next: inspect replay event and simulation semantics, then implement narrowly defined replay-derived analytics with unit tests and a focused UI. Avoid ungrounded finesse/skill metrics. Keep PRs short-lived and merge only after exact-head CircleCI succeeds.
- No deployment, paid service, repository visibility change or media modification. Personal/non-commercial use and R0 constraints remain.


---

## 2026-12-20 — Replay analytics summary merged

- PR #58, `feat: add replay-derived analytics summary`, squash-merged to `main` at `e72ede5e789ea2d35a68e991c9e148931ead758f`.
- Exact PR head `5d9ea5d797a6cea7edb35f29dd171fb3f4e630f8` passed CircleCI (`ci/circleci: test = success`) before merge.
- Added deterministic analytics derivation and tests, then surfaced status, duration, lines, pieces, lines per piece and recorded input counts in the local replay inspector. Input counts are carefully labelled: key-downs count activations (not DAS/ARR repeats); action inputs do not prove successful game effects.
- Initial analytics test failed because the fixture expected zero locked pieces despite issuing a hard-drop; simulation semantics lock that piece in the same tick. Corrected the expectation to one locked piece and zero lines. Corrected commit and subsequent UI/style commits all passed CircleCI.
- No gameplay rules, dependencies, assets, backend, telemetry, uploads or deployment settings changed.
- Post-merge CircleCI status on `e72ede5e789ea2d35a68e991c9e148931ead758f` had no status entry immediately after merge. Exact PR-head validation was green.
- GitHub Actions allowance is exhausted; CircleCI remains the sole CI gate. No public repo change, paid spend or overages.
- Next: extend replay analysis with robust, authoritative state-derived metrics and compare multiple local runs; avoid ungrounded skill/finesse scores.
- No deployment or media changes. Personal/non-commercial and R0 constraints remain.


## 2026-12-20 — Local run comparison merged (PR #59)

- Reviewed PR #59 (`feat: compare recent local sprint runs`): six commits ahead, zero behind, four files changed; GitHub reported it cleanly mergeable. No review submissions or inline review threads were present.
- Exact PR head `4fda67ea8f9df2d89407261575c652964cd08e18` reported `ci/circleci: test = success`. Only after that exact-head success, squash-merged PR #59 into `main` at `41913a7492bacbfbde913175098fdd0a4ce2f9e3`.
- Adds up to ten local run summaries and a recent-run list. Failed attempts count in the clear-rate denominator but are excluded from completed-run average/best clear-time calculations. Tests cover mixed, empty and all-failed histories.
- No network/account/telemetry/backend/gameplay/dependency/asset/deployment changes; all data remains local.
- Post-merge CircleCI on merge commit `41913a7492bacbfbde913175098fdd0a4ce2f9e3` was pending when checked. Exact PR head is green; merge-commit validation remains pending until independently confirmed.
- Continue with CircleCI as the only CI gate; GitHub Actions budget is exhausted. Keep the repository private and do not incur paid spend/overages or deploy without explicit approval.


## 2026-12-20 — Local training-data reset merged (PR #60)

- PR #60 adds a local profile control to clear run history, aggregate training progress and personal best, with explicit confirmation; player name/avatar are retained. Reset is blocked while a run is active or paused.
- Exact PR head `ee580456b217fa7392a310913174f07f98c2cf92` passed CircleCI. No reviews or inline review threads; PR was cleanly mergeable. Squash-merged to `main` at `fa28972615d6f48d6d3ecb3e734348deb02f3e42`.
- Post-merge CircleCI on the merge commit had no status at first check; independently verify before recording it as green.
- No backend/account/network/telemetry/dependency/asset/deployment changes. Continue using CircleCI as the only CI gate; GitHub Actions budget is exhausted.


## 2026-12-20 — PR #60 post-merge CI confirmation

- CircleCI `ci/circleci: test` is now **success** on PR #60 merge commit `fa28972615d6f48d6d3ecb3e734348deb02f3e42`.
- CircleCI `ci/circleci: test` is also **success** on the documentation-updated `main` commit `c7d3a797a61d78fe8fa00eccd87ab89c6726bffa`.
- The CircleCI job runs `npm test` and `npm run build`; the configured checks are green on both SHAs.
- Next implementation priority: inspect the current browser client and determine a no-cost, maintainable route for real browser interaction/accessibility testing. Do not add a browser-testing dependency until its cost, maintenance and CI compatibility are justified. Keep the repository private, CircleCI-only, no paid spend/overages, and no deployment without explicit approval.


## 2026-12-20 — Web browser validation planning

- Rechecked the private repository's `main` baseline and confirmed CircleCI success for `aee529b2c49ea58dacc263c64f0f2bae7e08ffdf`.
- Inspected the CircleCI configuration and web test inventory: CI runs Node 22 `npm test` plus `npm run build`; existing web tests are Node tests for input/profile/progress/replay modules. No browser process or browser automation runner is configured.
- Added `docs/WEB_CLIENT_VALIDATION.md` with 16 concrete cases, including reset cancellation and retention, reset blocking during active/paused play, keyboard focus isolation, touch pointer lifecycle, replay import/playback and responsive/accessibility checks.
- No browser result is claimed. Manual desktop and mobile Safari testing require an actual browser/device session; browser automation dependency selection is deferred pending a no-cost CI/resource assessment.
- No application source, dependencies, assets, deployment settings or visibility settings changed. Work is isolated on `docs/web-validation-plan`; merge only after its exact CircleCI head passes.


## 2026-12-20 — PR #62 post-merge CI and reproducibility audit

- Polled the PR #62 merge commit `fbc2f2263bf39965fa62b6f78e1d2af7dab4773d`; CircleCI `ci/circleci: test` now reports **success**. This closes the post-merge CI check.
- Confirmed `main` still points to that merge commit. Exact PR-head CircleCI had passed before merge.
- Reviewed `package.json`, `.circleci/config.yml`, the browser validation matrix and the web client entry point. The existing CI job runs Node tests and a Vite production build, but does not launch a browser. The 16 browser cases remain unexecuted.
- Identified a reproducibility gap: no committed `package-lock.json`; CI runs `npm install` rather than `npm ci`. The direct Vite dependency is pinned, but transitive resolution is not frozen.
- Attempted lockfile generation in the available Node 22.16.0 environment. The environment could not resolve `registry.npmjs.org`; generation did not complete. No guessed lockfile or unverified dependency graph was committed.
- Next: generate the lockfile from a network-enabled exact checkout, change CircleCI to `npm ci`, and then assess a minimal Chromium E2E path that fits CircleCI Free. Keep mobile Safari/touch as a separate real-device validation requirement.
- No application code, assets, dependencies, deployment, repository visibility or CI provider settings changed. GitHub Actions budget remains exhausted; CircleCI only, private repository, no paid spend/overages, and no deployment without explicit approval.


## 2026-12-20 — PR #63 post-merge CI close-out

- Confirmed the live `main` ref at `6d08a04cfb0c51def2ef84db54af1e6662f187f9`.
- Polled the exact PR #63 merge SHA; GitHub combined status reports CircleCI `ci/circleci: test = success`. The post-merge gate is now closed.
- Rechecked the package manifest and CircleCI configuration: Vite is directly pinned, no `package-lock.json` is committed, and the CI install step remains `npm install --no-audit --no-fund`.
- Do not switch to `npm ci` until a genuine lockfile has been generated from the exact checkout with registry access and reviewed. The earlier environment could not resolve `registry.npmjs.org`; no synthetic lockfile was created.
- The browser validation document remains a test plan. No desktop browser, mobile Safari/touch or automated browser E2E result is claimed.
- Next: establish a no-cost, authenticated route to generate and retrieve the lockfile without paid sandboxes, CI overages or owner-side setup; then assess Chromium E2E on CircleCI Free.
- Constraints unchanged: private repository, CircleCI only, GitHub Actions budget exhausted, no paid spend/overages, no deployment without explicit approval, and preserve all original media.


## 2026-12-20 — PR #65 reproducible npm install update

- Retrieved the genuine CircleCI-generated `package-lock.json` through the PR branch after the owner uploaded the artifact. The file is valid JSON, lockfile version 3, and matches the root `package.json` dependency declaration (Vite 8.4.4).
- Replaced the temporary artifact-generation and upload steps in `.circleci/config.yml` with `npm ci --no-audit --no-fund`; test and production-build steps remain unchanged.
- PR #65 remains open. The updated head must pass CircleCI before merge; post-merge CircleCI must be checked independently. No browser/device validation is claimed.
- No app code, dependency manifest, media, deployment or repository visibility changes. CircleCI only; GitHub Actions budget remains exhausted; no paid spend/overages.


---

## 2026-12-20 — PR #65 reproducible npm install merged and validated

- Confirmed PR #65 is merged; GitHub reports merge commit `5a0c1c9e89b3a730f70792edc763e2ac8636dcbb`, now the `main` branch head.
- The final PR head was `65366dfb94aef8acd0680a084aaf898e3a7bb894`. GitHub combined status reports CircleCI `ci/circleci: test = success` on that exact head.
- Independently checked the merge commit: CircleCI `ci/circleci: test = success` on `5a0c1c9e89b3a730f70792edc763e2ac8636dcbb`.
- Verified the committed `package-lock.json` parses as JSON, uses lockfile version 3, contains 43 package entries, and its root dependency declarations match `package.json` (Vite 8.4.4).
- Verified `.circleci/config.yml` no longer generates or uploads a temporary artifact. It uses `npm ci --no-audit --no-fund`, followed by `npm test` and `npm run build`.
- This confirms the configured CircleCI job completed successfully with the reproducible install workflow on both the PR head and merge commit. It does not constitute browser E2E, mobile Safari, accessibility or real-device validation; WEB-001–WEB-016 remain outstanding.
- No deployment, paid service, overage, public visibility change or media modification. Repository remains private; CircleCI only; GitHub Actions budget exhausted.


## 2026-12-20 — Replay playback control correction

- Source inspection found a mismatch in the replay inspector: STEP +1 was still visually enabled during continuous playback, although its handler ignored clicks while playback was running. The control now reflects that state and is disabled during playback and at the replay end.
- Added apps/web/src/replay-controls.ts with the small availability rule and apps/web/test/replay-controls.test.ts covering all four state combinations. This is deterministic Node-level regression coverage only; no browser automation or device testing is claimed.
- No gameplay simulation, replay format, dependencies, assets, storage, backend, deployment or privacy settings changed.


## 2026-12-20 — PR #68 validation close-out

- PR #68 was squash-merged to main at 403744696d191290474f9526f8fffdc49ff610f0.
- Exact PR head 54e4edf4ab63d45994aefd2ff20203f5c5d06680 passed CircleCI before merge; the merge commit also reports ci/circleci: test = success.
- The replay STEP +1 button now disables while continuous playback is active and at the end of the replay. Node tests cover all four state combinations. This does not constitute browser E2E evidence.
- Next: assess a minimal Playwright browser test pilot against CircleCI's included Free-plan resources and keep the repo private; do not incur paid spend or overages.


## 2026-12-20 — Chromium browser E2E pilot

- Added Playwright 1.66.0 and a Chromium browser-test pilot. The test suite exercises Sprint start/pause, profile focus isolation and persistence, reset cancellation/acceptance and active/paused protection, valid golden replay import/playback state, and malformed JSON rejection.
- The replay test builds a canonical replay envelope from the independent 40-line golden fixture and uses the exact build identifier supplied to the Vite dev server, so the importer validates the real fixture against the running build.
- CircleCI runs the browser pilot in the matching Playwright 1.66.0 Docker image with one worker on the medium resource class, only for main and web/* branches. No hosted browser vendor is involved.
- The dependency lockfile is temporarily generated in CircleCI and stored as an artifact for a genuine lockfile update; this bootstrap must be removed after the artifact is committed. Browser results are pending; no browser pass is claimed yet.
- Mobile Safari/touch and the remaining manual browser matrix remain outstanding.


## 2026-12-20 — PR #69 post-merge CI

- PR #69 documentation-only close-out merged at dec268182588f48ab588ab208b7a2ef97c182116.
- CircleCI ci/circleci: test reports success on that exact merge commit.


## 2026-12-20 — Remove stale GitHub Actions workflow

- Removed .github/workflows/sim-core.yml because its push path filters still triggered GitHub Actions on package.json and sim-core changes, contrary to the CircleCI-only project constraint.
- The observed run for this pilot failed before any steps were available; no logs were returned, so the cause is unconfirmed and it is not treated as a code or CI pass/fail diagnosis.
- CircleCI remains the sole CI provider. No deployment or paid service was used.


## 2026-12-20 — Fix keyboard pause regression found by Chromium

- User supplied the first Playwright output: six of seven tests passed. The pause/resume test failed because Escape did not change RUNNING to PAUSED.
- Source inspection found the cause: start-button keydown handler stopped propagation for all keys. Since the button retains focus after click, Escape was intercepted before the window-level pause handler.
- Changed the handler to stop propagation only for Enter and Space, which avoids duplicate native-button activation while allowing Escape to pause. Added an assertion that the start button is focused before Escape.
- Awaiting CircleCI rerun on the new exact PR head; no pass is claimed yet.


## 2026-12-20 — Browser pilot lockfile committed and CI simplified

- Retrieved `package-lock 2.json` from the owner's `test/circleci-lockfile-artifact` branch and verified lockfile version 3, `@playwright/test@1.66.0`, and `vite@8.4.4` against the pilot branch manifest.
- Committed its contents as root `package-lock.json` on `web/browser-e2e-pilot` at `b37b2d97b19454f93600be9bd1419359711af0d3`.
- Removed temporary lockfile generation and artifact upload from `.circleci/config.yml`; both CI jobs now use `npm ci --no-audit --no-fund`.
- Updated `docs/WEB_CLIENT_VALIDATION.md`. The first Chromium run's Escape focus defect is fixed in source, but the rerun remains pending; no green status is claimed here.
- Next: inspect CircleCI statuses on the exact latest branch head and address any failure before considering PR #70 merge. Repository remains private; CircleCI only; no paid spend/overages or deployment; preserve all media.


## 2026-12-20 — Chromium pilot lockfile and exact-head CI verification

- Verified the committed root package-lock.json declares @playwright/test 1.66.0 and Vite 8.4.4 (lockfile version 3).
- Verified both CircleCI jobs use npm ci --no-audit --no-fund; temporary lockfile generation and artifact upload are absent.
- CircleCI reports ci/circleci: test and ci/circleci: browser-e2e success on PR #70 head 31769de14090af583e2b0546c92885c229a6fbb1.
- Updated project state, task tracking and the browser validation plan. These documentation-only follow-up commits require fresh exact-head CircleCI checks before merge; merge-commit checks remain a separate gate.


## 2026-12-20 — PR #70 merged and post-merge CI verified

- PR #70 `Add a focused Chromium E2E pilot` is merged to `main` at `df59227e649ad988fe4375b0058e1047c5f60ef2`.
- Re-polled the exact merge SHA. CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e` both report `success`; this closes the previously pending merge-commit gate.
- The final PR head also had both CircleCI jobs successful before merge. The seven Chromium E2E tests include the focused-start-button Escape regression.
- Updated the browser validation plan and project/task state to distinguish completed Chromium automation from outstanding manual desktop, mobile Safari/touch, accessibility, responsive and runtime-resilience checks.
- Next: a small browser-only validation increment for accessible names and narrow viewport overflow. No deployment, paid service, GitHub Actions or asset changes.


## 2026-12-20 — PR #71 merged; PR #72 browser smoke coverage started

- PR #71 documentation close-out passed CircleCI on its exact head `8031292ab6428d9c93f5bc96373c0347d8fe4f0d` and was squash-merged to main at `62b07d0dd2d931d094206ace39fbeea6bd251f5c`.
- The PR #71 merge commit's CircleCI status had not appeared at the time of this entry; post-merge validation remains a separate gate.
- Created `web/mobile-accessibility-smoke` from the new main baseline.
- Added two Playwright tests: accessible names/visibility of touch controls at 320px, and horizontal-overflow/board-visibility checks at 320px.
- Updated validation plan, project state and task tracking. PR #72 checks are pending; no test result is claimed. Device-level Safari/touch and full keyboard accessibility remain outstanding.


## 2026-12-20 — PR #72 browser failure diagnosis and test correction

- User-provided CircleCI output: 8/9 Chromium tests passed. The 320px overflow test and all seven existing tests passed; the profile-control assertion failed because `getByRole("button")` did not match the native `<summary>` element.
- The app's `<summary class="profile-chip">` already has `aria-label="Open local player profile"`. Changed the test to locate `summary.profile-chip`, assert it is visible, and verify its computed accessible name.
- Updated the validation plan and task tracker. Corrected browser and Node/build jobs must both pass on the updated exact PR head before merge; no rerun result is claimed yet.


## 2026-12-20 — PR #72 second browser failure diagnosis and correction

- Owner supplied the latest Playwright output: 8/9 tests passed. The narrow-viewport accessible-control test failed at its final status assertion because `getByRole("status")` resolved to two elements: `#run-status` (`READY`) and `#replay-import-status` (the replay import guidance).
- Both status regions correctly use the status role. The test intended to inspect only the game state, so changed its locator to `#run-status` rather than weakening/removing either accessible status region.
- The seven existing tests and the separate 320px overflow test passed in this run. Updated the browser validation plan, project state and task tracker. Fresh CircleCI results on the new exact PR head are required; no pass is claimed.


## 2026-12-20 — PR #72 merged and merge-commit CI verified

- PR #72 was squash-merged to `main` at `20a1fa6cf73c7b106cce67152bbbc2cbe91e3f8a`.
- Re-checked the exact merge SHA: CircleCI `ci/circleci: test = success` and `ci/circleci: browser-e2e = success`.
- The resulting Chromium suite has nine tests. It checks the seven touch-control accessible names, profile-summary accessible name and visibility, READY run status, and 320px horizontal overflow/board visibility.
- The accessible-control test needed two locator corrections: native `<summary>` is asserted by element selector and computed accessible name, and `#run-status` is targeted directly because the page has two legitimate status regions.
- UT-010 remains in progress. Wider responsive viewports, landscape, full keyboard accessibility, physical touch/mobile Safari, restart/pointer-cancellation and runtime-resilience cases remain to be validated.
- Repository remains private; CircleCI only; no paid spend/overages or deployment; preserve existing media.


## 2026-12-20 — Responsive viewport smoke coverage

- Closed PR #75's post-merge validation gate: CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e` both passed on merge commit `fc2f42fa20ce747216c6e730bb12ebf8eec45e40`.
- Started the next narrow UT-010 increment on `web/responsive-viewport-smoke`, based on that validated main commit.
- Added a Chromium viewport smoke test for 375px phone, 768px tablet, 1280px desktop and 844×390 landscape sizes. Each viewport checks document/body horizontal overflow and playfield visibility.
- Updated the browser validation plan, task tracker and project state. The test has not yet run in CircleCI; no pass is claimed.
- Next: inspect exact-head CircleCI results, fix any reproducible layout/test failure, and merge only after both jobs pass. Then verify both jobs again on the merge commit.
- No application runtime code, dependencies, assets, paid service, GitHub Actions or deployment changed. Repository remains private; CircleCI only.


## 2026-12-20 — PR #76 responsive viewport smoke coverage merged and validated

- Re-polled exact PR #76 head `aa19e3aa65ecd396ddba7f1e90f744cf0b4208a8`: CircleCI `ci/circleci: test = success` and `ci/circleci: browser-e2e = success`.
- Confirmed no PR reviews or inline review threads; GitHub reported the PR cleanly mergeable. Squash-merged PR #76 with the expected head SHA.
- Merge commit: `53ea2817a083285bad17871a9c8f6ee3c239f374`. Verified PR #76 merged and `main` points to that exact SHA.
- Independently checked the merge commit: both CircleCI jobs (`ci/circleci: test` and `ci/circleci: browser-e2e`) report success.
- The ten-test Chromium suite now includes layout smoke checks at 375px phone, 768px tablet, 1280px desktop and 844×390 landscape; each checks horizontal document/body overflow and playfield visibility.
- Updated the validation plan, project state and task tracker. Manual visual review, intermediate viewport widths, keyboard accessibility, physical touch/mobile Safari, pointer-cancellation and runtime-resilience checks remain outstanding. UT-010 remains in progress.
- No app runtime/dependency/assets/backend changes, paid services, GitHub Actions or deployment. Repository remains private; CircleCI only; preserve all media.


## 2026-12-20 — PR #78 hidden-document runtime resilience smoke test started

- Created `web/visibility-resilience-e2e` from validated main commit `a829db9093bdb6cdd6f3950db71400d1c2543364`.
- Added one Playwright test for the existing visibility-change behaviour: a hidden document pauses an active run, the timer remains stable, and returning visibility does not auto-resume the run.
- Updated the browser validation plan, task tracker and project state. The exact branch-head CircleCI checks have not yet run; no pass is claimed.
- This is simulated Chromium visibility state, not real mobile backgrounding, Safari, storage-denied or reload-recovery validation. No runtime code, dependencies, assets, backend, paid services or deployment changed.


## 2026-12-20 — PR #78 merged; post-merge CI verified

- PR #78 was squash-merged to `main` at `7735ad2cbc703a16f7c8f79e7bf087dcab77f6b0`; verified `main` points to this merge SHA.
- Re-polled the exact merge commit. CircleCI `ci/circleci: test = success` and `ci/circleci: browser-e2e = success`.
- The added Chromium visibility test simulates `document.hidden` plus `visibilitychange`: active Sprint pauses, the timer remains stable, and returning visibility does not auto-resume.
- This does not establish real operating-system backgrounding, mobile Safari, storage-denied/private mode or reload recovery.
- Next: inspect pointer down/up/cancel/lost-capture handling and create a deterministic regression test for cancellation releasing held controls. Keep the test scoped to behaviour that can be reliably simulated in Chromium.
- Constraints unchanged: private repository, CircleCI only, no paid spend/overages, no deployment without explicit approval, and preserve original media.


## 2026-12-20 — PR #80 pointer lifecycle coverage merged and post-merge CI verified

- The latest PR #80 head was `acc6c33a8c18bd85c745dfa3aac1c543be85ebec`; CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e` both passed on that exact head.
- Opened PR #80, confirmed no outstanding reviews or review threads and a clean mergeability result, then squash-merged using the expected head SHA.
- PR #80 merge commit: `ea5297b526221f86c7b68b983c597af173163f7d`; verified `main` points to that SHA.
- Initially the post-merge statuses were pending. Re-polled the exact merge SHA and confirmed both CircleCI jobs subsequently report success.
- The Chromium suite now contains 14 tests. The two additions verify held horizontal movement stops after synthetic `pointercancel` and synthetic `lostpointercapture`. The tests read board occupancy atomically to avoid transient detached-cell observations.
- These tests stub `setPointerCapture` and dispatch synthetic pointer events; they are not physical touch or real browser-generated pointer-capture validation. Mobile Safari, manual desktop/accessibility, real OS backgrounding, storage-denied/private mode and reload recovery remain outstanding.
- Next: stop adding marginal smoke tests and begin a replay-backed learning drill, ensuring all performance feedback is grounded in verified replay events and clearly labelled metrics. No deployment, paid service or GitHub Actions used; repository remains private and CircleCI-only.


## 2026-12-20 — PR #82 merged; post-merge CI verified

- PR #82, `Wait for fully visible piece in pointer-release E2E`, was squash-merged to `main` at `009297dad695f45c2a3e69075658bbf81067824b`.
- Verified the exact merge commit: CircleCI `ci/circleci: test = success` and `ci/circleci: browser-e2e = success`.
- Both pointer-release tests now wait until all four active tetromino cells are visible before capturing the horizontal-position baseline. This avoids comparing different visible-cell counts as the piece falls into the playfield.
- The 14-test Chromium suite passes on the merge commit. Pointer cancellation/lost-capture coverage still uses synthetic events and a stubbed `setPointerCapture`, so physical touch and native pointer-capture behaviour remain unverified.
- Next: move from marginal browser smoke coverage to a focused replay-backed learning drill. Derive objectives and feedback only from verified replay data; do not present input counts as successful actions or as a finesse rating.
- Constraints unchanged: private repository, CircleCI only, GitHub Actions budget exhausted, no paid spend/overages, no deployment without explicit approval, preserve original media.

## 2026-12-20 — Sprint Foundations baseline lesson implementation started

- Created feature branch `web/sprint-foundations-baseline` from CI-green main `c18fb32b9d8f5637768f10eb62a4419c71a677d8`.
- Added the Sprint Foundations lesson surface: play a 40-line Sprint, verify its captured replay against the current simulation build, and compare later completed times against the first verified clear.
- Added a local-only baseline model with defensive storage parsing and deterministic faster/slower/matched comparisons. Failed and partial runs do not set or replace the baseline; the original baseline remains fixed.
- The finish path records lesson progress only after replay execution and analytics derivation complete successfully. Reset Training Data clears this baseline too.
- Added unit tests and Chromium UI/storage-reset coverage. Full live-run-to-baseline E2E is not yet covered; CI has not yet been verified on the exact feature head.
- No backend, account, network, telemetry, dependency, gameplay-rule, media, deployment or paid-service changes intended.

## 2026-12-20 — Sprint Foundations replay-verification integration test

- Started branch `web/sprint-foundations-verification-test` from main after PR #84's merge commit `cb1772737f0e467041e2f8583666e7b0b988862b` reported both CircleCI checks successful.
- Extracted the production replay execution, analytics derivation and baseline recording sequence into `verifySprintFoundationsReplay`; the live run-finish handler calls this helper after capturing its replay.
- Added Node integration coverage using the independently derived complete 40-line golden replay. The test asserts a verified terminal clear, replay-backed analytics, baseline creation and local-storage round-trip.
- Added negative tests for a mismatched expected result and a replay that does not reach a terminal result. Neither can create a baseline.
- This tests the shared verification-to-recording path, but does not yet automate a full live 40-line browser run from keyboard input through capture. Do not describe it as full live-run E2E coverage.
- Scope remains local-only; no backend, account, network, telemetry, paid service, deployment, gameplay-rule or media changes.

## 2026-12-20 — Live Sprint-to-baseline Chromium coverage

- Started `web/live-sprint-baseline-e2e` from CI-green main `2654f6000637f8b21994931407bd35d4f98f6b31` after PR #85's post-merge Node and Chromium checks both passed.
- Added a Vite `e2e` mode define and a Playwright-only deterministic seam for selecting the independent golden fixture seed and scheduling canonical inputs at exact simulation ticks. The seam is disabled in normal modes.
- Added a browser case that starts via the actual START button, schedules all 100 fixture placements through the regular pending-input queue, and waits for the production live frame loop to complete the run.
- The browser assertions cover COMPLETE/40 lines/100 pieces, verified baseline feedback, local baseline storage and recorded local run history. It does not directly inject a terminal state or exercise replay-inspector import.
- This is deterministic browser integration coverage, not human-speed keyboard usability or physical-device validation. CircleCI exact-head checks are pending; no pass is claimed yet.
- Constraints unchanged: private repository, CircleCI only, no paid spend/overages, no deployment without explicit approval, preserve original media.


## 2026-12-20 — PR #86 merged; live Sprint baseline path verified

- PR #86 head `c82c62bd9d98e22bf4915df071e6e77e3f731039` passed CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e`.
- Squash-merged PR #86 to `main` at `4c9299dfe214687e407cb6a2670c4d5e584105cc`; verified `main` points to the merge commit.
- Re-polled the exact merge SHA: both CircleCI checks passed.
- The Chromium suite now has 15 tests. The new case starts the real Sprint UI, preloads the independent golden fixture's seed and tick-indexed canonical inputs through the E2E-only seam, then exercises the normal frame loop, replay capture, production verification helper and baseline/local-history persistence.
- The E2E seam is disabled outside Vite `e2e` mode. This deterministic fixture-driven test is not a human-speed keyboard test or physical-device validation.
- Updated project state, task checklist and browser validation matrix. Remaining gaps include manual desktop/keyboard accessibility, physical touch/mobile Safari, real OS backgrounding, storage-denied/private mode and reload recovery.
- Next product increment: a focused replay-backed learning drill with measurable criteria and explanations derived only from verified replay facts. No skill/finesse rating should be inferred from aggregate input counts.
- Constraints unchanged: repository private; CircleCI only; no paid spend/overages; no deployment without explicit approval; preserve original media.


## 2026-12-20 — PR #88 merged; first replay-backed learning drill

- PR #88 head `95dc483eefbd9ce837c6bbc1a0df366a0fc84ee4` passed CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e`.
- Squash-merged PR #88 to `main` at `cd60854676521076bb6c5c0f1b455f84571ef3aa`; verified `main` points to the merge commit.
- Both post-merge CircleCI checks passed on the exact merge SHA.
- Added a replay-backed Hold Swap drill. The shared sim-core helper walks a replay once and only records a swap when replayed state confirms the prior active piece entered the hold slot and the hold-used state changed while the run remained active.
- The drill requires a complete 40-line result with a matching expected result and at least one confirmed swap. It gives a piece-transition explanation on success and retry guidance when no swap is found.
- Added three unit tests (successful swap, no hold, repeated hold) and one Chromium assertion for the no-swap guidance using the independently verified golden replay. The browser success state still needs a complete hold-containing fixture/replay E2E.
- The Chromium suite now has 16 tests. Human-input usability and physical-device/manual acceptance remain unverified.
- Next: build browser E2E for a successful hold-containing replay, then continue the learning path with another measurable mechanic drill. Avoid deriving skill/finesse scores from aggregate input counts.
- Constraints unchanged: repository private; CircleCI only; no paid spend/overages; no deployment without explicit approval; preserve original media.


## 2026-12-20 — PR #90 merged; successful Hold Swap drill tested in Chromium

- PR #90 head `24d8306e4b812ab1092eac20efec10bdb257eea2` passed CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e`.
- Squash-merged PR #90 to `main` at `edb001fe64b99f7941e7379212e06c05a03c4b3a`; verified `main` points to the merge commit.
- Both post-merge CircleCI checks passed on the exact merge SHA.
- Refined the Hold Swap drill to focus on one successful HOLD transition rather than requiring a full 40-line Sprint. The drill checks the actual replayed state change and reports separately whether a supplied expected terminal result also matched.
- Added Chromium E2E for the success path using a one-tick partial replay with HOLD; the test checks that the stored piece entered HOLD and the replacement piece became active, and that the UI discloses the missing expected result. The golden replay no-hold case continues to check retry guidance.
- The Chromium suite now has 17 tests. Manual keyboard/accessibility and physical-device validation remain outstanding.
- Next: expand the learning curriculum with another measurable mechanic drill, then decide whether a hold-containing independently derived complete replay fixture is worthwhile for ranked validation. No skill/finesse score is inferred from raw inputs.
- Constraints unchanged: private repository; CircleCI only; no paid spend/overages; no deployment without explicit approval; preserve original media.


## 2026-12-20 — PR #96 merged; Rotation and Placement drill validated

- Re-polled PR #96 exact head `547010a7749444670d186471869a7946057ed413`: CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e` both passed.
- Confirmed PR #96 was open, mergeable, had no review submissions or inline review threads, and was three commits ahead of main with no behind commits. Squash-merged using the expected head SHA.
- PR #96 merge commit: `602559a497dbf7c3fc82d90e37a4b4168565c675`. Verified the live `main` branch points to that exact commit.
- Re-polled the exact merge SHA after the initial status response was empty; both CircleCI checks subsequently reported success.
- Rotation Fundamentals now requires replay-derived proof that a non-O piece changes orientation and the same piece locks before HOLD or replacement. The UI describes the rotation and lock steps; rotation-only attempts receive retry guidance.
- Added Chromium E2E for success and rotation-only failure, and corrected existing tests whose former rotation-only pass expectation was obsolete.
- The drill tests are imported-replay integration, not human-speed keyboard or physical-device acceptance. Manual desktop/keyboard accessibility, physical touch/mobile Safari, real OS backgrounding, storage-denied/private mode and reload recovery remain outstanding.
- Next: continue the learning curriculum with a distinct measurable placement objective, using verified state transitions rather than raw input counts. Preserve the private repository, CircleCI-only CI, no paid services/overages, no deployment without explicit approval, and original media.


## 2026-12-20 — PR #97 merged; Line Clear drill validated

- Re-polled PR #97 exact head `10351ea72610402deb439f7582e4cba271565f59`: CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e` both passed.
- Confirmed PR #97 was open and mergeable, had no review submissions or inline review threads, and was seven commits ahead of main with no behind commits. Squash-merged using the expected head SHA.
- PR #97 merge commit: `1cba2ce40d2d33cfd75b6c7fe6974880e67c9109`. Verified the live `main` branch points to that exact SHA.
- Initially both post-merge CircleCI statuses were pending. Re-polled the exact merge SHA and confirmed both `ci/circleci: test` and `ci/circleci: browser-e2e` subsequently reported success.
- Added `inspectReplayLineClears` to sim-core. Evidence is recorded only when a piece lock and an increase in cumulative cleared lines occur on the same tick.
- Added Line Clear Fundamentals to the replay inspector, with success evidence and retry guidance. A lock or hard-drop input without a line clear does not pass; supplied expected-result verification is reported separately.
- Added unit coverage using the independent golden 40-line replay and a negative lock-without-clear case, plus two Chromium E2E cases for success and retry. The Chromium suite now contains 21 tests.
- These are deterministic imported-replay tests, not human-speed keyboard or physical-device validation. Manual desktop/keyboard accessibility, physical touch/mobile Safari, real OS backgrounding, storage-denied/private mode and reload recovery remain outstanding.
- Next: continue with a distinct replay-verifiable learning objective and explanatory feedback. Do not infer skill/finesse ratings from aggregate input counts.
- Constraints unchanged: private repository; CircleCI only; no paid spend/overages; no deployment without explicit approval; preserve original media.


## 2026-12-20 — PR #98 merged; Multi-line Clear drill added

- Re-polled PR #98 exact head `9285f4589db58a67c84f997f32927e097947b1b9`: CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e` both passed.
- Confirmed PR #98 was open and mergeable, with no review submissions or inline review threads. Squash-merged using the expected head SHA.
- PR #98 merge commit: `a5670b39e3d2fd4f915c94da8b7ea82817243e11`. Verified the live `main` branch points to that exact SHA.
- Added `inspectReplayMultiLineClears` to sim-core. It reuses line-clear evidence and accepts only a single lock that adds at least two cleared rows.
- Added Multi-line Clear Fundamentals to the replay inspector, with success evidence and retry guidance. A single-line clear or lock without a clear cannot pass.
- Added positive golden-replay and negative no-clear unit coverage, plus two Chromium E2E cases. The successful PR-head run covers 23 Chromium E2E tests in total.
- A first browser run on the preceding PR head exposed an uninitialised inspection variable that caused replay imports to fail and cascaded into existing drill tests. Fixed it in the final PR head before the successful exact-head CI run.
- These are deterministic imported-replay tests, not human-speed keyboard or physical-device validation. Manual desktop/keyboard accessibility, physical touch/mobile Safari, real OS backgrounding, storage-denied/private mode and reload recovery remain outstanding.
- Post-merge CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e` both passed on exact merge SHA `a5670b39e3d2fd4f915c94da8b7ea82817243e11`.
- Next: continue the replay-backed learning curriculum with a distinct measurable objective, while keeping criteria tied to deterministic state transitions. Do not infer skill/finesse ratings from aggregate input counts.
- Constraints unchanged: private repository; CircleCI only; GitHub Actions allowance exhausted; no paid spend/overages; no deployment without explicit approval; preserve original media.


## 2026-12-20 — PR #99 merged; Hard Drop drill validated

- PR #99 head `438f664548eddf14c346a14ddff971c027ffb212` passed CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e` on the exact PR head.
- Squash-merged PR #99 to `main` at `b3608ae9c9678668b5a3fd19a4956c4eaeb2f6a0`; verified `main` points to that exact merge SHA.
- The first post-merge status poll showed both checks pending. A subsequent poll of the exact merge SHA confirmed `ci/circleci: test = success` and `ci/circleci: browser-e2e = success`.
- Added `inspectReplayHardDrops` in sim-core. It records evidence only when a hard-drop press and a locked-piece count increase occur on the same tick; the input alone cannot pass.
- Added Hard Drop Fundamentals (DRILL 05) to the replay inspector, with tick/piece success evidence and retry guidance when no same-tick lock is confirmed.
- Added positive/negative sim-core coverage and two Chromium E2E cases. The suite now contains 25 tests. These are imported deterministic replay tests, not human-speed keyboard or physical-device validation.
- Updated project state, task tracker and browser validation matrix. Manual desktop/keyboard accessibility, physical touch/mobile Safari, real OS backgrounding, storage-denied/private mode and reload recovery remain outstanding.
- Next: inspect the current replay event/state model for another distinct drill whose success can be proved by canonical state, rather than raw input counts. No deployment, paid service or GitHub Actions used; repository remains private and CircleCI-only.

## 2026-12-20 — PR #100 merged; Soft Drop drill

- PR #100 exact head `3a5555982fa5aac38e8febe28f4a7f0129a66212` passed both CircleCI checks (`ci/circleci: test`, `ci/circleci: browser-e2e`). Review submissions and inline threads were empty; GitHub reported the PR mergeable.
- Squash merge: `af0292e1fdb1bd4ef9d58a5a0eca55d4d080c14a`; verified `main` points to this exact SHA.
- Implemented replay-backed Soft Drop Fundamentals (DRILL 06). Success requires the replayed active piece to descend exactly one row while soft drop is held, with no lock or piece change. Added three sim-core tests and two Chromium E2E cases, including a negative insufficient-duration case.
- Corrected an E2E timing race by waiting for the golden replay import status before reading its simulation build ID.
- Post-merge CircleCI status had not populated when this entry was written; do not mark the merge fully validated until both checks pass on the exact merge SHA.
- Next: verify post-merge CircleCI, then finish the four-file documentation closeout and verify CI on the documentation commit. No deployment; no Actions; CircleCI only; no paid spend.


## 2026-12-20 — PR #100 merged; Soft Drop drill and CI close-out

- PR #100 exact head `3a5555982fa5aac38e8febe28f4a7f0129a66212` passed CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e`.
- Squash-merged PR #100 to `main` at `af0292e1fdb1bd4ef9d58a5a0eca55d4d080c14a`; verified the live main ref and independently polled both CircleCI checks on the exact merge SHA. Both passed.
- Added `inspectReplaySoftDrops`: success requires canonical replay state to show the active piece descending exactly one row while soft drop is held, without a lock or piece change.
- Added Soft Drop Fundamentals (DRILL 06), reporting tick, piece and row transition; input without confirmed movement receives retry guidance.
- Added three sim-core tests covering scheduled movement, insufficient duration and early release, plus two Chromium E2E cases covering success and insufficient duration. Both E2E cases wait for golden replay import confirmation before extracting the simulation build ID.
- The Chromium suite contains 27 tests. This is deterministic imported-replay coverage, not human-speed input or physical-device acceptance.
- Updated project state, task tracker and browser validation matrix. Remaining acceptance gaps: manual desktop/keyboard accessibility, physical touch/mobile Safari, real OS backgrounding, storage-denied/private mode and reload recovery.
- No deployment, paid service, GitHub Actions or asset changes. Repository remains private; CircleCI only; no paid spend/overages.
- Next: inspect the replay/simulation model for the next distinct learning objective that can be proven from canonical state. Do not infer skill/finesse ratings from aggregate input counts.
## 2026-12-20 — PR #101 merged; DAS / ARR Fundamentals validated

- PR #101 head `2017fb4c3e60f716bb7322c27016f41eb061d567` passed CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e`.
- Squash-merged PR #101 to `main` at `fc3bf0a5c26f7d834c7d99acb2184afcced2b72f`; both post-merge CircleCI checks passed on that exact merge SHA.
- Added `inspectReplayHorizontalRepeats` and DAS / ARR Fundamentals (DRILL 07). Success requires a scheduled repeat deadline and canonical state proving exactly one column of horizontal movement, without a lock or piece change. Immediate key-down movement alone does not pass.
- Added three sim-core tests (scheduled repeat success, early release, immediate movement negative) and two Chromium E2E cases (success and early release). The suite contains 29 Chromium tests.
- This remains deterministic imported-replay coverage, not human-speed keyboard or physical-device acceptance. Manual desktop/keyboard accessibility, physical touch/mobile Safari, real OS backgrounding, storage-denied/private mode and reload recovery remain outstanding.
- No backend, accounts, networked competition, telemetry, paid services, deployment, GitHub Actions or media changes. Repository remains private; CircleCI only; no paid spend/overages.
- Next: inspect the canonical simulation/replay state and current task tracker before selecting the next distinct learning objective. Keep feedback grounded in verified state transitions and do not infer skill/finesse ratings from aggregate input counts.


## 2026-12-20 — PR #102 merged; Clean Stacking Fundamentals validated

- PR #102 head `849897a30ba00903bf412a592b6c147a822cf9a4` passed CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e` on the exact PR head.
- Squash-merged PR #102 to `main` at `5af8a4a4bb9b3c7a5c88ae50220dfe381d136b12`. Both post-merge CircleCI checks subsequently passed on that exact merge SHA.
- Added `inspectReplayCleanStackPlacements` in sim-core. It counts board holes before and after a lock, accepts exactly one locked piece with no same-tick line clear and requires that the hole count not increase. Line-clearing placements are excluded so row compaction cannot hide a hole-producing placement.
- Added Clean Stacking Fundamentals (DRILL 08), showing tick, piece and before/after hole counts. The UI explicitly describes hole count as a board-shape observation, not a skill rating.
- Added three sim-core tests (clean placement, hole increase rejected, line-clear placement excluded) and two Chromium E2E cases (success and no-placement negative). The Chromium suite contains 31 tests.
- These tests use deterministic imported replays; they are not human-speed keyboard or physical-device acceptance. Manual desktop/keyboard accessibility, physical touch/mobile Safari, real OS backgrounding, storage-denied/private mode and reload recovery remain outstanding.
- Next: review the canonical input/placement/replay model for the roadmap's Finesse objective. Only implement a measure if the reference and required evidence are defensible; do not infer finesse ratings from aggregate input counts.
- No backend, accounts, networked competition, telemetry, paid services, deployment, GitHub Actions or media changes. Repository remains private; CircleCI only; no paid spend/overages.


## 2026-12-20 — PR #103 merged; first Finesse placement-evidence segment

- PR #103's Finesse evidence model was squash-merged at `f93a6b2ef34fe72d0d2065ff58874d5d2c6dcedc`. CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e` both passed on that exact merge SHA.
- Started `feat/finesse-placement-evidence` from the validated merge commit.
- Added `inspectReplayPiecePlacements` in sim-core. It segments canonical replay state from initial spawn or successful HOLD replacement through a confirmed lock, preserving start tick, piece state, starting board, ordered events and lock tick.
- Exact locked cells are exposed only when a non-line-clearing board delta contains exactly four newly occupied cells. Line-clear compaction, same-tick HOLD-and-lock and unexpected deltas withhold geometry rather than guessing.
- Added `docs/fixtures/replay-piece-placement-basic-v0.1.json` and sim-core coverage for a hard-drop lock, HOLD replacement, unresolved pieces and same-tick HOLD/lock ambiguity.
- Updated the Finesse evidence model, task tracker and project state. The full golden fixture matrix and deterministic reference search remain outstanding; no finesse score or browser UI was added.
- The new branch has not yet been run through CircleCI. No test, type-check or browser pass is claimed at this checkpoint.
- Constraints unchanged: private repository; CircleCI only; GitHub Actions allowance exhausted; no paid services or overages; no deployment without explicit approval; preserve original media.


## 2026-12-20 — PR #104 merged and post-merge CI verified

- Owner confirmed both post-merge CircleCI checks passed. Independently re-polled exact main/merge SHA `6618da43cee0ee358d179b74a462df8b3a2be177`: `ci/circleci: test = success` and `ci/circleci: browser-e2e = success`.
- PR #104 exact head `f542879f7727d985ecb365173e0a5c760a8de381` had both CircleCI checks passing before merge. PR #104 was squash-merged; live `main` points to the merge SHA above.
- The implementation segments replay piece lifecycles from initial spawn or successful HOLD replacement through confirmed lock, preserving the starting state/board and ordered event slice. It exposes locked cells only when a four-cell board delta is reliable; line clears and ambiguous same-tick HOLD/lock cases withhold geometry.
- Basic hard-drop fixture and sim-core coverage include normal lock, HOLD replacement, unresolved placement and same-tick ambiguity. No finesse grade, reference optimum, UI, backend or deployment was added.
- Updated task and validation records. Next: expand independent golden placement fixtures across all seven pieces and mechanics cases, then build a deterministic bounded reference search only after the oracle matrix is independently reviewable.
- Manual desktop/keyboard accessibility, physical touch/mobile Safari, OS backgrounding, storage-denied/private mode and reload recovery remain separate acceptance work.
- Constraints unchanged: private repository; CircleCI only; GitHub Actions allowance exhausted; no paid services/overages; no deployment without explicit approval; preserve original media.

## 2026-12-20 — Finesse placement fixture matrix increment

- After confirming both CircleCI checks on PR #105 merge SHA `a1df0bba88aac64771c33da50dd82d67e74cea78`, started `feat/finesse-placement-fixture-matrix`.
- Added 28 explicit expected-cell cases covering I/J/L/O/S/T/Z × orientations 0/R/2/L at a fixed interior anchor.
- Added sim-core coverage for expected piece cells, exact locked board cells and collision when a blocker overlaps a mino.
- Linked the new geometry matrix to the existing dedicated SRS kick, boundary, stack-obstruction and DAS/ARR fixture suites. These existing suites are not replaced.
- The fixture increment does not test replay-derived placement parity, spawn-to-target reachability, finesse cost or optimality. CircleCI has not yet validated this branch at this checkpoint.



## 2026-12-20 — PR #106 verified; replay-path fixture increment in progress

- Re-polled exact PR #106 head `8c2c5802a9efd41a514006bd8f307635c80cc70f`: CircleCI test and browser-E2E both passed. Confirmed no review submissions or inline review threads; squash-merged using the expected head SHA.
- PR #106 merge commit: `ee6892b81ad5b929a0bbb7fe1fd474c6f55eeac7`. Both CircleCI post-merge checks subsequently passed on that exact SHA.
- Created `test/replay-placement-path-fixtures` from the validated merge commit.
- Added a hand-derived two-case replay fixture: I-piece clockwise rotation then lock; and right key-down, immediate movement, DAS repeat at tick 40, then hard drop at tick 41. Explicit expected locked cells are stored in the fixture rather than generated by the test.
- Added a sim-core test that compares canonical replay segmentation and confirmed locked-cell geometry with both fixture cases.
- The rotation case is unobstructed and uses the zero-offset kick candidate. Non-zero SRS kick outcomes and stack/boundary placements are still missing. No finesse cost or optimality metric is introduced.
- The new branch has not yet been validated by CircleCI; exact PR-head checks are pending.
- No browser/UI changes, manual device validation, paid services, GitHub Actions or deployment. Repository remains private; CircleCI only.


## 2026-12-20 — PR #107 post-merge verified; ARR replay fixture added

- PR #107 was squash-merged at `257d9ce4153ff100c0344c71acbd2541f86d5774`. CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e` both passed on the exact merge SHA.
- Started `test/replay-arr-placement-path` from that validated merge commit.
- Added a third independently hand-derived replay placement case for the first ARR repeat: right key-down on tick 0, DAS at tick 40, ARR at tick 48, hard drop at tick 49, expected horizontal I cells x=6..9 on row 39.
- The existing fixture-driven sim-core test consumes all cases; no test result is claimed until CircleCI validates this branch.
- Non-zero SRS kick, stack/boundary observed paths and HOLD/reference parity remain outstanding. No finesse score, UI, backend, paid service or deployment was added.
- Constraints unchanged: private repository; CircleCI only; GitHub Actions allowance exhausted; no paid spend/overages; no deployment without explicit approval; preserve original media.


## 2026-12-20 — PR #108 merged and post-merge validated

- Re-polled PR #108 exact head `8ed4deac253c43e54b5e4cbadc565563e4a55806`: CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e` both passed.
- Confirmed PR #108 was squash-merged at `e8582c43843a298121e4aef74ef69fe6f6d21c46`; no review submissions or review threads were returned.
- Independently verified both CircleCI checks passed on the exact merge SHA.
- The replay fixture now reaches x=6 using immediate right movement at tick 0, DAS at tick 40 and ARR at tick 48, then hard-drops on tick 49. Expected locked cells are x=6..9 on row 39.
- Reviewed the current roadmap and finesse evidence gate. Next: create independently reviewable replay placements that force non-zero SRS kicks and stack/boundary interactions, then extend HOLD/reference parity. Do not start bounded reference search or publish a finesse grade before those evidence gates pass.
- No UI, backend, score, paid service, GitHub Actions, deployment or media changes. Repository remains private; CircleCI only.


## 2026-12-20 — PR #110 floor-kick replay fixture in progress

- PR #109 merge SHA `6d92544bb19e4a77fd72a2bedf518f1b7043c965` passed both CircleCI checks before this increment began.
- Created `test/replay-floor-kick-path` from that exact validated merge.
- Added a hand-derived I-piece floor-kick replay case: soft-drop steps through tick 240, fourth 0>R SRS candidate at tick 252, same-tick soft-drop movement to origin (4,36), then hard-drop lock at tick 253.
- The test checks both the intermediate piece state and exact locked cells (6,36) through (6,39), alongside the replay segment boundary.
- Stack-obstructed kick paths and HOLD/reference parity remain open. No finesse score, reference search, UI, backend, paid service or deployment is introduced. CircleCI validation is required before merge.



## 2026-12-20 — stack-obstructed replay kick fixture PR #111

- Confirmed both CircleCI checks passed on PR #110 merge SHA `294b3eba02bc3e4d71007ba4f0fa4fa27c602cbe`.
- Started `test/replay-stack-kick-path` from that exact validated merge.
- Added a seed-A I/O/Z replay: I hard-drops to row 39; O moves left and locks on rows 37–38; Z soft-drops to origin (3,35).
- The Z clockwise rotation is independently derived to reject candidate 0 at (4,37), reject candidate 1 at (3,37), and accept candidate 2 at origin (2,34). Hard drop locks (4,34), (3,35), (4,35), (3,36).
- Added fixture assertions for both blockers, candidate-2 clearance, intermediate rotation state, per-piece start board and exact lock cells.
- This is a single stack-obstructed non-zero-kick path. HOLD/reference parity and the full reference-search evidence matrix remain open. No production simulation, UI, backend, finesse score, paid service or deployment changed.


## 2026-12-20 — PR #111 generic replay fixture test correction

- CircleCI exposed a test-scope issue: the generic single-piece rotation/DAS test iterated over the newly added three-piece I/O/Z stack-kick replay and incorrectly expected exactly one placement segment.
- The dedicated stack-obstructed kick test correctly passed, including the three lifecycle segments and Z placement assertions.
- Narrowed the generic test to fixture cases without a `rotation_tick` (the single-piece rotation/DAS cases); floor-kick and stack-kick cases remain covered by their dedicated tests.
- Awaiting exact-head CircleCI test and browser-E2E validation; PR #111 remains unmerged.

## 2026-12-20 — HOLD-replacement replay placement fixture in progress

- Confirmed both post-merge CircleCI checks passed on PR #111 merge SHA `d3b85f448d773b92f2a20ca6d44b5eceead7b713`.
- Started `test/replay-hold-placement-path` from that validated merge commit.
- Added a hand-derived seed-A replay: HOLD stores the initial I piece on tick 0 and replaces it with the queued O at spawn origin (4,18); hard drop on tick 1 locks O at columns 4–5, rows 38–39.
- Added a dedicated sim-core test that checks the initial I segment ends as held, the O placement segment starts at the HOLD event sequence with an empty board, and the confirmed lock cells/events match the independent fixture. It also asserts the held piece is I.
- The fixture and test are authored; no local execution is claimed. Exact PR-head CircleCI validation is required before merge.
- Next: inspect the HOLD replacement path for occupied-hold swap and input/timing continuity cases. Do not introduce a finesse cost, reference optimum or grade before the evidence matrix and cost/search contract are complete.
- No production simulation, UI, backend, paid service, GitHub Actions, deployment or media assets changed. CircleCI only; repository remains private.


## 2026-12-20 — PR #112 post-merge validation and occupied-HOLD increment

- Re-polled PR #112 head `7b7d203ea726f51b7c4be97273bd77dd3673af4b`: CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e` both passed.
- Squash-merged PR #112 at `4d3338387740f390b6423b7d9f6ed63bedc94ed7`; both post-merge CircleCI checks passed on that exact SHA.
- Reviewed the roadmap, research register, replay contract, task backlog and finesse evidence gate. Next evidence increment is occupied-HOLD observed placement; existing simulation tests already cover DAS and soft-drop timing behaviour across HOLD.
- Started `test/replay-occupied-hold-continuity` from the validated merge. Added an I/O/Z/I occupied-HOLD replay fixture and a dedicated test for four lifecycle segments, the second replacement boundary, its occupied starting board and exact lock geometry.
- No local test execution is claimed; exact PR-head and post-merge CircleCI checks remain required. No production simulation, UI, backend, paid service, GitHub Actions, deployment or media changes.


## 2026-12-20 — occupied-HOLD ARR continuity replay increment

- Re-polled PR #113 merge SHA `23f98d6a479f8debf546f0816233c83d70a48e86`: CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e` both passed on that exact SHA.
- Reviewed the roadmap, research register, replay event contract, task backlog and finesse evidence gate before selecting the next increment.
- Started `test/replay-hold-arr-continuity` from the validated merge SHA.
- Added a seed-A replay with left held from tick 0: immediate movement and DAS occur before HOLD at tick 44; O locks on tick 45; occupied HOLD restores I on tick 46; ARR remains due on tick 48 and moves I to x=2; hard drop on tick 49 locks the replacement above the O stack.
- Added fixture assertions for the four piece lifecycle segments, both HOLD boundaries, replacement starting board, post-ARR active-piece state and exact locked cells.
- Exact-head CircleCI validation remains pending. No local test execution is claimed. No production simulation, UI, backend, paid service, GitHub Actions, deployment or media assets changed.


## 2026-12-20 — PR #114 close-out and opposite-direction fallback increment

- Re-polled PR #114 exact head `eff90b799ec16f42b95f1e54002fcc84b2788e81`: CircleCI `test` and `browser-e2e` both passed. PR #114 was merged at `4fc44d25a6281620f83ff352db71d72ec9243bed`; both post-merge checks passed on that exact SHA.
- Re-read `docs/ROADMAP.md`, `docs/TASKS.md`, `docs/RESEARCH_REGISTER.md`, `docs/REPLAY_EVENT_CONTRACT_V0_1.md` and `docs/FINESSE_EVIDENCE_MODEL.md`.
- Started `test/replay-opposite-direction-fallback-hold` from the validated merge commit.
- Added an independent replay where left remains held while right is the active direction across empty and occupied HOLD; releasing right on tick 47 starts fresh left DAS for tick 87, moves the restored I to x=2, and hard drop on tick 88 confirms its lock above O.
- Added fixture and replay-segmentation assertions plus updates to the task, project-state, session and finesse evidence documents.
- Exact PR-head CircleCI validation remains outstanding. No local test execution is claimed; no production simulation, UI, backend, paid service, GitHub Actions, deployment or media assets changed.


## 2026-12-20 — PR #115 merged and post-merge validation complete

- Re-polled PR #115 merge SHA `c15fb064119d8bbe73c316ad6dd7f3907e045717`: CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e` both passed on that exact commit.
- PR #115 is fully merged and validated; the branch was based on the validated PR #114 merge and the PR-head checks had also both passed before merge.
- The new independent I/O/Z/I replay covers opposite-direction priority and release fallback across empty- and occupied-HOLD transitions. Releasing right on tick 47 falls back to held left, starts fresh DAS due on tick 87, moves the restored I to x=2, and hard-drops it on tick 88. Fixture assertions cover held state, repeat deadline, four piece lifecycle segments, occupied starting board and exact lock geometry.
- Re-read the roadmap, task backlog, research register, replay contract and finesse evidence model. Next evidence increment: inspect and cover soft-drop combined with horizontal fallback and lock-delay interactions. Continue to defer bounded reference search and finesse grading until mechanics coverage, cost and completeness requirements are accepted.
- No production simulation, UI, backend, paid service, deployment, GitHub Actions or original media changed. CircleCI only; no paid spend/overages. No local test execution is claimed; validation evidence is from the exact PR-head and merge-SHA CircleCI checks.


## 2026-12-20 — combined soft-drop and blocked-fallback replay increment

- Confirmed PR #116 merge SHA `eafe6ac0e19cd53a537e5e5134b511113a3f33ad` passed both CircleCI checks: `ci/circleci: test` and `ci/circleci: browser-e2e`.
- Re-read the project task backlog, roadmap, research register, replay event contract and finesse evidence model before selecting the next observed/reference parity gap.
- Started `test/replay-soft-drop-fallback-lock` from the validated PR #116 merge.
- Extended the occupied-HOLD I/O/Z/I replay: soft drop is held from tick 0 through the empty-HOLD replacement, O lock and occupied-HOLD swap. The restored I reaches row 37 on tick 286 but is not yet grounded; it can descend once more at the right wall.
- Releasing right on tick 286 falls back to held left with a fresh DAS deadline at tick 326. The tick-326 repeat is blocked by the wall and O stack, is consumed without movement or a lock-delay reset, and leaves grounded elapsed time at 28 ticks (ground contact began on tick 298). Hard drop on tick 327 confirms the lock cells at columns 6–9, row 39.
- Updated the independent replay fixture and dedicated replay-segmentation test. No production simulation code changed. The expected intermediate states and lock cells are authored in the fixture.
- The first PR-head test run failed because the original expected x-position was incorrect. The fixture and assertions have been corrected; exact-head CircleCI revalidation is pending. No local tests are claimed. No UI, backend, paid service, deployment, GitHub Actions or original media changed; CircleCI only.


## 2026-12-20 — correction to combined soft-drop/fallback replay

- Reviewed the PR #117 CircleCI failure supplied in the conversation. The dedicated replay test expected the restored I at x=3, but the actual canonical replay had moved it to x=6 against the right wall before the grounded checkpoint.
- Corrected the independently authored fixture and assertions: releasing right falls back to left, but the due tick-326 repeat is blocked by both the wall and the O stack. The repeat is consumed without movement or a lock-delay reset; grounded elapsed time reaches 28 ticks by the end of tick 326 (ground contact begins on tick 298). Hard drop at tick 327 confirms cells at columns 6–9, row 39.
- Reclassified this case as blocked-fallback lock-timing evidence, not a successful grounded lock-reset case. No production simulation changes. Updated PR #117 docs and test only. CircleCI revalidation is pending; no local test execution is claimed.


## 2026-12-20 — PR #117 validated; grounded reset-cap replay started

- Re-polled exact PR #117 merge SHA `87e2776bd9da30c8c2c1353d96981553e8d39a1f`: CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e` both passed.
- Re-read the roadmap, task backlog, replay event contract and finesse evidence model before selecting the next evidence increment.
- Started `test/replay-grounded-lock-reset-cap` from the validated merge SHA.
- Added a hand-derived seed-A replay path: soft drop reaches grounded contact on tick 252; 16 successful horizontal movements follow. Movements 1–15 consume the allowed lock resets; movement 16 succeeds without another reset and advances grounded elapsed time to one tick. Hard drop on tick 269 confirms the final I lock at columns 3–6, row 39.
- Added independent fixture expectations and a dedicated replay test for grounded state, reset counts, timer behaviour and exact locked cells. No production simulation code changed.
- Exact-head CircleCI validation remains pending. No local test execution is claimed; no deployment or paid services. CircleCI only; original media preserved.


## 2026-12-20 — PR #129 validated; replay security threat model started

- Re-polled exact main/PR #129 merge SHA `995814e9236a113797b5c1ee1fb7b3ce26d57172`: CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e` both passed.
- Re-read the roadmap, task backlog, replay event contract, ADR-0003 and replay executor before selecting the next work package.
- Created `docs/replay-security-threat-model` from that validated main commit.
- Added `docs/REPLAY_SECURITY_THREAT_MODEL.md`, a draft threat model for local replay import/export and the future authoritative online replay/score boundary. It covers forged results, version/build allow-lists, bounded execution, idempotency, object-level authorisation, privacy defaults, safe rendering, sharing, review/appeal, retention/deletion and ranked-launch release gates.
- Updated UT-008 to In progress and recorded the work in the task backlog.
- This is a design/control baseline only: no backend, accounts, replay storage, signatures, ranked submissions, leaderboard or deployment were implemented. No paid service, GitHub Actions or media assets changed. Exact-head CircleCI validation is required before merge.


---

## 2026-12-20 — Local replay resource-boundary hardening

**Base:** `7179d1b6feb573e54edc7bbcb588f93895d54816`  
**Branch:** `security/bounded-replay-metadata`

### Work completed
- Added an executor ceiling of 100,000 canonical events. The event array is rejected before per-event validation or simulation when it exceeds the limit.
- Added strict display-only metadata validation: JSON-compatible values only, maximum nesting depth four, maximum 512 values and maximum 16 KiB UTF-8 encoded size. Cycles, non-finite numbers, unsupported value types and non-plain objects are rejected.
- Added negative tests for oversized event arrays, metadata depth/size/value-count overflow, cycles and non-JSON numbers, plus a valid metadata case.
- Updated the replay contract and security threat model with the implemented local limits. Clarified that online ingress, concurrency, rate, duration and storage quotas remain separate future server requirements.
- Reconciled the current-state headers in `PROJECT_STATE.md` and `TASKS.md` to identify PR #130 as merged and validated. Historical checkpoint notes remain preserved.

### Validation
- No local test execution is claimed. CircleCI `test` and `browser-e2e` must pass on the exact PR head and then separately on the merge SHA.
- Static review only at this point. No replay schema version, simulation behaviour, UI, backend, deployment, paid service or media asset changed.

### Next actions
1. Review the exact diff and type/runtime compatibility of the metadata validator.
2. Wait for both required CircleCI jobs on the PR head before merging.
3. Verify both jobs again on the exact merge commit.
4. Keep the online ranked-submission release gates unchanged.


---

## 2026-12-20 — PR #131 validated; mechanics conformance audit started

- PR #131 was squash-merged at `489c3db199ee8108284c5360cca855449577fd46`.
- Both post-merge CircleCI checks passed on that exact merge SHA: `ci/circleci: test` and `ci/circleci: browser-e2e`.
- Reviewed the active task backlog, roadmap, research register, replay contract, finesse evidence model and current sim-core test inventory.
- Confirmed the project has strong selected unit, simulation and replay evidence, but no complete mechanics/input-timing matrix. In particular, SRS kick outcomes, lock-delay interaction combinations, same-tick event permutations, cross-runtime parity and actual iPhone input/performance remain incomplete.
- Created `docs/MECHANICS_CONFORMANCE_MATRIX.md` to distinguish unit, simulation, replay, independent golden and complete-matrix evidence. It records existing evidence by test suite and defines the required dimensions and acceptance gates.
- Linked the matrix from UT-002/UT-003 task status. No gameplay code or ruleset values changed in this audit increment.
- Current branch: `test/mechanics-conformance-matrix`, based on the validated PR #131 merge.
- Next: turn the matrix into stable machine-readable case IDs and close the highest-risk missing interaction coverage. Add independent complete-run and top-out replay goldens; do not derive expected values from the executor.
- Reference search/finesse grading remains blocked on matrix completion, an approved explicit input-cost model and a search-completeness contract. No deployment, paid service, GitHub Actions, backend or original media changes.


---

## 2026-12-20 — Simulation-level SRS lock-boundary coverage

**Base:** `4d63b4ff4eed8992847f3b78bf032a5e443d24c8` (PR #133 post-merge CircleCI checks passed)  
**Branch:** `test/simulation-lock-rotation-boundaries`

### Audit findings
- Re-read the mechanics case inventory, conformance matrix, SRS unit fixtures, simulation tick orchestrator, lock-delay helpers and existing replay integration tests.
- Confirmed the existing grounded-rotation simulation test only exercises a non-boundary reset. The reset-cap and failed-rotation expiry cases were only represented by isolated lock-delay helper coverage.
- Canonical replay fixtures begin from seeded runs; these two boundary states are more directly and transparently tested through prepared canonical simulation states rather than pretending they are seed-reachable replay fixtures.

### Work added
- Added a simulation-tick test where a grounded T rotation at elapsed tick 119 consumes reset 15, leaves the timer at zero for the action tick, and advances to one on the following tick.
- Added a simulation-tick test with every SRS candidate obstructed. The failed rotation leaves the orientation unchanged; elapsed tick 119 advances to 120, locks the original piece and proceeds to the next spawn without a line clear or top-out.
- Added stable evidence IDs to `MECHANICS_CASE_INVENTORY_V0_1.json` and updated the conformance matrix. These are selected S-level cases, not a complete lock-delay matrix.

### Validation and limits
- No local test execution is claimed. CircleCI `test` and `browser-e2e` must pass on the exact PR head and separately on the merge SHA.
- No production simulation behaviour, ruleset timing, replay schema, UI, backend, deployment, paid service, GitHub Actions or original media changed.
- Reference search/finesse grading remains blocked on full mechanics parity, the approved input-cost model and the search-completeness contract.


---

## 2026-12-20 — Same-tick HOLD, rotation and hard-drop simulation coverage

**Base:** `0e0615486c0ec15fab10c654d8f4cd6fd272de99` (PR #134 post-merge CircleCI checks passed)  
**Branch:** `test/same-tick-hold-rotate-drop`

- Audited the existing ADR-0005 same-tick fixture runner and machine-readable mechanics inventory. Existing cases covered HOLD followed by rotation, and HOLD followed by hard drop, but not the triple sequence in one tick.
- Added a simulation integration test for ordered HOLD → clockwise rotation → hard drop. It checks that HOLD draws the replacement T, rotation applies to that replacement, the rotated piece is what locks, the outgoing J is held, the next S piece spawns, queue order advances correctly, HOLD becomes available again, and the tick count is exact.
- Updated the inventory from a complete gap to selected S-level coverage. Reverse orderings and replay-level pairwise/triple cases, plus held-control continuity, remain explicit gaps.
- No production simulation or ruleset behaviour changed. No local test execution is claimed; CircleCI test and browser E2E are required on exact PR head and merge SHA.
- Reference search/finesse grading remains blocked on full mechanics parity, approved input-cost model and search-completeness contract.


---

## 2026-12-20 — Independent oracle correction for HOLD/rotation/drop

- Confirmed PR #135 merge SHA `c8040c92eda8aeb0998b704ed0ed178730898537` passed both post-merge CircleCI checks.
- Reviewed the newly added HOLD → clockwise rotation → hard-drop test and found its expected board was calculated using the same production rotation and hard-drop helpers as the simulation. This was not an independent expected-result oracle.
- Replaced that self-derived expectation with literal independently specified T-piece locked coordinates: [4,37], [4,38], [5,38], [4,39]. The test still executes the complete canonical simulation tick and asserts held piece, queue, next spawn, lock count and elapsed tick.
- Updated the machine-readable inventory baseline to the validated PR #135 merge and documented the stronger expected-cell assertion.
- Test-only and documentation changes; no production mechanics changed. CI remains required on exact PR head and merge SHA.


---

## 2026-12-20 — Same-tick HOLD / hard-drop replay ordering

**Base:** `7cbd6e667ed21ad991fda9bd47100bd924a5c5c9` (PR #136 post-merge CircleCI test and browser E2E checks passed).

- Added paired canonical replay cases for HOLD → hard drop and hard drop → HOLD on the same tick.
- With seed A, the first ordering holds the initial I, draws O and locks O; the reverse ordering locks I and ignores the later HOLD because hard drop has established the event cutoff.
- Both paths assert exact literal locked-cell coordinates, held-piece state, lock count and next spawned piece.
- Added stable R-level evidence to the mechanics case inventory and recorded remaining reverse-rotation and held-control gaps.
- Test and documentation changes only; no production simulation, replay schema, UI or ruleset behaviour changed.
- CircleCI test and browser E2E are required on the exact PR head and merge SHA. No local test execution is claimed.
- Reference search/finesse grading remains blocked on full mechanics parity, approved input-cost model and search-completeness contract.


---

## 2026-12-20 — PR #137 post-merge validation and baseline reconciliation

- Confirmed PR #137 head `c5f573137ad05ca09359c65d400bd4d7a1b275ed` passed CircleCI `test` and `browser-e2e`.
- Squash-merged PR #137 to `main` at `d129148b60d5b81fc378fa8225900f95f0ba7fd0`.
- Confirmed both CircleCI `test` and `browser-e2e` passed on that exact merge SHA.
- Reconciled the mechanics conformance matrix, machine-readable case inventory, task log and current project-state header to the validated merge.
- PR #137 adds selected replay-level same-tick HOLD/hard-drop ordering evidence only. Reverse rotation combinations and held horizontal/soft-drop continuity remain gaps.
- No production mechanics, replay schema, UI, backend, deployment, paid service or original media changed.
- Reference search/finesse grading remains gated on full mechanics parity, an approved input-cost model and a search-completeness contract.


---

## 2026-12-20 — Same-tick rotation / hard-drop replay ordering

- Added paired canonical replay cases for clockwise rotation then hard drop, and hard drop then clockwise rotation, at tick zero.
- Expected final mino coordinates are literal, independent assertions: vertical I `[[5,36],[5,37],[5,38],[5,39]]`; horizontal I `[[3,39],[4,39],[5,39],[6,39]]`.
- Both cases assert one lock and the following O spawn.
- Updated the machine-readable mechanics case inventory, conformance matrix, project-state note and task log.
- No production mechanics, replay schema, UI, backend, deployment, paid service or original media changed.
- CI validation is required on exact PR head and merge SHA; no local test run is claimed.


---

## 2026-12-20 — Same-tick HOLD / rotation replay ordering

- Added paired canonical replay cases for HOLD → clockwise rotation and clockwise rotation → HOLD.
- Used a seed with an independently checked first bag beginning L,T. HOLD → rotation leaves replacement T at orientation 1; rotation → HOLD leaves replacement T at orientation 0.
- Asserted held-piece type, queue state and elapsed tick through the canonical replay executor.
- Updated the machine-readable mechanics inventory, conformance matrix, task backlog and current project-state summary.
- No production mechanics, replay schema, UI, backend, deployment, paid service or original media changed.
- Exact PR-head and merge-SHA CircleCI test and browser-e2e checks are required; no local test execution is claimed.


---

## 2026-12-20 — Same-tick fixture execution status correction

**Base:** `ae97a38981293d56f6a1f1d4f7434a80d65e510b`  
**Branch:** `docs/correct-same-tick-fixture-status`

- Confirmed that `packages/sim-core/test/simulation.test.ts` loads all six hand-authored ADR-0005 scenarios and exercises them through the canonical `advanceSimulationTick` function, checking each scenario's expected state.
- Corrected `validation_status` in the fixture, the stale statement in the replay event contract, and the task backlog's historical/current status wording.
- Updated the project-state summary, conformance matrix and mechanics inventory baseline to PR #140's validated merge.
- Classified the fixture coverage as selected S-level simulation integration evidence, not R-level replay coverage or a complete event-order matrix.
- Documentation and fixture metadata only; no gameplay mechanics, replay schema, UI, backend, deployment, paid service or original media changed.
- No local test run is claimed; exact PR-head and post-merge CircleCI checks are required.


---

## 2026-12-20 — Future solo game modes documented

**Base:** `a70feb1a8985cf03e3bc1fc96d7e557aba8a4209`  
**Branch:** `docs/future-solo-game-modes`

- Confirmed PR #141's post-merge CircleCI `test` and `browser-e2e` checks both passed on the exact merge SHA.
- Added `docs/GAME_MODES_PLAN.md` to record candidate solo formats beyond the initial 40-line Sprint: Sprint variants, Marathon/Endless, Ultra/Time Attack, Blitz, Dig/Downstack, Survival, combo/score challenges and an original Zone-inspired solo challenge.
- Clarified that Zone/battle-like ideas can be explored as solo experiences without adding live PvP, matchmaking or multiplayer infrastructure.
- Added deferred task UT-010 and linked the plan from the Stage 3 roadmap and current project-state summary.
- This is product planning only. No gameplay code, ruleset, UI, replay schema, backend, deployment, paid service or original media changed.
- No mode has been authorised for immediate implementation; the first playable Sprint experience and its validation remain the priority.


---

## 2026-12-20 — Game mode research correction

- Responded to the owner's request to research actual Tetris game modes rather than speculate.
- Reviewed the official Tetris Effect: Connected beginner's guide and official game overview, plus the official Tetris Company/SEGA Puyo Puyo Tetris 2 product page and SEGA's mode overview.
- Replaced generic/speculative entries (Blitz, generic Survival, generic Dig, unverified 20/100-line Sprint variants) with documented solo examples: Journey, Marathon, Ultra, Sprint, Master, Chill Marathon, Quick Play, Playlists, All Clear, Combo, Target, Countdown, Purify and Mystery.
- Clarified that Zone is a mechanic used in solo Journey as well as in multiplayer modes; Zone Battle is the separate one-on-one mode. Connected is a co-operative team format and remains out of scope.
- Distinguished Puyo Puyo Tetris 2 battle rulesets from dedicated solo challenges, even though SEGA documents solo-against-AI availability.
- Reprioritised the shortlist around Marathon, Ultra, All Clear, Target, Purify and Combo, with advanced/content-heavy modes later.
- Documentation only. No gameplay code, ruleset, UI, replay schema, backend, deployment, paid service or original media changed.
- PR #142 remains subject to exact-head CircleCI validation; this correction updates its branch and restarts validation.


---

## 2026-12-20 — Bot-opponent game mode research

**Base:** `2a6a71b42e9b649efc1293500b0cc7d1cf569a72`  
**Branch:** `docs/bot-opponent-mode-research`

- Confirmed PR #142 merged and both CircleCI checks passed on its exact merge SHA.
- Researched official Tetris Effect: Connected descriptions and support FAQ, SEGA's Puyo Puyo Tetris 2 rulesets and Solo Arcade CPU modes, and the official Tetris 99 CPU Battle description.
- Documented verified examples: Zone Battle, Score Attack, Classic Score Attack, Connected, six Puyo Puyo Tetris 2 battle rulesets, CPU Battle, Endurance and Tetris 99's 98-bot CPU Battle.
- Distinguished local bot matches from live human multiplayer and did not imply that Connected's co-op format is already a suitable solo mode.
- Proposed a staged UTetris direction: deterministic bot harness, Score Attack versus one bot, basic Versus/Garbage Battle, an original Zone-style ruleset, then Endurance/multi-bot and distant battle-royale experiments.
- Added `docs/BOT_OPPONENT_MODES_PLAN.md`, UT-011, and roadmap/project-state cross-references. This is research and planning only; no gameplay code, UI, replay schema, backend, deployment, paid service or original media changed.
- Exact PR-head and post-merge CircleCI validation required.


---

## 2026-12-20 — Replay-level lock-delay ledge departure and re-grounding

**Base:** `2f39154d89002b3d68695e12e62b17d8fe2a5abb` (PR #144 post-merge CircleCI `test` and `browser-e2e` checks passed).  
**Branch:** `test/replay-lock-ledge-reground` (final PR head `7b0f9b92a391fc4d5e1d59e854e9dc765d27eb70`).

- Added a canonical replay path using seed A: hard-drop the initial I to form a ledge, land the following O on it, then move the O beyond the ledge edge.
- Asserted that the lock timer becomes null while airborne and remains suspended through an airborne interval.
- Soft-dropped the O onto the floor and asserted the first re-grounded tick starts a fresh timer at zero; it remains active at 119 subsequent grounded ticks and locks on the 120th.
- Asserted the exact final locked-cell coordinates for both pieces.
- Updated the mechanics evidence matrix and machine-readable case inventory. This is selected R-level evidence, not a complete lock-delay interaction matrix.
- No production simulation code or ruleset values changed. Exact PR-head and post-merge CircleCI `test` and `browser-e2e` checks are required; no local test execution is claimed.
- No deployment, paid service, GitHub Actions or original media changes.


---

## 2026-12-20 — PR #145 merged and post-merge validation completed

**Main merge:** `1e88e00ea8c5cc4b10cf0af4b7988634b677e883`  
**PR head:** `7b0f9b92a391fc4d5e1d59e854e9dc765d27eb70`  
**PR:** [#145](https://github.com/sixtoast/UTetris/pull/145)

- Confirmed both CircleCI checks passed on the exact merge commit: `ci/circleci: test` and `ci/circleci: browser-e2e`.
- Reconciled the current-state checkpoint, task status, conformance matrix baseline and machine-readable inventory baseline with the merged code.
- The ledge departure/re-grounding scenario remains selected R-level evidence only; the broader lock-delay interaction cross-product and mechanics matrix remain incomplete.
- Documentation-only follow-up. No simulation rules, production code, deployment, paid service or original media changed.


---

## 2026-12-20 — Replay-level failed movement at lock expiry

**Base:** `7af55a25994f60e4e809302ce0b09554002fd206` (PR #155 merge; post-merge CircleCI test passed and browser-e2e was pending at branch creation).  
**Branch:** `test/replay-failed-move-lock-expiry-current`.

- Ported the focused failed-movement/lock-expiry replay case onto the current main commit because the earlier PR branch had diverged from main.
- The replay moves the seed-A horizontal I to the left wall, confirms 119 elapsed grounded ticks, attempts a blocked left movement, and asserts lock on the 120th tick with literal final cells.
- Updated the machine-readable mechanics inventory, conformance matrix and task record. This remains selected R-level evidence, not completion of the lock-delay interaction matrix.
- Test and documentation changes only; no production simulation behaviour or ruleset values changed.
- Exact PR-head and post-merge CircleCI `test` and `browser-e2e` checks are required. No local test execution is claimed.
- No deployment, paid service, GitHub Actions or original media changes.


---

## 2026-12-20 — Automatic analysis for live Sprint results

**Base:** `62f9184266b5145829c8df61f2b41f02d39e744e` (PR #156 merged; both post-merge CircleCI checks passed).  
**Branch:** `feat/live-run-analysis-feedback`.

- Reused analytics returned by the existing verified live-run replay path and displayed them in the Replay inspector immediately after Sprint completion.
- Added a result-overlay action to jump directly to the analysis section.
- Kept playback controls and replay-backed drills reserved for imported replays; stale imported drill results are cleared when a new run begins.
- Extended the existing live Sprint browser E2E scenario to check analysis visibility, status and navigation.
- No production simulation rules, scoring, replay schema, dependencies, backend, paid services or deployment changed.
- CircleCI validation on the exact PR head and resulting merge SHA remains required. No local test run or physical-device validation is claimed.


### CI follow-up — PR #157

- Exact PR head `466aeb300afae3b353062c9a729d21d072f12890`: CircleCI `test` passed; `browser-e2e` failed.
- PR remains open and mergeable but is not approved for merge.
- PR comments contain no failure details. The connected repository tools expose the status and CircleCI job URL but not the CircleCI job log. No speculative code change or rerun was made; obtain the failed Playwright output, fix the demonstrated cause, then require both checks to pass on the updated exact head.


### PR #157 validation update — 2026-12-20

- Re-fetched PR #157 and reviewed the complete current diff across the Sprint UI, stylesheet, E2E flow and project records.
- Added explicit `[hidden]` CSS handling for replay elements with authored display styles; this ensures playback controls, scrubber and final-board wrapper remain hidden during live-run analysis.
- Confirmed CircleCI `test` and `browser-e2e` both pass on exact PR head `cb762a7454a7ea725abc1b0cf329bb6bda135741`.
- PR remains open and mergeable. Merge is the next step; both checks must be verified again on the resulting main commit.
- No local test run, physical-device test or deployment is claimed.


---

## 2026-12-20 — Live Sprint line-clear coaching

**Base:** `09069ac919ba014439924f7ff4f9c0868b46c5f4` (PR #157 merged; CircleCI `test` and `browser-e2e` passed on the exact merge SHA).  
**Branch:** `feat/live-sprint-line-clear-coaching`.  
**PR:** [#158](https://github.com/sixtoast/UTetris/pull/158).

- Audited the existing replay analytics and drill pipeline. Live runs already displayed verified metrics but left the line-clear drill hidden; imported replays exposed the full drill set.
- Reused the existing `inspectReplayLineClears` analysis on the verified live Sprint replay and surfaced the first placement where a piece lock increased the cleared-line total.
- The drill feedback is based on the canonical replay state transition, not the presence of an input event. The live result still exposes only this one targeted insight; imported replay playback and the full drill set are unchanged.
- Extended the existing seeded 40-line Sprint Chromium scenario to assert the live line-clear drill passes and includes replay-backed feedback.
- One additional bounded replay inspection pass is performed after verification. No simulation rules, scoring, replay schema, persistence, backend, dependencies, paid services or deployment changed.
- CircleCI `test` and `browser-e2e` on the exact PR head and resulting merge SHA remain required. No local test run, manual browser acceptance, physical iPhone test or new deployment is claimed.

### Deployment checkpoint

- PR #157 merge commit `09069ac919ba014439924f7ff4f9c0868b46c5f4` is deployed to the Vercel Hobby project as READY at https://utetris.vercel.app.
- Build completed successfully; Vercel runtime scan reported no errors in the selected one-hour window.
- The available browser access did not complete a live user-journey check. No physical iPhone/mobile Safari/touch test has been performed. Treat this as an early public preview, not production readiness.


---

## 2026-12-20 — First-run keyboard guidance and mobile control readability

- PR #163 merged at `77f70dc8234eeefbe44cf09af61e2153503c5563`: HOLD and DROP labels increased to 12px while preserving 44px minimum touch targets. CircleCI `test` and `browser-e2e` both passed on the exact merge commit.
- PR #164 merged at `debbeced369aadbcae11afa84e291bd266722e88`: initial Sprint overlay now teaches the actual keyboard mappings before the player starts. Arrows move, Down soft-drops, Z counter-clockwise rotates, X clockwise rotates, Space hard-drops and C holds. Enter-to-begin hint remains.
- The existing Sprint Foundations first-run E2E now asserts each mapping and the Enter hint. CircleCI `test` and `browser-e2e` both passed on exact PR head `4b0d6bcf94c7b43453f7e24a47d0679963d77b7d`. The post-merge combined-status query returned an empty status list; do not infer post-merge CircleCI success from that response.
- Vercel production deployment for exact merge commit `debbeced369aadbcae11afa84e291bd266722e88` is READY at https://utetris.vercel.app.
- No simulation rules, scoring, replay schema, persistence, backend, dependencies or paid services changed. No manual deployed-site play-through or physical iPhone validation is claimed.
- Next product priority: validate the complete Sprint player journey and address the highest-impact usability issue found, rather than adding more standalone coaching panels.


---

## 2026-12-23 — Deterministic 100L Cheese Race merged

**Main merge:** `4455beb4bea3840b34a6e9685b58d80f18137ce9`  
**PR:** [#257](https://github.com/sixtoast/UTetris/pull/257)

- Merged the deterministic 100L Cheese Race: bounded 10×40 board, seeded queued garbage refill, original-garbage provenance, progress tracking and versioned replay support. 10L remains the default; 18L remains available.
- CircleCI unit tests passed on the exact merge commit. Browser E2E remained pending when this entry was written; do not describe the complete post-merge CI suite as green until that result is confirmed.
- Vercel check was blocked by the free daily deployment rate limit; no Vercel deployment is claimed.
- Cloudflare Pages was still configured for automatic production deployment on pushes to main. The merge therefore triggered a successful Cloudflare production build/deployment at https://80182934.utetris.pages.dev. This was unintended and contrary to the project's explicit deployment-approval constraint. Production auto-deploy has now been disabled through the Pages project source settings; preview deployments remain enabled. The setting was re-fetched and verified. No rollback was performed.
- Updated README, roadmap and project-state checkpoint to record the merge, exact validation state and deployment controls.
- Manual desktop journey and physical iPhone/mobile Safari validation remain outstanding. No physical-device acceptance or production-readiness claim is made.
- No paid services were added. No gameplay changes were made in this documentation follow-up.


---

## 2026-12-23 — Final 100L post-merge CI and documentation checkpoint

**Main merge:** `4455beb4bea3840b34a6e9685b58d80f18137ce9` (PR #257).  
**Documentation follow-up:** PR [#258](https://github.com/sixtoast/UTetris/pull/258).

- Confirmed CircleCI `test` and `browser-e2e` both passed on the exact PR #257 merge commit.
- Confirmed both checks also passed on PR #258's earlier head `9b4e4f346d9ba7543d2ecd2b09a828a26fc37a54`. Subsequent README-only commits changed the PR head, so the new exact head still requires both checks before merge.
- Vercel remains blocked by its free daily deployment rate limit. This is not a CircleCI failure.
- Cloudflare Pages production auto-deploy remains disabled; preview deployments remain enabled. The documentation branch has built as a preview only. No rollback or production deployment was performed during this follow-up.
- Manual desktop gameplay and physical iPhone/mobile Safari validation remain outstanding. No production-readiness or physical-device acceptance is claimed.
- Corrected the project-state and roadmap checkpoint so neither describes the already-passed mainline browser E2E as pending.


---

## 2026-12-24 — Retain downstack key moments in long replay lists

**Repository:** `sixtoast/Utetris-clean`  
**Branch:** `feat/downstack-position-first-attempt-evidence`  
**Base:** `d76214eb3101488c510aa89f8a7f3b764cae48ba`

- Fixed a mismatch between the independently sampled Cheese downstack evidence ticks and the 200-entry replay move list: required evidence ticks are now retained in the move list, with remaining slots sampled across the run.
- Preserved chronological order, original move numbers and the 200-entry DOM bound.
- Added a 401-placement unit test that asserts all required evidence ticks remain selectable.
- No simulation rules, replay format, scoring, profiles, paid services or deployment changed.
- No local or CI tests were run. Exact-head validation remains blocked by CI quota exhaustion; no merge is claimed.


---

## 2026-12-24 — Progressive evidence-based replay retry hints

**Repository:** `sixtoast/Utetris-clean`  
**Branch:** `feat/downstack-position-first-attempt-evidence`  
**Base:** `4e78a3b1f21b697486230b66bab99687316e7e7e`  
**PR:** #10 (existing; no new branch/PR)

- Replaced generic replay-retry hint copy with three progressively specific hints generated from the selected replay lock's actual piece type, orientation, x/y landing and line-clear count, plus the retry's starting orientation.
- Kept the final hint explicit that the original replay landing is a comparison reference, not a strategic optimality claim.
- Added a focused unit regression test using a T-piece target at orientation 2, column 5, row 32 and a two-line clear.
- No simulation rules, replay format, scoring, persistence, paid service or deployment changes.
- Validation is pending: GitLab pipeline 3244560216 failed before runner startup with `ci_quota_exceeded`; no test or build job ran. Keep PR #10 open pending exact-head validation.


---

## 2026-12-27 — mobile post-run result actions

**Repository:** `sixtoast/Utetris-clean`  
**Branch:** `fix/mobile-post-run-actions`  
**Base:** `2123f878c3338ef373865c0a97792c380ceb9fc4`

- Inspected `AGENTS.md`, the current project/task records, replay-review specification, live branches and open pull requests. No open PRs existed; reused one focused branch for this mobile UX defect.
- Confirmed that the existing Export Replay action was only in the Replay Inspector below the game, not on the terminal overlay. The mobile layout also only had its compact board-first arrangement while the run-status element was `status-running`.
- Added a result-overlay Export Replay button wired to the existing verified replay download handler. It appears only when the run replay has been successfully captured and is hidden on reset or capture failure.
- Added a mobile terminal layout for Sprint and Cheese, scrolled the result overlay into view without focus stealing the scroll, and made the result card scrollable with nonessential keyboard hints hidden on narrow screens.
- Added Chromium E2E viewport assertions for retry/export visibility on failed Sprint and terminal 100L Cheese.
- Code and E2E changes are committed to the feature branch. Exact-head CI is pending; no local test run, physical iPhone/mobile Safari test, merge or deployment is claimed.
- Confirmed PR #20 merge commit `2123f878c3338ef373865c0a97792c380ceb9fc4` passed post-merge GitHub Actions run [#178](https://github.com/sixtoast/Utetris-clean/actions/runs/52020441301).
- Downstack remains incomplete pending real-player 10L/18L/100L Cheese replay coverage and human review.



---

## 2026-12-27 — defer Cheese replay review until after terminal paint

**Repository:** `sixtoast/Utetris-clean`  
**Branch:** `fix/cheese-terminal-paint-before-review`

- Investigated the reported iPhone Cheese top-out freeze. `finishCheeseRun` synchronously performed replay reconstruction, verification and several coaching inspections in the same task that revealed the result overlay. This could prevent Safari from painting the terminal state before the heavy review work.
- Deferred replay analysis behind a frame boundary and a zero-delay task, with a guard against applying stale analysis after a retry/new run. The result overlay and top-out status are now set before this work begins.
- Added a 390×844 viewport to the terminal 100L Cheese replay E2E journey. Existing assertions cover terminal status, visible result and verified replay/review controls.
- Source changes are committed; exact-head CI is pending. No local tests, physical iPhone test, merge or deployment claimed.


---

## 2026-12-27 — Cheese result retry and export follow-up

**Repository:** `sixtoast/Utetris-clean`  
**Branch:** `fix/cheese-result-actions`  
**Base:** `main` at `dd006bb1f8473f6b833222db610f9745e438f804`

- Owner confirmed the remaining mobile result-screen defect occurs in Cheese: `RUN IT BACK` appears but does nothing, and `EXPORT REPLAY` is absent.
- Added an explicit Cheese terminal flag and made the result action restart the same seeded challenge without passing through the generic active-run confirmation path.
- Split canonical replay reconstruction/verification from optional coaching inspection. The overlay export and Replay Inspector export become available as soon as the replay is verified; a later coaching-inspection error no longer clears the replay or hides its export action.
- Added a 390×844 Playwright journey that taps `RUN IT BACK`, taps the overlay export, checks the downloaded Cheese replay filename, and verifies the next run starts with the result actions hidden.
- Source and test edits are committed on the feature branch. No local tests have run; exact-head CI, review, merge, Cloudflare deployment and physical iPhone validation remain pending. No deployment performed.


---

## 2026-12-27 — Cheese result retry/export merged

**Repository:** `sixtoast/Utetris-clean`  
**PR:** [#23](https://github.com/sixtoast/Utetris-clean/pull/23)  
**Merge commit:** `46a286d805358aea003e7fa7a48a891aaba1b998`

- Owner approved the merge after exact-head CI passed simulation/web-input tests, browser production build and Chromium E2E.
- Squash-merged PR #23 to `main`. The Cheese result action explicitly restarts the same seeded challenge, and verified replay export is made available before optional coaching inspection.
- The 390×844 Playwright journey verified the export download and retry. This is browser validation only; no local test run or physical iPhone test is claimed.
- No production deployment has been performed. Vercel's free daily deployment limit remains blocked; Cloudflare is the preferred fallback, subject to explicit deployment approval.
- Downstack coaching remains incomplete pending real-player Cheese replay coverage and human review. Do not advance to finesse.


---

## 2026-12-27 — Cheese result actions: keep coaching off the critical result path

**Repository:** `sixtoast/Utetris-clean`  
**Branch:** `fix/cheese-result-actions`  
**Base:** `7c7e5074d2c6ac622bc4b5eec4de746d2c201cac`

- The owner confirmed PR #23's live deployment still has both reported failures on iPhone: replay export is absent and RUN IT BACK does nothing, including when opened through the exact deployment URL.
- Re-traced the terminal path. Although the overlay and export button were assigned visible state before coaching, all replay move-review/downstack/placement inspections still ran synchronously in the same task. DOM changes cannot paint and touch events cannot dispatch until that task yields.
- Changed Cheese terminal handling to expose the verified replay, playback summary, export and retry path without running coaching searches. The expensive coaching pass is now opt-in through VIEW RUN ANALYSIS; a new run clears any pending review.
- Changed the focused regression journey to use a Playwright mobile context with `isMobile`, `hasTouch` and actual `tap()` actions for mode selection, run start, export and retry.
- No local tests or build were run. Exact-head CI and physical iPhone Safari verification remain pending. No merge or deployment is claimed.


### Additional reproduction detail — 10L / 18L / 100L

The owner clarified that the result-screen freeze is most persistent on 10L and 100L; 18L eventually updates and exposes the current result UI. Updated PR #24's touchscreen-emulated E2E coverage to run the export/retry journey independently for all three Cheese lengths. This is diagnostic coverage, not a claim of device validation.


---

## 2026-12-27 — Correct Cheese mobile terminal assertion

**Repository:** `sixtoast/Utetris-clean`  
**Branch:** `fix/cheese-result-actions`  
**PR:** [#24](https://github.com/sixtoast/Utetris-clean/pull/24)  
**Code commit:** `ee764afc2b40096e7a690c5661f70ddb6e146e14`

- Retrieved the previously unavailable exact-head CI logs for run `52029872918`. Simulation/web-input tests and the browser build passed; Chromium E2E reported 56 passed and two failures in the new 10L/18L mobile journeys. The 100L journey did not run after the two failures.
- The new journey incorrectly required the terminal status to be `TOP OUT`. Cheese also has a valid successful terminal state, `CHEESE CLEARED`; the assertion now accepts either terminal state before testing export and retry.
- The manually created Playwright context could already be closed by the test timeout, causing `context.close()` in `finally` to mask the original failure. Teardown now tolerates an already-closed context so future failures remain diagnosable.
- This is a correction to the regression test's terminal-state assumption, not evidence that the iPhone Safari issue is fixed. Exact-head CI must be rerun; no merge or deployment has occurred.


---

## 2026-12-27 — Fix the mobile E2E harness navigation

**Repository:** `sixtoast/Utetris-clean`  
**Branch:** `fix/cheese-result-actions`  
**PR:** [#24](https://github.com/sixtoast/Utetris-clean/pull/24)  
**Code commit:** `b115fce1273f6cc22cc58d2e84147ba239965904`

- Exact-head CI run `52030649983` completed with simulation/web-input tests passing (88 tests) and the production browser build passing.
- Chromium E2E ran 56 tests successfully, then the new 10L mobile journey timed out before gameplay because its manually-created browser context never navigated to the app. The failing locator was `#mode-cheese-button` on the blank page. The 18L and 100L journeys therefore did not run.
- Corrected the test harness by setting its local base URL and explicitly navigating to `/` before tapping controls. This is a test-harness correction, not evidence that the original iPhone Safari issue is fixed.
- Exact-head CI must run again. No merge or deployment has occurred.


---

## 2026-12-27 — PR #24 CI pass and replay verification wording review

**Repository:** `sixtoast/Utetris-clean`  
**Branch:** `fix/cheese-result-actions`  
**PR:** [#24](https://github.com/sixtoast/Utetris-clean/pull/24)

- Exact-head GitHub Actions run `52032098601` passed on `74495cd0c4defcb1be728845da578f1c5bb5b48a`: simulation/web-input tests, browser build and Chromium E2E. The suite includes individual 10L, 18L and 100L touchscreen-emulated export/retry journeys.
- Code inspection of `createReplayPlayback()` showed that it validates replay structure and prepares the initial simulation state; it does not execute the recorded event stream to the terminal tick. Full expected-result verification happens only when playback reaches the end.
- Updated the Cheese result status and E2E expectations to say **captured** rather than **verified** before terminal playback. Export remains available after structural validation; no claim is made that the replay has already been fully re-executed.
- New wording/test commit requires a fresh exact-head CI run. No local tests or physical iPhone Safari test are claimed. PR remains open/unmerged; no production deployment has been made.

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


## 2026-12-29 — Finesse Foundations mirrored lesson increment

**Branch:** `feat/finesse-foundations` · **PR:** [#26](https://github.com/sixtoast/Utetris-clean/pull/26)

Added Lesson 02 as a mirrored open-field T placement. Its reference inputs rotate counter-clockwise, move left once, and hard-drop; the exact target cells are derived by executing those inputs through the canonical simulation. The lesson UI advances only after a completed attempt, changes the reference and instructions, and retains the existing input/control implementation. Added a simulation-backed unit test and extended the keyboard E2E journey to complete both lessons.

**Evidence before this increment:** GitHub Actions run `52414457929` checked out PR merge ref `76ca114114c5760bcf078f7ff7180c1449af2d0b` for head `691df76cadca313d392bb9b7aa7b947ecc84fdf5`; `npm test`, Vite build and 61 Playwright tests passed, including the two existing Finesse tests. This is supplementary evidence, not accepted CircleCI validation. The new Lesson 02 tests have not run. Local clone/test execution remains blocked by DNS resolution of `github.com`; CircleCI usage remains exhausted. No merge, deployment or physical-device test.


## 2026-12-29 — Finesse Lesson 02 handover checkpoint

- **Implementation snapshot:** `f89ee0fd525f170ddb06904433e86eef9cf32623`.
- **Scenario definition:** `0b0e3dfb6d01ff77c551059e568216dfb907bd56`.
- **Lesson UI/progression:** `9ae723c98b23c67a69bcf894412569b06780826c`, with safe scenario-index fallback in `f89ee0fd525f170ddb06904433e86eef9cf32623`.
- **Unit test:** `82009fdf653ec475a673431b497a222a306f6923`.
- **Keyboard E2E progression:** `81e72076484c650464eb4baddb8ea6f6582d4a21`.
- **Docs:** this work is recorded in the Finesse plan, project state and task list.
- **Validation:** the new Lesson 02 tests are authored but not yet executed. GitHub Actions run `52415817683` was in progress at this checkpoint and is supplementary only; CircleCI remains the required CI and no accepted CircleCI result is recorded. Local clone/test execution is blocked by this environment's GitHub DNS failure.
- **PR #26** remains draft/open; no merge, deployment or physical iPhone Safari test.


## 2026-12-29 — Extensive finesse guide research and curriculum decision

**Repository:** `sixtoast/Utetris-clean`  
**Branch:** `feat/finesse-foundations`  
**PR:** [#26](https://github.com/sixtoast/Utetris-clean/pull/26)

- Added [`docs/FINESSE_GUIDE_RESEARCH.md`](./FINESSE_GUIDE_RESEARCH.md) as a durable research register. It records source links, findings, applicability, limitations, licensing/reuse decisions and follow-up experiments.
- Reviewed TetrisWiki's movement-finesse overview, per-piece 0G/60 Hz SRS table links and 20G SRS wall-finesse examples; Hard Drop's finesse/DAS tap-back guidance; How to Tetris' practical guide; TETR.IO's unofficial handling FAQ; Orz's video description and named drill categories; d-002/finesse trainer README; FOUR's situational-finesse article; Galactoid's guide; and two academic Tetris skill-acquisition papers.
- Important mechanics finding: the published movement tables distinguish rulesets/gravity/handling assumptions. UTetris's canonical engine and current DAS/ARR timing must remain authoritative. External routes are candidate examples only; each must be replayed in sim-core and verified against exact locked cells.
- Important curriculum finding: current PR #26's two open-field T-piece placements demonstrate both rotations and the exact-target lesson loop, but do not yet cover the seven-piece movement vocabulary, meaningful column offsets, DAS wall charging, tap-back, wall/floor/stack kicks or timing cases. They should not be described as a complete foundations course.
- Adopted next sequence: systematic seven-piece open-field coverage; combined movement/rotation and both rotations; wall charge/tap-back; kick/obstruction/timing cases; then mixed hint-hidden transfer practice. Group patterns to avoid overwhelming learners with a memorisation dump. One pass is not mastery; no numerical grade or optimality claim.
- The part-task versus whole-task Tetris study supports a cautious combination of isolated drills and later integrated play, but does not validate this exact curriculum. This limitation is explicitly documented.
- No external code, assets, diagrams, dependencies or services were copied or added. TetrisWiki licence caveats and d-002's unconfirmed top-level licence are recorded.
- PR #26 was at head `a0702d50551728ba83fef086fe5eeface5686f40` before these research commits. It remained open/draft. At review, combined status contained only Vercel build-rate-limit failure; no pull-request workflow runs and no review threads. The PR mergeability response was false at that read. No CircleCI validation is available; no runtime test result is claimed.
- No merge, deployment or physical iPhone Safari test.

**Next:** use the research register to design the seven-piece open-field scenario matrix. Keep each route generated/verified by sim-core. Do not expand into wall finesse until the current first milestone's tests can be executed on an approved no-cost runner.


## 2026-12-29 — Finesse research expansion 2: practice systems and input fidelity

- Expanded [`docs/FINESSE_GUIDE_RESEARCH.md`](./FINESSE_GUIDE_RESEARCH.md) with nine further sources and a source-grounded audit of UTetris's actual horizontal handling implementation.
- Reviewed the tetris-io `PRACTICE.md` drill library: 60 packs, technique-specific goals, retry-after-miss, progressive/requested hints, first-try streak tracking, deterministic procedural drill generation, mirroring, rubble variation, hold-order changes and engine-backed validation. Adopted these as UX/design references, not code to copy.
- Reviewed Tetresse's modular practice-tool architecture; WinterNebs' FAQ on both rotations, intuitive learning and personal controls; TETR.IO's official DAS/ARR/DCD mechanics; TETR.IO/Jstris handling differences; FOUR's SRS kick explanation; and a deterministic DAS/ARR input state-machine test specification.
- Reviewed adjacent learning evidence: Clark et al. (2022) on structured feedback in Space Fortress (not Tetris); Mayer et al. (2018) on limits to broader cognitive transfer from enhanced Tetris (not evidence against in-game finesse learning). The research register carefully limits claims to what these studies support.
- Source audit of UTetris `horizontal-repeat.ts`, `simulation.ts` and `input.ts`: 240 Hz; immediate first horizontal move on fresh key-down; DAS=40 ticks (~166.7 ms); ARR=8 ticks (~33.3 ms); release of active direction while opposite remains held starts a fresh DAS interval without immediate movement. This is not TETR.IO's zero-ARR behaviour. Touch taps release horizontal input one tick later; soft-drop tap release is separate.
- Adopted three distinct learning outcomes: exact correct placement; consistent taught technique; minimum-input finesse proven under a declared cost/search model. Correct but non-minimal placement must not be described as a placement failure.
- Adopted later UX candidates: retry same scenario after miss; requested/progressive hints; first-try vs assisted vs no-hint tracking; seeded mirrored/mixed cases; eventually integrate short drills with Sprint. These are hypotheses to validate, not proven learning outcomes.
- New validation checklist includes DAS/ARR boundaries, release/reversal fallback, deterministic mirror generation and exact-cell canonical verification. Minimum-input claims require more than exact target lock.
- No code, external assets, diagrams, dependencies or paid services added. No player study or external trainer execution claimed.
- PR #26 was at `ebb73bc6b3017a820502bf9ac981cc0b273ed9e5` before these documentation commits; it was open/draft. No merge/deploy or physical iPhone test. CI remains unverified for current head.

**Next:** use the research to specify a deterministic seven-piece open-field drill set, while ensuring the tests can execute on an approved no-cost runner. Keep DAS wall-finesse as the next advanced topic only after the foundational placements are validated.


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


## 2026-12-29 — FOUR full-catalogue research audit

- Reviewed the FOUR homepage and all 60 visible topic pages plus its About page (61 linked pages in total). Categories covered: Openers, Methods, Mid-game, Stacking, Perfect Clears, SRS, Tetris Effect and Misc.
- Created [docs/FOUR_REFERENCE_RESEARCH.md](./FOUR_REFERENCE_RESEARCH.md), a 24k-character structured synthesis and source index. It captures the main technique families, prerequisites, queue dependencies, strategic trade-offs, training implications, and a priority map for UTetris.
- Important product finding: FOUR is a broad knowledge map, not only a finesse resource. It can inform later SRS/T-Spin teaching, Tetris counting, donation/skimming decisions, stacking, opener recognition, perfect-clear practice, combo patterns and optional solo challenges.
- Important engineering finding: its routes, kick examples, spin rules, attack values and success percentages are conditional on its assumed Guideline mechanics and exact queue/hold state. UTetris must revalidate every adopted concept through versioned sim-core and explicit input/ruleset assumptions.
- FOUR's About page explicitly says its content is all rights reserved and may not be redistributed or adapted without permission. No FOUR prose, diagrams, images, Fumen, videos, code or assets were copied. The repository contains original paraphrased research notes and source links only.
- Review limitation: text-visible catalogue content was reviewed, including all category pages; linked visual examples and videos were not independently replayed, and published percentages were not independently recomputed. Some S/Z/I kick pages are marked work in progress; situational finesse is labelled theoretical. The site's footer carries a 2018–2022 copyright range, so freshness must be rechecked when implementing a specific mechanic.
- No gameplay source code or dependencies changed in this research increment. No tests, build, merge or deployment are claimed from this documentation-only step.
- Next: preserve the current Finesse validation gate; then use the documented roadmap to choose one focused, engine-verified player-facing improvement. Do not turn the research catalogue into an oversized implementation backlog.


## 2026-12-29 — FOUR audit committed; Finesse implementation review continued

- FOUR research document: [docs/FOUR_REFERENCE_RESEARCH.md](./FOUR_REFERENCE_RESEARCH.md), corrected inventory count to 60 topic pages plus About (61 linked pages total; PCO is cross-listed).
- Re-inspected the active Finesse scenario definitions, canonical target generation, local history, keyboard/touch routing, responsive lesson UI and both Playwright journeys. The two lessons remain intentionally limited to guided T-piece exact-placement examples.
- Re-read the CircleCI configuration and package scripts. CircleCI is configured for Node 22, deterministic unit tests, production build and Chromium E2E on feature branches. However, no accepted CircleCI run is available for the current head.
- Attempted a read-only local Git remote check to establish a local test path; the container cannot resolve github.com (DNS/network unavailable). No repository clone or test execution was possible. This is an environment limitation, not a code-test result.
- No reproducible source defect was identified by static review. No speculative gameplay edit was made. Do not expand the scenario corpus until the focused tests/build/E2E can run on the exact head.
- Latest research/documentation commit before this checkpoint: a1729b6a752df12d6acefd63a1ef53cf05bbe452. PR #26 remains open/draft. No merge, deployment or physical iPhone test.
- Next action: restore a no-cost CircleCI execution path or other explicitly accepted test environment, validate current Finesse lessons, then continue with the seven-piece canonical exercise set. Preserve Downstack PR #25 separately.


## 2026-12-29 — FOUR catalogue cross-check

- Re-opened FOUR's Puyo Puyo Tetris notes to ensure the Mid-game category was represented accurately in the research synthesis. Added a distinct ruleset-specific section to FOUR_REFERENCE_RESEARCH.md covering its attack/garbage tables, Puzzle League notes and player-tool ecosystem (replay/board/queue tooling and bots).
- Explicitly recorded that Puyo Puyo Tetris attack, garbage and platform details must not be transferred into UTetris core. The reusable product insight is the value of replay, queue, board-editing, score-analysis and bot-training tools, not the external game's implementation.
- Updated research document commit: 8a45100014f09e06e49fbc12f5ee7492e3a21093.
## 2026-12-29 — Finesse seven-piece open-field curriculum

- Re-read AGENTS.md, Finesse plan, current task/state/session records, scenario generator, trainer UI, focused unit test, and Playwright E2E. Confirmed the workstream is isolated on feat/finesse-foundations / PR #26.
- Corrected the repository CI standard to GitHub Actions per owner request. Exact migration head 816b7b6c4a1df830b93484abb02459d26d00ffdd passed [workflow run #452](https://github.com/sixtoast/Utetris-clean/actions/runs/52418563327); all workflow steps completed successfully, including npm test, production build and Chromium E2E.
- Expanded the scenario catalogue from two T-piece lessons to eight lessons covering I/J/L/O/S/T/Z. The two T lessons remain mirrored; O uses movement only because its occupied cells do not change with rotation. Every target is derived from canonical simulation execution.
- Added a parameterised unit test that replays every reference event sequence through sim-core, requires a confirmed four-cell lock, checks deterministic target generation and verifies all seven piece types. Added E2E progression assertions for all eight lessons and O-piece guidance.
- New source commits are on the same existing branch; no new branch or PR was created. No Downstack, shared sim-core/input, main game loop or replay-review code was edited.
- Current expanded exact-head CI has not yet been returned. Run #452 validates only the preceding CI-migration head, not this curriculum expansion. Local execution and physical iPhone Safari validation are not claimed.
- No merge, deployment, paid service or new dependency. Next: inspect exact-head GitHub Actions results, fix any reproduced route/type/E2E failures, then consider mirrored offsets and wall-charge/tap-back lessons.

---

## 2026-12-29 — owner switches CI to GitHub Actions (Finesse branch)

- Owner explicitly requested GitHub Actions instead of CircleCI.
- Mirrored the CI migration on `feat/finesse-foundations`: added `workflow_dispatch`, documented GitHub Actions as the sole CI provider, and removed `.circleci/config.yml`.
- Before this migration, exact PR #26 head `55d071696cf64b1edc3b9fb026b0b30c8039357a` passed GitHub Actions run #450: 564 simulation tests, 91 web-input tests, 14 adapter tests, production build and 61/61 Chromium E2E.
- The migration itself is a new commit and requires its own exact-head validation. No gameplay code changed in this CI migration. No merge, deployment or physical-device validation is claimed.

## 2026-12-27 — PR #21 merged; Cloudflare Pages production release succeeded

**Repository:** `sixtoast/Utetris-clean`  
**PR:** [#21](https://github.com/sixtoast/Utetris-clean/pull/21)  
**Merge commit:** `55c5ded13a0366823ce54004fa3c416ec0ba71e0`  
**Validated PR head:** `c190ab20f39202aa29f9132c5baa118697399141`

- Owner explicitly approved merge and deployment. PR #21 was squash-merged.
- Exact PR-head GitHub Actions [run #180](https://github.com/sixtoast/Utetris-clean/actions/runs/52021234869) passed simulation/web-input tests, browser production build and Chromium E2E. Mobile-width E2E assertions cover failed Sprint and terminal Cheese result actions at 390px.
- The fix keeps the terminal result overlay visible in the mobile layout and adds **Export Replay** beside **Run It Back**, using the existing verified replay download handler. Export is shown only after replay capture verifies.
- Cloudflare Pages project `utetris` was reconnected from the legacy repository to `sixtoast/Utetris-clean`, production branch `main`. Existing build settings were preserved: `npm run build`, output `dist/web`, root `/`. Production auto-deploy is enabled. Public site: https://utetris.pages.dev.
- The merge commit predated reconnection, so a documentation-only main commit `92bc6c7b3f60a4364e02a85208be51b7526221df` triggered the Git-integrated production build. Cloudflare deployment `3b0d8e29-087a-49ab-841c-32a4c6a0072b` completed successfully: queue, initialize, clone, build and deploy stages all succeeded. Canonical production URL: https://utetris.pages.dev; immutable version URL: https://3b0d8e29.utetris.pages.dev.
- Vercel reports `Deployment rate limited — retry in 24 hours`; Cloudflare is the fallback. No paid upgrade.
- No physical iPhone/mobile Safari testing has been performed. Automated Chromium viewport checks do not establish device behaviour.
- Downstack remains incomplete; real-player replay collection and human review remain the next substantive product priority.

---

## 2026-12-26 — PR #20 exact-head validation passed

**Repository:** `sixtoast/Utetris-clean`  
**Branch:** `feat/local-coaching-feedback`  
**PR:** [#20](https://github.com/sixtoast/Utetris-clean/pull/20)  
**Validated code head:** `7e22206a9571ecf72d8d7a1ce48c0bdf4a2aed6c`

- Re-read root `AGENTS.md` on both `main` and the feature branch. It requires explicit owner approval before merging and prohibits deployment without approval.
- Exact-head GitHub Actions [run #175](https://github.com/sixtoast/Utetris-clean/actions/runs/51985569734) completed successfully: simulation/web-input tests, browser production build and Chromium E2E all passed.
- Inspected the complete PR patch, including the local-only review panel, allow-listed feedback export, unit tests, Chromium E2E and documentation. PR is open and mergeable; no review submissions or outstanding review threads.
- Vercel's separate status remains blocked by its free build-rate limit. This is not a code-test failure. No deployment, local test execution or physical iPhone/mobile Safari test is claimed.
- PR #20 is not merged. Waiting for explicit owner approval before merge.
- Feedback export is an annotation, not a replay corpus. It excludes replay payload, board/queue state, seed and generated player/profile identifiers, but includes user-authored notes verbatim. Human review still requires the matching consented replay.
- Downstack coaching remains incomplete. Next priority remains consented 10L/18L/100L Cheese replay collection and evidence-based human review; do not move to finesse until the documented completion standard is met.

---

## 2026-12-26 — local human review panel for downstack coaching

**Repository:** `sixtoast/Utetris-clean`  
**Branch:** `feat/local-coaching-feedback`  
**Base:** `ae2520d3c22fd0fbb0dee85bb6dc8e13befe0b00`

- Read root `AGENTS.md`, checked current `main`, branches and open PRs. No PRs were open; created one focused feature branch from the merged PR #19 documentation commit.
- Added `apps/web/src/replay-review-feedback.ts` with a versioned, allow-listed feedback record and JSON export. It validates assessment, tick/move identity, text bounds, duplicate ticks and export size.
- Added the optional review panel to the existing Replay Inspector. It follows the selected placement, retains assessments per replay tick in memory, and allows JSON export or clearing. It does not persist feedback or transmit data.
- Added a privacy notice: exported fields exclude replay payload, board/queue state, seed and generated player/profile identifiers. The user's optional note is exported as written and may contain personal information; the UI explicitly warns against including names or personal details.
- Added unit tests for schema, allow-list privacy, bounds, sorting and invalid input, plus a Chromium E2E covering the player-facing save/export/restore flow.
- **Not yet validated:** no exact-head CI result exists for this branch at this checkpoint. The earlier PR #19 post-merge run [#51985002509](https://github.com/sixtoast/Utetris-clean/actions/runs/51985002509) had passed simulation/web-input tests and build, while Chromium E2E was still running.
- **Not merged/deployed/device-tested.** No deployment was requested or initiated.
- **Next:** run exact-head CI, inspect E2E results and the final diff, fix any failures, update docs with evidence, then ask for explicit merge approval. The feature supports human review but does not create a real-player replay corpus. Downstack remains incomplete.

---

## 2026-12-26 — PR #18 merged; Blockfish multi-placement replay integrated

**Repository:** `sixtoast/Utetris-clean`  
**PR:** [#18](https://github.com/sixtoast/Utetris-clean/pull/18)  
**Validated PR head:** `185ae51e3baf58876e3426d7b4ef545bc330c943`  
**Merge commit:** `6445eea003d6b1f964822ae08aa74cbf51549ae5`

- PR #18 was merged after explicit owner approval and exact-head validation. No review threads were outstanding.
- UTetris CI [run #171](https://github.com/sixtoast/Utetris-clean/actions/runs/51981230089) passed simulation/web-input tests, browser build and Chromium E2E. Blockfish adapter smoke [#100](https://github.com/sixtoast/Utetris-clean/actions/runs/51981230102) and 30-position benchmark [#65](https://github.com/sixtoast/Utetris-clean/actions/runs/51981230075) also passed.
- The 30-position synthetic benchmark replayed 537 suggestions: 537/537 first placements reproduced and were applied; 13/537 full sequences completed within the known UTetris queue; 524/537 ended at Blockfish's terminal HOLD-only extension. Exact-refill/no-refill replay showed 85 later landing divergences. All 30 bounded UTetris bottom-row searches exhausted the 512-node budget without a retained route; this is inconclusive.
- Vercel's separate status check remained blocked by its free build-rate limit. No manual deployment was initiated. No physical device testing is claimed.
- **Next:** real-player, consented 10L/18L/100L replay evaluation and human review. Synthetic solver evidence is not human-play evidence. Downstack coaching remains incomplete.

---

## 2026-12-26 — Complete Blockfish multi-placement replay validated (PR #18)

**Repository:** `sixtoast/Utetris-clean`  
**Branch:** `feat/blockfish-multi-placement-replay`  
**PR:** [#18](https://github.com/sixtoast/Utetris-clean/pull/18)  
**Source head validated:** `b601973065cfa1a57fd275057e2722daf0f99b61`

- Implemented full multi-placement replay of Blockfish suggestions through UTetris's canonical placement/lock/line-clear/provenance engine, carrying preview and HOLD state across locks and applying exact 100L refill holes/cursors.
- The 30-position synthetic benchmark processed 537 suggestions: all 537 first-placement paths reproduced and were fully applied; 13 full sequences completed within the known queue, while 524 ended at Blockfish's terminal HOLD-only extension after queue exhaustion. All 537 replayed prefixes were fully applied. No-refill versus exact-refill replay showed 85 later landing divergences.
- All 30 bounded UTetris bottom-row searches exhausted their 512-node budgets without a retained route. This is inconclusive, not proof that no route exists. All 30 Blockfish searches reached the 50,000-node frontier cap. The corpus is synthetic; this is compatibility evidence, not move-quality or human-player evidence.
- Exact-head GitHub Actions run [#170](https://github.com/sixtoast/Utetris-clean/actions/runs/51979129241) passed simulation/web-input tests, browser build and Chromium E2E. Dedicated benchmark [#51979129267](https://github.com/sixtoast/Utetris-clean/actions/runs/51979129267) and adapter smoke [#51979129286](https://github.com/sixtoast/Utetris-clean/actions/runs/51979129286) passed.
- Vercel status remains blocked by its build-rate limit; no manual deployment was initiated. No physical-device testing is claimed.
- PR #18 remains open. Repository `AGENTS.md` requires explicit owner approval before merge. Next focus after integration: consented real-player replay evaluation and human-reviewed downstack coaching. Downstack is not complete.

---
## 2026-12-26 — bottom-row objective benchmark and exact-head validation completed

**Repository:** `sixtoast/Utetris-clean`  
**Base:** `f30678ce7c18df01c50627f60a76efca27cbe23d`  
**Branch:** `feat/blockfish-30-position-benchmark`  
**PR:** [#16](https://github.com/sixtoast/Utetris-clean/pull/16)  
**Validated code head:** `296ea51a071fa2d2cec5aa8e48669a865a7c035e`

- Read the repository Agent Working Agreement and checked the live PR/branch state before continuing. The root `AGENTS.md` is authoritative; no package-specific AGENTS files exist.
- Added an opt-in `initial-bottom-garbage-row-clear` route objective that follows the identity of the initial bottom-most garbage row through line clears and exact 100L refill. The existing default `first-original-garbage-clear` objective is unchanged.
- Added a regression for the upper-row-then-bottom-row recovery sequence, exact successive refill-hole cursor advancement and rejection of a target clear that immediately tops out.
- Exact-head UTetris CI [run #144](https://github.com/sixtoast/Utetris-clean/actions/runs/51974050626) passed 555 simulation tests, 83 web-input tests, 12 Blockfish adapter/corpus tests, production build and 56/56 Chromium E2E. PR #16 was squash-merged at `686ecf12243257c47c64f1aaf5e6ce2e4d340fd2`; post-merge main CI [run #145](https://github.com/sixtoast/Utetris-clean/actions/runs/51974839782) passed the same checks.
- Pinned Blockfish 30-position benchmark [run #44](https://github.com/sixtoast/Utetris-clean/actions/runs/51974050613) processed 30 synthetic positions and 537 suggestions. All 537 suggestions reproduced and were fully applied; zero blocked input paths. The bottom-row route search ran for all positions but exhausted the 512-node budget in all 30, found no retained route and completed exhaustively in none. This is not proof that no route exists.
- Real pinned-solver smoke [run #79](https://github.com/sixtoast/Utetris-clean/actions/runs/51974050579) passed its three-seed batch: 45/45 suggestions reproduced and were fully applied; all three route searches exhausted their node budgets.
- No player-facing coaching UI was added. Merging PR #16 triggered the connected Vercel integration's automatic production deployment `dpl_JAB2RSR54yuJu9iSN27d6Gba3VSV`, which reached READY at `https://utetris-clean.vercel.app`; no manual deployment action was invoked. The docs-only PR #17 preview check is blocked by the free daily deployment limit. No physical-device gameplay test is claimed.
- Remaining work: full Blockfish multi-placement replay with exact queue/HOLD/refill state; varied real-player 10L/18L/100L replay evaluation; coverage reporting and human review. Downstack remains incomplete.

---

## 2026-12-26 — Blockfish benchmark aligned to the current bottom-row objective

**Repository:** `sixtoast/Utetris-clean`  
**Main base:** `f30678ce7c18df01c50627f60a76efca27cbe23d`  
**Branch:** `feat/blockfish-30-position-benchmark`  
**PR:** [#16](https://github.com/sixtoast/Utetris-clean/pull/16)

- PR #15 is merged. Exact-head run [#78](https://github.com/sixtoast/Utetris-clean/actions/runs/51967147798) and post-merge run [#79](https://github.com/sixtoast/Utetris-clean/actions/runs/51967764082) passed 538 simulation tests, 83 web-input tests, seven Blockfish adapter tests, production build and 56/56 Chromium E2E.
- PR #16 adds a deterministic three-seed 100L corpus, exact UTetris refill-hole sequence/cursor metadata, pinned offline Blockfish batch analysis and canonical replay of every returned first placement.
- The route comparison now filters retained UTetris routes by residue traces for the initial bottom-most garbage row, aligning the positive-match criterion with Blockfish's current-bottom-row objective. It compares only no-HOLD first placements; HOLD, blocked paths and HOLD-classification mismatches are excluded.
- Three-seed real-solver smoke [#61](https://github.com/sixtoast/Utetris-clean/actions/runs/51972305305): 45/45 suggestions reproduced, fully applied and matched geometric opportunities; zero rejected, blocked or HOLD-classification-mismatched paths. No retained route cleared the initial bottom row. All three route searches hit node, candidate-sampling and route-retention limits.
- Objective-aligned 30-position benchmark [#26](https://github.com/sixtoast/Utetris-clean/actions/runs/51972305285): 537/537 suggestions reproduced, fully applied and matched geometric opportunities; zero rejected, blocked or HOLD-classification-mismatched paths. Seven positions had routes clearing some original-garbage row, but none had a retained route clearing the initial bottom row. All 30 route searches exhausted node and candidate-sampling limits, four hit the route-retention limit, and none completed exhaustively. All 30 Blockfish searches reached the 50,000-node frontier cap.
- Important correction: earlier unfiltered comparison runs reported route-witness matches for routes clearing any original-garbage row. Those were not objective-aligned with Blockfish's bottom-row goal and are superseded; they must not be interpreted as move-quality matches.
- The current UTetris route search stops at its first original-garbage clear. The bottom-row filter therefore only recognises routes where that first clear is the initial bottom row; it cannot continue through an upper-row clear and then clear the bottom row. The next focused task is an optional bottom-row-targeted search mode that tracks the target row through compaction/refill, without changing the existing coaching default.
- Full Blockfish multi-placement line replay, real-player 10L/18L/100L replay evaluation and human review remain outstanding. No move grades or optimality claims are made.
- UTetris CI run [#126](https://github.com/sixtoast/Utetris-clean/actions/runs/51972305379) was cancelled before a job started; an exact-head rerun is still required. The real-solver smoke and 30-position benchmark passed. No local test execution, manual deployment or physical iPhone/mobile Safari test is claimed.

---

## 2026-12-26 — canonical Blockfish first-placement comparison smoke passed

**Repository:** `sixtoast/Utetris-clean`  
**Main base:** `afa343a8f66bf197bb8febd4dff5c8cb6a50ff6a`  
**Branch:** `feat/blockfish-first-placement-comparison`  
**PR:** [#15](https://github.com/sixtoast/Utetris-clean/pull/15)

- PR [#14](https://github.com/sixtoast/Utetris-clean/pull/14) is merged at `3cf3d3f4af284203f5a62cb85596a5f671c9f757`; its exact-head CI passed 538 simulation tests, 83 web-input tests, six adapter tests, production build and 56/56 Chromium E2E. Post-merge main run [#69](https://github.com/sixtoast/Utetris-clean/actions/runs/51965202678) also passed.
- Automatic Vercel production deployment `dpl_4LXW1zpD13ntjTBg3HfixZDAGVrB` reached READY. No manual deployment was initiated.
- Added `packages/sim-core/src/blockfish-interop.ts` to replay Blockfish first-placement inputs through canonical UTetris SRS, lock and garbage-provenance logic. It handles one HOLD, tracks hold/preview transitions, and treats Blockfish `SD` as a sonic drop to landing rather than a one-cell soft drop.
- Added `scripts/blockfish-compare.mjs` to replay every returned suggestion and report placement-opportunity matching, blocked inputs, original-garbage clears and whether a move is comparable to the current route-search model.
- Real-solver comparison smoke [#14](https://github.com/sixtoast/Utetris-clean/actions/runs/51965924116) succeeded: 32/32 suggestions reproduced, 32/32 matched UTetris's geometric placement-opportunity set, zero rejected and zero blocked input paths. There were 19 HOLD and 13 no-HOLD suggestions. The top HOLD (rank 1) and top no-HOLD (rank 4) both cleared the original bottom garbage row.
- The solver still reached its 50,000 queued-node cap (1,225 iterations, 77 ms). This is one synthetic position and a compatibility result, not a representative benchmark or proof of move quality.
- PR #15 exact-head main CI is pending. The smoke workflow passed; do not merge until simulation tests, build and Chromium E2E pass on the exact head.
- Next: review the full suggestion set, run at least 30 queue/rules-aligned 100L positions across three deterministic seeds, then add real-player Cheese replays and human review. Downstack is not complete.

---
## 2026-12-26 — Blockfish offline benchmark adapter

**Repository:** `sixtoast/Utetris-clean`  
**Base:** `549ceed4258234122b300fb1cb531b3f795f9b32`  
**Branch:** `feat/blockfish-benchmark-harness`  
**PR:** [#14](https://github.com/sixtoast/Utetris-clean/pull/14), merged at `3cf3d3f4af284203f5a62cb85596a5f671c9f757`

- Re-audited the existing downstack implementation before adding work. The main branch already has bounded multi-piece routes, same-position first-placement opening comparisons and per-hole residue traces; no duplicate search feature was added.
- Inspected Blockfish's public protobuf service and search implementation. Its returned rating is an abstract lower-is-preferred value within one analysis. The search objective is clearing the current bottom row, and the AI snapshot does not carry UTetris's future 100L refill sequence.
- Added `scripts/blockfish-benchmark.mjs`, an optional offline adapter using Node built-ins only. It serializes a post-lock 100L board, active piece, four previews and hold state; records engine version, suggestions, first-placement inputs and search statistics.
- Added strict exclusions for hold-used positions, invalid garbage provenance, a non-garbage bottom row, full rows and empty rows inside the occupied stack. Blockfish rows are encoded bottom-up.
- Added deterministic mock-protocol and position-validation tests to the standard `npm test` command. These verify the adapter contract, not the external solver itself.
- Added `docs/BLOCKFISH_BENCHMARK.md` with the fair-comparison procedure and the later chess-style coach direction. Blockfish is not bundled, linked or made a runtime dependency; its declared LGPL-2.1 licence is recorded.
- Added a path-filtered GitHub Actions smoke workflow that builds the pinned Blockfish service in an ephemeral runner and runs a synthetic one-row 100L position through the real adapter. This does not replace the seeded replay benchmark.
- Smoke run [#8](https://github.com/sixtoast/Utetris-clean/actions/runs/51964016854) succeeded using source commit `739953f9331b7648f269fc52cff5aae330108ccd`: 32 suggestions, 19 HOLD and 13 no-HOLD; top suggestion `hold, ccw, ccw, hd`; highest-returned no-HOLD suggestion `ccw, hd`; 50,000 queued nodes, 1,225 iterations and 103 ms. The configured frontier cap was reached, so this is not an exhaustive result.
- Added `packages/sim-core/test/blockfish-benchmark.test.ts` to reproduce the no-HOLD `ccw, hd` path with UTetris's canonical SRS engine and verify that it clears one original-garbage row. This is one synthetic cross-engine match, not general benchmark validation.
- No Blockfish binary was available in the model runtime; the real executable ran in the ephemeral CI runner. No gameplay or player-facing UI code changed.
- Exact-head CI, the representative 30-position 100L benchmark, wider canonical first-placement comparison and human replay review remain outstanding. Downstack is not complete.

## 2026-12-26 — PR #13 merged; Sprint record integrity confirmed

- PR [#13](https://github.com/sixtoast/Utetris-clean/pull/13) was squash-merged at `549ceed4258234122b300fb1cb531b3f795f9b32`.
- Exact final-head GitHub Actions run [#48](https://github.com/sixtoast/Utetris-clean/actions/runs/51937981874) passed 537 simulation tests, 83 web-input tests, production Vite build and 56/56 Chromium E2E.
- The Vercel production deployment `dpl_Bs2hAnpAkDqrpXmWiTjLKVAC7MpY` for the merge commit reached READY at https://utetris-clean.vercel.app.
- The test-only regression confirms a valid slower 40-line completion is retained without replacing the faster PB or verified Sprint Foundations baseline.
- No local test execution or physical iPhone/mobile Safari testing is claimed.

## 2026-12-26 — PR #13 CI failure isolated and timer assertion corrected

- Initial run [#45](https://github.com/sixtoast/Utetris-clean/actions/runs/51937199149) passed 537 simulation tests, 83 web-input tests and the production Vite build. The new slower-success Sprint regression passed.
- Chromium E2E result was 55/56. The only failure was the previously added timer lifecycle test asserting exact `00:00.00` after restart; the trace showed the timer had already advanced while the assertion waited, so the exact-zero expectation was not stable for a running timer.
- Updated the test to assert a restarted timer value below 0.5 seconds instead of waiting for an exact zero frame. This is a test-only correction; no gameplay runtime code changed.
- Exact-head CI must be rerun and pass before PR #13 can be merged. No local test execution or physical iPhone/mobile Safari testing is claimed.

## 2026-12-26 — PR #12 merged; slower-success record audit added

- PR [#12](https://github.com/sixtoast/Utetris-clean/pull/12) was squash-merged at `3a7f1737ade07bd1a6d174507bc1d9197f559697` after exact-head GitHub Actions run [#43](https://github.com/sixtoast/Utetris-clean/actions/runs/51936413522) passed: 537 simulation tests, 83 web-input tests, production build and 55/55 Chromium E2E.
- The new timer journey confirms the Sprint timer advances, freezes while paused, resumes and resets on restart.
- Vercel production deployment `dpl_AYBCKyZwzyKPMWr5sDqFcLmU6EfM` for the merge commit reached READY at https://utetris-clean.vercel.app.
- Added a separate E2E-only regression for a valid slower 40-line completion. It must be retained in recent history without replacing a faster PB or the existing verified Foundations baseline. Exact-head CI is pending.
- No local test execution or physical iPhone/mobile Safari testing is claimed. Downstack remains incomplete pending varied real-player Cheese replays, representative coverage, human review and fair optional Blockfish comparison.

## 2026-12-26 — PR #11 merged; Sprint timer lifecycle audit continued

- PR [#11](https://github.com/sixtoast/Utetris-clean/pull/11) was squash-merged at `58780d69880a2e9d77f2b46a0f669de5ad788157` after exact-head GitHub Actions run [#39](https://github.com/sixtoast/Utetris-clean/actions/runs/51935576492) passed: 537 simulation tests, 83 web-input tests, production build and 54/54 Chromium E2E.
- The failed-run regression confirms that a failed attempt is counted and retained, the prior PB and verified Sprint Foundations baseline are unchanged, and the failed replay remains verified/exportable.
- Vercel production deployment `dpl_4FFf4MgpBAJH84UaYr8Q8oEV5MPm` for the merge commit reached READY at https://utetris-clean.vercel.app.
- Continued the Sprint timer audit with PR [#12](https://github.com/sixtoast/Utetris-clean/pull/12), adding a browser journey for timer advance, pause freeze, resume progression and restart reset. Exact-head CI is pending.
- No local test execution or physical iPhone/mobile Safari testing is claimed. Downstack remains incomplete pending varied real-player Cheese replays, representative coverage, human review and fair optional Blockfish comparison.

## 2026-12-26 — PR #10 merged and production deployment verified; Sprint audit resumed

- PR [#10](https://github.com/sixtoast/Utetris-clean/pull/10) was squash-merged after exact final head `546d38c7952ede0f5c5073384e6d6e1c92f511be` passed GitHub Actions run [#38](https://github.com/sixtoast/Utetris-clean/actions/runs/51934494694): 537 simulation tests, 83 web-input tests, production build and 54/54 Chromium E2E.
- Merge commit: `9c1f1a5aaa1b5553825100864e51ca3eb91f64a6`. Vercel production deployment `dpl_AEpiZA7KZDp6NcsvbPpByNNAKpcU` for that exact commit reached READY; alias https://utetris-clean.vercel.app.
- No physical iPhone/mobile Safari testing is claimed. Downstack remains incomplete pending varied real-player Cheese replays, representative coverage, human review and fair optional Blockfish comparison.
- Resumed the documented Sprint experience audit. The first focused check protects result integrity: failed runs should increment starts and appear in recent history, but must not overwrite the personal best or verified Sprint Foundations baseline. The failed replay should remain verified and exportable.
- No paid compute or service used. CI evidence remains GitHub Actions because CircleCI quota is exhausted; do not claim CircleCI validation.

## 2026-12-26 — replay-inspector visibility root cause fixed and exact-head CI passed

- Traced the replay-export visibility regression to the CSS rule hiding the whole Replay Inspector whenever `#run-status.status-running` was present. Replay-derived practice also has a running status, so the export button could be enabled in JavaScript while its parent inspector remained hidden.
- Fixed the narrow cause by keeping the inspector visible during active status only when it has a verified source replay (`.has-source-replay`). Ordinary active gameplay still hides it. The class is set for replay-derived Cheese practice and cleared when starting ordinary runs or unrelated HOLD/Rotation practice.
- Exact-head GitHub Actions run [#36](https://github.com/sixtoast/Utetris-clean/actions/runs/51933561534) passed on `c6eff8e1bdae7ba8edc58b555cf3fada567712d8`: 537 simulation tests, 83 web-input tests, production build and 54/54 Chromium E2E tests.
- The previously recurring Sprint keyboard start/pause/resume focus test passed. The replay-derived Cheese practice/export visibility journey also passed.
- Validation is CI-only; no local execution or physical iPhone/mobile Safari test is claimed. No deployment or merge occurred.
- Downstack remains incomplete pending varied real-player replay evaluation, representative corpus coverage, human review and fair optional Blockfish comparison. Blockfish remains an offline benchmark candidate, not a runtime dependency; Cold Clear 2 remains a separate future bot reference.

## 2026-12-25 — bounded depth-first downstack route search

- Replaced the actual breadth-first frontier loop (which had been incorrectly described as depth-first) with a recursive depth-first traversal bounded by the existing node budget. Equivalent states are deduplicated per depth; candidate sampling and node/route limits remain explicit.
- Ordered the sampled candidates by how many currently open cells they fill in rows containing original garbage. This is solely a search-order heuristic; returned routes remain unranked and are not described as optimal.
- Corrected the distinct-route O-piece fixtures. The previous single row with four holes could not be cleared by one O piece; the new fixture has two separate garbage rows, each with a two-cell opening, so either O placement can independently clear one row and produce a distinct witness.
- Updated the node-budget regression for depth-first traversal.
- Commits: `d2cfb7c69fdabfa2d779bd31657a409775194ec4` (search) and `f98bffe77d15b68e7037948ccc68fb5aa36b4779` (fixtures/tests).
- Exact-head GitHub Actions run [#17](https://github.com/sixtoast/Utetris-clean/actions/runs/51771880384) is in progress. Dependency installation passed; Chromium installation was still running. No simulation test, build or browser-test result is claimed yet.

## 2026-12-25 — Sprint Space resume isolation regression

- Extended the Sprint keyboard journey test to record the locked-piece count before Space resumes a paused run and assert that the count remains unchanged. This guards against Space both activating the native Resume button and leaking through to the gameplay hard-drop action.
- Test is authored but unexecuted; no runtime result is claimed.


## 2026-12-25 — restore project-state history after PR diff audit

- Full PR diff review found that `docs/PROJECT_STATE.md` had been reduced from 1,009 lines on the base to 162 lines on the feature branch, dropping the historical implementation and validation record.
- Restored the complete base history, retained the recent branch updates, and added a clearly labelled authoritative status section at the top with the current PR head, Sprint accessibility task, validation limits and CI constraints.
- This is a documentation integrity correction. It does not change runtime code or validate the Sprint changes.


## 2026-12-25 — Sprint keyboard activation correction

- The Sprint audit found that the global keyboard handler called preventDefault for Enter and Space even when a native button had focus. That suppressed browser button activation.
- Updated the handler to preserve native Enter on buttons and native Space activation on buttons, while keeping Space as hard drop when the active Pause button has focus. Once paused, Space activates Resume.
- Extended the existing Sprint controls journey test to cover Space hard drop, Enter pause, Space resume and Escape pause, while retaining the start-overlay focus hand-off check.
- Static source review only. No exact-head tests/build/browser E2E ran; physical iPhone validation remains outstanding. Depot CI is available as a connected option, but no compute run was started because account usage does not establish a free allowance and the project budget remains R0.


## 2026-12-24 — Sprint keyboard-start focus coverage

- Updated the existing Sprint controls journey test to start from the ready overlay using Enter rather than a mouse click. It checks that keyboard-start reaches RUNNING and focus is handed to the visible pause control, then continues through pause/resume checks.
- This is one focused Sprint accessibility task. Test execution remains unavailable; no build, E2E, merge or deployment result is claimed.

## 2026-12-24 — Sprint start focus hand-off

- Fixed the keyboard focus hand-off when a run starts from the board overlay. The overlay's Start button becomes visibility-hidden, so focus now moves to the visible pause control on the next animation frame. Restarts initiated elsewhere do not take focus away from their initiating control.
- Updated the Sprint start/pause/resume E2E assertion to check the visible pause control after starting. The test has not been executed; no build, E2E, merge or deployment result is claimed.
- This is a small Sprint accessibility/reliability fix while the broader downstack evidence work remains open. Next product priority is a wider Sprint completion audit and the next meaningful solo-play/training milestone, not another round of synthetic downstack-only instrumentation.

## 2026-12-24 — synthetic corpus route depth and outcomes

- Extended the nine-case test diagnostic to report each discovered route witness depth and each run's target, confirmed locks, original-garbage rows cleared and terminal status. Existing policy counters still distinguish multi-piece route, direct-clear and fallback placements.
- This is measurement instrumentation for a synthetic solver-guided fixture only. No test execution, build, E2E, merge or deployment is claimed.

## 2026-12-24 — synthetic route-policy coverage made measurable

- Added counters for multi-piece-route placements, direct-clear-witness placements and hard-drop fallbacks, with a test diagnostic showing the distribution. The test verifies the categories account for every observed lock and at least one witness-guided placement is exercised.
- Fixed the fixture's replay validation options to allow the actual generated duration instead of the unrelated 20-tick default, so longer multi-lock input paths are not rejected by the test harness.
- No production simulation behaviour changed. Test source and docs are committed but not executed; no build/E2E/merge/deployment is claimed.

## 2026-12-24 — solver-guided garbage-directed Cheese replay fixture

- Added a deterministic nine-case corpus across 10L, 18L and 100L Cheese, using three fixed seeds. At each lock, the test prefers the bounded route search's first-step input path, then a direct garbage-clear witness, with hard drop as an explicit fallback.
- Inputs are executed through `advanceSimulationTickWithTransitions`; the exact events are reconstructed through `createReplayPlayback`; replay-derived downstack observations are compared against a second independent reconstruction for determinism.
- The fixture checks each selected placement advances exactly one lock. It is synthetic solver-guided play, not a human corpus, a skill-quality metric or proof that any route is optimal.
- Test source is committed but **not executed**. No build/E2E, merge or deployment is claimed.

## 2026-12-24 — alternative route outcomes added to replay review

- Added complete-witness outcome context to each retained alternative first-placement board: original-garbage rows cleared, placements to first clear, total lines, peak maximum-height increase and remaining holes.
- This makes the distinction between the first-placement snapshot and its demonstrated continuation explicit. It does not score or rank the route.
- Source commit: `df1dad1e4cb46f33cf6b6b2f2499e8be9bf92fc0`. Documentation updated in the following commits. No tests/build/E2E executed; no merge/deployment.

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
## 2026-12-24 — covered-hole correction and longer-route replay integration checkpoint

- Corrected residue tracing to enumerate hole columns from original-garbage provenance, including holes already covered by player cells before the route starts. Added `initialHoleOpen`; historical residue removal is kept separately from current/final residue status so later placements can correctly report a rebuild.
- Connected the bounded four-/five-piece search to sampled Cheese replay analysis. It runs only when shorter one-/two-/three-piece searches have no witness and at least four exact known pieces remain. It starts from the replay's active pose and passes complete 100L hole/cursor/target state only when all fields are present.
- Replay key moments now identify longer recovery witnesses. The review panel displays post-lock board snapshots in a keyboard-focusable, horizontally scrollable route strip. Search limits are stated in the coaching copy.
- Added tests for covered original holes, residue rebuilt after natural removal, replay route evidence exposure and four-piece key-moment labelling. Tests remain authored but **not executed**.
- Latest source branch head: `95d3d3746a575c5a272085f75948aaaec2732de2`. PR #10 remains open/unmerged. GitHub currently reports `mergeable: true` but `mergeable_state: unstable`; the only reported status is Vercel build-rate-limit failure. GitHub Actions has zero runs; GitLab's mirror is still stale and its previous pipeline failed before runner startup with `ci_quota_exceeded`; TestMu has zero jobs and no job-submission action. No exact-head unit tests, build or browser E2E have run.
- The branch is 276 commits ahead of main, zero behind, with 19 changed files. Repository still has 12 branches. Do not merge until exact-head tests/build/E2E and required checks are resolved. No deployment.
- Next: obtain a free exact-head validation path, then add a dedicated 100L replay integration fixture and evaluate route/residue coaching across varied real Cheese runs before declaring downstack complete.

## 2026-12-24 — integrate longer downstack routes into replay review

- Extended sampled Cheese replay analysis to attempt the bounded multi-piece search only when immediate, two-piece and three-piece searches find no witness and at least four exact upcoming pieces remain.
- Uses the replay's actual active-piece pose (including any HOLD already performed) and up to four exact queued pieces. It does not search future HOLD. 100L positions pass the exact replay hole sequence, generated-row cursor, cleared-row count and target into the search.
- Replay key-moment analysis can now label four-/five-piece recovery witnesses. The Cheese review panel renders the post-lock board after each placement in a horizontally scrollable route strip; copy explains search limits and avoids best-route claims.
- Search remains bounded to at most eight sampled replay positions, 96 nodes, 12 landing candidates per node and eight route witnesses. It is outside the live input loop.
- Added regression coverage for four-piece key-moment labelling and replay observation exposure. Tests have not been executed. A dedicated exact 100L replay integration fixture and varied-run evaluation remain outstanding.

## 2026-12-24 — correct covered-hole and rebuilt-residue analysis

- Static review found two coaching risks in the residue helper: it enumerated only currently empty cells (omitting already-covered original holes), and its status could remain "residue-cleared" after a later placement rebuilt blocks above that hole.
- Corrected hole enumeration to use original-garbage provenance. The trace now includes covered original holes and records `initialHoleOpen` separately from player-built cells above the hole.
- Corrected status semantics: status describes the latest board; `residueClearedAtPlacement` and `residueClearedByLineClear` retain the first historical clear event. Later rebuilt residue reports `residue-remains`.
- Added regression fixtures for a covered original hole and residue rebuilt after a natural clear. Tests have not been executed.

## 2026-12-24 — residue-trace validation checkpoint

- Added `inspectDownstackRouteResidue` to follow player-built cells above each initially open original-garbage hole through exact route snapshots. It uses `clearedRows` and `garbageRowsFed` to follow row positions through compaction/refill, records whether the hole remains open, and reports when residue disappears after a line clear above the row.
- Regression fixtures now include a physically consistent T placement clearing a player-built row above a garbage hole, plus a separate T downstack clear and 100L refill while an upper original-garbage row survives.
- The source/test changes were committed through `74df9149b9b1956aeeeabd4f7df4b60341418797`; documentation changes through `9ab7d41aa4e920fe30ac70981602471b4badabce` preceded this log update.
- Static review also clarified that equivalent route states with the same observable signature may merge different input histories. `searchComplete` therefore applies to the retained deduplicated search, not every possible input path.
- Validation remains blocked: GitLab mirror branch is stale at `3c421fb6407fc7d2de1e85d5f6c510d9e8e652ef`; its last pipeline [3244563783](https://gitlab.com/six-group5701852/utetris/-/pipelines/3244563783) failed before runner startup with `ci_quota_exceeded`. GitHub Actions has no runs for the new source, TestMu HyperExecute has no jobs and no job-submission tool, and Vercel reports only a build-rate-limit failure. Unit tests, build and E2E are not run on the exact head.
- PR #10 remains open/unmerged and has most recently reported `mergeable: false`. No new branch/PR, merge or deployment.
- Next: obtain a free exact-head test runner, then connect the multi-route comparison and residue trace to exact replay positions. Counterfactual extra-placement cost and varied-run evaluation remain the next analysis requirements.

## 2026-12-24 — trace residue above original garbage holes

- Added `inspectDownstackRouteResidue` to the simulation package. It follows each initial original-garbage row/opening through `clearedRows` compaction and recorded 100L refill rows, counts player-built cells above the original hole at each placement, and records whether the hole stays open.
- It distinguishes a garbage-row clear from player residue clearing before the garbage row, remaining residue, no observed residue and a row shifting out. A residue-cleared event is only a geometric/line-clear observation; it does not claim a counterfactual extra-piece cost.
- Added tests using a reproducible T placement to clear a player-built row above a garbage hole and a separate original row tracked through a bottom-row garbage clear plus refill. Tests are authored but not executed.
- Next: review the trace helper statically, then connect the route comparisons and residue trace to exact replay positions before building board-stepped route review.

## 2026-12-24 — validation and handover for multi-route comparison prototype

- Code and regression-test changes were present at branch head `88b26b94c323fcbe8c282f511676a8055e3fabb6`; subsequent documentation-only updates brought the branch to `8a675e793e0ec1fc7aa17a755c602bd2c1a6bae1` before this log entry.
- Rechecked the GitLab validation mirror. Its corresponding branch still points to older commit `3c421fb6407fc7d2de1e85d5f6c510d9e8e652ef`, which does not contain this multi-route implementation. Its last pipeline, [3244563783](https://gitlab.com/six-group5701852/utetris/-/pipelines/3244563783), failed before runner startup with `ci_quota_exceeded`; it is not evidence about this source head.
- GitHub Actions has no runs for the current source head. TestMu HyperExecute has no jobs and the connected HyperExecute tools expose no job-submission operation. Vercel's status is a build-rate-limit failure, not a test result.
- Therefore unit tests, production build and browser E2E remain **not run** on the exact source head. No runtime validation is claimed.
- PR #10 remains open and unmerged; latest mergeability check reported `mergeable: false`. The repository has 12 branches; no new branch or PR was created. No merge or deployment was performed.
- Next: secure a free validation runner for the exact head, resolve any reported mergeability issue, then implement exact residue-lineage and extra-placement analysis before replay-review integration.

## 2026-12-24 — collect and compare bounded downstack route alternatives

- Continued on PR #10's existing branch after re-reading `AGENTS.md`, project state, tasks, the downstack plan and current simulation implementation. No new branch or PR.
- Extended `inspectMultiPieceDownstackRoute` so it no longer returns at the first garbage clear. It now retains up to eight distinct terminal board/provenance witnesses by default (maximum 32), ordered by piece depth and deterministic candidate order. Each route still ends at its first original-garbage clear.
- Added side-by-side factual metrics for placement count, total lines, original-garbage rows, non-garbage rows cleared, remaining garbage openings, occupied cells above surviving openings, and initial/final/peak aggregate and maximum stack heights with explicit peak/final deltas plus initial/final holes.
- Deduplicates terminal states only when board/provenance, piece depth, total line clears and peak aggregate/maximum height history match; routes with different measured temporary-upstack histories remain available for comparison. A route cap hit is reported and prevents `searchComplete` from being true. Different input paths with the same signature may still be merged, so `searchComplete` is scoped to the retained deduplicated search states, not every possible input history.
- Added tests for multiple distinct routes from the same starting position and explicit route-cap truncation. Tests have not been executed; no runtime, build, E2E or CI validation is claimed.
- Important limitation: these are descriptive comparisons, not an opaque score. Non-garbage rows cleared are not necessarily residue above a specific hole; occupied cells above a surviving opening do not prove an additional placement is required. Exact residue lineage, replay UI integration and varied-run evaluation remain outstanding.

## 2026-12-24 — bound total discovered downstack search states

- Static review found that the initial node budget limited expanded states but not the queued frontier. A high branching factor could therefore retain many unexpanded states despite the nominal node cap.
- Changed the budget to cap total unique discovered states, including the initial position and queued frontier. The result now exposes both `nodesExpanded` and `nodesDiscovered`; both remain within the configured budget.
- Added assertions for the discovered-state bound and updated the search specification/task status. The test has not been executed; this is a static-review correction, not validated runtime behaviour.
- Exact head after the implementation, regression-test and documentation commits: `5aef176ee18a31b857894580ac451cb2c7da7ad6`. PR #10 remains the sole active PR; no merge or deployment.

## 2026-12-24 — first bounded multi-piece downstack search prototype

- Re-read `AGENTS.md`, the downstack specification, project state, tasks, latest session notes and existing canonical placement/garbage-provenance code before implementation. Continued on the existing PR #10 branch; no new branch or PR.
- Added `inspectMultiPieceDownstackRoute` to `packages/sim-core/src/replay-downstack.ts`. It searches the supplied exact one-to-five-piece sequence in piece-depth order, deduplicates board + provenance states, samples candidates deterministically and enforces configurable node/candidate budgets.
- Each found step records the piece, landing pose, untimed input path, post-resolution board and garbage mask, lines cleared, original-garbage rows cleared, 100L refill rows fed, remaining garbage rows and top-out status.
- 100L refill is applied only from the exact supplied hole sequence/cursor/target and already-cleared-row count; the implementation was corrected to preserve the canonical engine's objective-completion-before-top-out/refill ordering. The search does not generate hidden future pieces or holes. HOLD is not searched; the caller must supply the replay's actual post-HOLD sequence.
- The prototype stops at the first original-garbage clear. It does not yet compare complete routes, compute residue cost, continue after the clear, or integrate with replay review. No route within a bounded search is explicitly not proof that none exists; found routes are not ranked or called optimal.
- Added tests for a multi-piece witness with a five-piece preview, exact 100L refill, budget-limited no-route wording and horizon validation. Tests have not been executed. No test/build/E2E/CI result is claimed.
- Next: obtain a safe no-cost validation path for this exact head, fix any failures, then add route-cost comparisons for natural residue removal and useful temporary upstack before wiring route inspection into the Chess.com-style replay coach.

## 2026-12-24 — Blockfish maintenance assessment and alternatives review

- Rechecked the concern that Blockfish's last formal release is old. The repository's release history and source activity are distinct; the GitHub organisation listing reports Blockfish updated 13 July 2025. This reduces the force of the “five years untouched” claim but does not prove current solver quality, compatibility or release support.
- Reviewed Cold Clear 2 (Apache-2.0/MIT; versus search), Tetr Online (deterministic Guideline engine and solo AI), Zetris (MisaMino-based TETR.IO/PPT bot; BSD-3-Clause), and ZetrisV2. None is evidenced as a drop-in Cheese downstack coach.
- Added `docs/DOWNSTACK_SOLVER_RESEARCH.md` and linked it from the multi-piece analysis plan. Recommendation: UTetris owns deterministic route witnesses; Blockfish is a benchmark candidate only after exact rules/queue alignment. No external code/dependency added.
- No candidate was executed, no performance or quality benchmark was run, and no runtime validation is claimed. Continue on the existing PR #10 branch; no new branch or PR.

## 2026-12-24 — distinguish downstack clear objective from run survival

- Preserved the existing training rule: clearing the target original-garbage row completes the clear objective, even if the same lock also tops out.
- Improved objective and player-facing feedback so a same-lock top-out is explicitly disclosed as "objective complete, run topped out", rather than implying the player survived.
- Corrected the regression fixture to use the simulation's real terminal status, `failed`, and assert the explanatory message.
- This is a focused UX/test clarification; no simulation rules, replay format, or pass-history semantics changed.
- Exact-head tests and browser E2E have not run. PR #10 remains open and unmerged.

## 2026-12-24 — cover Cheese Race refill fidelity in downstack practice

- Added a regression test for replay-derived downstack challenges created from the 100-line Cheese Race ruleset.
- The test asserts preservation of the 100-row target, garbage generator version, complete future hole sequence and generated-row cursor. It also asserts that changing a future refill hole changes the canonical practice-position identity.
- This closes a coverage gap: replay-placement retries already had a 100L refill-sequence test, but downstack challenges did not.
- This is authored test coverage only; the current exact PR head has not been executed because available CI runners are quota-blocked and no confirmed free cloud runner is configured.

## 2026-12-24 — verify replay downstack HOLD behaviour

- Added a player-behaviour regression test: pressing HOLD in a replay-derived challenge whose source turn already used HOLD must leave the active piece, held piece and queue unchanged.
- This supplements the earlier state-copy and position-identity assertions; it proves the canonical simulation engine enforces the preserved restriction during the retry.
- Exact-head test execution remains blocked; this is authored coverage, not a passing test result.

## 2026-12-24 — preserve HOLD availability in replay-derived downstack practice

- Static review found that replay-derived downstack drills rebuilt the board, garbage field and queue but inherited the fresh-scenario default for `holdUsedThisPiece`. A position reached after using HOLD could therefore offer an extra HOLD during practice, and the position identity did not distinguish the two HOLD states.
- The drill now carries the selected position's HOLD-used flag into its initial state and includes that flag in its canonical scenario key. Regression coverage asserts both exact state preservation and distinct identity for different HOLD availability.
- Updated `docs/REPLAY_GAME_REVIEW.md` to record the preserved state.
- Commit: `1f7e5585e08dc1926e0528e597f29ee4e3075b14`. Exact-head unit tests, browser E2E and build have **not** run. PR #10 remains unmerged; do not treat this static fix as validated.
- Depot was checked as a possible validation route: no UTetris repository or CI runs are registered in the connected Depot organisation, and the usage endpoint did not expose an included allowance or plan status. No Depot job was started to avoid risking charges under the R0 constraint.

## 2026-12-24 — Replay review links key moments to real downstack evidence

- Continued the existing PR #10 branch; no new branch or PR created.
- Extended key-moment classification with Cheese replay evidence from inspectReplayDownstackOpportunities, not predetermined piece permutations.
- Added navigable moment types for a reproducible immediate original-garbage clear, a two-piece setup witness, a bounded three-piece recovery witness, and an original-garbage opening narrowed or fully blocked by the observed lock.
- Route evidence takes precedence over generic line-clear/hole/height events at the same tick. A downstack event is included only when its exact tick exists in the sampled move list; this prevents navigation to an unselectable position.
- The status area now explains the active or upcoming moment. Detail copy states the queue sequence, route length, number of bounded witnesses or blocked openings, and rows cleared where available. It explicitly calls routes untimed geometric witnesses rather than fastest/best moves.
- Added unit tests for direct, two-piece, three-piece, blocked and narrowed evidence, route precedence, move-number preservation and ignoring unsampled ticks. Extended the seeded 100L Cheese E2E to assert that the key-moment navigator and its explanation are available.
- Updated REPLAY_GAME_REVIEW.md, TASKS.md, PROJECT_STATE.md, ROADMAP.md and this session log.
- Runtime validation remains blocked by GitLab runner/quota availability. No tests were run for this increment.
- Evaluated CI options: TestMu AI HyperExecute has a published free allowance of 300 minutes/month and two concurrent sessions and integrates with GitLab CI; its account concurrency was checked read-only, but remaining minutes were not available and no job was submitted. Trylle offers CI through its CLI but the CLI is not available here. No Sprite was created; Termalin and KernelCI are not suitable primary CI for this web game. No merge or deployment; physical iPhone/mobile Safari validation remains outstanding.
- Next: validate the exact latest PR head when no-cost CI is available, then improve the coach's progressive route explanations and add replay-derived practice prompts tied to selected key moments. Continue to withhold finesse until the downstack completion standard is met.

---

## 2026-12-24 — Replay review adds evidence-based key-moment navigation

- Continued the existing PR #10 branch; no new branch or PR created.
- Added a pure replay-review helper that identifies key moments only from sampled, canonical replay observations: confirmed line clears; hole-count changes where row compaction did not occur; and maximum-column-height changes when the hole count is unchanged.
- Added Previous / Next controls that jump to the nearest key moment and update the current moment / next moment label. Navigation destinations are guaranteed to be present in the sampled move list (maximum 200), so the selected move and board remain connected.
- Key moments are factual events, not quality grades. No arbitrary severity thresholds, best-move claims or blunder labels were introduced. Line clears are kept separate from hole/height deltas because row compaction makes those geometry changes non-attributable.
- Added unit tests for event classification, geometry exclusions, original move numbering and cursor boundaries. Extended the seeded live Sprint E2E journey to check forward/back navigation and the selected replay tick.
- Added responsive controls and updated REPLAY_GAME_REVIEW.md, TASKS.md, PROJECT_STATE.md and ROADMAP.md.
- PR #10 remains open on feat/downstack-position-first-attempt-evidence. PR #10 remains on the existing feature branch; the live pull-request record is the authoritative source for its current head SHA.
- Synced all 15 changed PR paths to the GitLab validation branch; all file contents match the GitHub branch exactly. The three follow-up validation-status documents were re-synced and their blob SHAs rechecked as well.
- Latest GitLab pipeline [3244554783](https://gitlab.com/six-group5701852/utetris/-/pipelines/3244554783) was rejected before runner startup with `ci_quota_exceeded`. No tests ran. Local tests were not run. The new unit/E2E coverage is authored but unexecuted.
- No merge or deployment. The new navigation has not been manually tested on desktop or iPhone/mobile Safari.
- Next: validate the exact latest PR head when no-cost CI quota returns; then make key moments include replay-derived downstack opportunities and verified route witnesses. Continue to withhold finesse until the downstack completion standard is met.

---

## 2026-12-24 — Replay review retry correctness and recovery

- Continued PR #10 on `feat/downstack-position-first-attempt-evidence`.
- Corrected replay-placement scenario preparation to preserve the exact pre-lock HOLD-used flag. This matters because the retry must not grant an extra HOLD that was unavailable in the recorded position. Existing unit coverage now exercises the held piece and HOLD-used state alongside Cheese garbage provenance and the 100L refill sequence.
- Made the replay retry action visible after a placement has been reviewed, and gave a top-out-before-lock a specific explanation and retry path. Added a browser assertion for the completed retry action and corrected the expected placement-progress label.
- Updated `REPLAY_GAME_REVIEW.md`, `FOCUSED_PRACTICE_IMPLEMENTATION.md`, `ROADMAP.md`, `TASKS.md` and this session log. The retry still does not update Sprint runs, personal bests, Foundations baselines or persisted practice history.
- PR #10: https://github.com/sixtoast/Utetris-clean/pull/10. Latest GitHub PR head: `9673e602ba159247dc66df0afc702fc388c2b59d`. The GitLab validation mirror was synced at `7518369d54bd22c9c1fc3a23bc156dd617106113`; all 15 changed PR file blob SHAs were compared and matched.
- Previous alternative-comparison snapshot passed GitLab Beta pipeline [3244443066](https://gitlab.com/six-group5701852/utetris/-/pipelines/3244443066): 519 simulation tests, 70 web tests, production build and 54/54 Chromium E2E. The subsequent retry increment pipeline [3244499666](https://gitlab.com/six-group5701852/utetris/-/pipelines/3244499666) was rejected before runner startup due to exhausted GitLab CI quota. The latest corrections have not been run in CI or locally.
- The Vercel free daily deployment limit also blocked a fresh preview; the available preview predates the retry work. No merge or production deployment was performed. Physical iPhone/mobile Safari validation remains outstanding.
- Next: when no-cost CI quota is available, validate the exact latest PR head; review the move-review/retry journey on a current preview and a narrow mobile viewport. Then continue key-moment navigation and progressive downstack coaching. Do not move on to finesse until the downstack completion standard is met.

---

## 2026-12-24 — Replay retry validation blocked by free-tier quotas

- The guided replay placement retry and return-to-review flow are implemented in PR #10, with unit coverage for Cheese/100L state and a seeded Sprint E2E path.
- GitHub head at this checkpoint: branch `feat/downstack-position-first-attempt-evidence`; the source-matched GitLab mirror has the same blobs for the 11 files changed in the retry increment.
- GitLab Beta pipeline [3244499666](https://gitlab.com/six-group5701852/utetris/-/pipelines/3244499666) was rejected immediately with `ci_quota_exceeded`; no runner started and no tests ran. This is a quota blocker, not a reported test failure.
- A new Vercel preview for the current branch was rejected with HTTP 402 because the free daily deployment allowance had been reached. The newest available preview predates the later retry-verification and return-flow fixes, so it is not treated as current validation.
- Local tests were not run. Do not merge PR #10 or claim the retry increment is CI-validated until an exact-head validation run is available.
- No production deployment or merge was performed. Physical iPhone/mobile Safari validation remains outstanding.

---

## 2026-12-24 — Replay review adds guided placement retry

- Added a Retry this placement action to the selected replay move. It starts from the exact pre-lock board, active piece, queue, held piece and HOLD-used state.
- Cheese and Cheese Race retry scenarios preserve original-garbage provenance, garbage counters, generator identity, and the 100L refill-hole sequence. Run clocks and input-repeat timing restart for a clean attempt.
- A retry is limited to one piece lock. Its inputs are re-executed through the canonical simulation tick engine; the resulting locked piece pose, line-clear count and complete post-lock board are compared with the selected original replay move.
- The coach reports whether the original landing was reproduced or a different landing was made, including hole and maximum-height context when the resulting boards differ. It does not assign a best-move or mistake grade.
- Retry does not alter Sprint run history, personal bests, Foundations baselines or persisted practice history. The player can return to the original replay at the selected tick.
- Added unit tests for exact Cheese state, HOLD-used state and 100L refill metadata, plus a seeded live Sprint browser journey covering retry, feedback, unchanged run records and return to review.
- Updated the replay-review specification, focused-practice implementation, active tasks, project state and roadmap. Exact-source GitLab Beta validation is pending for this increment; the previous comparison snapshot passed pipeline [3244443066](https://gitlab.com/six-group5701852/utetris/-/pipelines/3244443066).
- No merge or production deployment performed. Physical iPhone/mobile Safari validation remains outstanding.

---

## 2026-12-24 — Selected replay positions compare observed and alternative landings

- Extended the move-by-move replay review with a position-comparison workspace linked to the selected placement.
- The workspace shows the player's observed resulting board alongside distinct lowest- and highest-next-piece-option geometric alternatives, with immediate next-piece landing counts, hole counts and maximum heights.
- Alternative comparisons use the existing replay-derived untimed placement enumerator and are bounded to 12 sampled positions. Moves outside that sample are explicitly identified; the interface does not claim exhaustive search or strategic optimality.
- Added a browser assertion for selecting a seeded Sprint move and inspecting the resulting board comparison. The E2E assertion allows duplicate alternative candidates when the geometric extrema coincide.
- Updated the review specification, focused-practice implementation, task list and project-state checkpoint.
- Final exact-source mirror commit `1be50e3e034f03366ec10b6688a9c23b7b27b81e` matched all 13 changed GitHub file blobs. GitLab Beta pipeline [3244443066](https://gitlab.com/six-group5701852/utetris/-/pipelines/3244443066) passed 519 simulation tests, 70 web tests, production build and 54/54 Chromium E2E tests, including the live-Cheese alternative comparison. Vercel generated a ready PR preview, but it has not been manually tested. No merge or production deployment was performed; physical iPhone/mobile Safari validation remains outstanding.

---

## 2026-12-24 — Interactive replay game review added to the downstack evidence branch

- Researched Chess.com's published Game Review and Analysis interaction model: move-by-move navigation, key moments, coach feedback, board-linked variations and retry opportunities. Used it as an interaction reference, not as a source for copied branding or unsupported scoring.
- Added `apps/web/src/replay-review.ts` to turn canonical replay stacking observations into narrowly scoped coaching labels. The labels report line clears, measured hole-count changes or maximum-column-height changes; they do not claim move quality.
- Added a selectable move list for imported replays and verified live Sprint and Cheese runs. Selecting a lock seeks the deterministic replay to its post-lock tick and updates the board and coach panel. The list is bounded to 200 evenly distributed placements for very long replays.
- Added unit tests for factual labels, line-clear geometry exclusions and bounded sampling, plus a seeded Sprint browser E2E assertion for selection and board navigation.
- Added [REPLAY_GAME_REVIEW.md](REPLAY_GAME_REVIEW.md) and updated the focused-practice implementation, task list, roadmap and project-state record.
- The earlier position-balanced downstack evidence commit passed GitLab Beta pipeline [3244391568](https://gitlab.com/six-group5701852/utetris/-/pipelines/3244391568) on mirror commit `b7f79ff2082614e28a55111c5ee1d674da11f48d`.
- The first interactive-review snapshot passed GitLab Beta pipeline [3244414388](https://gitlab.com/six-group5701852/utetris/-/pipelines/3244414388): 519 simulation tests, 70 web tests, production build and 54/54 Chromium E2E tests. The source mirror matched all 13 changed files. This snapshot predates the later live-Cheese move-review integration and its browser assertion, so it is not the final branch validation.
- Added move review to live Cheese runs and an E2E check after pipeline 3244414388 started. Final exact-source mirror commit `3a143c89c00c7fe0ebdab97749688b314ac0bd69` contains all 13 changed files with matching GitHub/GitLab blob SHAs.
- Final GitLab Beta pipeline [3244425783](https://gitlab.com/six-group5701852/utetris/-/pipelines/3244425783) passed: 519 simulation tests, 70 web tests, production build and 54/54 Chromium E2E tests. The live 100L Cheese review test passed as E2E test 49.
- Vercel automatically generated a ready PR preview at https://utetris-clean-git-feat-downstack-position-firs-e57cb3-sixtoast1.vercel.app. It has not been manually tested. No production deployment was initiated; physical iPhone/mobile Safari testing remains outstanding. Local tests were not run.

---

## 2026-12-24 — Downstack cross-run evidence separates retries from position coverage

- Added a position-balanced companion measure to the existing attempt-weighted cross-run pass rate: for each exact replay-derived position, retain the earliest completed outcome still present in the bounded local history.
- Abandoned and unverified attempts remain excluded from completed outcomes. Repeated retries still count in the attempt-weighted view but cannot change the per-position first-completed result.
- The measure is explicitly limited to the latest 20 locally retained attempts and is not a lifetime first-attempt record, skill grade or mastery threshold.
- Added unit coverage for repeated retries and an E2E assertion for the profile evidence row.
- Validation is pending; do not claim test or CI success until run on the exact branch head.

---

## 2026-12-21 — Bounded local practice history started

- Added a small, version-tolerant local history model for HOLD swap and rotation-placement practice.
- Records passed, failed and abandoned attempts separately by exercise; caps retained history at 20 records.
- Displays per-exercise attempt totals and replay-confirmed passes only. It deliberately does not calculate a skill score or imply mastery.
- Uses local browser storage only; the existing training-data reset clears practice history.
- Added unit coverage for malformed input, bounds, serialisation and per-exercise summaries.
- Extended the rotation-practice browser E2E to verify history persistence across reload and reset behaviour.
- Exact-head CircleCI validation is pending; no local test execution is claimed.

---

## 2026-12-21 — Rotation-and-placement focused practice started

- Added a second Sprint Foundations exercise: rotate the active piece, then lock that same piece.
- Success is not awarded for a rotation input alone. The canonical replay inspector must confirm an orientation change and subsequent lock of the same piece.
- The exercise uses a bounded partial replay and does not create a Sprint result, update personal bests or change Foundations baselines.
- Added deterministic Chromium E2E coverage using the fixed seed whose first piece is I, followed by clockwise rotation and hard drop.
- Exact-head CircleCI validation and review are pending; no local test execution is claimed.
- Updated the focused-practice implementation note, roadmap, task backlog and project-state summary.

---

## 2026-12-21 — Founding player-coaching vision and skill evidence model documented

- Reaffirmed that helping players learn, identify weaknesses and improve across Tetris skills is UTetris's founding purpose, not a new product recommendation or scope change.
- Added `docs/PLAYER_SKILL_MODEL.md` with a staged taxonomy: stacking/board management; preview and queue planning; finesse/control efficiency; downstacking/recovery; advanced techniques; speed/execution; consistency/decision-making.
- Defined the evidence contract for each assessment: observable replay/state evidence, explicit metric and version, ruleset/input/scenario context, opportunity, sample size, confidence, limitations and a linked practice activity.
- Documented that a Sprint score or line-clear count is insufficient for broad skill diagnosis; raw key counts are not finesse; downstacking requires dedicated garbage scenarios; advanced techniques need supported mechanics and representative setups.
- Distinguished the existing foundation (deterministic simulation, placement evidence and eight live replay-backed drill categories) from unimplemented capabilities (cross-session diagnosis, calibrated ratings, queue/downstack/advanced-technique assessments, finesse solver, adaptive learning).
- Updated roadmap, task backlog and project state to reference the model. UT-012 tracks the staged player skill and evidence-based coaching work; no feature implementation is claimed.
- No gameplay code, simulation rules, replay schema, dependencies, backend, deployment, paid service or original media changed.

---

## 2026-12-21 — PR #174 merged; HOLD drill guidance corrected

**Main merge:** `806b4c3e318fab69d58f32d95e98a49fb4cd0e4d`  
**PR:** https://github.com/sixtoast/UTetris/pull/174

- Removed the obsolete instruction to export and re-import a completed replay from the HOLD drill's not-yet-passed feedback. Live Sprint results are analysed automatically.
- Exact PR-head CircleCI `test`, `browser-e2e` and Vercel checks all passed before merge.
- Post-merge Vercel succeeded; CircleCI `test` and `browser-e2e` remained pending at the latest check.
- This is a copy-only UX correction; no gameplay rules, dependencies, backend, paid services or media changed.

---

## 2026-12-21 — PR #173 merged; live Sprint drills now appear automatically

**Main merge:** `3e87ad8dafdd7fd743a5b2b9ece84df9fd47f338`  
**PR:** https://github.com/sixtoast/UTetris/pull/173

- Completed live Sprint runs now run the existing bounded replay inspectors and render all eight replay-backed drill categories without requiring the player to export and re-import the run.
- Extended the existing deterministic seeded 40-line Sprint browser test to assert the additional drill categories; avoided adding a duplicate full-run E2E.
- Corrected the live hard-drop renderer call to match its existing argument contract.
- Exact PR-head CircleCI `test`, `browser-e2e` and Vercel checks passed before merge.
- On merge commit `3e87ad8`, CircleCI `test`, `browser-e2e` and Vercel all passed on subsequent verification.
- PR #174 removes obsolete export/re-import instructions from the HOLD drill's not-yet-passed feedback. Its exact-head CircleCI `test`, `browser-e2e` and Vercel all passed; it was squash-merged at `806b4c3e318fab69d58f32d95e98a49fb4cd0e4d`. Post-merge CircleCI `test`, `browser-e2e` and Vercel all passed on subsequent verification.
- Next: make existing drill feedback actionable through focused practice, then complete manual desktop and physical iPhone validation. No local test run, manual production play-through or physical-device validation is claimed.

---

## 2026-12-21 — PR #168 merged; post-merge checks passed

**Main merge:** `b5f64cbf3443d553402f013b35b0e585da219936`  
**PR:** https://github.com/sixtoast/UTetris/pull/168  
**Production alias:** https://utetris.vercel.app

- Merged the pause/resume focus follow-up after CircleCI `test`, `browser-e2e` and Vercel passed on the exact PR head.
- Verified CircleCI `test`, `browser-e2e` and Vercel also passed on the exact merge commit.
- The overlay focus change is CI-validated; no manual browser play-through or physical iPhone/mobile Safari validation is claimed.
- Next: reconcile stale documentation PRs against this main commit, then return to the highest-value player-facing Sprint/training improvement.
- No paid services, dependencies, gameplay rules or original media changed.

---

## 2026-12-20 — PR #159 merged, deployed and awaiting final post-merge E2E

**Main merge:** `c640ab656a58942306c7cfa9f0cad014f067cb73`  
**PR head:** `546c5e7dc821901dfce34432e95481866e0e06a2`  
**PR:** https://github.com/sixtoast/UTetris/pull/159  
**Production deployment:** https://utetris.vercel.app — Vercel deployment READY for the exact merge SHA.

- PR #159 adds live Sprint multi-line-clear coaching using the existing replay-verified line-clear inspection output; it does not perform another playback pass.
- A placement counts as a multi-line clear only when a piece locks and the line count increases by at least two on that same tick. If the objective was not achieved, the UI presents a practice objective rather than false success.
- The seeded Chromium Sprint flow asserts that the coaching card appears and its feedback is grounded.
- CircleCI `test` and `browser-e2e` both passed on exact PR head `546c5e7`.
- On exact merge commit `c640ab656a58942306c7cfa9f0cad014f067cb73`, CircleCI `test` passed; `browser-e2e` was pending at the latest status check. Do not mark post-merge browser E2E complete until rechecked.
- Vercel production deployment for the exact merge SHA is READY. This is deployment evidence only; no manual browser journey or physical iPhone test is claimed.
- No simulation rules, scoring, replay schema, persistence, backend, dependencies, paid services, deployment configuration or original media changed.

---

## 2026-12-20 — PR #148 merged and post-merge validation completed

**Main merge:** `755a10a8cfbcda8e4d3467670ae9befa6c3df558`  
**PR head:** `8f2e031facac6c2071dec0ee9dbd77c32c754152`  
**PR:** https://github.com/sixtoast/UTetris/pull/148

- Confirmed CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e` both passed on the exact merge commit.
- Added selected replay-level evidence for a grounded I-piece 0>R floor-kick rotation. The test asserts the pre-rotation grounded state, post-rotation timer reset and reset count, active state at 119 subsequent grounded ticks, lock on the 120th, and independently specified final locked cells.
- Updated the mechanics conformance matrix and machine-readable case inventory. This is one selected I-piece floor-kick path, not completion of the grounded rotation/lock-delay matrix.
- Test and documentation reconciliation only; no production simulation rules, UI, backend, deployment, paid service, GitHub Actions or original media changed.
- Reference search/finesse grading remain blocked on broader mechanics parity, an approved input-cost model and a search-completeness contract.

---

## 2026-12-20 — PR #132 validation and conformance inventory reconciliation

**Base:** `e526d74f557887260a1d95235aceebaa3151be3a`  
**Branch:** `docs/reconcile-conformance-inventory`

- Confirmed PR #132 merged at `e526d74f557887260a1d95235aceebaa3151be3a`; CircleCI `test` and `browser-e2e` both passed on the exact PR head `e0b7cc241c36cfd7e2fd26ce102eda4f7e36a1ef` and exact merge SHA.
- Audited the current sim-core test directory, replay tests and golden fixtures before selecting the next conformance work.
- Corrected a stale matrix/task statement: the project already has an independently authored complete Sprint 40 golden replay and an independently authored terminal hidden-row top-out replay, both executed through the canonical replay path. The next gap is broader terminal/lifecycle coverage, not creating the first top-out replay.
- Added `docs/MECHANICS_CASE_INVENTORY_V0_1.json` with stable case IDs, evidence levels, test/fixture references, expected assertions and explicit gaps.
- Updated current-state documentation while preserving historical checkpoint notes. No simulation code, gameplay rules, replay schema, UI, backend, paid service or deployment changed.
- PR-head and post-merge CircleCI checks are required before this documentation update is treated as validated.

---

## 2026-12-20 — Same-tick opposite-direction event-order replay

**Base:** 5589d7c2c05eddc343e910f087743a7b3f4df576  
**Branch:** test/replay-same-tick-direction-order

- Confirmed PR #126 exact merge SHA has passing CircleCI test and browser-e2e checks.
- Re-read the roadmap, research register, replay event contract, task backlog and finesse evidence gate before selecting the next targeted timing gap.
- Added paired canonical replay traces with right held, left taking priority, then the same-tick left key-down/key-up ordered in opposite ways.
- The test checks immediate movement, active direction, both held flags, fresh DAS deadline and the subsequent tick-50 repeat direction.
- Exact PR-head and post-merge CircleCI validation required. No production simulation code, replay schema, UI, backend, paid service, deployment or media assets changed.

---

## 2026-12-20 — Same-tick horizontal re-press replay evidence

**Base:** `92a954bdb8c97299fb84ebc44347eee5c0cc23bd`  
**Branch:** `test/replay-same-tick-horizontal-repress`

- Added a canonical replay integration case for right key-down, followed by key-up and key-down in the same tick.
- Independently expected behaviour: immediate movement on initial press, immediate movement on re-press, a fresh DAS deadline 40 ticks after re-press, and the next repeat exactly on that deadline.
- No production simulation code or fixture schema changed. CircleCI validation required on the exact PR head and merge SHA.

---

## 2026-12-20 — Soft-drop and grounded fallback reset replay

**Base:** `0f991c7ef9b94c58a2f0282624d63e7aa8e7ac7e`  
**Branch:** `test/replay-soft-drop-grounded-fallback-reset`

- Added the hand-derived `i-piece-soft-drop-grounded-fallback-reset-replay` case to the observed placement-path fixture.
- The path combines left and soft drop held from spawn, right-direction priority, wall-blocked repeats, right release, fresh fallback DAS, a successful grounded movement and one lock-delay reset.
- Expected states are specified independently: grounded I at x=6/y=38 on tick 252; fallback move to x=5 on tick 260; reset count 1 and elapsed grounded time 0; hard-drop lock at x=5..8 on row 39 on tick 261.
- Replay-level test and CI validation pending. No production simulation code changed.

---

## 2026-12-20 — Terminal golden replay status precision

**Base:** `0496b1cf01259172b8598f09da07aa73e3717546`  
**Branch:** `docs/clarify-terminal-golden-replay-status`

- Audited the terminal replay evidence against `packages/sim-core/test/golden-sprint40.test.ts` and `packages/sim-core/test/replay.test.ts`.
- Confirmed an independently derived complete 40-line Sprint golden trace and an independently hand-derived hidden-row top-out terminal replay are both executed through the canonical replay executor with expected terminal results and boards.
- Corrected the current-state summaries in `docs/TASKS.md` and `docs/PROJECT_STATE.md`: these existing terminal cases are complete; additional independent terminal vectors and cross-runtime parity remain open.
- Historical checkpoints remain intact. No production code, fixtures, replay schema, or runtime behaviour changed.
- Documentation-only change; CircleCI validation is required on the exact PR head and merge SHA.

---

## 2026-12-20 — Current-state documentation reconciliation

**Base:** `c103f5e3b766a53cb05c6318615ff18d37900beb`  
**Branch:** `docs/reconcile-current-engine-state`

- Reviewed the roadmap, task backlog, project-state history and replay contract after PR #121's merge and post-merge validation.
- Found that the top-level project-state summary and several early UT-002/UT-003 backlog statements still described the canonical simulation and replay executor as unimplemented or untested, despite later merged milestones.
- Added clearly dated authoritative correction notes to `docs/PROJECT_STATE.md` and `docs/TASKS.md`, preserving historical checkpoint detail rather than rewriting old evidence.
- Re-stated current gates: full mechanics/input-timing parity, independent terminal golden traces and cross-runtime parity, replay integrity/privacy/server validation, iPhone/device acceptance, and the explicit cost/search-completeness gates before reference search or finesse grading.
- Documentation-only change. No tests run locally; CircleCI validation is required on the PR head and merge SHA.

---

## 2026-12-20 — Replay-level stack-obstructed SRS kick evidence

**Base:** `367bb414e7815bd418489f976ba48a8535181bec`  
**Branch:** `test/replay-srs-kick-integration`

### Work completed
- Added `packages/sim-core/test/replay-srs-kick-integration.test.ts`.
- Reuses the existing hand-derived seed-A Z-piece stack-obstruction fixture rather than inventing a new path.
- Executes the trace through the bounded canonical replay executor, checks the pre-rotation state, verifies SRS kick index 2, checks the post-rotation state and confirms the Z lock cells alongside the earlier I/O stack.
- Updated section 22 of `docs/FINESSE_EVIDENCE_MODEL.md` to record exactly what this path proves and what remains unproven.

### Validation
- The branch has not yet been run locally. CircleCI PR checks are required; no test pass is claimed at this point.
- No production simulation code or replay schema changed.
- This is one replay-level SRS path, not a complete rotation matrix, reference-optimal sequence, input-cost model or finesse grade.

### Next actions
1. Review the test against the fixture and run CircleCI on the exact PR head.
2. Merge only after both required CircleCI checks pass; verify both checks again on the merge SHA.
3. Continue expanding replay-level evidence across distinct rotation and lock interactions, while periodically reconciling the stale project-state/task documents with the current implementation.

---

## 2026-12-20 — Canonical simulation static review and CI diagnosis

**Repository:** https://github.com/sixtoast/UTetris  
**Branch:** `engine/canonical-simulation`  
**PR:** https://github.com/sixtoast/UTetris/pull/23 (draft; stacked on draft PR #22)

### Current implementation
- The branch contains `packages/sim-core/src/simulation.ts` and `packages/sim-core/test/simulation.test.ts`.
- The orchestrator composes queue/PRNG state, active piece and hold lifecycle, ordered same-tick input, rotation, horizontal DAS/ARR, gravity/soft drop, lock delay, line clear, completion, hidden-row top-out and spawn-collision top-out.
- Thirteen run-level tests are authored. They are not executed.
- PR #22 remains open/draft; PR #23 remains open/draft and is one commit ahead of its queue base. Neither has been merged.

### Validation diagnosis
- The latest PR #23 Actions run inspected was run **50554599402**, commit `2a6b1abfac37d31a76c96722a1b3db195f4d55cc`, on 2026-12-19.
- GitHub reports the `test` job failed after approximately eight seconds, but the job response has `logs_url: null` and `steps: null`. The steps endpoint returns an empty list; the logs download returns 404 because no job log blob exists.
- Therefore the job did not expose evidence that checkout, Node setup or `npm test` ever ran. This is consistent with the previously recorded hosted-runner availability/quota blocker, but the exact platform error cannot be confirmed from the available job record.
- **Do not describe this as a failing test suite. Equally, do not claim the tests passed.** The 13 orchestrator tests remain unexecuted. No TypeScript type-check, full repository suite, replay conformance or device test is claimed.
- Avoid further source pushes that would create more failed-run notifications until a usable no-cost runner path is available. Vercel CI remains documented but not enabled; no Vercel sandbox or paid service was used.

### Static review notes / follow-up
- The initial test titled “five previews” currently asserts the six-piece pending queue; add an explicit `getPreviewPieces` assertion for exactly five displayed previews.
- Add orchestrator-level coverage for hold-spawn collision, rotation and lock-reset composition, queue refill across a bag boundary, and soft-drop timing across ordinary lock/spawn.
- Reconcile the simulation contract's API names and module inventory with the implemented `createSimulation`, `advanceSimulationTick` and `getSimulationResult`.
- Keep both PRs draft until the exact branch can be run from a complete checkout.

### Next actions
1. Preserve the current branch and documentation; do not merge unvalidated simulation code.
2. Obtain a no-cost exact-checkout Node 22 test route without creating a paid sandbox or exceeding the existing plan allowance.
3. Fix the preview assertion and expand the run-level integration tests, then execute the complete `npm test` suite.
4. Implement replay execution and independently derived full-run/top-out golden traces.
5. Build the first playable solo Sprint web UI, then the native iPhone client; continue towards lessons/drills, replay analytics/progression and asynchronous solo challenges/leaderboards. Live multiplayer remains out of scope.

---

## 2026-12-20 — First canonical simulation orchestrator

**Repository:** https://github.com/sixtoast/UTetris  
**Branch:** `engine/canonical-simulation`  
**Base:** `91524c0d8130e8014c7c000eb868bc8a32f81dbc` (squashed queue PR #22 head; stacked draft)

### Work completed
- Added `packages/sim-core/src/simulation.ts` with `createSimulation`, `advanceSimulationTick` and `getSimulationResult`.
- Composed the seeded queue with active-piece lifecycle, hold, ordered logical input, SRS rotation, horizontal DAS/ARR, gravity/soft drop, lock delay, hard-drop cutoff, line clear, completion, hidden-row top-out and spawn-collision top-out.
- State transitions copy the incoming board, queue, piece and timing state; event batches are validated for current tick and strictly increasing sequence before state changes.
- Added `packages/sim-core/test/simulation.test.ts` with thirteen initial cases for initial queue/spawn, hard-drop lock/spawn, same-tick hold ordering, hard-drop cutoff and key-up cleanup, soft-drop first step, invalid event atomicity and terminal absorption.
- Updated the simulation contract and task/recovery records. PR #20's separate hold helper remains untouched; the orchestrator owns queue draw/refill to avoid split queue ownership.

### Validation and limits
- Static source review only. The new orchestrator and eight tests have **not** been executed. No TypeScript compile, Node runtime, full repository suite or replay conformance pass is claimed.
- Queue helper's earlier isolated harness result remains 12/12, but it is not evidence for the new orchestrator.
- The orchestrator is a first integration pass and requires detailed review plus full-checkout tests for line clear, lock expiry, top-out, spawn, DAS/ARR continuity and completion before merge.
- No media, privacy, cost, CI or deployment settings changed.

### Next actions
1. Review the new simulation module for semantic/type issues and execute the exact branch on Node 22 when a complete checkout route is available.
2. Add fixture-driven tests for all same-tick integration cases, lock expiry, line clear, hidden-row top-out, spawn collision and exact 40-line completion.
3. Implement deterministic replay execution and the first playable solo Sprint UI.
4. Continue the wider solo training and competition platform: lessons/drills, replay analytics/progression and asynchronous challenges/leaderboards. No live multiplayer.

---

## 2026-12-20 — Deterministic queue helper

**Repository:** https://github.com/sixtoast/UTetris  
**Branch:** `engine/deterministic-queue`  
**Base:** `7b018ba3918136ad5c7d44b52bdf857411bc5e18`  
**Pull request:** [#22](https://github.com/sixtoast/UTetris/pull/22) — open, draft, not merged.

### Work completed
- Added `Xoshiro128StarStar.snapshot()` to expose the current four-word xoshiro128** state as lowercase hexadecimal words.
- Added `packages/sim-core/src/queue.ts`: seeded initial seven-bag, immutable queue-head consumption, whole-bag refill to a minimum of five pending pieces, first-five preview accessor and validated JSON snapshot restoration.
- Added `docs/fixtures/queue-sprint40-v0.1.json` with three fixed seeds, first/second bag vectors, PRNG state after the first bag and first fourteen draws.
- Added 12 queue tests covering all three seeds, two-bag order, preview behaviour, empty-hold draw/refill, occupied-hold non-consumption boundary, immutability, snapshot/restore and invalid states.
- Updated the simulation integration design and task/project state to record the helper boundary.

### Validation
- Node.js v22.16.0 isolated harness: **12 passed, 0 failed**.
- Local source, queue helper, test and fixture files matched the exact GitHub blob SHAs byte-for-byte.
- This was a focused isolated harness, not a full repository checkout or full sim-core suite run. No GitHub Actions or Vercel CI run occurred.
- No canonical tick loop, hold integration, replay execution or UI was added. PR #20 remains separate, draft and unmerged.

### Next actions
1. Review queue snapshot validation and integrate it with the hold helper without duplicating queue ownership.
2. Implement the canonical immutable run state and one-tick orchestrator using ADR-0005/0006.
3. Add integration fixtures and execute the full sim-core suite when an authorised runner is available.
4. Build the first playable solo Sprint UI, then progress to lessons/drills, replay analysis/progression and asynchronous solo challenges/leaderboards. Do not add live multiplayer.

---

## 2026-12-20 — Seven-bag queue and five-preview semantics

**Repository:** https://github.com/sixtoast/UTetris  
**Branch:** `docs/queue-preview-semantics`  
**Base:** `22e8cfe31e08ae35d71b04dffcfc54e6f9293244`

### Work completed
- Audited current main, open pull requests and the latest simulation/ruleset documentation.
- Confirmed PR #19 is merged at `8162fc21baf7a26f54f9e2493f94a2a9421a8513`; its standalone horizontal scheduler is on main but not integrated into the canonical tick loop.
- Confirmed PR #20 remains open, draft and unmerged. Its hold helper remains standalone; the isolated harness result is not a full repository test run.
- Identified a ruleset ambiguity: generating the next bag only after the prior bag's pieces have all become active conflicts with maintaining five upcoming previews.
- Added proposed ADR-0006 and clarified the v0.1 ruleset: a complete bag is dealt into the pending queue; queue-head pieces are consumed into active play; generate another complete bag whenever fewer than five previews remain. This preserves complete bag order and deterministic PRNG sequence.
- Updated task backlog and project state with queue implementation requirements and the product milestone sequence.

### Validation and limits
- Documentation consistency checked against the existing PRNG implementation and golden bag contract.
- No PRNG, simulation or application code changed. No tests were run; no engine conformance claim is made.
- ADR-0006 is proposed, not accepted. The queue owner must persist pending pieces and the PRNG state after the last generated bag.
- No media was modified. Repository remains private. No paid services, CI overage, deployment or plan change used.

### Next actions
1. Review ADR-0006 and merge the focused documentation PR once reviewed.
2. Implement the serialisable deterministic queue with PRNG snapshot/restore and golden boundary/refill fixtures.
3. Integrate queue, hold, spawn/lock/clear and input helpers into the canonical tick state machine; then build the first playable solo Sprint UI.
4. Keep lessons/drills, replay analysis/progression and asynchronous solo challenges/leaderboards on the roadmap; do not add live multiplayer.
5. Do not merge implementation PRs without an actual test run and review.

---

## 2026-12-20 — Spawn collision fixture checkpoint

**Repository:** https://github.com/sixtoast/UTetris  
**Branch:** `docs/product-foundation`  
**PR:** [#1](https://github.com/sixtoast/UTetris/pull/1) — open, draft, unmerged.

### Work completed
- Added `docs/fixtures/spawn-collision-sprint40-v0.1.json`.
- Added two spawn cases for each of the seven tetrominoes: clear spawn and a single locked-cell overlap that must cause immediate top-out.
- The fixture contains 14 cases and uses the frozen v0.1 spawn masks/origins from the ruleset.
- Updated the conformance plan, task backlog and project state.
- Previously added SRS boundary fixtures remain checked in: 48 cases across all six rotating pieces and eight transitions.
- Recorded the owner's preference to deploy on Vercel when the application is ready; no Vercel project or deployment has been created.

### Validation limits
- Fixture definitions were generated directly from the written spawn masks and origins; they have not been executed against an engine.
- Out-of-bounds spawn cases, hidden-row lock top-out, lock reset, line clear and full-run replay fixtures remain outstanding.
- No gameplay implementation or application tests were run.

### Next actions
1. Add out-of-bounds spawn and hidden-row top-out cases.
2. Add lock-reset and line-clear fixtures, including multi-line clears and the 40-line completion boundary.
3. Add a deterministic complete 40-line replay fixture.
4. Continue UT-001 architecture evaluation; use Vercel for the first preview deployment only after a buildable, tested app exists and current plan limits are checked.

---

## 2026-12-20 — SRS boundary fixtures and Vercel deployment preference

**Repository:** https://github.com/sixtoast/UTetris  
**Branch:** `docs/product-foundation`  
**PR:** [#1](https://github.com/sixtoast/UTetris/pull/1) — open, draft, unmerged.

### Work completed
- Added `docs/fixtures/srs-boundary-sprint40-v0.1.json`.
- Added 48 board-boundary scenarios: one for each of J, L, S, T, Z and I across all eight SRS transitions.
- Scenarios begin with a valid active piece; candidate zero is out of bounds and a later kick is expected to be the first legal candidate.
- Cases cover left/right walls, ceiling and floor. A separate structural pass verified the expected first in-bounds candidate for all 48 cases using the frozen rotation masks and kick tables.
- Updated the conformance plan, task backlog and project state.
- Recorded the owner's instruction to use Vercel when deployment becomes appropriate. Vercel is a preferred target, not an immediate action; no project was provisioned and no charges incurred.
- No gameplay code was implemented and no production deployment was attempted.

### Validation limits
- Boundary fixtures isolate board-edge handling using an empty locked board; they do not replace stack-obstruction fixtures.
- The checks are structural fixture validation, not engine execution or an independently implemented conformance suite.
- Gameplay implementation, unit/property/replay tests and device benchmarks remain outstanding.

### Next actions
1. Add representative stack-obstruction and wall-plus-stack kick cases, reviewing the coordinate layouts.
2. Add spawn collision, lock reset, line clear, hidden-row top-out and complete 40-line replay fixtures.
3. Continue UT-001 architecture evaluation.
4. When the app builds and passes its initial checks, evaluate Vercel's then-current free-tier and region capabilities, create a preview deployment first, and only promote to production after explicit release readiness.

---

## 2026-12-20 — SRS kick fixture data checkpoint

**Repository:** https://github.com/sixtoast/UTetris  
**Branch:** `docs/product-foundation`  
**PR:** [#1](https://github.com/sixtoast/UTetris/pull/1) — open, draft, unmerged.

### Work completed
- Added `docs/fixtures/srs-kicks-sprint40-v0.1.json`.
- Encoded all eight SRS transitions for JLSTZ and I kick tables, preserving the v0.1 coordinate convention.
- Added fixture scenarios for every applicable piece (J, L, S, T, Z and I): unobstructed basic rotation, first kick succeeding after the basic candidate is blocked, and all five candidates failing.
- The file contains 48 piece/transition records and 144 scenario cases.
- Updated `docs/CONFORMANCE_TEST_PLAN.md`, `docs/TASKS.md` and `docs/PROJECT_STATE.md`.

### Validation performed
- The fixture-generation pass used the frozen rotation masks and kick tables, built blocker-cell sets that do not overlap the initial active piece, and checked that each generated scenario produces its declared first-success index (or no legal candidate) under the encoded collision rule.
- This is a structural self-check of fixture data, **not** execution against a production engine and not an independent implementation conformance test.
- Wall/floor boundary kick cases, stack-specific obstruction coverage, and full engine execution remain outstanding.
- No application code was implemented and no automated gameplay test suite was run.

### Next actions
1. Add wall/floor/stack boundary scenarios and manually review the generated board cells.
2. Add exact spawn collision, lock-reset, line-clear and hidden-row top-out fixtures.
3. Build deterministic full 40-line and top-out replay fixtures.
4. Continue UT-001 architecture evaluation and later benchmark on browser and actual iPhone hardware.

---

## 2026-12-20 — Initial visual asset review checkpoint

**Repository:** https://github.com/sixtoast/UTetris  
**Branch:** `docs/product-foundation`  
**PR:** [#1](https://github.com/sixtoast/UTetris/pull/1) — open, draft, unmerged.

### Work completed
- Opened and visually reviewed all seven original images from the repository's binary contents.
- Recorded a screening summary and practical design assessment in `docs/MEDIA_ASSET_REGISTER.md`.
- No obvious third-party logo, explicit Tetris wordmark or recognisable protected character was apparent in this initial visual pass.
- The logo/app icon, hero background, UI texture and four avatars form a cohesive visual direction suitable for internal prototype testing.
- No original image was modified, renamed, moved or deleted.

### Review findings and limits
- Hero background is 1344 × 756 with a central low-detail region; responsive crop and copy contrast still need testing in a real landing-page layout.
- UI texture is a restrained dark grid and should be tested at actual UI scale to ensure it does not compete with content.
- Four avatars are visually consistent futuristic helmet portraits with distinct colour/shape variations.
- PNGs are alpha-capable, but actual per-pixel transparency has not been verified.
- Visual screening is not a comprehensive trademark/copyright similarity search or legal clearance. Owner-reported generator rights and third-party reference-input rights still need documentation.

### Next actions
1. Record exact generator/model, dates, prompts and reference inputs.
2. Test image crops, contrast, readability and scaling in actual web/iPhone layouts.
3. Produce optimised derivatives only after layout requirements are known; preserve originals.
4. Resume UT-002 deterministic kick-case and gameplay golden fixtures.

---

## 2026-12-20 — Original image technical metadata checkpoint

**Repository:** https://github.com/sixtoast/UTetris  
**Branch:** `docs/product-foundation`  
**PR:** [#1](https://github.com/sixtoast/UTetris/pull/1) — open, draft, unmerged.

### Work completed
- Retrieved the seven exact original binary files from the current branch using GitHub's base64 file representation.
- Independently decoded the bytes, parsed PNG/JPEG image headers and calculated SHA-256 digests.
- Recorded byte lengths, dimensions, PNG alpha-channel presence and SHA-256 checksums in `docs/MEDIA_ASSET_REGISTER.md`.
- Updated `docs/PROJECT_STATE.md` to reflect that technical file integrity metadata is now recorded.
- No original file was changed; no derivative was created.

### Technical results
- Logo/app icon: 1024 × 1024 PNG, alpha channel present.
- Hero background: 1344 × 756 JPEG.
- UI texture: 1344 × 756 JPEG.
- Four profile avatars: 387 × 387 or 390 × 390 PNGs, alpha channel present.
- Full per-file SHA-256 values and byte lengths are recorded in the media register.

### Validation limits
- Header parsing verifies dimensions/format metadata, not visual quality or absence of third-party protected content.
- SHA-256 values provide integrity identifiers for the exact original bytes; they do not establish ownership or legal clearance.
- Exact AI generator/model, creation date, prompts, reference images and applicable terms remain unknown.
- No production derivatives or app integration were performed.
- No gameplay or application tests were run.

### Next actions
1. Obtain the generator/model, approximate creation date, prompts and reference-input details.
2. Perform visual review for third-party marks, recognisable protected characters and copied artwork.
3. Prepare separate derivatives only after visual review; never overwrite the incoming originals.
4. Resume UT-002 deterministic conformance fixtures and UT-001 technical evaluation.

---

## 2026-12-20 — AI asset provenance and preservation checkpoint

**Repository:** https://github.com/sixtoast/UTetris  
**Branch:** `docs/product-foundation`  
**PR:** [#1](https://github.com/sixtoast/UTetris/pull/1) — open, draft, unmerged.  
**Checkpoint:** this entry is committed as part of the current branch update; inspect the live branch ref for the exact resulting SHA.

### Owner confirmation
- The owner confirms all seven incoming images were AI-generated.
- The owner reports commercial-use permission based on Gemini guidance, subject to Google's terms and avoiding third-party trademark/copyright conflicts.
- This is recorded as the owner's reported understanding, not independent legal verification. Exact generator/model, creation date, applicable terms/version, prompts, and reference inputs remain to be recorded.
- Production release approval remains pending until provenance, reference-input rights and third-party-content checks are complete.

### Repository verification
- Inspected the live branch head and PR #1; the PR remains open, draft and unmerged.
- Recursive Git tree inspection at prior branch head `3f7290d41a64bbfc28697f51c2eda3dc6a2003ea` confirmed all seven original image binaries exist in `assets/incoming/`.
- Recorded their exact Git tree byte sizes in `docs/MEDIA_ASSET_REGISTER.md`. These are Git object size metadata, not SHA-256 checksums or image-dimension measurements.
- Original filenames and binary files were not renamed, edited, optimised, moved or deleted.
- Updated the media register, project state and incoming-folder README to reflect owner-reported AI provenance and the outstanding legal/technical checks.

### Validation limits
- No independent legal review was performed.
- Exact image dimensions, colour profiles and SHA-256 checksums have not yet been measured.
- No production derivatives were created.
- No automated gameplay or application tests were run in this documentation checkpoint.

### Next actions
1. Record the exact AI generator/model, creation dates, prompts and reference images for each asset.
2. Review the artwork for third-party logos, recognisable protected characters, copied art or other third-party content.
3. Inspect image dimensions/transparency and calculate SHA-256 checksums; preserve originals and make derivatives as new files only.
4. Resume UT-002's kick-case, lock-reset, line-clear, top-out and full-run golden fixtures.
5. Continue UT-001 architecture evaluation without selecting a final stack before measured evidence.

---

## 2026-12-24 — community-informed garbage-opening coaching

- Reviewed community downstack material: Tetris Concept's hole-covering/upstack-residue guidance, the TETRIS-FAQ Cheese guide's next-hole and preview-planning advice, and How to Tetris' discussion of connected downstack routes.
- Reviewed community tools: Blockfish (Cheese Race solver/practice bot), four-tris (field exploration/game review) and Fumen (field/solution notation). Blockfish is LGPL-2.1 and a separate Rust engine; it is retained as a future comparison reference, not copied or integrated. No new dependency was added.
- Improved replay focus selection so a recorded covered opening plus no immediate next-piece clear takes priority over generic alternative counts. Coach text names the covered columns and explains the possible extra upstack needed before reaching garbage, without calling the move a mistake.
- Added regression coverage for exact affected-column text. Tests/build/E2E were not run; CI remains quota-blocked. PR #10 remains unmerged and undeployed.

## 2026-12-24 — specify multi-piece downstack analysis

- Added `docs/DOWNSTACK_ANALYSIS_PLAN.md` defining bounded search over up to five known previews, original-garbage row tracking, real residue cost, temporary-upstack/dirty-route comparisons, replay board stepping and acceptance criteria.
- Rechecked community sources: Tetris Concept explains pieces-per-garbage-row and residue that may clear naturally; TETRIS-FAQ recommends planning around five previews; How to Tetris' advanced guide warns against universal "never cover holes" rules; Blockfish's README describes a 100L Cheese placement-evaluation bot and its repo declares LGPL-2.1; Four-tris references include randomized Cheese training.
- Updated replay-review and roadmap docs. Explicitly corrected the coaching nuance: a covered opening is only a cue to inspect; it can be cleared naturally or be part of a better dirty/temporary-upstack continuation.
- Documentation/specification only. No five-piece search, cost engine, external code or dependency was added. Exact-head tests/build/E2E remain unrun; PR #10 remains open and unmerged.

# UTetris Session Log

## 2026-12-23 — PR #254 merged; 18L Cheese Race added

- PR #254 was reviewed after both CircleCI unit and browser E2E checks passed on exact PR head `d8914366076ccae83c17845e84339ecff757c258`.
- Merged by squash using the expected head SHA. Resulting main commit: `e3a89b6090e9d9162b931843aa8c61fb8d89d9ea`.
- The feature adds an explicit 10L/18L Cheese length selector shown only in Cheese mode; 10L remains the default. It reuses the existing deterministic garbage generator, simulation and replay verification. Browser E2E checks the selected 18-row objective and garbage field before and after starting.
- Post-merge CircleCI unit and browser E2E both passed on the exact resulting main commit. Vercel check succeeded. This is CI validation, not production deployment confirmation.
- Updated README, roadmap, project state, task backlog and research register to record the merged short format, evidence and remaining 100L work.
- Next: verify post-merge CircleCI checks on the exact main commit, then design the continuous 100L queued-garbage model. Preserve deterministic replay, original-garbage provenance and legacy short-mode compatibility.
- Inspected the mainline Cheese implementation: the current generator creates a fixed bottom field of 1–20 rows using a dedicated garbage PRNG; simulation counts cleared rows containing original garbage, compacts the provenance mask, and has no refill queue. Cheese replay challenges currently reconstruct from the seed plus initial garbage height/generator version. A 100L extension therefore needs a new versioned challenge/generator contract, not a height-cap increase. Public Jstris sources do not specify its internal refill algorithm, so the proposed UTetris queue model must not be presented as exact Jstris parity.



This file records durable milestones and handovers. New entries go at the top. Use the repository commit as the recovery anchor.

## 2026-12-19 — Asset intake documentation checkpoint

**Repository:** https://github.com/sixtoast/UTetris  
**Branch:** `docs/product-foundation`  
**Commit:** `02fb0519fd7da82c8f95e3af247d66b3fb3783fb`  
**PR:** [#1](https://github.com/sixtoast/UTetris/pull/1) — open, draft, unmerged.

### Work completed

- Updated `assets/incoming/README.md` with the seven inspected files and owner-confirmed intended roles.
- Preserved all incoming filenames and original binary files.
- Updated the PR description to reflect the new incoming media inventory instead of the obsolete statement that no media assets exist.
- The media register already records the seven assets and their pending provenance/rights checks.

### Validation limits

- The seven images were visually inspected from the branch.
- Exact pixel dimensions, file sizes and SHA-256 checksums have not yet been independently recorded.
- Asset generation/source details and rights confirmation remain outstanding.
- No production derivatives have been created or approved.
- No automated application tests were run; this checkpoint changed documentation only.

### Next actions

1. Ask the owner to confirm creator/tool, creation date, prompts/reference sources and usage rights for the incoming images.
2. Record exact technical metadata and checksums when the original bytes can be inspected in a local working environment.
3. Create production derivatives as additional files only, retaining the incoming originals.
4. Resume the critical ruleset conformance fixture work; do not start the engine implementation before its acceptance gate is satisfied.

---

## 2026-12-19 — Incoming visual assets identified

**Task:** Media inventory and asset intake  
**Repository:** https://github.com/sixtoast/UTetris  
**Branch:** `docs/product-foundation`  
**Asset-register commit:** `fc260f2a2708313a8b5bd39b0474ccd4c57f1c78`

### Owner confirmations

- `assets/incoming/IMG_2386.png` is intended to serve as both the primary UTetris logo/brand mark and the app icon.
- `assets/incoming/IMG_2392.png`, `IMG_2393.png`, `IMG_2394.png` and `IMG_2395.png` are selectable player profile avatars.
- `assets/incoming/IMG_2387.jpeg` is the landing-page hero background.
- `assets/incoming/IMG_2388.jpeg` is the dark grid UI background texture.

### Preservation and follow-up

- All seven files were inspected from the GitHub branch and remain in `assets/incoming/` under their original filenames.
- No image was renamed, edited, moved, optimised or deleted.
- `docs/MEDIA_ASSET_REGISTER.md` now records all seven assets and their intended roles.
- Creator/tool, creation date, prompts/source references, rights confirmation, dimensions and checksums still need to be recorded before production approval.
- Production derivatives must be created as additional files; do not replace incoming originals.

### Next action

Continue asset review and verify source/usage rights with the owner. Then create appropriately sized production derivatives while retaining every original.

---

## 2026-12-19 — UT-002 deterministic vectors and preservation checkpoint

**Task:** UT-002 — initial 40-line solo ruleset and conformance tests  
**Repository:** https://github.com/sixtoast/UTetris  
**Branch:** `docs/product-foundation`  
**PR:** [#1](https://github.com/sixtoast/UTetris/pull/1)  
**Pre-checkpoint branch head:** `91d3ced4db4c175951275b421db554d9989d3040`  
**Status:** ruleset and initial deterministic fixtures documented; gameplay conformance and device validation remain outstanding.

### Additional ruleset details frozen

- PRNG: xoshiro128** with 128-bit non-zero state in `s0..s3` order.
- Bag shuffle: Fisher–Yates with rejection-based unbiased bounded sampling.
- Randomiser version: `xoshiro128ss-fy-v1`.
- Spawn masks and all four rotation-state masks for each of the seven pieces are stored in the golden fixture.
- Tick order is now explicit: external inputs in recorded order → DAS/ARR repeats → soft drop/normal gravity → grounded timer → lock/clear/completion/top-out/spawn.
- Hard drop resolves at the end of its tick; later same-tick gameplay inputs are ignored; a newly spawned piece accepts input on the next tick.

### Golden artefacts and independent verification

- `docs/fixtures/sprint40-v0.1.json` contains three fixed 128-bit seeds, the first eight PRNG outputs, ten 7-bags per seed, and all piece rotation masks.
- `tools/reference/sprint40_vectors.py` provides an independent Python-standard-library reference generator.
- The PRNG output streams and all 30 bag sequences were independently recomputed in a separate Python check and matched the checked-in fixture values.
- `docs/CONFORMANCE_TEST_PLAN.md` now references the fixed vectors and includes event-order tests.

### Media preservation

- Rechecked the current branch inventory after adding the JSON fixture and Python generator.
- No image, audio, video, animation or font assets are present in the current branch snapshot.
- No existing media files were modified, renamed or deleted.
- `docs/MEDIA_ASSET_REGISTER.md` now clarifies that the JSON fixture and Python script are source/data files, not media assets, and retains the asset-preservation rules.

### Files created earlier in this checkpoint

- `docs/RULESET_40L_SPRINT_V0_1.md`
- `docs/CONFORMANCE_TEST_PLAN.md`
- `docs/DECISIONS/ADR-0004-initial-solo-ruleset.md`
- `docs/MEDIA_ASSET_REGISTER.md`
- `docs/fixtures/sprint40-v0.1.json`
- `tools/reference/sprint40_vectors.py`

### Files updated

- `README.md`
- `docs/PROJECT_STATE.md`
- `docs/TASKS.md`
- `docs/RESEARCH_REGISTER.md`
- `docs/CONTINUITY_PROTOCOL.md`
- `docs/ROADMAP.md`
- `docs/SESSION_LOG.md`
- PR #1 description.

### Remaining work

1. Add rotation kick-case fixtures for all transitions, including first-success and all-fail cases.
2. Add spawn collision, lock-reset, line-clear and hidden-row top-out fixtures.
3. Create a deterministic full 40-line replay fixture and test event-order edge cases.
4. Benchmark the 240 Hz simulation and input handling on an actual iPhone and supported browser.
5. Complete UT-001 architecture evaluation and preserve its final recommendation as a separate decision.
6. Do not mark UT-002 verified until the conformance acceptance gate passes.

---

## 2026-12-19 — UT-002 ruleset and media-preservation checkpoint

**Task:** UT-002 — define the first solo ruleset and conformance tests  
**Repository:** https://github.com/sixtoast/UTetris  
**Branch:** `docs/product-foundation`  
**PR:** [#1](https://github.com/sixtoast/UTetris/pull/1)  
**Status:** ruleset contract drafted for prototype; conformance verification remains in progress.

### Decisions and specifications saved

- [ADR-0004 — Initial 40-line Sprint Ruleset](DECISIONS/ADR-0004-initial-solo-ruleset.md) selects a 40-line solo time trial for the first engine spike.
- [UTetris 40-Line Sprint Ruleset v0.1](RULESET_40L_SPRINT_V0_1.md) defines the objective, board, spawn masks/origins, 7-bag, preview, hold, SRS kick tables, gravity, soft drop, hard drop, lock delay, DAS/ARR, top-out and completion.
- [Conformance Test Plan](CONFORMANCE_TEST_PLAN.md) defines the deterministic, gameplay, replay and cross-runtime test inventory.
- [Media Asset Register](MEDIA_ASSET_REGISTER.md) records current asset inventory and preservation requirements.
- [Continuity Protocol](CONTINUITY_PROTOCOL.md) now requires media inventory checks and forbids overwriting original assets.

### Research recorded

- TETR.IO official site supports the 40-line time-trial objective.
- TETR.IO's official mechanics FAQ documents handling and SRS concepts specific to TETR.IO.
- Jstris official guide documents 7-bag, five previews and configurable lock/gravity mechanics.
- TetrisWiki's Guideline and SRS pages provide community-maintained reference material, not an official current complete specification.
- The UTetris ruleset is explicitly UTetris-authored and does not claim official Guideline certification or compatibility with TETR.IO/Jstris.

Sources and limitations are recorded in `docs/RESEARCH_REGISTER.md` and the ruleset document. All sources accessed 2026-12-19.

### Media preservation check

A recursive inspection of the current branch tree found README and Markdown documentation only. No image, audio, video, animation or font assets were present in this branch snapshot. No existing media was modified or deleted. The register records this snapshot and requires future assets to have source, creator, licence, attribution and checksum metadata.

### Important provisional choices

- Ruleset ID/version: `utetris.sprint40@0.1.0`.
- 240 Hz integer-tick simulation.
- 1 row/s gravity, 20 rows/s soft drop.
- 167 ms DAS, 33 ms ARR.
- 500 ms move-reset lock delay, capped at 15 resets.
- These are UTetris design choices. 240 Hz and input handling fairness require real-device measurement before ranked use.

### Remaining acceptance work

1. Freeze PRNG algorithm and seed encoding; generate independent golden sequences.
2. Freeze all rotation matrices/pivots and kick fixtures.
3. Define same-tick action/gravity/lock ordering.
4. Generate line-clear, hold, lock, top-out and complete-run golden replays.
5. Benchmark browser and actual iPhone performance/input.
6. Only then mark UT-002 verified and begin implementation under UT-003.

### Files created

- `docs/RULESET_40L_SPRINT_V0_1.md`
- `docs/CONFORMANCE_TEST_PLAN.md`
- `docs/DECISIONS/ADR-0004-initial-solo-ruleset.md`
- `docs/MEDIA_ASSET_REGISTER.md`

### Files updated

- `README.md`
- `docs/PROJECT_STATE.md`
- `docs/TASKS.md`
- `docs/RESEARCH_REGISTER.md`
- `docs/CONTINUITY_PROTOCOL.md`
- `docs/SESSION_LOG.md`

**Next action:** finish the deterministic PRNG/replay fixture contract and device spike; do not start feature implementation until the ruleset is testable.

---

## 2026-12-19 — Asynchronous leaderboard decision checkpoint

**Decision:** Retain asynchronous solo leaderboards and global rankings as an in-scope capability, secondary to personal improvement.  
**Decision record:** [ADR-0003 — Asynchronous solo leaderboards](DECISIONS/ADR-0003-asynchronous-solo-leaderboards.md)  
**Scope guardrail:** ADR-0002 remains in force; no live PvP or multiplayer infrastructure.  
**Branch:** `docs/product-foundation`  
**PR:** [#1](https://github.com/sixtoast/UTetris/pull/1)  
**Project-state commit:** `f72d3b35eec2dfa342b0cae63998f9263b6bfa22`

### Rationale
- Adds a meaningful competitive goal without live matches, matchmaking, lobbies or realtime opponent state.
- Preserves personal bests and learning as the primary feedback loop.
- Global comparison is only fair when runs share compatible mode, ruleset/version, scoring definition and material settings.
- Ranked scores must be independently reproducible from canonical replay/action data; a client-submitted score is not trusted.

### Product and integrity guardrails
- Public ranking is opt-in and uses a user-chosen display handle.
- Never expose private account data or precise location.
- Offline results remain local until successfully validated online.
- Use transparent per-mode metrics and published tie-break rules; do not invent one opaque universal rating.
- Suspicious scores can be flagged for review; weak heuristics alone must not cause automatic bans.
- Ranked launch is gated on replay validation, privacy controls and basic abuse handling. It must not delay the first playable solo mode.

### Files updated
- `docs/DECISIONS/ADR-0003-asynchronous-solo-leaderboards.md` (new)
- `docs/PRODUCT_REQUIREMENTS.md`
- `docs/PROJECT_STATE.md`
- `docs/TASKS.md` (UT-009 added)
- `docs/ROADMAP.md`
- `README.md`
- `docs/SESSION_LOG.md`
- PR #1 description updated to match the accepted scope and decisions.

### Next action
Continue Stage 0 work on UT-001 and UT-002. Specify exact mode/ruleset mechanics and deterministic replay before building the first engine spike; treat ranked leaderboard implementation as a later Stage 3 capability.

---

## 2026-12-19 — Solo-mode research checkpoint

**Task:** UT-001 / UT-002  
**Owner scope:** Single-player website only; multiplayer remains excluded by ADR-0002.  
**Project-state commit:** `7615b7cc54b6e3cef1c3cb7b2e713cd8c97407a1`

### Research findings
- TETR.IO's official website currently documents solo 40 Lines, Blitz, Zen and Custom modes. The official site describes 40 Lines as clearing 40 lines as quickly as possible and Blitz as a two-minute score challenge. Source: https://tetr.io/
- Jstris's official guide identifies itself as v1.40.1 and documents solo Sprint, Cheese Race, Ultra, Survival, Maps and 20TSD. It also describes replay generation for completed modes. Source: https://jstris.jezevec10.com/guide
- Jstris's About page describes 20/40/100/1000-line Sprint variants, Cheese Race, Ultra, Survival, Maps and 20TSD. Source: https://jstris.jezevec10.com/about
- These sources support the existence and variety of solo mode patterns; they do not provide a complete compatible rules specification for UTetris.

### Proposal recorded
A **40-line Sprint-style solo mode** is proposed as the first engine-spike target because its objective is clear and does not require attack, garbage, matchmaking or real-time opponent state. This is not yet an accepted ruleset. The exact randomiser, rotation, gravity, lock, hold, scoring, input and start/end semantics must be specified and versioned.

### Files updated
- `docs/RESEARCH_REGISTER.md`: primary-source solo-mode evidence.
- `docs/TASKS.md`: UT-002 now records 40-line Sprint as a proposal and lists ruleset work.
- `docs/PROJECT_STATE.md`: records the proposal and next steps.

### Next action
Review whether 40-line Sprint is the correct first solo mode, then define the precise ruleset contract and golden test vectors. Do not add multiplayer systems or features.

---

## 2026-12-19 — Single-player scope checkpoint

**Owner instruction:** Do not add multiplayer to the website; do not continue work in that area.  
**Decision:** [ADR-0002 — Single-player website scope](DECISIONS/ADR-0002-single-player-website-scope.md)  
**Task:** UT-001 — Technical architecture evaluation  
**Branch:** `docs/product-foundation`  
**PR:** [#1](https://github.com/sixtoast/UTetris/pull/1)  
**Project-state commit:** `62411597cecdd58fd3478753342c710a7797856d`

### Scope
Website competition means solo modes, drills, puzzles, personal bests, replay analysis, score validation, asynchronous leaderboards and time-limited solo challenges. Live PvP, matchmaking, lobbies, real-time match sessions and multiplayer tournaments are out of scope. Do not research, design, implement or provision multiplayer infrastructure unless the owner explicitly changes this decision.

Optional solo bot practice may be considered later; it is not a current implementation priority.

### Work saved
- Updated README, product requirements and stakeholder brief to use solo-competition language.
- Replaced the architecture diagram, boundaries, data model, API examples and test plan with a single-player model.
- Removed realtime match-room and multiplayer provider research from the architecture evaluation.
- Revised the roadmap to focus on solo play, replay analysis, score validation, asynchronous leaderboards, optional solo bots and learning-content sharing.
- Updated the research register, task backlog and project state.
- Added accepted ADR-0002 and linked it from README.

### Next pickup
1. Confirm available Mac/iPhone hardware and minimum iOS target.
2. Continue UT-001 only for client/game technology, solo score validation, persistence and replay storage.
3. Define UT-002's exact solo ruleset/mode and conformance tests.
4. Design the deterministic-core/replay spike.
5. Do not reintroduce multiplayer without a new explicit owner instruction.

### Historical note
Earlier session-log entries and ADR-0001 contain the original multiplayer-oriented product proposal. ADR-0002 supersedes that portion of the scope for the website. Those old entries are retained as historical records, not active requirements.

---

## 2026-12-19 — Website scope narrowed to single-player

**Owner direction:** Do not add multiplayer to the website. Do not spend time on multiplayer architecture or implementation.  
**Task:** UT-001 — Technical architecture evaluation  
**Branch:** `docs/product-foundation`  
**PR:** [#1](https://github.com/sixtoast/UTetris/pull/1)

### Scope decision
The website is a single-player product. In-scope competition means solo modes, drills, puzzles, personal bests, replay analysis, score validation and asynchronous leaderboards. Live PvP, matchmaking, lobbies, real-time match sessions and multiplayer tournaments are out of scope unless the owner explicitly changes the decision.

This instruction does not require removing solo bots from consideration. Optional solo bot practice may be evaluated later, but it is not a current implementation priority.

### Work completed
- Updated README, product requirements and stakeholder brief to define solo competition.
- Replaced the architecture diagram and system boundaries with a single-player model.
- Removed realtime match infrastructure from the architecture evaluation; retained backend research only for accounts, content, progress, scores and replay storage.
- Revised roadmap to remove multiplayer/matchmaking/tournament stages.
- Updated project state and task backlog.
- Added ADR-0002 to make this scope decision durable.

### Active work
UT-001 remains active, but its scope is now limited to the web + native iPhone client, deterministic solo game core, persistence, score validation, replay analysis and measured South African hosting options.

### Next steps
1. Check all project docs for leftover multiplayer assumptions and label any historical references as out of scope.
2. Continue UT-001 only on relevant single-player architecture questions.
3. Define UT-002's exact solo ruleset/mode and conformance tests.
4. Do not research, design, build or provision multiplayer services unless the owner explicitly reopens that scope.

---

## 2026-12-19 — Continuity records and first architecture research pass

**Task:** UT-001 — Technical architecture evaluation  
**Branch:** `docs/product-foundation`  
**PR:** [#1](https://github.com/sixtoast/UTetris/pull/1)

### Work completed
- Added `PROJECT_STATE.md`, `TASKS.md`, `SESSION_LOG.md` and `CONTINUITY_PROTOCOL.md`.
- Linked the continuity records from README.
- Corrected the research register: a prior Deep Research job is unverified because no retrievable task ID/result is available.
- Added `ARCHITECTURE_EVALUATION.md` with an initial official-source comparison of TypeScript/Expo, Rust/WASM, Godot, Unity, Supabase, Cloudflare Workers/Durable Objects/R2, Firebase and iOS distribution constraints.
- Added the evidence snapshot to `RESEARCH_REGISTER.md`.
- Recorded the provisional prototype candidate: TypeScript shared core + React web + React Native/Expo iPhone, with platform-specific presentation/input. This is **not an accepted final stack**.

### Findings worth carrying forward
- The shared simulation does not require a single UI/rendering framework.
- Supabase free projects pause after inactivity; Cloudflare free quotas are finite; free tiers are not production guarantees.
- Apple's Developer Program membership is US$99/year for TestFlight/App Store distribution; free-account on-device testing is available.
- Godot iOS export requires macOS + Xcode.
- South African cloud region presence is documented, but real latency and routing must be measured.

### Remaining work
- Verify exact native build constraints and available test hardware.
- Compare board-rendering/input technologies and benchmark TypeScript against one serious alternative.
- Fix a specific ruleset/mode for the spike (UT-002).
- Complete the solo authoritative score-validation design and operational cost assessment.
- Do not create an architecture ADR until prototype evidence and owner review.

### Recovery
Read `docs/PROJECT_STATE.md`, `docs/TASKS.md`, `docs/CONTINUITY_PROTOCOL.md` and `docs/ARCHITECTURE_EVALUATION.md`. Inspect the live PR and branch SHA before continuing.

---

## 2026-12-19 — Continuity protocol established

**Working branch:** `docs/product-foundation`  
**PR:** [#1](https://github.com/sixtoast/UTetris/pull/1)  
**Pre-checkpoint branch head inspected:** `49b661b57c323dc454571c5aa9f38aa63d096740`

### Work performed
- Re-inspected the repository tree, architecture, roadmap, research register and README.
- Confirmed PR #1 is open, draft and unmerged; GitHub reported it as mergeable.
- Confirmed `docs/DECISIONS/ADR-0001-product-direction.md` already exists.
- Established a persistent project state, task backlog and session handover log.
- Identified that the research register's statement about a Deep Research task being started cannot be independently verified from the currently available tools/context; it must not be treated as an active job without a task ID and returned result.

### Current active task
**UT-001 — Technical architecture evaluation.**

### Decisions made in this session
- GitHub is the canonical durable source of truth.
- Every substantial handover must include the exact branch and commit SHA.
- Work is committed incrementally; no relying on a final context dump.
- Existing PR #1 remains unmerged unless the owner explicitly instructs otherwise.
- No paid service or subscription may be activated without explicit approval.

### Next session pickup
1. Read `docs/PROJECT_STATE.md`, `docs/TASKS.md` and this log.
2. Inspect the live PR and branch SHA.
3. Continue UT-001 with current primary-source research and a weighted evaluation.
4. Record all findings in the research register and architecture evaluation before proposing ADR changes.

### Handover quality
This entry is a durable checkpoint. Update its commit reference after the continuity files have been committed.

## 2026-12-20 — Lock, line-clear and hidden-row fixture checkpoint

**Repository:** https://github.com/sixtoast/UTetris  
**Branch:** `docs/product-foundation`  
**PR:** [#1](https://github.com/sixtoast/UTetris/pull/1) — open, draft, unmerged.

### Work completed
- Added `docs/fixtures/spawn-boundary-sprint40-v0.1.json`: four defensive out-of-bounds I-piece placement cases. These deliberately altered origins are not canonical gameplay spawns; all seven canonical origins remain frozen in the ruleset.
- Added `docs/fixtures/hidden-row-topout-sprint40-v0.1.json`: one case where a locked hidden-row mino survives and causes top-out, and one where a simultaneous visible-row clear shifts that mino into the visible field before the top-out check.
- Added `docs/fixtures/line-clear-sprint40-v0.1.json`: no clear, one through four simultaneous lines, exact completion at 40, and overclear from 39 to 43.
- Added `docs/fixtures/lock-delay-sprint40-v0.1.json`: initial grounded expiry, 15 allowed resets and a non-resetting sixteenth move, failed movement, and ledge departure/re-grounding.
- Clarified the ruleset's lock timer semantics: initial contact, reset and re-grounding ticks set elapsed grounded time to zero and are not counted; 120 subsequent grounded ticks expire the timer. At the reset cap, a successful grounded move no longer resets and its tick counts normally.
- Updated the conformance plan, task backlog and project state.

### Structural checks performed
- Independently counted occupied cells per row in all seven line-clear fixtures; actual full rows match each declared clear set. Added expected post-clear cell coordinates and independently checked all seven row-collapse outputs.
- Verified the hidden-row test's target row contains all ten cells before clear and that its remaining hidden mino shifts from y=19 to y=20 after the clear.
- Verified all four spawn-boundary diagnostics contain at least one out-of-bounds mino.
- Inspected the lock fixture sequence: it includes 15 reset events and a sixteenth eligible move after the cap.
- These are structural checks of fixture definitions, **not** execution against a simulation engine. No gameplay implementation exists yet; no engine, browser or iPhone tests were run.

### Remaining UT-002 work
1. Add stack-obstruction SRS cases, hold sequences and DAS/ARR boundary fixtures.
2. Build deterministic top-out and complete 40-line replay fixtures after the replay event contract is settled.
3. Implement the engine only after the remaining contract/fixtures are reviewed, then execute unit, property and replay tests.
4. Benchmark 240 Hz simulation and input latency on browser and actual iPhone hardware.
5. Continue UT-001 architecture evaluation in parallel; no paid service or deployment has been activated.

## 2026-12-20 — Hold, input-repeat and stack-SRS fixture checkpoint

**Repository:** https://github.com/sixtoast/UTetris  
**Branch:** `docs/product-foundation`  
**PR:** [#1](https://github.com/sixtoast/UTetris/pull/1) — open, draft, unmerged.

### Work completed
- Added `docs/fixtures/srs-stack-sprint40-v0.1.json`: 46 stack-obstruction cases across the six rotating pieces and eight transitions. Each case blocks kick candidates 0 and 1 while leaving candidate 2 clear, forcing the expected kick selection.
- Two T-piece transitions (2>R and 2>L) are omitted from the stack-only fixture: no locked-cell blocker can invalidate their earlier candidates without also overlapping the initial active piece or target candidate. Wall/ceiling/floor cases remain in the separate boundary fixture.
- Added `docs/fixtures/hold-sprint40-v0.1.json`: empty hold, occupied swap, second-hold rejection, re-enabling after lock/spawn, and spawn-collision top-out.
- Added `docs/fixtures/das-arr-sprint40-v0.1.json`: immediate movement, first repeat at t+40, ARR every 8 ticks, key-up cancellation on a repeat deadline, most-recent-direction priority/fallback with fresh DAS, and same-tick hard-drop input rejection.
- Clarified the ruleset's exact DAS/ARR scheduling and release ordering.
- Updated conformance test IDs CF-044 through CF-050, task backlog and project state.

### Structural checks performed
- Verified all 46 SRS stack cases have no blocker overlapping the initial active piece or target candidate; every blocker set intersects both earlier candidate masks, forcing candidate index 2.
- Verified the hold-spawn collision cell overlaps the recalled L-piece's canonical spawn mask.
- Reviewed the DAS fallback schedule: after right is released at tick 20, the still-held left direction's fresh DAS expires at tick 60, followed by ARR at tick 68.
- These are structural fixture checks only. No engine implementation exists; no simulation, browser or iPhone tests were run.

### Remaining work
1. Settle the canonical replay event/serialization contract under UT-003, then define deterministic complete 40-line and top-out replays.
2. Finish UT-001 architecture evaluation and evidence-backed stack recommendation.
3. Implement the deterministic engine and run the full conformance suite.
4. Benchmark 240 Hz simulation/input latency on browser and actual iPhone hardware.
5. Continue preserving all original media; no assets were modified and no deployment or paid service was activated.

## 2026-12-20 — Canonical replay contract draft

**Repository:** https://github.com/sixtoast/UTetris  
**Branch:** `docs/product-foundation`  
**PR:** [#1](https://github.com/sixtoast/UTetris/pull/1) — open, draft, unmerged.

### Work completed
- Added `docs/REPLAY_EVENT_CONTRACT_V0_1.md`, a first draft of the canonical replay envelope and input event model.
- Defined replay version/ruleset/randomiser/build metadata, four-word seed representation, event tick and global sequence ordering, held-control key-down/up events, and discrete press events.
- Defined that DAS/ARR, soft drop, gravity, lock, queue, clears and terminal state are derived by the deterministic simulation; they are not duplicated as recorded inputs.
- Settled the elapsed-time convention: event ticks are zero-based, each processed tick adds one elapsed tick, and completion during tick N records N+1 elapsed ticks. Updated the ruleset and replay contract consistently.
- Clarified hard-drop same-tick behaviour: later key-down/press gameplay inputs are ignored, but later key-up events still clear held state without moving a piece. Added a matching fixture case.
- Added conformance checks CF-051 through CF-053 and moved UT-003 to In progress in the task backlog.

### Review/validation limits
- Reviewed the replay contract against the ruleset's input event ordering and current DAS/ARR fixtures.
- This is a specification draft, not an implemented parser or replay engine. No replay has been executed; no complete 40-line or top-out replay golden fixture is claimed.
- Integrity signatures, canonical hashing, compression, storage, retention, access control and upload limits remain UT-004/security design work.
- The final replay result remains untrusted until independently recomputed by a future authoritative validator.

### Next
1. Review the event contract for edge cases around soft-drop held timing, key-state transitions and terminal ticks.
2. Define a small independently hand-calculated event trace fixture before attempting a full run.
3. Continue UT-001 architecture evaluation, then implement the deterministic engine once contract review is sufficiently complete.

## 2026-12-20 — Soft-drop timing contract and fixtures

### Work completed
- Added `docs/fixtures/soft-drop-sprint40-v0.1.json` with five scenarios: first step at key-down + 12, 12-tick repeats, release cancellation, fresh interval after re-press, normal-gravity accumulator pause/resume, and blocked soft-drop behaviour while grounded.
- Clarified the ruleset: normal-gravity accumulation pauses (does not reset) while soft drop is held; first soft-drop movement is due 12 ticks after key-down; key-up is processed before a due step; re-press starts a fresh interval.
- Updated the replay event contract, conformance inventory (CF-054), task backlog and project state.

### Structural review
- Checked the re-press case: key-down at tick 8 schedules the first soft-drop step at tick 20.
- Checked the normal-gravity pause case: an accumulator at 239 remains paused during soft drop; after key-up at tick 13 it reaches 240 during that tick's gravity phase.
- Checked the grounded blocked-step case: ticks 0 through 12 advance grounded time by 13 ticks without consuming a lock reset.
- No engine exists yet; these are specification and fixture consistency checks, not simulation test results.

## 2026-12-20 — First hand-derived replay transition checkpoint

### Work completed
- Added `docs/fixtures/replay-traces-sprint40-v0.1.json`: seed A's first I piece receives a hard-drop press on tick 0, locks at the floor, and spawns the next O piece.
- The expected checkpoint records one elapsed tick, zero cleared lines, one locked piece, the 40×10 board, O spawn origin, and the next five-piece queue.
- Added conformance case CF-055 and linked the trace from the task backlog/project state.

### Structural validation
- Confirmed seed A's first bag is `IOZJLTS`, so I is active first and O is next.
- Confirmed the hard-dropped I occupies exactly x=3..6 on row 39; the board is 40 rows × 10 cells and contains exactly four locked minos.
- Confirmed the O spawn at (4,18) has four cells and does not overlap the locked I.
- Parsed all six relevant new/updated JSON fixture files and checked declared case counts: soft drop 5, DAS/ARR 6, hold 5, stack-SRS 46 and line clear 7.
- This trace is hand-derived and structurally checked, not executed against an engine. It is a one-tick transition checkpoint, not a completed 40-line replay.


## 2026-12-20 — Horizontal DAS replay checkpoint and merge cadence

### Work completed
- Added `docs/fixtures/replay-horizontal-das-sprint40-v0.1.json`, a second independently hand-derived replay checkpoint using seed A.
- The trace moves the first I piece right immediately at tick 0, applies the first DAS repeat at tick 40, hard-drops at tick 41, and processes the same-tick key-up only to clear held-control state.
- The expected checkpoint contains a 40×10 board with four locked minos at x=5..8 on the floor, one locked piece, 42 elapsed ticks, and the next O piece with the expected queue.
- Added conformance case CF-056 and linked the fixture from the test plan and task backlog.
- Recorded the owner's direction to merge coherent milestones rather than allow a long-lived branch to grow substantially ahead. The current documentation PR should be merged after review/checks; subsequent engine implementation should begin from the updated base in a separate focused branch.

### Structural validation and limits
- Parsed the new fixture as JSON; confirmed 40 rows, ten cells per row, exactly four occupied cells, and three ordered canonical events.
- Independently checked the event schedule: key-down at tick 0 moves I from x=3 to x=4; DAS at tick 40 moves it to x=5; hard drop at tick 41 locks x=5..8.
- The same-tick key-up is sequenced after hard drop and clears the held direction without affecting the newly spawned O.
- No simulation engine exists yet. This is structural and hand-derived fixture validation only, not an executed conformance test.


## 2026-12-20 — First TypeScript simulation-core implementation

**Repository:** https://github.com/sixtoast/UTetris  
**Branch:** `spike/typescript-sim-core` (created from merged `main` at `0a2212ce063ec644924d7b870369cd448d25b263`).

### Work completed
- Added `packages/sim-core/src/randomiser.ts` with the frozen xoshiro128** state transition, strict four-word seed parsing, rejection-based unbiased bounded sampling and Fisher–Yates 7-bag generation.
- Added `packages/sim-core/test/randomiser.test.ts`, loading the committed golden fixture directly.
- Added a dependency-free root `package.json` test command using Node 22's built-in TypeScript type stripping and `node:test`.
- Added a GitHub Actions workflow for the simulation-core test command. Declared the root package as ECMAScript modules and extracted bounded rejection sampling so its rejection path can be tested deterministically.
- Updated the project state, backlog and conformance plan to distinguish implemented randomiser coverage from the still-unimplemented engine.

### Local test results
- Executed `node --experimental-strip-types --test packages/sim-core/test/*.test.ts` on Node v22.16.0.
- **10 tests passed, 0 failed**, covering the randomiser version, three fixed PRNG streams, thirty ten-bag sequences, seven unique pieces per bag, malformed/all-zero seeds, invalid bounds and an explicit rejected-draw retry.
- This is a real local execution of the TypeScript test files against the golden vectors, not merely a structural check.

### CI status and limits
- The first GitHub Actions run was created and ended in failure with no runner assigned and no job steps reported. Its logs were not retrievable through the available GitHub response. No successful remote CI run is claimed; diagnose runner/workflow availability before relying on it.
- No board, movement, rotation, gravity, lock, line-clear, top-out, replay execution or UI has been implemented.
- No architecture final decision, paid service, deployment or media modification has occurred.

### Branch and merge cadence
- PR #1 was squash-merged into `main` as the documentation/product-foundation milestone.
- This new spike starts from the merged base and is intentionally limited to the first deterministic core component. Open a focused PR after resolving the CI failure and reviewing the implementation; merge it before expanding into the full tick engine.


## 2026-12-20 — Simulation-core milestone PR opened

- Opened [PR #2](https://github.com/sixtoast/UTetris/pull/2), targeting `main`, for the first deterministic TypeScript randomiser component.
- The branch is 15 commits ahead of `main`, with eight changed files; this is intentionally a narrow milestone, not the full game engine.
- PR remains draft because the GitHub Actions run failed before a runner was assigned. Local `npm test` passes all 10 tests on Node v22.16.0.
- Merge is deferred until the CI/runner issue is understood or a suitable reproducible check is available. The branch must not grow into the tick engine while this PR is pending; continue specification/CI investigation or open a separate branch only after this milestone is resolved.


## 2026-12-20 — Board and piece geometry implementation

**Repository:** https://github.com/sixtoast/UTetris  
**Branch:** `engine/board-collision`, created from updated `main` after PR #2 was squash-merged at `ecee1299d55f5518796bc62981614f524c26e50d`.

### Work completed
- Added `packages/sim-core/src/pieces.ts` with all seven frozen tetromino masks, four orientation masks per piece, canonical spawn origins and cell enumeration.
- Added `packages/sim-core/src/board.ts` with the 10×40 Uint8Array board, collision detection, integer movement, hard-drop landing and immutable board-copy locking.
- Added `packages/sim-core/test/board.test.ts` covering board dimensions, exact parity with all fixture rotation masks, all seven legal spawns, left/right walls, stack collision, ceiling bounds, hard drop and locking.
- Updated the task backlog and conformance plan to distinguish implemented primitives from the unimplemented full simulation.

### Local validation
- Executed `npm test` locally on Node v22.16.0.
- **19 tests passed, 0 failed** (9 board/piece tests and 10 randomiser tests).
- Confirmed a clear-board I hard drop lands at origin y=38 and locks four cells at x=3..6 on row 39.
- Confirmed a locked stack prevents the I from descending into an occupied row and that the source board remains unchanged by lock operations.
- Confirmed all seven spawn states are legal on an empty board and each orientation mask contains exactly four minos.

### Limits
- The implementation does not yet include rotation application/SRS kicks, gravity, soft drop, DAS/ARR, lock delay, line clearing, hold, top-out, run completion or replay execution.
- GitHub Actions runner availability remains unresolved; local tests are the only confirmed execution evidence for this checkpoint.
- No UI, backend, deployment, paid service or media changes.

### Merge cadence
- PR #1 and PR #2 were squash-merged as separate milestones.
- Keep this board/piece milestone isolated and merge it before beginning the tick-loop/state-machine milestone.


## 2026-12-20 — SRS rotation implementation and fixture validation

**Repository:** https://github.com/sixtoast/UTetris  
**Branch:** `engine/srs-rotation`, created from updated `main` after PR #3 was squash-merged at `e75368780a211c423f6b268729b5972be9ca070c`.

### Work completed
- Added `packages/sim-core/src/rotation.ts` with the exact JLSTZ and I kick tables, 90-degree clockwise/counter-clockwise transitions, first-legal-kick selection and the O-piece no-op.
- Added `packages/sim-core/test/rotation.test.ts`, which loads the three SRS fixture files and tests table parity, all kick scenarios, all boundary scenarios, all stack-obstruction scenarios and O rotation.
- Updated project state, task backlog and conformance documentation.

### Validation
- Executed an in-memory JavaScript validation harness against the exact committed rotation source and fixture data fetched from the repository.
- Checked all 16 transition tables against the canonical fixture.
- Executed 144 standard kick scenarios, 48 boundary scenarios and 46 stack-obstruction scenarios: **238 scenarios, zero mismatches**.
- This harness verified kick indices and, for stack fixtures, final piece origins. It is not a Node execution of the committed `rotation.test.ts` file.
- The previously executed local Node suite remains 19 passed, 0 failed for randomiser and board/piece primitives.

### Limits
- GitHub Actions continues to fail before assigning a runner; the committed Node SRS test file has not yet been executed by the workflow.
- No gravity, soft drop, DAS/ARR, lock delay, hold, line clears, top-out, run completion, replay execution or UI has been implemented.
- No paid service, deployment or media changes.

### Merge cadence
- PRs #1, #2 and #3 have been squash-merged as separate milestones.
- Keep SRS work isolated and merge it before the tick-loop/state-machine milestone.


## 2026-12-20 — SRS rotation PR opened

- Opened [PR #4](https://github.com/sixtoast/UTetris/pull/4) targeting `main`.
- The branch contains the SRS implementation, fixture-driven Node test file and continuity updates. It is intentionally limited to the rotation milestone.
- PR remains draft because GitHub Actions runners have not been assigned on recent runs. The 238-scenario in-memory validation is documented; the new Node test file has not yet been executed.
- Do not expand this branch into gravity/tick-loop work. Merge the SRS milestone after the test/runner limitation is addressed or the local validation route is accepted, then start the next milestone from updated `main`.


## 2026-12-20 — SRS local smoke execution

- Reconstructed the committed SRS module in a local Node 22.16.0 test harness and ran five representative smoke cases: basic clockwise rotation, first-kick selection, all-five-fail rejection, floor-boundary kick selection and O-piece no-op.
- The full local npm suite then reported **24 passed, 0 failed**: the earlier 19 randomiser/board tests plus these five SRS smoke cases.
- Separately, the in-memory repository-backed harness checked all 238 committed SRS fixture scenarios using the exact kick-table objects parsed from the committed `rotation.ts` source and the fixture masks. All 238 matched expected kick indices; stack scenarios also matched expected final origins.
- This does not mean the committed `rotation.test.ts` fixture-driven Node file was executed; that file remains pending a working remote runner or a local fixture checkout.


## 2026-12-20 — Gravity and soft-drop timing implementation

**Repository:** https://github.com/sixtoast/UTetris  
**Branch:** `engine/drop-timing`, created from updated `main` after PR #4 was squash-merged at `5f84ce9a6b9feb0615ba236729dea5140e729c7b1`.

### Work completed
- Added `packages/sim-core/src/drop-timing.ts` with integer tick-driven normal gravity and soft-drop scheduling.
- Soft-drop key-down schedules its first step at t+12; repeated steps occur every 12 ticks; key-up cancels a due step and re-press begins a fresh interval.
- Normal gravity pauses while soft drop is held and resumes from its previous accumulator after release.
- Blocked soft-drop attempts leave the piece unchanged and do not alter lock-delay state.
- Added an explicit blocked-normal-gravity policy: retain the due accumulator at 239 ticks and retry next tick; after support clears, movement occurs immediately. Added `docs/fixtures/gravity-sprint40-v0.1.json`.
- Added fixture-driven soft-drop and gravity tests; corrected the blocked-soft-drop test to start with a genuinely grounded I piece and to preserve the fixture's lock timer/reset counts.

### Local validation
- Executed `npm test` locally on Node v22.16.0 using the working checkout reconstruction.
- **31 passed, 0 failed**, including all five soft-drop scenarios, a 240-tick gravity step and blocked-gravity retry after support clears.
- Existing randomiser, board/piece and five SRS smoke tests also passed in the same run.

### Limits
- The new test file was run against the locally reconstructed fixture file, not through GitHub Actions. The remote runner issue remains unresolved.
- Drop timing is a pure phase helper, not yet integrated into a complete simulation tick loop. Same-tick input, DAS/ARR, lock-delay, hold, line-clear, top-out, completion and replay transitions remain outstanding.
- No UI, backend, paid service, deployment or media changes.

### Merge cadence
- PRs #1–#4 were squash-merged as separate milestones.
- Keep drop timing isolated and merge it before the lock/line-clear/tick-state-machine milestone.


## 2026-12-20 — Gravity and soft-drop PR opened

- Opened [PR #5](https://github.com/sixtoast/UTetris/pull/5), targeting `main`, for the pure gravity/soft-drop timing phase and its fixture.
- The branch is intentionally limited to timing primitives and documentation; no full tick orchestrator or gameplay loop is included.
- Local Node v22.16.0 run: 31 passed, 0 failed using the working checkout reconstruction.
- PR remains draft pending the same GitHub Actions runner issue; remote CI is not green. Do not expand this branch into lock delay or line-clear orchestration.


## 2026-12-20 — Lock-delay state implementation

**Repository:** https://github.com/sixtoast/UTetris  
**Branch:** `engine/lock-delay`, created from updated `main` after PR #5 was squash-merged at `df61f4623d3e6965477123ae8fe38a949e219868`.

### Work completed
- Added `packages/sim-core/src/lock-delay.ts` with 120-tick grounded lock timing, 15-reset cap, successful grounded-to-grounded action resets, failed-action neutrality, ledge departure suspension and re-grounding start.
- Reset and re-grounding ticks set elapsed grounded ticks to zero and are not counted.
- Added a guard so a no-op rotation/action cannot consume a reset, and only same-piece movement/rotation state changes are eligible.
- Added fixture-driven tests for the four lock-delay scenario groups plus invalid states and no-op reset neutrality.
- Updated project state, task backlog and conformance plan.

### Local validation
- Executed `npm test` locally on Node v22.16.0 using the working checkout reconstruction.
- **38 passed, 0 failed** across randomiser, board/piece, gravity/soft-drop, SRS smoke and lock-delay tests.
- The lock-delay tests exercise the 120-tick expiry, all 15 allowed resets, the 16th non-reset, failed movement, off-ledge suspension and re-grounding.
- The fixture-driven lock-delay test file was run against a locally reconstructed fixture matching the committed four scenario groups; GitHub Actions remains unavailable before runner assignment.

### Limits
- Lock-delay is a pure domain phase and is not yet orchestrated with movement, gravity, hard-drop, lock/clear/spawn in one canonical tick function.
- No line-clear engine, hold, top-out resolution, 40-line completion, replay execution, UI, backend or deployment.
- No paid service or media changes.

### Merge cadence
- PRs #1–#5 were squash-merged as separate milestones.
- Keep lock-delay isolated and merge it before the line-clear/hold/tick-orchestrator milestone.


## 2026-12-20 — Lock-delay PR opened

- Opened [PR #6](https://github.com/sixtoast/UTetris/pull/6), targeting `main`, for grounded lock-delay/reset state and fixture-driven tests.
- Branch is 8 commits ahead of `main`, with six changed files; scope is limited to lock-delay primitives and documentation.
- Local Node v22.16.0 reconstruction: 38 passed, 0 failed.
- PR remains draft while GitHub Actions runner availability is unresolved. Do not expand this branch into line-clear/hold or the complete tick orchestrator.


---

## 2026-12-20 — CI allowance and branch/recovery audit

**Repository:** https://github.com/sixtoast/UTetris  
**Base SHA inspected:** `2022543df26aec06d61c039878da8626fc5dedb9`  
**Working branch:** `docs/recovery-ci-budget`  
**PR:** [#7 — CI outage and recovery workflow](https://github.com/sixtoast/UTetris/pull/7).

### Owner constraints confirmed
- GitHub Actions hosted-runner allowance is exhausted.
- The owner has no computer available for local Node execution or a self-hosted runner.
- The repository should remain private. No paid CI, paid services or public exposure is authorised by this checkpoint.
- No user-side setup is required to continue documentation and source-review work.

### Live GitHub audit
- PRs #1–#6 are all closed and merged; PR #6 merged as the current `main` head at `2022543df26aec06d61c039878da8626fc5dedb9`.
- The merged main branch contains `rotation.ts`, `drop-timing.ts`, `lock-delay.ts` and the existing board/piece/randomiser implementation.
- Historical topic branches remain visible. Their ahead/behind counts reflect their original commit history versus squash-merged main, not necessarily missing work:
  - `engine/board-collision`: 9 ahead / 4 behind; changes are board/piece files and historical docs.
  - `engine/drop-timing`: 13 ahead / 2 behind; changes are gravity/soft-drop code, fixture and historical docs.
  - `engine/lock-delay`: 10 ahead / 1 behind; changes are lock-delay code/tests and historical docs.
  - `engine/srs-rotation`: 13 ahead / 3 behind; changes are SRS code/tests and historical docs.
  - `docs/product-foundation`: 166 ahead / 6 behind; contains the original documentation/media foundation and historical pre-squash history.
  - `spike/typescript-sim-core`: 17 ahead / 5 behind; contains the original randomiser implementation and workflow.
  - `engine/line-clear`: identical to `main`.
- No historical branch was deleted, force-pushed, cherry-picked or rewritten.
- `docs/PROJECT_STATE.md` previously described PR #6 as open/draft; that is stale. This checkpoint corrects the current status and records the latest SHA.

### CI/test evidence boundary
- No test suite was executed during this audit; no local computer/runtime is available to the owner and hosted Actions allowance is exhausted.
- The latest historical evidence remains the PR #6 report of 38 passing local Node tests in a reconstructed working checkout. Do not describe this as a fresh run.
- Static source review confirms the merged implementation files are present on `main`; this is not runtime validation.

### Recovery policy
- GitHub commits are the durable checkpoint; never rely on the chat as the only copy.
- Commit and push each coherent unit; update project state and session log with exact SHA, branch, test evidence, unexecuted checks and next action.
- Keep the repository private and incur no CI costs. Revisit hosted CI only when a no-cost, private-repository option is available or the Actions allowance resets.
- Next engineering task: audit the current merged simulation modules and design a complete tick/state-machine integration contract before adding more engine code.

### Media preservation
- No media paths, names, contents or checksums were changed during this audit.
- All seven original incoming assets remain subject to the preservation rules in `docs/MEDIA_ASSET_REGISTER.md`.


---

## 2026-12-20 — Line-clear milestone reconciled with current main

**Repository:** https://github.com/sixtoast/UTetris  
**Branch:** `engine/line-clear-clean` (created from current `main`).  
**Proposed PR:** #9.

### Implementation reviewed
- `packages/sim-core/src/line-clear.ts` implements immutable lock/clear resolution: lock a legal piece, detect all full rows simultaneously, compact non-full rows towards the floor, insert empty rows at the top and update cumulative line count.
- Completion is `cumulativeLinesAfter >= 40`, retaining overclear (39→43).
- `packages/sim-core/test/line-clear.test.ts` loads the committed seven-case fixture and checks cleared rows, resulting cells, totals, status and input-board immutability.

### Existing validation evidence (historical, not rerun in this session)
- Repository-backed in-memory harness: seven fixture cases, zero mismatches.
- Reconstructed local Node v22.16.0 suite on the original PR branch: 46 passed, 0 failed.
- GitHub Actions is unavailable due to exhausted hosted allowance; no test execution occurred during this session.

### Review boundary
- The helper intentionally does not perform hidden-row top-out or spawn orchestration; those belong in the upcoming full run state machine.
- The previous PR #8 branch had diverged from current main and was reported unmergeable after the recovery checkpoint was merged. This clean branch is based directly on current main and carries forward the reviewed source/test files plus reconciled documentation.
- No source code, fixture or media asset was changed during documentation reconciliation.
- Next: merge this isolated line-clear milestone, then start a focused branch for the canonical deterministic tick/run state machine.


---

## 2026-12-20 — Line-clear merge and simulation integration audit

**Repository:** https://github.com/sixtoast/UTetris  
**Current main after merge:** `4f44467c4e475ae0545e4f9f68c677a40c34bbd9`  
**PR #9:** merged. **PR #8:** closed as superseded; original branch preserved.  
**Working branch:** `engine/tick-state-machine-spec`.

### Line-clear milestone
- Reviewed `line-clear.ts` and its fixture-driven test file; PR #9 merged the helper at `4f44467c4e475ae0545e4f9f68c677a40c34bbd9`.
- Corrected PR #9's validation wording: the previously reported 46-test reconstructed run was not tied to a verified checkout of the exact merged commit, so it is not accepted as proof that the merged line-clear tests pass.
- No current runtime tests or GitHub Actions jobs were run; hosted allowance remains exhausted.

### Source audit
- Confirmed current `packages/sim-core/src` contains randomiser, pieces, board, rotation, drop-timing, lock-delay and line-clear modules.
- Confirmed no run-state orchestrator, queue lifecycle, horizontal DAS/ARR implementation, hold implementation, top-out resolver or replay executor exists.
- Hold and DAS/ARR fixtures are specifications only.
- Reviewed the ruleset and replay contract. Identified two same-tick ambiguities requiring explicit fixture-backed decisions before orchestration: derived DAS/gravity movement after hard-drop press, and held-control/input handling around hold/spawn.

### Design
- Added `docs/SIMULATION_STATE_MACHINE_V0_1.md` with proposed state ownership, one-tick API, canonical tick phases, queue/hold/top-out integration, replay boundary and implementation sequence.
- The document deliberately flags the two ambiguities instead of silently inventing behaviour.
- No source code, fixture JSON or media assets changed in this checkpoint.
- Next: settle the two edge-case rules and add golden fixtures, then implement DAS/ARR and hold helpers before the top-level orchestrator.

### Privacy/cost
- Repository remains private.
- No paid CI, hosted service, deployment or user-side setup.
- No media files were changed.


---

## 2026-12-20 — Live branch audit and same-tick conflict checkpoint

**Base:** `main` at `fb366a1e6be6ec3df5b09d55ca7224fe70ad5c46`.  
**Checkpoint branch:** `docs/recovery-checkpoint-2026-12-20`.

- Re-audited all 13 non-main branches against live main and recorded ahead/behind counts and preservation dispositions in `docs/RECOVERY_CHECKPOINT_2026-12-20.md`.
- Confirmed PRs #1–#7 and #9–#10 merged; PR #8 is superseded; PR #11 remains open.
- Reviewed PR #11's ADR and five-case fixture against the current simulation integration contract and the alternate `docs/same-tick-semantics` branch.
- Found a material conflict: PR #11 makes hold a same-tick cutoff and restarts horizontal DAS; the integration contract/alternate draft process later ordered events against the replacement piece and preserve horizontal scheduler state. Soft-drop replacement timing also differs.
- Added an audit comment to PR #11 (comment ID 7876198901). Did not merge either specification.
- No tests were run. Actions hosted allowance remains exhausted and no local runtime is available. Static inspection only; no test pass claimed.
- No source code, fixtures, media, paid services, deployment or repository visibility changed.
- Next: reconcile ADR-0005 across ruleset/replay/integration docs and fixtures, then implement DAS/ARR and hold helpers in separate small milestones.


---

## 2026-12-20 — Same-tick semantics reconciliation

- Reconciled the competing ADR-0005 proposals on `docs/same-tick-semantics-reconciled`, based on current `main` after PR #13.
- Selected ordered hold semantics consistent with the existing integration design: hold replaces the active piece immediately; later same-tick events and due DAS/ARR target the replacement. Hard drop remains a same-tick cutoff, with key-up cleanup only.
- Horizontal held state and DAS/ARR deadlines persist across hold and ordinary lock/spawn. Soft-drop held state persists but its interval restarts per active piece (T+12 after hold; T+13 after ordinary spawn in phase 5).
- Updated the ruleset, replay contract, simulation integration design, conformance plan, task backlog and five hand-authored fixtures; no source code changed.
- No runtime tests run. The fixtures remain unexecuted because hosted Actions is exhausted and no local runtime is available.
- PR #14 is open for review. PR #11 is the conflicting proposal and should be closed as superseded once PR #14 is accepted.


---

## 2026-12-20 — ADR-0005 merged and competing PRs closed

- Merged PR #14 at `9723c6d11a29aecfc65f8c8152b55fbc74cfc8c0`.
- The accepted v0.1 semantics are in `docs/DECISIONS/ADR-0005-same-tick-input-semantics.md`; ruleset, replay contract and simulation integration plan now agree.
- Added explicit conformance cases CF-044–CF-048 for hard-drop cutoff, ordered hold, due DAS after hold, ordinary lock/spawn carry-over and soft-drop per-piece timing.
- Closed PR #11 and PR #12 as superseded without merging. Their branches were preserved; no history was rewritten or deleted.
- No runtime tests were run. Hosted Actions allowance is exhausted and no local runtime is available. The five fixtures remain hand-authored and not engine-executed.
- No source code, media, deployment, paid services or infrastructure changed.
- Next: implement DAS/ARR and hold helpers as separate, small deterministic modules; then integrate queue/run state and the canonical tick state machine.


---

## 2026-12-20 — Vercel CI evaluation and PR #16 audit

- Inspected the connected Vercel team context: `sixtoast` is on Hobby; UTetris is not currently linked as a Vercel deployment project.
- Checked current Vercel CI documentation and pricing. Vercel CI supports private GitHub repositories without a linked Vercel project, is in public beta, requires Turborepo 2.11.7+ and Vercel CLI 64.3.1+, and has 200 CPU-minutes/month included on Hobby.
- Recommended Vercel CI as the next CI candidate, but did not enable it. The documented enable operation requires the Vercel CLI in a repository clone; no local computer is available and the connected Vercel tools do not expose the repository-enable action. No paid sandbox, plan upgrade or overage was used or authorised.
- Reviewed PR #16's horizontal-repeat scheduler and 13 authored tests statically. Corrected the stale count in `docs/TASKS.md` from 10 to 13 and added a PR comment. All 13 tests remain unexecuted; PR #16 remains draft.
- Audited `engine/das-arr` and `engine/horizontal-repeat`: they are divergent branches with overlapping helper files. Preserve both; use the PR #16 branch as the active candidate and do not merge/delete the duplicate branch without further comparison.
- Confirmed PRs #11 and #12 are closed unmerged; PR #14 is merged. Earlier project-state lines saying PR #11 remained open are historical and superseded.
- No simulation source code or original media changed in this checkpoint. No runtime tests run.


---

## 2026-12-20 — Clean horizontal-repeat review branch

- Compared `engine/horizontal-repeat` against current `main`: 21 commits ahead, one behind due to the later Vercel CI documentation merge. Created `engine/horizontal-repeat-clean` from current main SHA `e68626b572163604369deecc64d468958c4008da` and ported only the horizontal scheduler, its test file, the sixth same-tick fixture case and aligned ADR/ruleset/replay/conformance docs.
- Independently counted `test(` declarations in the test file: **13**, not 14. The earlier count of 14 in an assistant update and PR #16 body was incorrect. This is now corrected in the clean branch task record and will be stated accurately in its PR.
- Parsed the same-tick fixture JSON and confirmed six unique case IDs. This is a structural check, not engine execution.
- No runtime tests run. All 13 tests remain unexecuted. Vercel CI remains not enabled; no sandbox or paid usage was initiated.
- Next: open a focused draft PR from the clean branch, close PR #16 as superseded while preserving its branch, then implement hold lifecycle only after the scheduler is runtime-verified.


---

## 2026-12-20 — Local Node validation of horizontal scheduler

- Rechecked the execution environment and found Node.js v22.16.0 available in the assistant's isolated container. This is not the owner's computer and required no owner setup or spend.
- Recreated the horizontal scheduler source and test file in an isolated harness. Both files matched the exact GitHub blob SHAs on engine/horizontal-repeat-clean byte-for-byte: source b66aced5627c40f6323fd2ab2312bc99e9b7003d, test b84fdab617eda595d468ff044561b3d4b2f920a6.
- Ran npm test with the committed Node 22 test command: **13 passed, 0 failed**.
- The harness included reconstructed fixture JSON with the exact fields read by the tests. Separate checks confirmed DAS=40, ARR=8, six unique same-tick cases and the CF-049 expected values. The fixture copies were not byte-identical full repository files, so this is an isolated helper test, not a full checkout/full-suite result.
- Updated PR #19 validation notes. PR remains draft; full sim-core suite and canonical tick-loop integration remain outstanding.
- PR #16 was closed as superseded by the clean branch; PR #18 was closed as a stale checkpoint. Both branches remain preserved. No branches were deleted.

- Queried Vercel CI invocation history for `sixtoast/UTetris`: no invocations returned. Vercel CI has not been activated; the 13-test result came from the isolated Node container, not Vercel.


---

## 2026-12-20 — Horizontal scheduler milestone merge decision

- Reassessed the merge gate after the isolated Node v22.16.0 run passed all 13 scheduler tests and the exact source/test blob hashes were verified against GitHub.
- The helper is standalone and has no imports into existing runtime modules, so it can be merged as a small, isolated primitive without claiming that the full sim-core suite or canonical tick loop is verified.
- PR #19 is being marked ready and merged as an isolated helper milestone. UT-002 remains in progress; full repository tests, replay execution, and tick-loop integration remain outstanding.
- Vercel CI is inactive (no invocation exists for the repository). No paid service, sandbox, upgrade, overage, or deployment was used.


---

## 2026-12-20 — PR #19 merged: horizontal repeat helper

- Merged PR #19 by squash at `8162fc21baf7a26f54f9e2493f94a2a9421a8513`.
- Added the pure horizontal held-key/DAS/ARR helper, 13 tests, CF-049 fixture case and aligned ADR/ruleset/replay/conformance documentation.
- Validation: isolated Node v22.16.0 `npm test` harness passed 13/13. Scheduler source and test files matched the exact GitHub blob SHAs. Fixture JSON was reconstructed with the exact fields consumed by tests and checked for DAS=40, ARR=8, six unique same-tick cases and CF-049 expected values. This is not a full repository checkout/full-suite run.
- UT-002 remains in progress: queue/run-state, hold lifecycle and canonical tick orchestration are still outstanding. The horizontal helper is not integrated.
- PR #16 and #18 were closed as superseded; their branches remain preserved.
- Vercel CI remains inactive (no invocations); no paid services or deployment were used.


## Branch consolidation note — 2026-12-20

- Consolidated the canonical simulation branch history to one implementation commit directly on the queue PR #22 head `91524c0d8130e8014c7c000eb868bc8a32f81dbc`, preserving the exact tree and all seven changed files.
- The branch head is now `3cf6408613f9851edde4f648d218ca3eb5e0aefd`; PR #23 remains draft and mergeable, with one commit ahead of its base before this documentation-only checkpoint.
- The force-push caused GitHub Actions push run #50555224767. It also failed with `logs_url: null` and `steps: null`; the job record exposes no evidence that any step ran. This reinforces the runner-start blocker, not a test assertion failure.
- No cancellation action is exposed by the connected GitHub integration. Avoid additional source pushes while this runner route remains unavailable.


## 2026-12-20 — Canonical simulation source review continuation

- Re-read the current PR #23 simulation orchestrator, its 13 run-level tests, queue, drop timing, lock delay, horizontal repeat, rotation, board, piece masks and line-clear helpers against the v0.1 ruleset and ADR-0005.
- Static review found no confirmed runtime defect in the reviewed tick ordering or piece-transition timing. This is source inspection only; no runtime, compile, full-suite or replay-conformance result is claimed.
- Clarified the outstanding preview-test issue: the initial queue intentionally has six pending pieces after the first active piece is drawn, while getPreviewPieces() exposes exactly five. The test title says five previews but its current assertion checks the six-piece internal pending queue; it needs an explicit getPreviewPieces() assertion rather than changing queue behaviour.
- The remaining integration coverage gaps are hold-spawn collision, rotation/lock-reset composition, queue refill at the bag boundary, and soft-drop timing through ordinary lock/spawn.
- Live GitHub Actions checks for PR #22 head 91524c0d8130e8014c7c000eb868bc8a32f81dbc (run #50554440576) and PR #23 head 196879a08826d30d99e9c201bee34ab62f1e45e2 (run #50555274762) both report failed jobs with no steps and no log URL. No test execution is evidenced; the precise platform cause remains unconfirmed.
- Rechecked Vercel CI invocations for sixtoast/UTetris on engine/canonical-simulation; none exist. CI is not enabled. No sandbox, paid service, plan upgrade, overage or deployment was used.
- No source, fixture, media or branch history changed. PR #22 and #23 remain draft/unmerged; repository remains private.
- Next gate: obtain an authorised no-cost exact-checkout Node 22 test route. Until then, keep the PRs unmerged and avoid source pushes that would only retrigger the unavailable runner. Once testing is possible, correct the preview assertion and add the four integration scenarios above before replay execution.


---

## 2026-12-20 — CircleCI restored; deterministic queue merged; canonical simulation extended

- Connected CircleCI to the private `sixtoast/UTetris` repository on the Free plan. Updated PR #24's validation record and squash-merged the CI-only bootstrap at `d3f4183e5b6b4af4efcf2a765889f2de6056d407`. The bootstrap commit's CircleCI status is green.
- Added the same CircleCI config to the active engine branches so each exact branch checkout can run the repository's `npm test` command.
- PR #22's deterministic queue passed the full CircleCI job on branch commit `cd126ca6a1e6bdd44b0054a0873d34d218d555db` and was squash-merged to main at `6b675168c77689c2a5e2fef102aea9635232a90a`.
- PR #23's first canonical simulation commit `21dda2511d67a7dfd0830a517006b6de09aea5de` passed the full CircleCI job. This is the first full repository test execution for the canonical simulation branch; it is not a replay-conformance or complete ruleset certification result.
- Corrected the preview assertion and added four integration scenarios: hold-spawn collision, grounded rotation plus lock reset, seven-bag boundary refill, and soft-drop timing across ordinary lock/spawn. The updated branch requires a fresh CI run.
- PR #23 remains draft pending that run and final review. PR #20 remains a standalone hold helper and is not imported by the canonical orchestrator.
- No deployment, paid service, overage, public visibility change, media modification or branch deletion. Vercel remains the intended deployment target only after a playable app exists.


---

## 2026-12-20 — Expanded simulation test failure review

- CircleCI status for canonical simulation commit `0f7c54feed3edff6dc752b3d1f1513a425da3649` is failure. GitHub's status description is only “Job failed”; CircleCI logs are inaccessible through the connected tools, so the exact assertion and root cause are not confirmed.
- Static review found a likely faulty setup in the new rotation/lock-reset integration test: a T piece at y=37 is not grounded. Corrected the fixture position to y=38, where it begins grounded and the clockwise rotation must use a floor kick while remaining grounded.
- No engine defect is claimed from this review. A fresh CircleCI run on the corrected commit is required before merge.


## 2026-12-20 — CircleCI verification and clean canonical branch

- CircleCI is connected to the private repository on the Free plan. Bootstrap PR #24 merged at `d3f4183e5b6b4af4efcf2a765889f2de6056d407`.
- Deterministic queue PR #22 merged at `6b675168c77689c2a5e2fef102aea9635232a90a`; the full `npm test` job passed on `cd126ca6a1e6bdd44b0054a0873d34d218d555db`.
- Canonical simulation's initial commit `21dda2511d67a7dfd0830a517006b6de09aea5de` passed full `npm test`. An expanded test commit failed; detailed logs were unavailable. Static review corrected the grounded-rotation setup from y=37 to y=38.
- Corrected canonical simulation commit `d52cf9eba68acb924feed1e7d9bf6ba4b91c3a5a` passed CircleCI.
- The clean review branch is based directly on main and excludes queue code/configuration already merged separately.
- Replay execution, independent full-run/top-out golden traces, broader fixture conformance, browser UI and native iPhone client remain outstanding.
- No paid CI, overage, public repository change, deployment or media mutation was used.


---

## 2026-12-20 — Initial deterministic replay executor

- Added `duration_ticks` to the v0.1 replay envelope to make partial local captures deterministic and bound every event tick. Expected terminal results must report the same elapsed tick count.
- Added caller-supplied exact simulation build ID and maximum duration policy; the executor does not invent a global duration limit.
- Implemented `packages/sim-core/src/replay.ts`: strict envelope, version, seed, event, metadata and expected-result validation; bounded deterministic execution; final-board/result comparison.
- Updated the canonical simulation to reject same-tick external events after a terminal hold-spawn collision.
- Added replay executor and same-tick terminal-event tests. CircleCI full repository `npm test` passed on `449624f159a42503568c50d242aa0d2223026506`.
- Full terminal golden traces, independently authored final-board expectations, server ranked-submission integration and storage/integrity controls remain outstanding.


## 2026-12-20 — First browser Sprint client implementation

**Repository:** https://github.com/sixtoast/UTetris  
**Branch:** `web/first-playable-sprint`  
**Base:** `6bd3d846569df3f0f9672b27fb6d62f06c501cfc`  
**Scope:** first local browser client; no backend, paid service or deployment.

### Verified starting point
- PR #25 (canonical simulation) is merged; its exact head passed CircleCI full-repository `npm test`.
- Main then advanced with the bounded deterministic replay executor commit `6bd3d846569df3f0f9672b27fb6d62f06c501cfc`; its exact `ci/circleci: test` status is green.
- PRs #20 and #23 are closed, unmerged and superseded; no open PRs existed at the start of this slice.
- The repository had no browser client, framework or package dependencies.

### Implementation
- Add a Vite-powered vanilla TypeScript browser surface using the existing simulation modules directly; no second game engine and no React dependency in this first spike.
- Use fixed 240 Hz integer simulation ticks; requestAnimationFrame is presentation-only.
- Add board/ghost rendering, hold, five previews, timer, 40-line progress, session metrics, local personal best, keyboard and touch input, pause/restart and terminal overlays.
- Use the existing user-supplied icon, hero and grid-texture assets by reference; do not modify original files.
- Pin Vite to an exact version and extend CircleCI to run the full core suite plus the browser production build.

### Validation and limitations
- Pending exact branch CircleCI result. Do not claim the app builds or plays correctly until the exact commit is green and browser/device interaction testing is completed.
- No npm lockfile is yet committed; dependency reproducibility needs a lockfile before production release.
- No Vercel deployment, backend, accounts, online score submission, replay UI or native iPhone client is included.

### Next actions
1. Run CircleCI on the exact browser branch commit and fix any install, test or build failures.
2. Review the rendered client in a real browser; verify input event sequencing, touch release/cancel, pause/resume, terminal result and personal-best persistence.
3. Add a lockfile and browser-level automated tests before treating the client as release-ready.
4. Continue engine conformance/replay golden traces and architecture evaluation in focused follow-up PRs.


## 2026-12-20 — Browser client CI verification and input/time polish

- CircleCI passed the full `npm test` suite and Vite production build on exact browser branch commit `d4b00c35eb9692e961bdec3579541188d2420477`.
- Reviewed the full PR diff after restoring the complete historical `PROJECT_STATE.md` and `SESSION_LOG.md`; the final PR diff has no deletions from either history document.
- Static review found and fixed a terminal rendering edge case: failed spawn/top-out states can hold a colliding active-piece record, so ghost/active overlays are now drawn only while the simulation is active.
- Fixed pause input cleanup, ensured a newly achieved personal best is reflected immediately, replaced an invented level counter with the actual 240 Hz tick-rate display, added an explicit restart control, and stopped clamping large animation-frame deltas so accumulated simulation ticks catch up in bounded batches.
- The latest follow-up commit is not yet CI-validated; the previous green commit does not validate these newest changes.
- Browser/device validation, accessibility review, committed npm lockfile, replay UI and Vercel deployment remain outstanding.


## 2026-12-20 — First playable Sprint client: exact-head CI green

- CircleCI reports `ci/circleci: test = success` on exact branch head `6748407a27549454adaa51b0cbb37b833800e34d`.
- The CircleCI job definition installs the pinned Vite dependency, runs the full repository `npm test` suite, and runs `npm run build`; all steps completed successfully.
- The current PR #27 branch is four commits ahead of main and zero behind. The diff adds the first browser client and preserves all existing documentation/media.
- The branch is ready for code review, but browser/mobile interaction, keyboard accessibility, dependency lockfile and device performance remain explicit acceptance gaps. Do not claim production readiness or deploy to production.

 
## 2026-12-20 — First browser client and independent replay checkpoint merged

- PR #27 first local web Sprint merged at `b190a8b251b5a018ffbe7af609c9d14c9a2b3af8`. The exact PR head `07cd1cf91bd8dad461516cff04952b5f0daef54c` passed CircleCI's full `npm test` suite and `npm run build`.
- Static review confirmed the client uses the shared deterministic simulation, fixed 240 Hz ticks, frame-only rendering, keyboard and pointer/touch controls, pause/restart, local personal-best storage, and the original app icon/hero/grid assets by reference. No original media was modified.
- PR #28 added a test that executes the hand-derived `replay-horizontal-das-sprint40-v0.1.json` trace through `executeReplay`, comparing the full final board, active O piece/origin, next-five queue, hold state and gravity accumulator.
- The test branch was initially excluded by CircleCI's branch filters. Added ``test/*`` to `.circleci/config.yml`; the exact PR #28 head `86426afd404e347082e7a934cf2d0e7ec2ece53e` then passed `ci/circleci: test`.
- PR #28 squash-merged at `8ff783c2abadafe257ba482b21a62ccd3a75766c`. The repo had no open PRs immediately after merge.
- Gmail search found CircleCI failure notifications but no successful-build emails. Treat GitHub's exact commit status as authoritative; failure-only email behaviour is expected.
- Remaining: independent full-run and terminal/top-out golden traces, broader fixture execution, npm lockfile, browser/device and accessibility validation. No deployment, paid service, overage, visibility change or media mutation.


## 2026-12-20 — Hidden-row fixture integration merged

- PR #30 terminal replay golden trace merged at `9b9e1f4d81838dc9f9327bc24cace284b6016c32`. The exact PR head `c756af7bdd8ada1cfae403420d1c4d75d2ccf26e` passed CircleCI.
- PR #31 now executes both cases in `hidden-row-topout-sprint40-v0.1.json` through `advanceSimulationTick`: hidden-row top-out without a clear, and a hidden cell shifted into visible row 20 by a simultaneous clear.
- The first PR #31 attempt used an incorrect starting origin, then a second attempt omitted the two O-piece cells that survive and shift down after the clear. Both failures were confined to test setup/expectations; the corrected exact head `2e7a80824b320a5148399e966bca96ac57898003` passed CircleCI and merged at `be61bb37b493fc0a3c408caf39161c9b6dd557b6`.
- No production simulation logic changed in PR #31. The failure notifications were test failures, not evidence of an engine regression.
- The current conformance plan still has unexecuted cases; do not claim Guideline conformance or release readiness.


## 2026-12-20 — Same-tick and spawn fixture execution merged

- PR #32 documentation update merged at `28b8c34e979213858fbf87ada92625c4333313a8`.
- PR #33 executes all six cases in `same-tick-integration-sprint40-v0.1.json` through `advanceSimulationTick`; exact head `c340d7df5b68083f5892877025d7b3589179c7a6` passed CircleCI and merged at `237b6cfa2f060ddd6951b276d6a5c2e625f8054f`.
- PR #34 executes 14 spawn-collision fixture cases and four defensive spawn-boundary cases; exact head `2062577e4e31a999bbda2bb3d8ccd9a4f88e52c5` passed CircleCI and merged at `79a7878311fa8cb4946f62b54672cf7106b9be4e`.
- Main SHA `79a7878311fa8cb4946f62b54672cf7106b9be4e` has a successful CircleCI `ci/circleci: test` status.
- No production simulation rules changed in PR #33 or #34; both add fixture-driven tests.
- Conformance plan statements saying same-tick fixtures were unexecuted or spawn-boundary diagnostics were unused are now stale and must be corrected.
- Do not claim full ruleset conformance: the full CF-001–CF-056 audit, complete 40-line golden replay, property/fuzz tests and cross-runtime parity remain outstanding.
- Repo remains private and personal/non-commercial; R0/no overages; no deployment or media changes.


## 2026-12-20 — Spawn, hold and replay fixture suites merged

- PR #33 same-tick integration merged at `237b6cfa2f060ddd6951b276d6a5c2e625f8054f`; exact PR head `c340d7df5b68083f5892877025d7b3589179c7a6` passed CircleCI.
- PR #34 spawn-collision and defensive spawn-boundary fixtures merged at `79a7878311fa8cb4946f62b54672cf7106b9be4e`; exact PR head `2062577e4e31a999bbda2bb3d8ccd9a4f88e52c5` passed.
- PR #35 five hold fixture scenarios merged at `6f80cbe59197ab6de6919d7acb445374a2b72261`; exact PR head `6290ba6af5a6e4062ec2ee9f1096090620c63ea2` passed. The first attempt compared the fixture's immediate gravity reset to the full tick result; phase 3 correctly advanced gravity once, and the assertion was fixed. This was a test expectation correction, not a simulation code change.
- PR #37 first-piece replay trace fixture merged at `ae11e165a7474428a75bd9b6672110f14f09536b`; exact PR head `2dfba9e7ee8ed17728c3f536cf5bf894f07b2b7e` passed.
- All JSON fixture files under `docs/fixtures/` are now referenced by automated tests. This is fixture consumption, not full conformance; complete 40-line run, CF matrix audit, cross-runtime, deeper property/fuzz coverage and browser/device validation remain.


## 2026-12-20 — Seeded invariant/property-style tests merged

- PR #40 seeded action-stream invariants merged at `47293d330910d34d1034ce85c45d83340d4c33d9`; exact PR head `7399e4e6252ab1317838ad19799cdccb7526b3a2` passed CircleCI.
- PR #38 complementary longer invariant runs merged at `008360d8c81c04d078ba6478af052c2476c009ae`; exact PR head `eff86a2df4588574a51c3ab09c3913d3923fde83` passed CircleCI.
- PR #40 covers 20 seeds × up to 480 ticks, multiple ordered events and timer/lock/board/queue invariants, replayed twice for determinism.
- PR #38 covers 32 seeds × up to 1,000 ticks, four-mino uniqueness, queue PRNG validity and full state equality after every tick.
- The first PR #40 drafts failed because of invalid event names, events after terminal actions, numeric rather than hexadecimal seed words and a too-strict completion counter bound. Those test-harness issues were corrected; production engine code was not changed.
- This adds bounded property-style coverage, not exhaustive fuzzing or complete CF conformance.


## 2026-12-20 — Web profile and local progress milestones merged

- PR #43 web input/accessibility merged; exact head 26e38cf79feae54c2604f4f1838b4ddcf586e7d5 passed CircleCI. Added feature-branch CI coverage, touch controls on coarse-pointer devices, keyboard/assistive input handling and mapping tests.
- PR #44 local player profile merged; exact head 36d74a33ab13843a325cccaf0257184a6985d0de passed. Four original avatars selectable; name and avatar persist only in local storage.
- PR #45 local Sprint progress merged; exact head 1db70b52a6a7bb3ffa25ea36e6ec82d4ef36bb1b passed. Stores run starts, clears, total lines/pieces and last ten terminal runs.
- PR #45's first attempts exposed a timestamp/counter cap bug. A dedicated safe timestamp validator now preserves Date.now() values; five progress tests pass locally and full CircleCI is green. No production engine rules changed.
- Main after PR #45: ff7ecf453791d543cb14f7702fe5a11ace450fb8.
- All local profile/progress data remains device-local; no backend, authentication, cloud sync or external analytics.


## 2026-12-20 — Conformance audit and replay evidence review

- PR #42 merged the CF-001–CF-056 evidence audit at `97a2bb4ac14484386aa434b9ad97a1448c49293d`; the exact PR head passed CircleCI. Audit classification: 51 direct test-evidence entries, four partial entries (CF-025, CF-028, CF-031, CF-036), and CF-037 not implemented/tested. The document explicitly does not claim formal conformance.
- Reviewed the independent Python reference generator and replay tests. The Python tool generates PRNG/bag vectors and rotation masks; it is not a full board simulator. The terminal replay round-trip test constructs expected output using the production simulation, so it is a determinism/round-trip test rather than independent golden evidence.
- Full independently authored 40-line replay remains the next critical engineering milestone. Expected board and terminal result must be calculated independently of the engine under test.


## 2026-12-20 — Verified replay export merged

- PR #48 exact head c3a18f53758d0213c7983e0ea46c398282b6b29f passed CircleCI and merged as 6f52a3fca0ccfde02516a4bbcbe28c2e478213fa.
- Web client records only consumed events; global event sequence numbers are assigned as ticks are processed, preventing future-scheduled soft-drop releases from regressing replay sequence order.
- Same-tick terminal cutoff in the UI adapter prevents events after a terminal hard drop/hold from being submitted while preserving non-terminal hard-drop and successful-hold semantics.
- On run completion/top-out, the client builds a replay record and verifies it with the bounded replay executor before showing a JSON export button. Build ID is the Vercel/CircleCI/GitHub commit SHA or local-development fallback.
- The replay file contains seed, ruleset/randomiser/build metadata, canonical inputs and expected terminal board/result. It excludes profile name, avatar and progress data.
- The new terminal replay round-trip test is production-generated, not an independent golden trace. The full independently derived 40-line replay remains outstanding.


## 2026-12-20 — Independent complete 40-line Sprint replay

- PR #50 exact head `f6dad36317ed0868965e2ad115df5b4af8c4de71` passed CircleCI and was squash-merged as `9c6037e869bbded5ef8c2528aabc1b91c5c72308`.
- Added `tools/reference/sprint40_40line.py`, an independent Python standard-library reference for xoshiro128**, seven-bag, piece masks, collision, SRS kicks/rotations, spawn-state reachability, hard drop, lock and simultaneous line clear. It imports no production simulation/replay functions.
- Added `docs/fixtures/replay-40line-sprint40-v0.1.json`: fixed seed, compact per-tick action trace and independently calculated expected terminal result. The compact codec expands into 634 globally sequenced canonical events in the test.
- The independent model confirms 100 pieces locked, 40 lines cleared, completion after 100 ticks and an empty 40×10 final board. All 100 target placements are re-derived and checked reachable by the Python reference before fixture generation.
- The replay test passes the expanded trace through `executeReplay` and compares the result and complete final board. This is the first full independently derived completion replay; it replaces the earlier “full golden replay outstanding” status.
- Remaining: replay integrity/storage/privacy and import/playback/analysis, cross-runtime parity, server verification, partial/missing CF cases, broader fuzzing and browser/device acceptance.


## 2026-12-20 — Replay import and final-state inspector

- PR #52 exact head `0c3fe4b23de8bae360fdd55518adb02b9e5827ec` passed CircleCI and was squash-merged as `25c56f258a332787a670754589dcee5bc12fec42`.
- Added `apps/web/src/replay-import.ts` with a 2 MiB UTF-8 JSON size limit and canonical `executeReplay` validation. The UI uses the exact current simulation build ID and the existing 1,000,000-tick execution budget.
- Sprint page now accepts a local JSON file and, only after successful deterministic re-execution, displays completion/failure/partial status, run metrics and the final visible 20-row board. No upload or replay persistence is implemented.
- Added `apps/web/test/replay-import.test.ts` for valid partial capture, malformed/empty/oversized JSON, incompatible build ID and invalid duration policy. Exact PR-head CircleCI passed.
- Remaining playback milestone: deterministic tick stepping, immutable playback snapshots, pause/scrub controls and replay-derived analytics. Also pending: integrity/signature, storage/retention, cross-runtime parity and server verification.


---

## 2026-12-20 — Replay playback controls merged

- Before merging PR #56, CircleCI reported success on its exact head `4b680e83f9f9a3b84cf1ce2e455477dee255cb01`.
- The current `main` commit containing PR #55, `3054000b35802c23060f25146cd66eacb4238845`, also had a successful CircleCI status. PR #56 was one commit behind `main`, five commits ahead, and GitHub reported a clean merge.
- PR #56, **feat(web): add replay playback, stepping and scrubbing UI**, was squash-merged at `5afbf05b67247ea482e9a7c63c555281232a1045`.
- The feature adds play/pause, single-tick stepping, reset and scrubbing controls to the local replay inspector. Playback advances at a fixed simulation-tick rate and renders the board at the current replay tick. Keyboard events are isolated within the inspector.
- CircleCI on the new merge commit `5afbf05b67247ea482e9a7c63c555281232a1045` was pending immediately after merge; its final result is not yet confirmed.
- GitHub Actions run 214 on the prior `main` commit failed before executing any job steps (no runner assigned, empty step list). No test assertion failure was reported. The precise runner failure cause is not confirmed.
- No media, simulation rules, dependencies, repository visibility, deployment or paid services were changed in this PR.
- Next: verify post-merge CircleCI, then inspect replay playback edge cases and add browser-level tests. Replay analytics, integrity/privacy policy, cross-runtime parity, server-side verification and browser/device/accessibility validation remain outstanding.


---

## 2026-12-20 — Replay playback contract tests merged

- PR #57, `test: strengthen deterministic replay playback contracts`, squash-merged to `main` at `d1de4e80cacffa8692cdecaef60c824bd5224478`.
- Exact PR head `f14fb0d5a25c0e5aa46a5073a2c2259999b2fce3` passed CircleCI (`ci/circleci: test = success`) before merge.
- Added tests for non-sequential seek equivalence against canonical replay execution, invalid-seek cursor stability and idempotent stepping at the end, and snapshot isolation for both flat board and rendered rows. Tests only; no production code or dependencies changed.
- GitHub reported the PR cleanly mergeable, one commit ahead/zero behind, with no review submissions or inline review threads.
- Post-merge CircleCI status on `d1de4e80cacffa8692cdecaef60c824bd5224478` had no status entry immediately after merge. The exact PR head is green; merge-commit validation remains to be checked.
- Owner reconfirmed GitHub Actions allowance is exhausted. **Use CircleCI as the CI gate from now on.** Do not rely on Actions, ask the owner to replenish its allowance, make the repository public, or incur paid CI/overages.
- Next: inspect replay event and simulation semantics, then implement narrowly defined replay-derived analytics with unit tests and a focused UI. Avoid ungrounded finesse/skill metrics. Keep PRs short-lived and merge only after exact-head CircleCI succeeds.
- No deployment, paid service, repository visibility change or media modification. Personal/non-commercial use and R0 constraints remain.


---

## 2026-12-20 — Replay analytics summary merged

- PR #58, `feat: add replay-derived analytics summary`, squash-merged to `main` at `e72ede5e789ea2d35a68e991c9e148931ead758f`.
- Exact PR head `5d9ea5d797a6cea7edb35f29dd171fb3f4e630f8` passed CircleCI (`ci/circleci: test = success`) before merge.
- Added deterministic analytics derivation and tests, then surfaced status, duration, lines, pieces, lines per piece and recorded input counts in the local replay inspector. Input counts are carefully labelled: key-downs count activations (not DAS/ARR repeats); action inputs do not prove successful game effects.
- Initial analytics test failed because the fixture expected zero locked pieces despite issuing a hard-drop; simulation semantics lock that piece in the same tick. Corrected the expectation to one locked piece and zero lines. Corrected commit and subsequent UI/style commits all passed CircleCI.
- No gameplay rules, dependencies, assets, backend, telemetry, uploads or deployment settings changed.
- Post-merge CircleCI status on `e72ede5e789ea2d35a68e991c9e148931ead758f` had no status entry immediately after merge. Exact PR-head validation was green.
- GitHub Actions allowance is exhausted; CircleCI remains the sole CI gate. No public repo change, paid spend or overages.
- Next: extend replay analysis with robust, authoritative state-derived metrics and compare multiple local runs; avoid ungrounded skill/finesse scores.
- No deployment or media changes. Personal/non-commercial and R0 constraints remain.


## 2026-12-20 — Local run comparison merged (PR #59)

- Reviewed PR #59 (`feat: compare recent local sprint runs`): six commits ahead, zero behind, four files changed; GitHub reported it cleanly mergeable. No review submissions or inline review threads were present.
- Exact PR head `4fda67ea8f9df2d89407261575c652964cd08e18` reported `ci/circleci: test = success`. Only after that exact-head success, squash-merged PR #59 into `main` at `41913a7492bacbfbde913175098fdd0a4ce2f9e3`.
- Adds up to ten local run summaries and a recent-run list. Failed attempts count in the clear-rate denominator but are excluded from completed-run average/best clear-time calculations. Tests cover mixed, empty and all-failed histories.
- No network/account/telemetry/backend/gameplay/dependency/asset/deployment changes; all data remains local.
- Post-merge CircleCI on merge commit `41913a7492bacbfbde913175098fdd0a4ce2f9e3` was pending when checked. Exact PR head is green; merge-commit validation remains pending until independently confirmed.
- Continue with CircleCI as the only CI gate; GitHub Actions budget is exhausted. Keep the repository private and do not incur paid spend/overages or deploy without explicit approval.


## 2026-12-20 — Local training-data reset merged (PR #60)

- PR #60 adds a local profile control to clear run history, aggregate training progress and personal best, with explicit confirmation; player name/avatar are retained. Reset is blocked while a run is active or paused.
- Exact PR head `ee580456b217fa7392a310913174f07f98c2cf92` passed CircleCI. No reviews or inline review threads; PR was cleanly mergeable. Squash-merged to `main` at `fa28972615d6f48d6d3ecb3e734348deb02f3e42`.
- Post-merge CircleCI on the merge commit had no status at first check; independently verify before recording it as green.
- No backend/account/network/telemetry/dependency/asset/deployment changes. Continue using CircleCI as the only CI gate; GitHub Actions budget is exhausted.


## 2026-12-20 — PR #60 post-merge CI confirmation

- CircleCI `ci/circleci: test` is now **success** on PR #60 merge commit `fa28972615d6f48d6d3ecb3e734348deb02f3e42`.
- CircleCI `ci/circleci: test` is also **success** on the documentation-updated `main` commit `c7d3a797a61d78fe8fa00eccd87ab89c6726bffa`.
- The CircleCI job runs `npm test` and `npm run build`; the configured checks are green on both SHAs.
- Next implementation priority: inspect the current browser client and determine a no-cost, maintainable route for real browser interaction/accessibility testing. Do not add a browser-testing dependency until its cost, maintenance and CI compatibility are justified. Keep the repository private, CircleCI-only, no paid spend/overages, and no deployment without explicit approval.


## 2026-12-20 — Web browser validation planning

- Rechecked the private repository's `main` baseline and confirmed CircleCI success for `aee529b2c49ea58dacc263c64f0f2bae7e08ffdf`.
- Inspected the CircleCI configuration and web test inventory: CI runs Node 22 `npm test` plus `npm run build`; existing web tests are Node tests for input/profile/progress/replay modules. No browser process or browser automation runner is configured.
- Added `docs/WEB_CLIENT_VALIDATION.md` with 16 concrete cases, including reset cancellation and retention, reset blocking during active/paused play, keyboard focus isolation, touch pointer lifecycle, replay import/playback and responsive/accessibility checks.
- No browser result is claimed. Manual desktop and mobile Safari testing require an actual browser/device session; browser automation dependency selection is deferred pending a no-cost CI/resource assessment.
- No application source, dependencies, assets, deployment settings or visibility settings changed. Work is isolated on `docs/web-validation-plan`; merge only after its exact CircleCI head passes.


## 2026-12-20 — PR #62 post-merge CI and reproducibility audit

- Polled the PR #62 merge commit `fbc2f2263bf39965fa62b6f78e1d2af7dab4773d`; CircleCI `ci/circleci: test` now reports **success**. This closes the post-merge CI check.
- Confirmed `main` still points to that merge commit. Exact PR-head CircleCI had passed before merge.
- Reviewed `package.json`, `.circleci/config.yml`, the browser validation matrix and the web client entry point. The existing CI job runs Node tests and a Vite production build, but does not launch a browser. The 16 browser cases remain unexecuted.
- Identified a reproducibility gap: no committed `package-lock.json`; CI runs `npm install` rather than `npm ci`. The direct Vite dependency is pinned, but transitive resolution is not frozen.
- Attempted lockfile generation in the available Node 22.16.0 environment. The environment could not resolve `registry.npmjs.org`; generation did not complete. No guessed lockfile or unverified dependency graph was committed.
- Next: generate the lockfile from a network-enabled exact checkout, change CircleCI to `npm ci`, and then assess a minimal Chromium E2E path that fits CircleCI Free. Keep mobile Safari/touch as a separate real-device validation requirement.
- No application code, assets, dependencies, deployment, repository visibility or CI provider settings changed. GitHub Actions budget remains exhausted; CircleCI only, private repository, no paid spend/overages, and no deployment without explicit approval.


## 2026-12-20 — PR #63 post-merge CI close-out

- Confirmed the live `main` ref at `6d08a04cfb0c51def2ef84db54af1e6662f187f9`.
- Polled the exact PR #63 merge SHA; GitHub combined status reports CircleCI `ci/circleci: test = success`. The post-merge gate is now closed.
- Rechecked the package manifest and CircleCI configuration: Vite is directly pinned, no `package-lock.json` is committed, and the CI install step remains `npm install --no-audit --no-fund`.
- Do not switch to `npm ci` until a genuine lockfile has been generated from the exact checkout with registry access and reviewed. The earlier environment could not resolve `registry.npmjs.org`; no synthetic lockfile was created.
- The browser validation document remains a test plan. No desktop browser, mobile Safari/touch or automated browser E2E result is claimed.
- Next: establish a no-cost, authenticated route to generate and retrieve the lockfile without paid sandboxes, CI overages or owner-side setup; then assess Chromium E2E on CircleCI Free.
- Constraints unchanged: private repository, CircleCI only, GitHub Actions budget exhausted, no paid spend/overages, no deployment without explicit approval, and preserve all original media.


## 2026-12-20 — PR #65 reproducible npm install update

- Retrieved the genuine CircleCI-generated `package-lock.json` through the PR branch after the owner uploaded the artifact. The file is valid JSON, lockfile version 3, and matches the root `package.json` dependency declaration (Vite 8.4.4).
- Replaced the temporary artifact-generation and upload steps in `.circleci/config.yml` with `npm ci --no-audit --no-fund`; test and production-build steps remain unchanged.
- PR #65 remains open. The updated head must pass CircleCI before merge; post-merge CircleCI must be checked independently. No browser/device validation is claimed.
- No app code, dependency manifest, media, deployment or repository visibility changes. CircleCI only; GitHub Actions budget remains exhausted; no paid spend/overages.


---

## 2026-12-20 — PR #65 reproducible npm install merged and validated

- Confirmed PR #65 is merged; GitHub reports merge commit `5a0c1c9e89b3a730f70792edc763e2ac8636dcbb`, now the `main` branch head.
- The final PR head was `65366dfb94aef8acd0680a084aaf898e3a7bb894`. GitHub combined status reports CircleCI `ci/circleci: test = success` on that exact head.
- Independently checked the merge commit: CircleCI `ci/circleci: test = success` on `5a0c1c9e89b3a730f70792edc763e2ac8636dcbb`.
- Verified the committed `package-lock.json` parses as JSON, uses lockfile version 3, contains 43 package entries, and its root dependency declarations match `package.json` (Vite 8.4.4).
- Verified `.circleci/config.yml` no longer generates or uploads a temporary artifact. It uses `npm ci --no-audit --no-fund`, followed by `npm test` and `npm run build`.
- This confirms the configured CircleCI job completed successfully with the reproducible install workflow on both the PR head and merge commit. It does not constitute browser E2E, mobile Safari, accessibility or real-device validation; WEB-001–WEB-016 remain outstanding.
- No deployment, paid service, overage, public visibility change or media modification. Repository remains private; CircleCI only; GitHub Actions budget exhausted.


## 2026-12-20 — Replay playback control correction

- Source inspection found a mismatch in the replay inspector: STEP +1 was still visually enabled during continuous playback, although its handler ignored clicks while playback was running. The control now reflects that state and is disabled during playback and at the replay end.
- Added apps/web/src/replay-controls.ts with the small availability rule and apps/web/test/replay-controls.test.ts covering all four state combinations. This is deterministic Node-level regression coverage only; no browser automation or device testing is claimed.
- No gameplay simulation, replay format, dependencies, assets, storage, backend, deployment or privacy settings changed.


## 2026-12-20 — PR #68 validation close-out

- PR #68 was squash-merged to main at 403744696d191290474f9526f8fffdc49ff610f0.
- Exact PR head 54e4edf4ab63d45994aefd2ff20203f5c5d06680 passed CircleCI before merge; the merge commit also reports ci/circleci: test = success.
- The replay STEP +1 button now disables while continuous playback is active and at the end of the replay. Node tests cover all four state combinations. This does not constitute browser E2E evidence.
- Next: assess a minimal Playwright browser test pilot against CircleCI's included Free-plan resources and keep the repo private; do not incur paid spend or overages.


## 2026-12-20 — Chromium browser E2E pilot

- Added Playwright 1.66.0 and a Chromium browser-test pilot. The test suite exercises Sprint start/pause, profile focus isolation and persistence, reset cancellation/acceptance and active/paused protection, valid golden replay import/playback state, and malformed JSON rejection.
- The replay test builds a canonical replay envelope from the independent 40-line golden fixture and uses the exact build identifier supplied to the Vite dev server, so the importer validates the real fixture against the running build.
- CircleCI runs the browser pilot in the matching Playwright 1.66.0 Docker image with one worker on the medium resource class, only for main and web/* branches. No hosted browser vendor is involved.
- The dependency lockfile is temporarily generated in CircleCI and stored as an artifact for a genuine lockfile update; this bootstrap must be removed after the artifact is committed. Browser results are pending; no browser pass is claimed yet.
- Mobile Safari/touch and the remaining manual browser matrix remain outstanding.


## 2026-12-20 — PR #69 post-merge CI

- PR #69 documentation-only close-out merged at dec268182588f48ab588ab208b7a2ef97c182116.
- CircleCI ci/circleci: test reports success on that exact merge commit.


## 2026-12-20 — Remove stale GitHub Actions workflow

- Removed .github/workflows/sim-core.yml because its push path filters still triggered GitHub Actions on package.json and sim-core changes, contrary to the CircleCI-only project constraint.
- The observed run for this pilot failed before any steps were available; no logs were returned, so the cause is unconfirmed and it is not treated as a code or CI pass/fail diagnosis.
- CircleCI remains the sole CI provider. No deployment or paid service was used.


## 2026-12-20 — Fix keyboard pause regression found by Chromium

- User supplied the first Playwright output: six of seven tests passed. The pause/resume test failed because Escape did not change RUNNING to PAUSED.
- Source inspection found the cause: start-button keydown handler stopped propagation for all keys. Since the button retains focus after click, Escape was intercepted before the window-level pause handler.
- Changed the handler to stop propagation only for Enter and Space, which avoids duplicate native-button activation while allowing Escape to pause. Added an assertion that the start button is focused before Escape.
- Awaiting CircleCI rerun on the new exact PR head; no pass is claimed yet.


## 2026-12-20 — Browser pilot lockfile committed and CI simplified

- Retrieved `package-lock 2.json` from the owner's `test/circleci-lockfile-artifact` branch and verified lockfile version 3, `@playwright/test@1.66.0`, and `vite@8.4.4` against the pilot branch manifest.
- Committed its contents as root `package-lock.json` on `web/browser-e2e-pilot` at `b37b2d97b19454f93600be9bd1419359711af0d3`.
- Removed temporary lockfile generation and artifact upload from `.circleci/config.yml`; both CI jobs now use `npm ci --no-audit --no-fund`.
- Updated `docs/WEB_CLIENT_VALIDATION.md`. The first Chromium run's Escape focus defect is fixed in source, but the rerun remains pending; no green status is claimed here.
- Next: inspect CircleCI statuses on the exact latest branch head and address any failure before considering PR #70 merge. Repository remains private; CircleCI only; no paid spend/overages or deployment; preserve all media.


## 2026-12-20 — Chromium pilot lockfile and exact-head CI verification

- Verified the committed root package-lock.json declares @playwright/test 1.66.0 and Vite 8.4.4 (lockfile version 3).
- Verified both CircleCI jobs use npm ci --no-audit --no-fund; temporary lockfile generation and artifact upload are absent.
- CircleCI reports ci/circleci: test and ci/circleci: browser-e2e success on PR #70 head 31769de14090af583e2b0546c92885c229a6fbb1.
- Updated project state, task tracking and the browser validation plan. These documentation-only follow-up commits require fresh exact-head CircleCI checks before merge; merge-commit checks remain a separate gate.


## 2026-12-20 — PR #70 merged and post-merge CI verified

- PR #70 `Add a focused Chromium E2E pilot` is merged to `main` at `df59227e649ad988fe4375b0058e1047c5f60ef2`.
- Re-polled the exact merge SHA. CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e` both report `success`; this closes the previously pending merge-commit gate.
- The final PR head also had both CircleCI jobs successful before merge. The seven Chromium E2E tests include the focused-start-button Escape regression.
- Updated the browser validation plan and project/task state to distinguish completed Chromium automation from outstanding manual desktop, mobile Safari/touch, accessibility, responsive and runtime-resilience checks.
- Next: a small browser-only validation increment for accessible names and narrow viewport overflow. No deployment, paid service, GitHub Actions or asset changes.


## 2026-12-20 — PR #71 merged; PR #72 browser smoke coverage started

- PR #71 documentation close-out passed CircleCI on its exact head `8031292ab6428d9c93f5bc96373c0347d8fe4f0d` and was squash-merged to main at `62b07d0dd2d931d094206ace39fbeea6bd251f5c`.
- The PR #71 merge commit's CircleCI status had not appeared at the time of this entry; post-merge validation remains a separate gate.
- Created `web/mobile-accessibility-smoke` from the new main baseline.
- Added two Playwright tests: accessible names/visibility of touch controls at 320px, and horizontal-overflow/board-visibility checks at 320px.
- Updated validation plan, project state and task tracking. PR #72 checks are pending; no test result is claimed. Device-level Safari/touch and full keyboard accessibility remain outstanding.


## 2026-12-20 — PR #72 browser failure diagnosis and test correction

- User-provided CircleCI output: 8/9 Chromium tests passed. The 320px overflow test and all seven existing tests passed; the profile-control assertion failed because `getByRole("button")` did not match the native `<summary>` element.
- The app's `<summary class="profile-chip">` already has `aria-label="Open local player profile"`. Changed the test to locate `summary.profile-chip`, assert it is visible, and verify its computed accessible name.
- Updated the validation plan and task tracker. Corrected browser and Node/build jobs must both pass on the updated exact PR head before merge; no rerun result is claimed yet.


## 2026-12-20 — PR #72 second browser failure diagnosis and correction

- Owner supplied the latest Playwright output: 8/9 tests passed. The narrow-viewport accessible-control test failed at its final status assertion because `getByRole("status")` resolved to two elements: `#run-status` (`READY`) and `#replay-import-status` (the replay import guidance).
- Both status regions correctly use the status role. The test intended to inspect only the game state, so changed its locator to `#run-status` rather than weakening/removing either accessible status region.
- The seven existing tests and the separate 320px overflow test passed in this run. Updated the browser validation plan, project state and task tracker. Fresh CircleCI results on the new exact PR head are required; no pass is claimed.


## 2026-12-20 — PR #72 merged and merge-commit CI verified

- PR #72 was squash-merged to `main` at `20a1fa6cf73c7b106cce67152bbbc2cbe91e3f8a`.
- Re-checked the exact merge SHA: CircleCI `ci/circleci: test = success` and `ci/circleci: browser-e2e = success`.
- The resulting Chromium suite has nine tests. It checks the seven touch-control accessible names, profile-summary accessible name and visibility, READY run status, and 320px horizontal overflow/board visibility.
- The accessible-control test needed two locator corrections: native `<summary>` is asserted by element selector and computed accessible name, and `#run-status` is targeted directly because the page has two legitimate status regions.
- UT-010 remains in progress. Wider responsive viewports, landscape, full keyboard accessibility, physical touch/mobile Safari, restart/pointer-cancellation and runtime-resilience cases remain to be validated.
- Repository remains private; CircleCI only; no paid spend/overages or deployment; preserve existing media.


## 2026-12-20 — Responsive viewport smoke coverage

- Closed PR #75's post-merge validation gate: CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e` both passed on merge commit `fc2f42fa20ce747216c6e730bb12ebf8eec45e40`.
- Started the next narrow UT-010 increment on `web/responsive-viewport-smoke`, based on that validated main commit.
- Added a Chromium viewport smoke test for 375px phone, 768px tablet, 1280px desktop and 844×390 landscape sizes. Each viewport checks document/body horizontal overflow and playfield visibility.
- Updated the browser validation plan, task tracker and project state. The test has not yet run in CircleCI; no pass is claimed.
- Next: inspect exact-head CircleCI results, fix any reproducible layout/test failure, and merge only after both jobs pass. Then verify both jobs again on the merge commit.
- No application runtime code, dependencies, assets, paid service, GitHub Actions or deployment changed. Repository remains private; CircleCI only.


## 2026-12-20 — PR #76 responsive viewport smoke coverage merged and validated

- Re-polled exact PR #76 head `aa19e3aa65ecd396ddba7f1e90f744cf0b4208a8`: CircleCI `ci/circleci: test = success` and `ci/circleci: browser-e2e = success`.
- Confirmed no PR reviews or inline review threads; GitHub reported the PR cleanly mergeable. Squash-merged PR #76 with the expected head SHA.
- Merge commit: `53ea2817a083285bad17871a9c8f6ee3c239f374`. Verified PR #76 merged and `main` points to that exact SHA.
- Independently checked the merge commit: both CircleCI jobs (`ci/circleci: test` and `ci/circleci: browser-e2e`) report success.
- The ten-test Chromium suite now includes layout smoke checks at 375px phone, 768px tablet, 1280px desktop and 844×390 landscape; each checks horizontal document/body overflow and playfield visibility.
- Updated the validation plan, project state and task tracker. Manual visual review, intermediate viewport widths, keyboard accessibility, physical touch/mobile Safari, pointer-cancellation and runtime-resilience checks remain outstanding. UT-010 remains in progress.
- No app runtime/dependency/assets/backend changes, paid services, GitHub Actions or deployment. Repository remains private; CircleCI only; preserve all media.


## 2026-12-20 — PR #78 hidden-document runtime resilience smoke test started

- Created `web/visibility-resilience-e2e` from validated main commit `a829db9093bdb6cdd6f3950db71400d1c2543364`.
- Added one Playwright test for the existing visibility-change behaviour: a hidden document pauses an active run, the timer remains stable, and returning visibility does not auto-resume the run.
- Updated the browser validation plan, task tracker and project state. The exact branch-head CircleCI checks have not yet run; no pass is claimed.
- This is simulated Chromium visibility state, not real mobile backgrounding, Safari, storage-denied or reload-recovery validation. No runtime code, dependencies, assets, backend, paid services or deployment changed.


## 2026-12-20 — PR #78 merged; post-merge CI verified

- PR #78 was squash-merged to `main` at `7735ad2cbc703a16f7c8f79e7bf087dcab77f6b0`; verified `main` points to this merge SHA.
- Re-polled the exact merge commit. CircleCI `ci/circleci: test = success` and `ci/circleci: browser-e2e = success`.
- The added Chromium visibility test simulates `document.hidden` plus `visibilitychange`: active Sprint pauses, the timer remains stable, and returning visibility does not auto-resume.
- This does not establish real operating-system backgrounding, mobile Safari, storage-denied/private mode or reload recovery.
- Next: inspect pointer down/up/cancel/lost-capture handling and create a deterministic regression test for cancellation releasing held controls. Keep the test scoped to behaviour that can be reliably simulated in Chromium.
- Constraints unchanged: private repository, CircleCI only, no paid spend/overages, no deployment without explicit approval, and preserve original media.


## 2026-12-20 — PR #80 pointer lifecycle coverage merged and post-merge CI verified

- The latest PR #80 head was `acc6c33a8c18bd85c745dfa3aac1c543be85ebec`; CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e` both passed on that exact head.
- Opened PR #80, confirmed no outstanding reviews or review threads and a clean mergeability result, then squash-merged using the expected head SHA.
- PR #80 merge commit: `ea5297b526221f86c7b68b983c597af173163f7d`; verified `main` points to that SHA.
- Initially the post-merge statuses were pending. Re-polled the exact merge SHA and confirmed both CircleCI jobs subsequently report success.
- The Chromium suite now contains 14 tests. The two additions verify held horizontal movement stops after synthetic `pointercancel` and synthetic `lostpointercapture`. The tests read board occupancy atomically to avoid transient detached-cell observations.
- These tests stub `setPointerCapture` and dispatch synthetic pointer events; they are not physical touch or real browser-generated pointer-capture validation. Mobile Safari, manual desktop/accessibility, real OS backgrounding, storage-denied/private mode and reload recovery remain outstanding.
- Next: stop adding marginal smoke tests and begin a replay-backed learning drill, ensuring all performance feedback is grounded in verified replay events and clearly labelled metrics. No deployment, paid service or GitHub Actions used; repository remains private and CircleCI-only.


## 2026-12-20 — PR #82 merged; post-merge CI verified

- PR #82, `Wait for fully visible piece in pointer-release E2E`, was squash-merged to `main` at `009297dad695f45c2a3e69075658bbf81067824b`.
- Verified the exact merge commit: CircleCI `ci/circleci: test = success` and `ci/circleci: browser-e2e = success`.
- Both pointer-release tests now wait until all four active tetromino cells are visible before capturing the horizontal-position baseline. This avoids comparing different visible-cell counts as the piece falls into the playfield.
- The 14-test Chromium suite passes on the merge commit. Pointer cancellation/lost-capture coverage still uses synthetic events and a stubbed `setPointerCapture`, so physical touch and native pointer-capture behaviour remain unverified.
- Next: move from marginal browser smoke coverage to a focused replay-backed learning drill. Derive objectives and feedback only from verified replay data; do not present input counts as successful actions or as a finesse rating.
- Constraints unchanged: private repository, CircleCI only, GitHub Actions budget exhausted, no paid spend/overages, no deployment without explicit approval, preserve original media.

## 2026-12-20 — Sprint Foundations baseline lesson implementation started

- Created feature branch `web/sprint-foundations-baseline` from CI-green main `c18fb32b9d8f5637768f10eb62a4419c71a677d8`.
- Added the Sprint Foundations lesson surface: play a 40-line Sprint, verify its captured replay against the current simulation build, and compare later completed times against the first verified clear.
- Added a local-only baseline model with defensive storage parsing and deterministic faster/slower/matched comparisons. Failed and partial runs do not set or replace the baseline; the original baseline remains fixed.
- The finish path records lesson progress only after replay execution and analytics derivation complete successfully. Reset Training Data clears this baseline too.
- Added unit tests and Chromium UI/storage-reset coverage. Full live-run-to-baseline E2E is not yet covered; CI has not yet been verified on the exact feature head.
- No backend, account, network, telemetry, dependency, gameplay-rule, media, deployment or paid-service changes intended.

## 2026-12-20 — Sprint Foundations replay-verification integration test

- Started branch `web/sprint-foundations-verification-test` from main after PR #84's merge commit `cb1772737f0e467041e2f8583666e7b0b988862b` reported both CircleCI checks successful.
- Extracted the production replay execution, analytics derivation and baseline recording sequence into `verifySprintFoundationsReplay`; the live run-finish handler calls this helper after capturing its replay.
- Added Node integration coverage using the independently derived complete 40-line golden replay. The test asserts a verified terminal clear, replay-backed analytics, baseline creation and local-storage round-trip.
- Added negative tests for a mismatched expected result and a replay that does not reach a terminal result. Neither can create a baseline.
- This tests the shared verification-to-recording path, but does not yet automate a full live 40-line browser run from keyboard input through capture. Do not describe it as full live-run E2E coverage.
- Scope remains local-only; no backend, account, network, telemetry, paid service, deployment, gameplay-rule or media changes.

## 2026-12-20 — Live Sprint-to-baseline Chromium coverage

- Started `web/live-sprint-baseline-e2e` from CI-green main `2654f6000637f8b21994931407bd35d4f98f6b31` after PR #85's post-merge Node and Chromium checks both passed.
- Added a Vite `e2e` mode define and a Playwright-only deterministic seam for selecting the independent golden fixture seed and scheduling canonical inputs at exact simulation ticks. The seam is disabled in normal modes.
- Added a browser case that starts via the actual START button, schedules all 100 fixture placements through the regular pending-input queue, and waits for the production live frame loop to complete the run.
- The browser assertions cover COMPLETE/40 lines/100 pieces, verified baseline feedback, local baseline storage and recorded local run history. It does not directly inject a terminal state or exercise replay-inspector import.
- This is deterministic browser integration coverage, not human-speed keyboard usability or physical-device validation. CircleCI exact-head checks are pending; no pass is claimed yet.
- Constraints unchanged: private repository, CircleCI only, no paid spend/overages, no deployment without explicit approval, preserve original media.


## 2026-12-20 — PR #86 merged; live Sprint baseline path verified

- PR #86 head `c82c62bd9d98e22bf4915df071e6e77e3f731039` passed CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e`.
- Squash-merged PR #86 to `main` at `4c9299dfe214687e407cb6a2670c4d5e584105cc`; verified `main` points to the merge commit.
- Re-polled the exact merge SHA: both CircleCI checks passed.
- The Chromium suite now has 15 tests. The new case starts the real Sprint UI, preloads the independent golden fixture's seed and tick-indexed canonical inputs through the E2E-only seam, then exercises the normal frame loop, replay capture, production verification helper and baseline/local-history persistence.
- The E2E seam is disabled outside Vite `e2e` mode. This deterministic fixture-driven test is not a human-speed keyboard test or physical-device validation.
- Updated project state, task checklist and browser validation matrix. Remaining gaps include manual desktop/keyboard accessibility, physical touch/mobile Safari, real OS backgrounding, storage-denied/private mode and reload recovery.
- Next product increment: a focused replay-backed learning drill with measurable criteria and explanations derived only from verified replay facts. No skill/finesse rating should be inferred from aggregate input counts.
- Constraints unchanged: repository private; CircleCI only; no paid spend/overages; no deployment without explicit approval; preserve original media.


## 2026-12-20 — PR #88 merged; first replay-backed learning drill

- PR #88 head `95dc483eefbd9ce837c6bbc1a0df366a0fc84ee4` passed CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e`.
- Squash-merged PR #88 to `main` at `cd60854676521076bb6c5c0f1b455f84571ef3aa`; verified `main` points to the merge commit.
- Both post-merge CircleCI checks passed on the exact merge SHA.
- Added a replay-backed Hold Swap drill. The shared sim-core helper walks a replay once and only records a swap when replayed state confirms the prior active piece entered the hold slot and the hold-used state changed while the run remained active.
- The drill requires a complete 40-line result with a matching expected result and at least one confirmed swap. It gives a piece-transition explanation on success and retry guidance when no swap is found.
- Added three unit tests (successful swap, no hold, repeated hold) and one Chromium assertion for the no-swap guidance using the independently verified golden replay. The browser success state still needs a complete hold-containing fixture/replay E2E.
- The Chromium suite now has 16 tests. Human-input usability and physical-device/manual acceptance remain unverified.
- Next: build browser E2E for a successful hold-containing replay, then continue the learning path with another measurable mechanic drill. Avoid deriving skill/finesse scores from aggregate input counts.
- Constraints unchanged: repository private; CircleCI only; no paid spend/overages; no deployment without explicit approval; preserve original media.


## 2026-12-20 — PR #90 merged; successful Hold Swap drill tested in Chromium

- PR #90 head `24d8306e4b812ab1092eac20efec10bdb257eea2` passed CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e`.
- Squash-merged PR #90 to `main` at `edb001fe64b99f7941e7379212e06c05a03c4b3a`; verified `main` points to the merge commit.
- Both post-merge CircleCI checks passed on the exact merge SHA.
- Refined the Hold Swap drill to focus on one successful HOLD transition rather than requiring a full 40-line Sprint. The drill checks the actual replayed state change and reports separately whether a supplied expected terminal result also matched.
- Added Chromium E2E for the success path using a one-tick partial replay with HOLD; the test checks that the stored piece entered HOLD and the replacement piece became active, and that the UI discloses the missing expected result. The golden replay no-hold case continues to check retry guidance.
- The Chromium suite now has 17 tests. Manual keyboard/accessibility and physical-device validation remain outstanding.
- Next: expand the learning curriculum with another measurable mechanic drill, then decide whether a hold-containing independently derived complete replay fixture is worthwhile for ranked validation. No skill/finesse score is inferred from raw inputs.
- Constraints unchanged: private repository; CircleCI only; no paid spend/overages; no deployment without explicit approval; preserve original media.


## 2026-12-20 — PR #96 merged; Rotation and Placement drill validated

- Re-polled PR #96 exact head `547010a7749444670d186471869a7946057ed413`: CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e` both passed.
- Confirmed PR #96 was open, mergeable, had no review submissions or inline review threads, and was three commits ahead of main with no behind commits. Squash-merged using the expected head SHA.
- PR #96 merge commit: `602559a497dbf7c3fc82d90e37a4b4168565c675`. Verified the live `main` branch points to that exact commit.
- Re-polled the exact merge SHA after the initial status response was empty; both CircleCI checks subsequently reported success.
- Rotation Fundamentals now requires replay-derived proof that a non-O piece changes orientation and the same piece locks before HOLD or replacement. The UI describes the rotation and lock steps; rotation-only attempts receive retry guidance.
- Added Chromium E2E for success and rotation-only failure, and corrected existing tests whose former rotation-only pass expectation was obsolete.
- The drill tests are imported-replay integration, not human-speed keyboard or physical-device acceptance. Manual desktop/keyboard accessibility, physical touch/mobile Safari, real OS backgrounding, storage-denied/private mode and reload recovery remain outstanding.
- Next: continue the learning curriculum with a distinct measurable placement objective, using verified state transitions rather than raw input counts. Preserve the private repository, CircleCI-only CI, no paid services/overages, no deployment without explicit approval, and original media.


## 2026-12-20 — PR #97 merged; Line Clear drill validated

- Re-polled PR #97 exact head `10351ea72610402deb439f7582e4cba271565f59`: CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e` both passed.
- Confirmed PR #97 was open and mergeable, had no review submissions or inline review threads, and was seven commits ahead of main with no behind commits. Squash-merged using the expected head SHA.
- PR #97 merge commit: `1cba2ce40d2d33cfd75b6c7fe6974880e67c9109`. Verified the live `main` branch points to that exact SHA.
- Initially both post-merge CircleCI statuses were pending. Re-polled the exact merge SHA and confirmed both `ci/circleci: test` and `ci/circleci: browser-e2e` subsequently reported success.
- Added `inspectReplayLineClears` to sim-core. Evidence is recorded only when a piece lock and an increase in cumulative cleared lines occur on the same tick.
- Added Line Clear Fundamentals to the replay inspector, with success evidence and retry guidance. A lock or hard-drop input without a line clear does not pass; supplied expected-result verification is reported separately.
- Added unit coverage using the independent golden 40-line replay and a negative lock-without-clear case, plus two Chromium E2E cases for success and retry. The Chromium suite now contains 21 tests.
- These are deterministic imported-replay tests, not human-speed keyboard or physical-device validation. Manual desktop/keyboard accessibility, physical touch/mobile Safari, real OS backgrounding, storage-denied/private mode and reload recovery remain outstanding.
- Next: continue with a distinct replay-verifiable learning objective and explanatory feedback. Do not infer skill/finesse ratings from aggregate input counts.
- Constraints unchanged: private repository; CircleCI only; no paid spend/overages; no deployment without explicit approval; preserve original media.


## 2026-12-20 — PR #98 merged; Multi-line Clear drill added

- Re-polled PR #98 exact head `9285f4589db58a67c84f997f32927e097947b1b9`: CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e` both passed.
- Confirmed PR #98 was open and mergeable, with no review submissions or inline review threads. Squash-merged using the expected head SHA.
- PR #98 merge commit: `a5670b39e3d2fd4f915c94da8b7ea82817243e11`. Verified the live `main` branch points to that exact SHA.
- Added `inspectReplayMultiLineClears` to sim-core. It reuses line-clear evidence and accepts only a single lock that adds at least two cleared rows.
- Added Multi-line Clear Fundamentals to the replay inspector, with success evidence and retry guidance. A single-line clear or lock without a clear cannot pass.
- Added positive golden-replay and negative no-clear unit coverage, plus two Chromium E2E cases. The successful PR-head run covers 23 Chromium E2E tests in total.
- A first browser run on the preceding PR head exposed an uninitialised inspection variable that caused replay imports to fail and cascaded into existing drill tests. Fixed it in the final PR head before the successful exact-head CI run.
- These are deterministic imported-replay tests, not human-speed keyboard or physical-device validation. Manual desktop/keyboard accessibility, physical touch/mobile Safari, real OS backgrounding, storage-denied/private mode and reload recovery remain outstanding.
- Post-merge CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e` both passed on exact merge SHA `a5670b39e3d2fd4f915c94da8b7ea82817243e11`.
- Next: continue the replay-backed learning curriculum with a distinct measurable objective, while keeping criteria tied to deterministic state transitions. Do not infer skill/finesse ratings from aggregate input counts.
- Constraints unchanged: private repository; CircleCI only; GitHub Actions allowance exhausted; no paid spend/overages; no deployment without explicit approval; preserve original media.


## 2026-12-20 — PR #99 merged; Hard Drop drill validated

- PR #99 head `438f664548eddf14c346a14ddff971c027ffb212` passed CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e` on the exact PR head.
- Squash-merged PR #99 to `main` at `b3608ae9c9678668b5a3fd19a4956c4eaeb2f6a0`; verified `main` points to that exact merge SHA.
- The first post-merge status poll showed both checks pending. A subsequent poll of the exact merge SHA confirmed `ci/circleci: test = success` and `ci/circleci: browser-e2e = success`.
- Added `inspectReplayHardDrops` in sim-core. It records evidence only when a hard-drop press and a locked-piece count increase occur on the same tick; the input alone cannot pass.
- Added Hard Drop Fundamentals (DRILL 05) to the replay inspector, with tick/piece success evidence and retry guidance when no same-tick lock is confirmed.
- Added positive/negative sim-core coverage and two Chromium E2E cases. The suite now contains 25 tests. These are imported deterministic replay tests, not human-speed keyboard or physical-device validation.
- Updated project state, task tracker and browser validation matrix. Manual desktop/keyboard accessibility, physical touch/mobile Safari, real OS backgrounding, storage-denied/private mode and reload recovery remain outstanding.
- Next: inspect the current replay event/state model for another distinct drill whose success can be proved by canonical state, rather than raw input counts. No deployment, paid service or GitHub Actions used; repository remains private and CircleCI-only.

## 2026-12-20 — PR #100 merged; Soft Drop drill

- PR #100 exact head `3a5555982fa5aac38e8febe28f4a7f0129a66212` passed both CircleCI checks (`ci/circleci: test`, `ci/circleci: browser-e2e`). Review submissions and inline threads were empty; GitHub reported the PR mergeable.
- Squash merge: `af0292e1fdb1bd4ef9d58a5a0eca55d4d080c14a`; verified `main` points to this exact SHA.
- Implemented replay-backed Soft Drop Fundamentals (DRILL 06). Success requires the replayed active piece to descend exactly one row while soft drop is held, with no lock or piece change. Added three sim-core tests and two Chromium E2E cases, including a negative insufficient-duration case.
- Corrected an E2E timing race by waiting for the golden replay import status before reading its simulation build ID.
- Post-merge CircleCI status had not populated when this entry was written; do not mark the merge fully validated until both checks pass on the exact merge SHA.
- Next: verify post-merge CircleCI, then finish the four-file documentation closeout and verify CI on the documentation commit. No deployment; no Actions; CircleCI only; no paid spend.


## 2026-12-20 — PR #100 merged; Soft Drop drill and CI close-out

- PR #100 exact head `3a5555982fa5aac38e8febe28f4a7f0129a66212` passed CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e`.
- Squash-merged PR #100 to `main` at `af0292e1fdb1bd4ef9d58a5a0eca55d4d080c14a`; verified the live main ref and independently polled both CircleCI checks on the exact merge SHA. Both passed.
- Added `inspectReplaySoftDrops`: success requires canonical replay state to show the active piece descending exactly one row while soft drop is held, without a lock or piece change.
- Added Soft Drop Fundamentals (DRILL 06), reporting tick, piece and row transition; input without confirmed movement receives retry guidance.
- Added three sim-core tests covering scheduled movement, insufficient duration and early release, plus two Chromium E2E cases covering success and insufficient duration. Both E2E cases wait for golden replay import confirmation before extracting the simulation build ID.
- The Chromium suite contains 27 tests. This is deterministic imported-replay coverage, not human-speed input or physical-device acceptance.
- Updated project state, task tracker and browser validation matrix. Remaining acceptance gaps: manual desktop/keyboard accessibility, physical touch/mobile Safari, real OS backgrounding, storage-denied/private mode and reload recovery.
- No deployment, paid service, GitHub Actions or asset changes. Repository remains private; CircleCI only; no paid spend/overages.
- Next: inspect the replay/simulation model for the next distinct learning objective that can be proven from canonical state. Do not infer skill/finesse ratings from aggregate input counts.
## 2026-12-20 — PR #101 merged; DAS / ARR Fundamentals validated

- PR #101 head `2017fb4c3e60f716bb7322c27016f41eb061d567` passed CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e`.
- Squash-merged PR #101 to `main` at `fc3bf0a5c26f7d834c7d99acb2184afcced2b72f`; both post-merge CircleCI checks passed on that exact merge SHA.
- Added `inspectReplayHorizontalRepeats` and DAS / ARR Fundamentals (DRILL 07). Success requires a scheduled repeat deadline and canonical state proving exactly one column of horizontal movement, without a lock or piece change. Immediate key-down movement alone does not pass.
- Added three sim-core tests (scheduled repeat success, early release, immediate movement negative) and two Chromium E2E cases (success and early release). The suite contains 29 Chromium tests.
- This remains deterministic imported-replay coverage, not human-speed keyboard or physical-device acceptance. Manual desktop/keyboard accessibility, physical touch/mobile Safari, real OS backgrounding, storage-denied/private mode and reload recovery remain outstanding.
- No backend, accounts, networked competition, telemetry, paid services, deployment, GitHub Actions or media changes. Repository remains private; CircleCI only; no paid spend/overages.
- Next: inspect the canonical simulation/replay state and current task tracker before selecting the next distinct learning objective. Keep feedback grounded in verified state transitions and do not infer skill/finesse ratings from aggregate input counts.


## 2026-12-20 — PR #102 merged; Clean Stacking Fundamentals validated

- PR #102 head `849897a30ba00903bf412a592b6c147a822cf9a4` passed CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e` on the exact PR head.
- Squash-merged PR #102 to `main` at `5af8a4a4bb9b3c7a5c88ae50220dfe381d136b12`. Both post-merge CircleCI checks subsequently passed on that exact merge SHA.
- Added `inspectReplayCleanStackPlacements` in sim-core. It counts board holes before and after a lock, accepts exactly one locked piece with no same-tick line clear and requires that the hole count not increase. Line-clearing placements are excluded so row compaction cannot hide a hole-producing placement.
- Added Clean Stacking Fundamentals (DRILL 08), showing tick, piece and before/after hole counts. The UI explicitly describes hole count as a board-shape observation, not a skill rating.
- Added three sim-core tests (clean placement, hole increase rejected, line-clear placement excluded) and two Chromium E2E cases (success and no-placement negative). The Chromium suite contains 31 tests.
- These tests use deterministic imported replays; they are not human-speed keyboard or physical-device acceptance. Manual desktop/keyboard accessibility, physical touch/mobile Safari, real OS backgrounding, storage-denied/private mode and reload recovery remain outstanding.
- Next: review the canonical input/placement/replay model for the roadmap's Finesse objective. Only implement a measure if the reference and required evidence are defensible; do not infer finesse ratings from aggregate input counts.
- No backend, accounts, networked competition, telemetry, paid services, deployment, GitHub Actions or media changes. Repository remains private; CircleCI only; no paid spend/overages.


## 2026-12-20 — PR #103 merged; first Finesse placement-evidence segment

- PR #103's Finesse evidence model was squash-merged at `f93a6b2ef34fe72d0d2065ff58874d5d2c6dcedc`. CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e` both passed on that exact merge SHA.
- Started `feat/finesse-placement-evidence` from the validated merge commit.
- Added `inspectReplayPiecePlacements` in sim-core. It segments canonical replay state from initial spawn or successful HOLD replacement through a confirmed lock, preserving start tick, piece state, starting board, ordered events and lock tick.
- Exact locked cells are exposed only when a non-line-clearing board delta contains exactly four newly occupied cells. Line-clear compaction, same-tick HOLD-and-lock and unexpected deltas withhold geometry rather than guessing.
- Added `docs/fixtures/replay-piece-placement-basic-v0.1.json` and sim-core coverage for a hard-drop lock, HOLD replacement, unresolved pieces and same-tick HOLD/lock ambiguity.
- Updated the Finesse evidence model, task tracker and project state. The full golden fixture matrix and deterministic reference search remain outstanding; no finesse score or browser UI was added.
- The new branch has not yet been run through CircleCI. No test, type-check or browser pass is claimed at this checkpoint.
- Constraints unchanged: private repository; CircleCI only; GitHub Actions allowance exhausted; no paid services or overages; no deployment without explicit approval; preserve original media.


## 2026-12-20 — PR #104 merged and post-merge CI verified

- Owner confirmed both post-merge CircleCI checks passed. Independently re-polled exact main/merge SHA `6618da43cee0ee358d179b74a462df8b3a2be177`: `ci/circleci: test = success` and `ci/circleci: browser-e2e = success`.
- PR #104 exact head `f542879f7727d985ecb365173e0a5c760a8de381` had both CircleCI checks passing before merge. PR #104 was squash-merged; live `main` points to the merge SHA above.
- The implementation segments replay piece lifecycles from initial spawn or successful HOLD replacement through confirmed lock, preserving the starting state/board and ordered event slice. It exposes locked cells only when a four-cell board delta is reliable; line clears and ambiguous same-tick HOLD/lock cases withhold geometry.
- Basic hard-drop fixture and sim-core coverage include normal lock, HOLD replacement, unresolved placement and same-tick ambiguity. No finesse grade, reference optimum, UI, backend or deployment was added.
- Updated task and validation records. Next: expand independent golden placement fixtures across all seven pieces and mechanics cases, then build a deterministic bounded reference search only after the oracle matrix is independently reviewable.
- Manual desktop/keyboard accessibility, physical touch/mobile Safari, OS backgrounding, storage-denied/private mode and reload recovery remain separate acceptance work.
- Constraints unchanged: private repository; CircleCI only; GitHub Actions allowance exhausted; no paid services/overages; no deployment without explicit approval; preserve original media.

## 2026-12-20 — Finesse placement fixture matrix increment

- After confirming both CircleCI checks on PR #105 merge SHA `a1df0bba88aac64771c33da50dd82d67e74cea78`, started `feat/finesse-placement-fixture-matrix`.
- Added 28 explicit expected-cell cases covering I/J/L/O/S/T/Z × orientations 0/R/2/L at a fixed interior anchor.
- Added sim-core coverage for expected piece cells, exact locked board cells and collision when a blocker overlaps a mino.
- Linked the new geometry matrix to the existing dedicated SRS kick, boundary, stack-obstruction and DAS/ARR fixture suites. These existing suites are not replaced.
- The fixture increment does not test replay-derived placement parity, spawn-to-target reachability, finesse cost or optimality. CircleCI has not yet validated this branch at this checkpoint.



## 2026-12-20 — PR #106 verified; replay-path fixture increment in progress

- Re-polled exact PR #106 head `8c2c5802a9efd41a514006bd8f307635c80cc70f`: CircleCI test and browser-E2E both passed. Confirmed no review submissions or inline review threads; squash-merged using the expected head SHA.
- PR #106 merge commit: `ee6892b81ad5b929a0bbb7fe1fd474c6f55eeac7`. Both CircleCI post-merge checks subsequently passed on that exact SHA.
- Created `test/replay-placement-path-fixtures` from the validated merge commit.
- Added a hand-derived two-case replay fixture: I-piece clockwise rotation then lock; and right key-down, immediate movement, DAS repeat at tick 40, then hard drop at tick 41. Explicit expected locked cells are stored in the fixture rather than generated by the test.
- Added a sim-core test that compares canonical replay segmentation and confirmed locked-cell geometry with both fixture cases.
- The rotation case is unobstructed and uses the zero-offset kick candidate. Non-zero SRS kick outcomes and stack/boundary placements are still missing. No finesse cost or optimality metric is introduced.
- The new branch has not yet been validated by CircleCI; exact PR-head checks are pending.
- No browser/UI changes, manual device validation, paid services, GitHub Actions or deployment. Repository remains private; CircleCI only.


## 2026-12-20 — PR #107 post-merge verified; ARR replay fixture added

- PR #107 was squash-merged at `257d9ce4153ff100c0344c71acbd2541f86d5774`. CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e` both passed on the exact merge SHA.
- Started `test/replay-arr-placement-path` from that validated merge commit.
- Added a third independently hand-derived replay placement case for the first ARR repeat: right key-down on tick 0, DAS at tick 40, ARR at tick 48, hard drop at tick 49, expected horizontal I cells x=6..9 on row 39.
- The existing fixture-driven sim-core test consumes all cases; no test result is claimed until CircleCI validates this branch.
- Non-zero SRS kick, stack/boundary observed paths and HOLD/reference parity remain outstanding. No finesse score, UI, backend, paid service or deployment was added.
- Constraints unchanged: private repository; CircleCI only; GitHub Actions allowance exhausted; no paid spend/overages; no deployment without explicit approval; preserve original media.


## 2026-12-20 — PR #108 merged and post-merge validated

- Re-polled PR #108 exact head `8ed4deac253c43e54b5e4cbadc565563e4a55806`: CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e` both passed.
- Confirmed PR #108 was squash-merged at `e8582c43843a298121e4aef74ef69fe6f6d21c46`; no review submissions or review threads were returned.
- Independently verified both CircleCI checks passed on the exact merge SHA.
- The replay fixture now reaches x=6 using immediate right movement at tick 0, DAS at tick 40 and ARR at tick 48, then hard-drops on tick 49. Expected locked cells are x=6..9 on row 39.
- Reviewed the current roadmap and finesse evidence gate. Next: create independently reviewable replay placements that force non-zero SRS kicks and stack/boundary interactions, then extend HOLD/reference parity. Do not start bounded reference search or publish a finesse grade before those evidence gates pass.
- No UI, backend, score, paid service, GitHub Actions, deployment or media changes. Repository remains private; CircleCI only.


## 2026-12-20 — PR #110 floor-kick replay fixture in progress

- PR #109 merge SHA `6d92544bb19e4a77fd72a2bedf518f1b7043c965` passed both CircleCI checks before this increment began.
- Created `test/replay-floor-kick-path` from that exact validated merge.
- Added a hand-derived I-piece floor-kick replay case: soft-drop steps through tick 240, fourth 0>R SRS candidate at tick 252, same-tick soft-drop movement to origin (4,36), then hard-drop lock at tick 253.
- The test checks both the intermediate piece state and exact locked cells (6,36) through (6,39), alongside the replay segment boundary.
- Stack-obstructed kick paths and HOLD/reference parity remain open. No finesse score, reference search, UI, backend, paid service or deployment is introduced. CircleCI validation is required before merge.



## 2026-12-20 — stack-obstructed replay kick fixture PR #111

- Confirmed both CircleCI checks passed on PR #110 merge SHA `294b3eba02bc3e4d71007ba4f0fa4fa27c602cbe`.
- Started `test/replay-stack-kick-path` from that exact validated merge.
- Added a seed-A I/O/Z replay: I hard-drops to row 39; O moves left and locks on rows 37–38; Z soft-drops to origin (3,35).
- The Z clockwise rotation is independently derived to reject candidate 0 at (4,37), reject candidate 1 at (3,37), and accept candidate 2 at origin (2,34). Hard drop locks (4,34), (3,35), (4,35), (3,36).
- Added fixture assertions for both blockers, candidate-2 clearance, intermediate rotation state, per-piece start board and exact lock cells.
- This is a single stack-obstructed non-zero-kick path. HOLD/reference parity and the full reference-search evidence matrix remain open. No production simulation, UI, backend, finesse score, paid service or deployment changed.


## 2026-12-20 — PR #111 generic replay fixture test correction

- CircleCI exposed a test-scope issue: the generic single-piece rotation/DAS test iterated over the newly added three-piece I/O/Z stack-kick replay and incorrectly expected exactly one placement segment.
- The dedicated stack-obstructed kick test correctly passed, including the three lifecycle segments and Z placement assertions.
- Narrowed the generic test to fixture cases without a `rotation_tick` (the single-piece rotation/DAS cases); floor-kick and stack-kick cases remain covered by their dedicated tests.
- Awaiting exact-head CircleCI test and browser-E2E validation; PR #111 remains unmerged.

## 2026-12-20 — HOLD-replacement replay placement fixture in progress

- Confirmed both post-merge CircleCI checks passed on PR #111 merge SHA `d3b85f448d773b92f2a20ca6d44b5eceead7b713`.
- Started `test/replay-hold-placement-path` from that validated merge commit.
- Added a hand-derived seed-A replay: HOLD stores the initial I piece on tick 0 and replaces it with the queued O at spawn origin (4,18); hard drop on tick 1 locks O at columns 4–5, rows 38–39.
- Added a dedicated sim-core test that checks the initial I segment ends as held, the O placement segment starts at the HOLD event sequence with an empty board, and the confirmed lock cells/events match the independent fixture. It also asserts the held piece is I.
- The fixture and test are authored; no local execution is claimed. Exact PR-head CircleCI validation is required before merge.
- Next: inspect the HOLD replacement path for occupied-hold swap and input/timing continuity cases. Do not introduce a finesse cost, reference optimum or grade before the evidence matrix and cost/search contract are complete.
- No production simulation, UI, backend, paid service, GitHub Actions, deployment or media assets changed. CircleCI only; repository remains private.


## 2026-12-20 — PR #112 post-merge validation and occupied-HOLD increment

- Re-polled PR #112 head `7b7d203ea726f51b7c4be97273bd77dd3673af4b`: CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e` both passed.
- Squash-merged PR #112 at `4d3338387740f390b6423b7d9f6ed63bedc94ed7`; both post-merge CircleCI checks passed on that exact SHA.
- Reviewed the roadmap, research register, replay contract, task backlog and finesse evidence gate. Next evidence increment is occupied-HOLD observed placement; existing simulation tests already cover DAS and soft-drop timing behaviour across HOLD.
- Started `test/replay-occupied-hold-continuity` from the validated merge. Added an I/O/Z/I occupied-HOLD replay fixture and a dedicated test for four lifecycle segments, the second replacement boundary, its occupied starting board and exact lock geometry.
- No local test execution is claimed; exact PR-head and post-merge CircleCI checks remain required. No production simulation, UI, backend, paid service, GitHub Actions, deployment or media changes.


## 2026-12-20 — occupied-HOLD ARR continuity replay increment

- Re-polled PR #113 merge SHA `23f98d6a479f8debf546f0816233c83d70a48e86`: CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e` both passed on that exact SHA.
- Reviewed the roadmap, research register, replay event contract, task backlog and finesse evidence gate before selecting the next increment.
- Started `test/replay-hold-arr-continuity` from the validated merge SHA.
- Added a seed-A replay with left held from tick 0: immediate movement and DAS occur before HOLD at tick 44; O locks on tick 45; occupied HOLD restores I on tick 46; ARR remains due on tick 48 and moves I to x=2; hard drop on tick 49 locks the replacement above the O stack.
- Added fixture assertions for the four piece lifecycle segments, both HOLD boundaries, replacement starting board, post-ARR active-piece state and exact locked cells.
- Exact-head CircleCI validation remains pending. No local test execution is claimed. No production simulation, UI, backend, paid service, GitHub Actions, deployment or media assets changed.


## 2026-12-20 — PR #114 close-out and opposite-direction fallback increment

- Re-polled PR #114 exact head `eff90b799ec16f42b95f1e54002fcc84b2788e81`: CircleCI `test` and `browser-e2e` both passed. PR #114 was merged at `4fc44d25a6281620f83ff352db71d72ec9243bed`; both post-merge checks passed on that exact SHA.
- Re-read `docs/ROADMAP.md`, `docs/TASKS.md`, `docs/RESEARCH_REGISTER.md`, `docs/REPLAY_EVENT_CONTRACT_V0_1.md` and `docs/FINESSE_EVIDENCE_MODEL.md`.
- Started `test/replay-opposite-direction-fallback-hold` from the validated merge commit.
- Added an independent replay where left remains held while right is the active direction across empty and occupied HOLD; releasing right on tick 47 starts fresh left DAS for tick 87, moves the restored I to x=2, and hard drop on tick 88 confirms its lock above O.
- Added fixture and replay-segmentation assertions plus updates to the task, project-state, session and finesse evidence documents.
- Exact PR-head CircleCI validation remains outstanding. No local test execution is claimed; no production simulation, UI, backend, paid service, GitHub Actions, deployment or media assets changed.


## 2026-12-20 — PR #115 merged and post-merge validation complete

- Re-polled PR #115 merge SHA `c15fb064119d8bbe73c316ad6dd7f3907e045717`: CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e` both passed on that exact commit.
- PR #115 is fully merged and validated; the branch was based on the validated PR #114 merge and the PR-head checks had also both passed before merge.
- The new independent I/O/Z/I replay covers opposite-direction priority and release fallback across empty- and occupied-HOLD transitions. Releasing right on tick 47 falls back to held left, starts fresh DAS due on tick 87, moves the restored I to x=2, and hard-drops it on tick 88. Fixture assertions cover held state, repeat deadline, four piece lifecycle segments, occupied starting board and exact lock geometry.
- Re-read the roadmap, task backlog, research register, replay contract and finesse evidence model. Next evidence increment: inspect and cover soft-drop combined with horizontal fallback and lock-delay interactions. Continue to defer bounded reference search and finesse grading until mechanics coverage, cost and completeness requirements are accepted.
- No production simulation, UI, backend, paid service, deployment, GitHub Actions or original media changed. CircleCI only; no paid spend/overages. No local test execution is claimed; validation evidence is from the exact PR-head and merge-SHA CircleCI checks.


## 2026-12-20 — combined soft-drop and blocked-fallback replay increment

- Confirmed PR #116 merge SHA `eafe6ac0e19cd53a537e5e5134b511113a3f33ad` passed both CircleCI checks: `ci/circleci: test` and `ci/circleci: browser-e2e`.
- Re-read the project task backlog, roadmap, research register, replay event contract and finesse evidence model before selecting the next observed/reference parity gap.
- Started `test/replay-soft-drop-fallback-lock` from the validated PR #116 merge.
- Extended the occupied-HOLD I/O/Z/I replay: soft drop is held from tick 0 through the empty-HOLD replacement, O lock and occupied-HOLD swap. The restored I reaches row 37 on tick 286 but is not yet grounded; it can descend once more at the right wall.
- Releasing right on tick 286 falls back to held left with a fresh DAS deadline at tick 326. The tick-326 repeat is blocked by the wall and O stack, is consumed without movement or a lock-delay reset, and leaves grounded elapsed time at 28 ticks (ground contact began on tick 298). Hard drop on tick 327 confirms the lock cells at columns 6–9, row 39.
- Updated the independent replay fixture and dedicated replay-segmentation test. No production simulation code changed. The expected intermediate states and lock cells are authored in the fixture.
- The first PR-head test run failed because the original expected x-position was incorrect. The fixture and assertions have been corrected; exact-head CircleCI revalidation is pending. No local tests are claimed. No UI, backend, paid service, deployment, GitHub Actions or original media changed; CircleCI only.


## 2026-12-20 — correction to combined soft-drop/fallback replay

- Reviewed the PR #117 CircleCI failure supplied in the conversation. The dedicated replay test expected the restored I at x=3, but the actual canonical replay had moved it to x=6 against the right wall before the grounded checkpoint.
- Corrected the independently authored fixture and assertions: releasing right falls back to left, but the due tick-326 repeat is blocked by both the wall and the O stack. The repeat is consumed without movement or a lock-delay reset; grounded elapsed time reaches 28 ticks by the end of tick 326 (ground contact begins on tick 298). Hard drop at tick 327 confirms cells at columns 6–9, row 39.
- Reclassified this case as blocked-fallback lock-timing evidence, not a successful grounded lock-reset case. No production simulation changes. Updated PR #117 docs and test only. CircleCI revalidation is pending; no local test execution is claimed.


## 2026-12-20 — PR #117 validated; grounded reset-cap replay started

- Re-polled exact PR #117 merge SHA `87e2776bd9da30c8c2c1353d96981553e8d39a1f`: CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e` both passed.
- Re-read the roadmap, task backlog, replay event contract and finesse evidence model before selecting the next evidence increment.
- Started `test/replay-grounded-lock-reset-cap` from the validated merge SHA.
- Added a hand-derived seed-A replay path: soft drop reaches grounded contact on tick 252; 16 successful horizontal movements follow. Movements 1–15 consume the allowed lock resets; movement 16 succeeds without another reset and advances grounded elapsed time to one tick. Hard drop on tick 269 confirms the final I lock at columns 3–6, row 39.
- Added independent fixture expectations and a dedicated replay test for grounded state, reset counts, timer behaviour and exact locked cells. No production simulation code changed.
- Exact-head CircleCI validation remains pending. No local test execution is claimed; no deployment or paid services. CircleCI only; original media preserved.


## 2026-12-20 — PR #129 validated; replay security threat model started

- Re-polled exact main/PR #129 merge SHA `995814e9236a113797b5c1ee1fb7b3ce26d57172`: CircleCI `ci/circleci: test` and `ci/circleci: browser-e2e` both passed.
- Re-read the roadmap, task backlog, replay event contract, ADR-0003 and replay executor before selecting the next work package.
- Created `docs/replay-security-threat-model` from that validated main commit.
- Added `docs/REPLAY_SECURITY_THREAT_MODEL.md`, a draft threat model for local replay import/export and the future authoritative online replay/score boundary. It covers forged results, version/build allow-lists, bounded execution, idempotency, object-level authorisation, privacy defaults, safe rendering, sharing, review/appeal, retention/deletion and ranked-launch release gates.
- Updated UT-008 to In progress and recorded the work in the task backlog.
- This is a design/control baseline only: no backend, accounts, replay storage, signatures, ranked submissions, leaderboard or deployment were implemented. No paid service, GitHub Actions or media assets changed. Exact-head CircleCI validation is required before merge.


---

## 2026-12-20 — Local replay resource-boundary hardening

**Base:** `7179d1b6feb573e54edc7bbcb588f93895d54816`  
**Branch:** `security/bounded-replay-metadata`

### Work completed
- Added an executor ceiling of 100,000 canonical events. The event array is rejected before per-event validation or simulation when it exceeds the limit.
- Added strict display-only metadata validation: JSON-compatible values only, maximum nesting depth four, maximum 512 values and maximum 16 KiB UTF-8 encoded size. Cycles, non-finite numbers, unsupported value types and non-plain objects are rejected.
- Added negative tests for oversized event arrays, metadata depth/size/value-count overflow, cycles and non-JSON numbers, plus a valid metadata case.
- Updated the replay contract and security threat model with the implemented local limits. Clarified that online ingress, concurrency, rate, duration and storage quotas remain separate future server requirements.
- Reconciled the current-state headers in `PROJECT_STATE.md` and `TASKS.md` to identify PR #130 as merged and validated. Historical checkpoint notes remain preserved.

### Validation
- No local test execution is claimed. CircleCI `test` and `browser-e2e` must pass on the exact PR head and then separately on the merge SHA.
- Static review only at this point. No replay schema version, simulation behaviour, UI, backend, deployment, paid service or media asset changed.

### Next actions
1. Review the exact diff and type/runtime compatibility of the metadata validator.
2. Wait for both required CircleCI jobs on the PR head before merging.
3. Verify both jobs again on the exact merge commit.
4. Keep the online ranked-submission release gates unchanged.


---

## 2026-12-20 — PR #131 validated; mechanics conformance audit started

- PR #131 was squash-merged at `489c3db199ee8108284c5360cca855449577fd46`.
- Both post-merge CircleCI checks passed on that exact merge SHA: `ci/circleci: test` and `ci/circleci: browser-e2e`.
- Reviewed the active task backlog, roadmap, research register, replay contract, finesse evidence model and current sim-core test inventory.
- Confirmed the project has strong selected unit, simulation and replay evidence, but no complete mechanics/input-timing matrix. In particular, SRS kick outcomes, lock-delay interaction combinations, same-tick event permutations, cross-runtime parity and actual iPhone input/performance remain incomplete.
- Created `docs/MECHANICS_CONFORMANCE_MATRIX.md` to distinguish unit, simulation, replay, independent golden and complete-matrix evidence. It records existing evidence by test suite and defines the required dimensions and acceptance gates.
- Linked the matrix from UT-002/UT-003 task status. No gameplay code or ruleset values changed in this audit increment.
- Current branch: `test/mechanics-conformance-matrix`, based on the validated PR #131 merge.
- Next: turn the matrix into stable machine-readable case IDs and close the highest-risk missing interaction coverage. Add independent complete-run and top-out replay goldens; do not derive expected values from the executor.
- Reference search/finesse grading remains blocked on matrix completion, an approved explicit input-cost model and a search-completeness contract. No deployment, paid service, GitHub Actions, backend or original media changes.


---

## 2026-12-20 — Simulation-level SRS lock-boundary coverage

**Base:** `4d63b4ff4eed8992847f3b78bf032a5e443d24c8` (PR #133 post-merge CircleCI checks passed)  
**Branch:** `test/simulation-lock-rotation-boundaries`

### Audit findings
- Re-read the mechanics case inventory, conformance matrix, SRS unit fixtures, simulation tick orchestrator, lock-delay helpers and existing replay integration tests.
- Confirmed the existing grounded-rotation simulation test only exercises a non-boundary reset. The reset-cap and failed-rotation expiry cases were only represented by isolated lock-delay helper coverage.
- Canonical replay fixtures begin from seeded runs; these two boundary states are more directly and transparently tested through prepared canonical simulation states rather than pretending they are seed-reachable replay fixtures.

### Work added
- Added a simulation-tick test where a grounded T rotation at elapsed tick 119 consumes reset 15, leaves the timer at zero for the action tick, and advances to one on the following tick.
- Added a simulation-tick test with every SRS candidate obstructed. The failed rotation leaves the orientation unchanged; elapsed tick 119 advances to 120, locks the original piece and proceeds to the next spawn without a line clear or top-out.
- Added stable evidence IDs to `MECHANICS_CASE_INVENTORY_V0_1.json` and updated the conformance matrix. These are selected S-level cases, not a complete lock-delay matrix.

### Validation and limits
- No local test execution is claimed. CircleCI `test` and `browser-e2e` must pass on the exact PR head and separately on the merge SHA.
- No production simulation behaviour, ruleset timing, replay schema, UI, backend, deployment, paid service, GitHub Actions or original media changed.
- Reference search/finesse grading remains blocked on full mechanics parity, the approved input-cost model and the search-completeness contract.


---

## 2026-12-20 — Same-tick HOLD, rotation and hard-drop simulation coverage

**Base:** `0e0615486c0ec15fab10c654d8f4cd6fd272de99` (PR #134 post-merge CircleCI checks passed)  
**Branch:** `test/same-tick-hold-rotate-drop`

- Audited the existing ADR-0005 same-tick fixture runner and machine-readable mechanics inventory. Existing cases covered HOLD followed by rotation, and HOLD followed by hard drop, but not the triple sequence in one tick.
- Added a simulation integration test for ordered HOLD → clockwise rotation → hard drop. It checks that HOLD draws the replacement T, rotation applies to that replacement, the rotated piece is what locks, the outgoing J is held, the next S piece spawns, queue order advances correctly, HOLD becomes available again, and the tick count is exact.
- Updated the inventory from a complete gap to selected S-level coverage. Reverse orderings and replay-level pairwise/triple cases, plus held-control continuity, remain explicit gaps.
- No production simulation or ruleset behaviour changed. No local test execution is claimed; CircleCI test and browser E2E are required on exact PR head and merge SHA.
- Reference search/finesse grading remains blocked on full mechanics parity, approved input-cost model and search-completeness contract.


---

## 2026-12-20 — Independent oracle correction for HOLD/rotation/drop

- Confirmed PR #135 merge SHA `c8040c92eda8aeb0998b704ed0ed178730898537` passed both post-merge CircleCI checks.
- Reviewed the newly added HOLD → clockwise rotation → hard-drop test and found its expected board was calculated using the same production rotation and hard-drop helpers as the simulation. This was not an independent expected-result oracle.
- Replaced that self-derived expectation with literal independently specified T-piece locked coordinates: [4,37], [4,38], [5,38], [4,39]. The test still executes the complete canonical simulation tick and asserts held piece, queue, next spawn, lock count and elapsed tick.
- Updated the machine-readable inventory baseline to the validated PR #135 merge and documented the stronger expected-cell assertion.
- Test-only and documentation changes; no production mechanics changed. CI remains required on exact PR head and merge SHA.


---

## 2026-12-20 — Same-tick HOLD / hard-drop replay ordering

**Base:** `7cbd6e667ed21ad991fda9bd47100bd924a5c5c9` (PR #136 post-merge CircleCI test and browser E2E checks passed).

- Added paired canonical replay cases for HOLD → hard drop and hard drop → HOLD on the same tick.
- With seed A, the first ordering holds the initial I, draws O and locks O; the reverse ordering locks I and ignores the later HOLD because hard drop has established the event cutoff.
- Both paths assert exact literal locked-cell coordinates, held-piece state, lock count and next spawned piece.
- Added stable R-level evidence to the mechanics case inventory and recorded remaining reverse-rotation and held-control gaps.
- Test and documentation changes only; no production simulation, replay schema, UI or ruleset behaviour changed.
- CircleCI test and browser E2E are required on the exact PR head and merge SHA. No local test execution is claimed.
- Reference search/finesse grading remains blocked on full mechanics parity, approved input-cost model and search-completeness contract.


---

## 2026-12-20 — PR #137 post-merge validation and baseline reconciliation

- Confirmed PR #137 head `c5f573137ad05ca09359c65d400bd4d7a1b275ed` passed CircleCI `test` and `browser-e2e`.
- Squash-merged PR #137 to `main` at `d129148b60d5b81fc378fa8225900f95f0ba7fd0`.
- Confirmed both CircleCI `test` and `browser-e2e` passed on that exact merge SHA.
- Reconciled the mechanics conformance matrix, machine-readable case inventory, task log and current project-state header to the validated merge.
- PR #137 adds selected replay-level same-tick HOLD/hard-drop ordering evidence only. Reverse rotation combinations and held horizontal/soft-drop continuity remain gaps.
- No production mechanics, replay schema, UI, backend, deployment, paid service or original media changed.
- Reference search/finesse grading remains gated on full mechanics parity, an approved input-cost model and a search-completeness contract.


---

## 2026-12-20 — Same-tick rotation / hard-drop replay ordering

- Added paired canonical replay cases for clockwise rotation then hard drop, and hard drop then clockwise rotation, at tick zero.
- Expected final mino coordinates are literal, independent assertions: vertical I `[[5,36],[5,37],[5,38],[5,39]]`; horizontal I `[[3,39],[4,39],[5,39],[6,39]]`.
- Both cases assert one lock and the following O spawn.
- Updated the machine-readable mechanics case inventory, conformance matrix, project-state note and task log.
- No production mechanics, replay schema, UI, backend, deployment, paid service or original media changed.
- CI validation is required on exact PR head and merge SHA; no local test run is claimed.


---

## 2026-12-20 — Same-tick HOLD / rotation replay ordering

- Added paired canonical replay cases for HOLD → clockwise rotation and clockwise rotation → HOLD.
- Used a seed with an independently checked first bag beginning L,T. HOLD → rotation leaves replacement T at orientation 1; rotation → HOLD leaves replacement T at orientation 0.
- Asserted held-piece type, queue state and elapsed tick through the canonical replay executor.
- Updated the machine-readable mechanics inventory, conformance matrix, task backlog and current project-state summary.
- No production mechanics, replay schema, UI, backend, deployment, paid service or original media changed.
- Exact PR-head and merge-SHA CircleCI test and browser-e2e checks are required; no local test execution is claimed.


---

## 2026-12-20 — Same-tick fixture execution status correction

**Base:** `ae97a38981293d56f6a1f1d4f7434a80d65e510b`  
**Branch:** `docs/correct-same-tick-fixture-status`

- Confirmed that `packages/sim-core/test/simulation.test.ts` loads all six hand-authored ADR-0005 scenarios and exercises them through the canonical `advanceSimulationTick` function, checking each scenario's expected state.
- Corrected `validation_status` in the fixture, the stale statement in the replay event contract, and the task backlog's historical/current status wording.
- Updated the project-state summary, conformance matrix and mechanics inventory baseline to PR #140's validated merge.
- Classified the fixture coverage as selected S-level simulation integration evidence, not R-level replay coverage or a complete event-order matrix.
- Documentation and fixture metadata only; no gameplay mechanics, replay schema, UI, backend, deployment, paid service or original media changed.
- No local test run is claimed; exact PR-head and post-merge CircleCI checks are required.


---

## 2026-12-20 — Future solo game modes documented

**Base:** `a70feb1a8985cf03e3bc1fc96d7e557aba8a4209`  
**Branch:** `docs/future-solo-game-modes`

- Confirmed PR #141's post-merge CircleCI `test` and `browser-e2e` checks both passed on the exact merge SHA.
- Added `docs/GAME_MODES_PLAN.md` to record candidate solo formats beyond the initial 40-line Sprint: Sprint variants, Marathon/Endless, Ultra/Time Attack, Blitz, Dig/Downstack, Survival, combo/score challenges and an original Zone-inspired solo challenge.
- Clarified that Zone/battle-like ideas can be explored as solo experiences without adding live PvP, matchmaking or multiplayer infrastructure.
- Added deferred task UT-010 and linked the plan from the Stage 3 roadmap and current project-state summary.
- This is product planning only. No gameplay code, ruleset, UI, replay schema, backend, deployment, paid service or original media changed.
- No mode has been authorised for immediate implementation; the first playable Sprint experience and its validation remain the priority.


---

## 2026-12-20 — Game mode research correction

- Responded to the owner's request to research actual Tetris game modes rather than speculate.
- Reviewed the official Tetris Effect: Connected beginner's guide and official game overview, plus the official Tetris Company/SEGA Puyo Puyo Tetris 2 product page and SEGA's mode overview.
- Replaced generic/speculative entries (Blitz, generic Survival, generic Dig, unverified 20/100-line Sprint variants) with documented solo examples: Journey, Marathon, Ultra, Sprint, Master, Chill Marathon, Quick Play, Playlists, All Clear, Combo, Target, Countdown, Purify and Mystery.
- Clarified that Zone is a mechanic used in solo Journey as well as in multiplayer modes; Zone Battle is the separate one-on-one mode. Connected is a co-operative team format and remains out of scope.
- Distinguished Puyo Puyo Tetris 2 battle rulesets from dedicated solo challenges, even though SEGA documents solo-against-AI availability.
- Reprioritised the shortlist around Marathon, Ultra, All Clear, Target, Purify and Combo, with advanced/content-heavy modes later.
- Documentation only. No gameplay code, ruleset, UI, replay schema, backend, deployment, paid service or original media changed.
- PR #142 remains subject to exact-head CircleCI validation; this correction updates its branch and restarts validation.


---

## 2026-12-20 — Bot-opponent game mode research

**Base:** `2a6a71b42e9b649efc1293500b0cc7d1cf569a72`  
**Branch:** `docs/bot-opponent-mode-research`

- Confirmed PR #142 merged and both CircleCI checks passed on its exact merge SHA.
- Researched official Tetris Effect: Connected descriptions and support FAQ, SEGA's Puyo Puyo Tetris 2 rulesets and Solo Arcade CPU modes, and the official Tetris 99 CPU Battle description.
- Documented verified examples: Zone Battle, Score Attack, Classic Score Attack, Connected, six Puyo Puyo Tetris 2 battle rulesets, CPU Battle, Endurance and Tetris 99's 98-bot CPU Battle.
- Distinguished local bot matches from live human multiplayer and did not imply that Connected's co-op format is already a suitable solo mode.
- Proposed a staged UTetris direction: deterministic bot harness, Score Attack versus one bot, basic Versus/Garbage Battle, an original Zone-style ruleset, then Endurance/multi-bot and distant battle-royale experiments.
- Added `docs/BOT_OPPONENT_MODES_PLAN.md`, UT-011, and roadmap/project-state cross-references. This is research and planning only; no gameplay code, UI, replay schema, backend, deployment, paid service or original media changed.
- Exact PR-head and post-merge CircleCI validation required.


---

## 2026-12-20 — Replay-level lock-delay ledge departure and re-grounding

**Base:** `2f39154d89002b3d68695e12e62b17d8fe2a5abb` (PR #144 post-merge CircleCI `test` and `browser-e2e` checks passed).  
**Branch:** `test/replay-lock-ledge-reground` (final PR head `7b0f9b92a391fc4d5e1d59e854e9dc765d27eb70`).

- Added a canonical replay path using seed A: hard-drop the initial I to form a ledge, land the following O on it, then move the O beyond the ledge edge.
- Asserted that the lock timer becomes null while airborne and remains suspended through an airborne interval.
- Soft-dropped the O onto the floor and asserted the first re-grounded tick starts a fresh timer at zero; it remains active at 119 subsequent grounded ticks and locks on the 120th.
- Asserted the exact final locked-cell coordinates for both pieces.
- Updated the mechanics evidence matrix and machine-readable case inventory. This is selected R-level evidence, not a complete lock-delay interaction matrix.
- No production simulation code or ruleset values changed. Exact PR-head and post-merge CircleCI `test` and `browser-e2e` checks are required; no local test execution is claimed.
- No deployment, paid service, GitHub Actions or original media changes.


---

## 2026-12-20 — PR #145 merged and post-merge validation completed

**Main merge:** `1e88e00ea8c5cc4b10cf0af4b7988634b677e883`  
**PR head:** `7b0f9b92a391fc4d5e1d59e854e9dc765d27eb70`  
**PR:** [#145](https://github.com/sixtoast/UTetris/pull/145)

- Confirmed both CircleCI checks passed on the exact merge commit: `ci/circleci: test` and `ci/circleci: browser-e2e`.
- Reconciled the current-state checkpoint, task status, conformance matrix baseline and machine-readable inventory baseline with the merged code.
- The ledge departure/re-grounding scenario remains selected R-level evidence only; the broader lock-delay interaction cross-product and mechanics matrix remain incomplete.
- Documentation-only follow-up. No simulation rules, production code, deployment, paid service or original media changed.


---

## 2026-12-20 — Replay-level failed movement at lock expiry

**Base:** `7af55a25994f60e4e809302ce0b09554002fd206` (PR #155 merge; post-merge CircleCI test passed and browser-e2e was pending at branch creation).  
**Branch:** `test/replay-failed-move-lock-expiry-current`.

- Ported the focused failed-movement/lock-expiry replay case onto the current main commit because the earlier PR branch had diverged from main.
- The replay moves the seed-A horizontal I to the left wall, confirms 119 elapsed grounded ticks, attempts a blocked left movement, and asserts lock on the 120th tick with literal final cells.
- Updated the machine-readable mechanics inventory, conformance matrix and task record. This remains selected R-level evidence, not completion of the lock-delay interaction matrix.
- Test and documentation changes only; no production simulation behaviour or ruleset values changed.
- Exact PR-head and post-merge CircleCI `test` and `browser-e2e` checks are required. No local test execution is claimed.
- No deployment, paid service, GitHub Actions or original media changes.


---

## 2026-12-20 — Automatic analysis for live Sprint results

**Base:** `62f9184266b5145829c8df61f2b41f02d39e744e` (PR #156 merged; both post-merge CircleCI checks passed).  
**Branch:** `feat/live-run-analysis-feedback`.

- Reused analytics returned by the existing verified live-run replay path and displayed them in the Replay inspector immediately after Sprint completion.
- Added a result-overlay action to jump directly to the analysis section.
- Kept playback controls and replay-backed drills reserved for imported replays; stale imported drill results are cleared when a new run begins.
- Extended the existing live Sprint browser E2E scenario to check analysis visibility, status and navigation.
- No production simulation rules, scoring, replay schema, dependencies, backend, paid services or deployment changed.
- CircleCI validation on the exact PR head and resulting merge SHA remains required. No local test run or physical-device validation is claimed.


### CI follow-up — PR #157

- Exact PR head `466aeb300afae3b353062c9a729d21d072f12890`: CircleCI `test` passed; `browser-e2e` failed.
- PR remains open and mergeable but is not approved for merge.
- PR comments contain no failure details. The connected repository tools expose the status and CircleCI job URL but not the CircleCI job log. No speculative code change or rerun was made; obtain the failed Playwright output, fix the demonstrated cause, then require both checks to pass on the updated exact head.


### PR #157 validation update — 2026-12-20

- Re-fetched PR #157 and reviewed the complete current diff across the Sprint UI, stylesheet, E2E flow and project records.
- Added explicit `[hidden]` CSS handling for replay elements with authored display styles; this ensures playback controls, scrubber and final-board wrapper remain hidden during live-run analysis.
- Confirmed CircleCI `test` and `browser-e2e` both pass on exact PR head `cb762a7454a7ea725abc1b0cf329bb6bda135741`.
- PR remains open and mergeable. Merge is the next step; both checks must be verified again on the resulting main commit.
- No local test run, physical-device test or deployment is claimed.


---

## 2026-12-20 — Live Sprint line-clear coaching

**Base:** `09069ac919ba014439924f7ff4f9c0868b46c5f4` (PR #157 merged; CircleCI `test` and `browser-e2e` passed on the exact merge SHA).  
**Branch:** `feat/live-sprint-line-clear-coaching`.  
**PR:** [#158](https://github.com/sixtoast/UTetris/pull/158).

- Audited the existing replay analytics and drill pipeline. Live runs already displayed verified metrics but left the line-clear drill hidden; imported replays exposed the full drill set.
- Reused the existing `inspectReplayLineClears` analysis on the verified live Sprint replay and surfaced the first placement where a piece lock increased the cleared-line total.
- The drill feedback is based on the canonical replay state transition, not the presence of an input event. The live result still exposes only this one targeted insight; imported replay playback and the full drill set are unchanged.
- Extended the existing seeded 40-line Sprint Chromium scenario to assert the live line-clear drill passes and includes replay-backed feedback.
- One additional bounded replay inspection pass is performed after verification. No simulation rules, scoring, replay schema, persistence, backend, dependencies, paid services or deployment changed.
- CircleCI `test` and `browser-e2e` on the exact PR head and resulting merge SHA remain required. No local test run, manual browser acceptance, physical iPhone test or new deployment is claimed.

### Deployment checkpoint

- PR #157 merge commit `09069ac919ba014439924f7ff4f9c0868b46c5f4` is deployed to the Vercel Hobby project as READY at https://utetris.vercel.app.
- Build completed successfully; Vercel runtime scan reported no errors in the selected one-hour window.
- The available browser access did not complete a live user-journey check. No physical iPhone/mobile Safari/touch test has been performed. Treat this as an early public preview, not production readiness.


---

## 2026-12-20 — First-run keyboard guidance and mobile control readability

- PR #163 merged at `77f70dc8234eeefbe44cf09af61e2153503c5563`: HOLD and DROP labels increased to 12px while preserving 44px minimum touch targets. CircleCI `test` and `browser-e2e` both passed on the exact merge commit.
- PR #164 merged at `debbeced369aadbcae11afa84e291bd266722e88`: initial Sprint overlay now teaches the actual keyboard mappings before the player starts. Arrows move, Down soft-drops, Z counter-clockwise rotates, X clockwise rotates, Space hard-drops and C holds. Enter-to-begin hint remains.
- The existing Sprint Foundations first-run E2E now asserts each mapping and the Enter hint. CircleCI `test` and `browser-e2e` both passed on exact PR head `4b0d6bcf94c7b43453f7e24a47d0679963d77b7d`. The post-merge combined-status query returned an empty status list; do not infer post-merge CircleCI success from that response.
- Vercel production deployment for exact merge commit `debbeced369aadbcae11afa84e291bd266722e88` is READY at https://utetris.vercel.app.
- No simulation rules, scoring, replay schema, persistence, backend, dependencies or paid services changed. No manual deployed-site play-through or physical iPhone validation is claimed.
- Next product priority: validate the complete Sprint player journey and address the highest-impact usability issue found, rather than adding more standalone coaching panels.


---

## 2026-12-23 — Deterministic 100L Cheese Race merged

**Main merge:** `4455beb4bea3840b34a6e9685b58d80f18137ce9`  
**PR:** [#257](https://github.com/sixtoast/UTetris/pull/257)

- Merged the deterministic 100L Cheese Race: bounded 10×40 board, seeded queued garbage refill, original-garbage provenance, progress tracking and versioned replay support. 10L remains the default; 18L remains available.
- CircleCI unit tests passed on the exact merge commit. Browser E2E remained pending when this entry was written; do not describe the complete post-merge CI suite as green until that result is confirmed.
- Vercel check was blocked by the free daily deployment rate limit; no Vercel deployment is claimed.
- Cloudflare Pages was still configured for automatic production deployment on pushes to main. The merge therefore triggered a successful Cloudflare production build/deployment at https://80182934.utetris.pages.dev. This was unintended and contrary to the project's explicit deployment-approval constraint. Production auto-deploy has now been disabled through the Pages project source settings; preview deployments remain enabled. The setting was re-fetched and verified. No rollback was performed.
- Updated README, roadmap and project-state checkpoint to record the merge, exact validation state and deployment controls.
- Manual desktop journey and physical iPhone/mobile Safari validation remain outstanding. No physical-device acceptance or production-readiness claim is made.
- No paid services were added. No gameplay changes were made in this documentation follow-up.


---

## 2026-12-23 — Final 100L post-merge CI and documentation checkpoint

**Main merge:** `4455beb4bea3840b34a6e9685b58d80f18137ce9` (PR #257).  
**Documentation follow-up:** PR [#258](https://github.com/sixtoast/UTetris/pull/258).

- Confirmed CircleCI `test` and `browser-e2e` both passed on the exact PR #257 merge commit.
- Confirmed both checks also passed on PR #258's earlier head `9b4e4f346d9ba7543d2ecd2b09a828a26fc37a54`. Subsequent README-only commits changed the PR head, so the new exact head still requires both checks before merge.
- Vercel remains blocked by its free daily deployment rate limit. This is not a CircleCI failure.
- Cloudflare Pages production auto-deploy remains disabled; preview deployments remain enabled. The documentation branch has built as a preview only. No rollback or production deployment was performed during this follow-up.
- Manual desktop gameplay and physical iPhone/mobile Safari validation remain outstanding. No production-readiness or physical-device acceptance is claimed.
- Corrected the project-state and roadmap checkpoint so neither describes the already-passed mainline browser E2E as pending.


---

## 2026-12-24 — Retain downstack key moments in long replay lists

**Repository:** `sixtoast/Utetris-clean`  
**Branch:** `feat/downstack-position-first-attempt-evidence`  
**Base:** `d76214eb3101488c510aa89f8a7f3b764cae48ba`

- Fixed a mismatch between the independently sampled Cheese downstack evidence ticks and the 200-entry replay move list: required evidence ticks are now retained in the move list, with remaining slots sampled across the run.
- Preserved chronological order, original move numbers and the 200-entry DOM bound.
- Added a 401-placement unit test that asserts all required evidence ticks remain selectable.
- No simulation rules, replay format, scoring, profiles, paid services or deployment changed.
- No local or CI tests were run. Exact-head validation remains blocked by CI quota exhaustion; no merge is claimed.


---

## 2026-12-24 — Progressive evidence-based replay retry hints

**Repository:** `sixtoast/Utetris-clean`  
**Branch:** `feat/downstack-position-first-attempt-evidence`  
**Base:** `4e78a3b1f21b697486230b66bab99687316e7e7e`  
**PR:** #10 (existing; no new branch/PR)

- Replaced generic replay-retry hint copy with three progressively specific hints generated from the selected replay lock's actual piece type, orientation, x/y landing and line-clear count, plus the retry's starting orientation.
- Kept the final hint explicit that the original replay landing is a comparison reference, not a strategic optimality claim.
- Added a focused unit regression test using a T-piece target at orientation 2, column 5, row 32 and a two-line clear.
- No simulation rules, replay format, scoring, persistence, paid service or deployment changes.
- Validation is pending: GitLab pipeline 3244560216 failed before runner startup with `ci_quota_exceeded`; no test or build job ran. Keep PR #10 open pending exact-head validation.


---

## 2026-12-27 — mobile post-run result actions

**Repository:** `sixtoast/Utetris-clean`  
**Branch:** `fix/mobile-post-run-actions`  
**Base:** `2123f878c3338ef373865c0a97792c380ceb9fc4`

- Inspected `AGENTS.md`, the current project/task records, replay-review specification, live branches and open pull requests. No open PRs existed; reused one focused branch for this mobile UX defect.
- Confirmed that the existing Export Replay action was only in the Replay Inspector below the game, not on the terminal overlay. The mobile layout also only had its compact board-first arrangement while the run-status element was `status-running`.
- Added a result-overlay Export Replay button wired to the existing verified replay download handler. It appears only when the run replay has been successfully captured and is hidden on reset or capture failure.
- Added a mobile terminal layout for Sprint and Cheese, scrolled the result overlay into view without focus stealing the scroll, and made the result card scrollable with nonessential keyboard hints hidden on narrow screens.
- Added Chromium E2E viewport assertions for retry/export visibility on failed Sprint and terminal 100L Cheese.
- Code and E2E changes are committed to the feature branch. Exact-head CI is pending; no local test run, physical iPhone/mobile Safari test, merge or deployment is claimed.
- Confirmed PR #20 merge commit `2123f878c3338ef373865c0a97792c380ceb9fc4` passed post-merge GitHub Actions run [#178](https://github.com/sixtoast/Utetris-clean/actions/runs/52020441301).
- Downstack remains incomplete pending real-player 10L/18L/100L Cheese replay coverage and human review.



---

## 2026-12-27 — defer Cheese replay review until after terminal paint

**Repository:** `sixtoast/Utetris-clean`  
**Branch:** `fix/cheese-terminal-paint-before-review`

- Investigated the reported iPhone Cheese top-out freeze. `finishCheeseRun` synchronously performed replay reconstruction, verification and several coaching inspections in the same task that revealed the result overlay. This could prevent Safari from painting the terminal state before the heavy review work.
- Deferred replay analysis behind a frame boundary and a zero-delay task, with a guard against applying stale analysis after a retry/new run. The result overlay and top-out status are now set before this work begins.
- Added a 390×844 viewport to the terminal 100L Cheese replay E2E journey. Existing assertions cover terminal status, visible result and verified replay/review controls.
- Source changes are committed; exact-head CI is pending. No local tests, physical iPhone test, merge or deployment claimed.


---

## 2026-12-27 — Cheese result retry and export follow-up

**Repository:** `sixtoast/Utetris-clean`  
**Branch:** `fix/cheese-result-actions`  
**Base:** `main` at `dd006bb1f8473f6b833222db610f9745e438f804`

- Owner confirmed the remaining mobile result-screen defect occurs in Cheese: `RUN IT BACK` appears but does nothing, and `EXPORT REPLAY` is absent.
- Added an explicit Cheese terminal flag and made the result action restart the same seeded challenge without passing through the generic active-run confirmation path.
- Split canonical replay reconstruction/verification from optional coaching inspection. The overlay export and Replay Inspector export become available as soon as the replay is verified; a later coaching-inspection error no longer clears the replay or hides its export action.
- Added a 390×844 Playwright journey that taps `RUN IT BACK`, taps the overlay export, checks the downloaded Cheese replay filename, and verifies the next run starts with the result actions hidden.
- Source and test edits are committed on the feature branch. No local tests have run; exact-head CI, review, merge, Cloudflare deployment and physical iPhone validation remain pending. No deployment performed.


---

## 2026-12-27 — Cheese result retry/export merged

**Repository:** `sixtoast/Utetris-clean`  
**PR:** [#23](https://github.com/sixtoast/Utetris-clean/pull/23)  
**Merge commit:** `46a286d805358aea003e7fa7a48a891aaba1b998`

- Owner approved the merge after exact-head CI passed simulation/web-input tests, browser production build and Chromium E2E.
- Squash-merged PR #23 to `main`. The Cheese result action explicitly restarts the same seeded challenge, and verified replay export is made available before optional coaching inspection.
- The 390×844 Playwright journey verified the export download and retry. This is browser validation only; no local test run or physical iPhone test is claimed.
- No production deployment has been performed. Vercel's free daily deployment limit remains blocked; Cloudflare is the preferred fallback, subject to explicit deployment approval.
- Downstack coaching remains incomplete pending real-player Cheese replay coverage and human review. Do not advance to finesse.


---

## 2026-12-27 — Cheese result actions: keep coaching off the critical result path

**Repository:** `sixtoast/Utetris-clean`  
**Branch:** `fix/cheese-result-actions`  
**Base:** `7c7e5074d2c6ac622bc4b5eec4de746d2c201cac`

- The owner confirmed PR #23's live deployment still has both reported failures on iPhone: replay export is absent and RUN IT BACK does nothing, including when opened through the exact deployment URL.
- Re-traced the terminal path. Although the overlay and export button were assigned visible state before coaching, all replay move-review/downstack/placement inspections still ran synchronously in the same task. DOM changes cannot paint and touch events cannot dispatch until that task yields.
- Changed Cheese terminal handling to expose the verified replay, playback summary, export and retry path without running coaching searches. The expensive coaching pass is now opt-in through VIEW RUN ANALYSIS; a new run clears any pending review.
- Changed the focused regression journey to use a Playwright mobile context with `isMobile`, `hasTouch` and actual `tap()` actions for mode selection, run start, export and retry.
- No local tests or build were run. Exact-head CI and physical iPhone Safari verification remain pending. No merge or deployment is claimed.


### Additional reproduction detail — 10L / 18L / 100L

The owner clarified that the result-screen freeze is most persistent on 10L and 100L; 18L eventually updates and exposes the current result UI. Updated PR #24's touchscreen-emulated E2E coverage to run the export/retry journey independently for all three Cheese lengths. This is diagnostic coverage, not a claim of device validation.


---

## 2026-12-27 — Correct Cheese mobile terminal assertion

**Repository:** `sixtoast/Utetris-clean`  
**Branch:** `fix/cheese-result-actions`  
**PR:** [#24](https://github.com/sixtoast/Utetris-clean/pull/24)  
**Code commit:** `ee764afc2b40096e7a690c5661f70ddb6e146e14`

- Retrieved the previously unavailable exact-head CI logs for run `52029872918`. Simulation/web-input tests and the browser build passed; Chromium E2E reported 56 passed and two failures in the new 10L/18L mobile journeys. The 100L journey did not run after the two failures.
- The new journey incorrectly required the terminal status to be `TOP OUT`. Cheese also has a valid successful terminal state, `CHEESE CLEARED`; the assertion now accepts either terminal state before testing export and retry.
- The manually created Playwright context could already be closed by the test timeout, causing `context.close()` in `finally` to mask the original failure. Teardown now tolerates an already-closed context so future failures remain diagnosable.
- This is a correction to the regression test's terminal-state assumption, not evidence that the iPhone Safari issue is fixed. Exact-head CI must be rerun; no merge or deployment has occurred.


---

## 2026-12-27 — Fix the mobile E2E harness navigation

**Repository:** `sixtoast/Utetris-clean`  
**Branch:** `fix/cheese-result-actions`  
**PR:** [#24](https://github.com/sixtoast/Utetris-clean/pull/24)  
**Code commit:** `b115fce1273f6cc22cc58d2e84147ba239965904`

- Exact-head CI run `52030649983` completed with simulation/web-input tests passing (88 tests) and the production browser build passing.
- Chromium E2E ran 56 tests successfully, then the new 10L mobile journey timed out before gameplay because its manually-created browser context never navigated to the app. The failing locator was `#mode-cheese-button` on the blank page. The 18L and 100L journeys therefore did not run.
- Corrected the test harness by setting its local base URL and explicitly navigating to `/` before tapping controls. This is a test-harness correction, not evidence that the original iPhone Safari issue is fixed.
- Exact-head CI must run again. No merge or deployment has occurred.


---

## 2026-12-27 — PR #24 CI pass and replay verification wording review

**Repository:** `sixtoast/Utetris-clean`  
**Branch:** `fix/cheese-result-actions`  
**PR:** [#24](https://github.com/sixtoast/Utetris-clean/pull/24)

- Exact-head GitHub Actions run `52032098601` passed on `74495cd0c4defcb1be728845da578f1c5bb5b48a`: simulation/web-input tests, browser build and Chromium E2E. The suite includes individual 10L, 18L and 100L touchscreen-emulated export/retry journeys.
- Code inspection of `createReplayPlayback()` showed that it validates replay structure and prepares the initial simulation state; it does not execute the recorded event stream to the terminal tick. Full expected-result verification happens only when playback reaches the end.
- Updated the Cheese result status and E2E expectations to say **captured** rather than **verified** before terminal playback. Export remains available after structural validation; no claim is made that the replay has already been fully re-executed.
- New wording/test commit requires a fresh exact-head CI run. No local tests or physical iPhone Safari test are claimed. PR remains open/unmerged; no production deployment has been made.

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


## 2026-12-29 — Finesse Foundations mirrored lesson increment

**Branch:** `feat/finesse-foundations` · **PR:** [#26](https://github.com/sixtoast/Utetris-clean/pull/26)

Added Lesson 02 as a mirrored open-field T placement. Its reference inputs rotate counter-clockwise, move left once, and hard-drop; the exact target cells are derived by executing those inputs through the canonical simulation. The lesson UI advances only after a completed attempt, changes the reference and instructions, and retains the existing input/control implementation. Added a simulation-backed unit test and extended the keyboard E2E journey to complete both lessons.

**Evidence before this increment:** GitHub Actions run `52414457929` checked out PR merge ref `76ca114114c5760bcf078f7ff7180c1449af2d0b` for head `691df76cadca313d392bb9b7aa7b947ecc84fdf5`; `npm test`, Vite build and 61 Playwright tests passed, including the two existing Finesse tests. This is supplementary evidence, not accepted CircleCI validation. The new Lesson 02 tests have not run. Local clone/test execution remains blocked by DNS resolution of `github.com`; CircleCI usage remains exhausted. No merge, deployment or physical-device test.


## 2026-12-29 — Finesse Lesson 02 handover checkpoint

- **Implementation snapshot:** `f89ee0fd525f170ddb06904433e86eef9cf32623`.
- **Scenario definition:** `0b0e3dfb6d01ff77c551059e568216dfb907bd56`.
- **Lesson UI/progression:** `9ae723c98b23c67a69bcf894412569b06780826c`, with safe scenario-index fallback in `f89ee0fd525f170ddb06904433e86eef9cf32623`.
- **Unit test:** `82009fdf653ec475a673431b497a222a306f6923`.
- **Keyboard E2E progression:** `81e72076484c650464eb4baddb8ea6f6582d4a21`.
- **Docs:** this work is recorded in the Finesse plan, project state and task list.
- **Validation:** the new Lesson 02 tests are authored but not yet executed. GitHub Actions run `52415817683` was in progress at this checkpoint and is supplementary only; CircleCI remains the required CI and no accepted CircleCI result is recorded. Local clone/test execution is blocked by this environment's GitHub DNS failure.
- **PR #26** remains draft/open; no merge, deployment or physical iPhone Safari test.


## 2026-12-29 — Extensive finesse guide research and curriculum decision

**Repository:** `sixtoast/Utetris-clean`  
**Branch:** `feat/finesse-foundations`  
**PR:** [#26](https://github.com/sixtoast/Utetris-clean/pull/26)

- Added [`docs/FINESSE_GUIDE_RESEARCH.md`](./FINESSE_GUIDE_RESEARCH.md) as a durable research register. It records source links, findings, applicability, limitations, licensing/reuse decisions and follow-up experiments.
- Reviewed TetrisWiki's movement-finesse overview, per-piece 0G/60 Hz SRS table links and 20G SRS wall-finesse examples; Hard Drop's finesse/DAS tap-back guidance; How to Tetris' practical guide; TETR.IO's unofficial handling FAQ; Orz's video description and named drill categories; d-002/finesse trainer README; FOUR's situational-finesse article; Galactoid's guide; and two academic Tetris skill-acquisition papers.
- Important mechanics finding: the published movement tables distinguish rulesets/gravity/handling assumptions. UTetris's canonical engine and current DAS/ARR timing must remain authoritative. External routes are candidate examples only; each must be replayed in sim-core and verified against exact locked cells.
- Important curriculum finding: current PR #26's two open-field T-piece placements demonstrate both rotations and the exact-target lesson loop, but do not yet cover the seven-piece movement vocabulary, meaningful column offsets, DAS wall charging, tap-back, wall/floor/stack kicks or timing cases. They should not be described as a complete foundations course.
- Adopted next sequence: systematic seven-piece open-field coverage; combined movement/rotation and both rotations; wall charge/tap-back; kick/obstruction/timing cases; then mixed hint-hidden transfer practice. Group patterns to avoid overwhelming learners with a memorisation dump. One pass is not mastery; no numerical grade or optimality claim.
- The part-task versus whole-task Tetris study supports a cautious combination of isolated drills and later integrated play, but does not validate this exact curriculum. This limitation is explicitly documented.
- No external code, assets, diagrams, dependencies or services were copied or added. TetrisWiki licence caveats and d-002's unconfirmed top-level licence are recorded.
- PR #26 was at head `a0702d50551728ba83fef086fe5eeface5686f40` before these research commits. It remained open/draft. At review, combined status contained only Vercel build-rate-limit failure; no pull-request workflow runs and no review threads. The PR mergeability response was false at that read. No CircleCI validation is available; no runtime test result is claimed.
- No merge, deployment or physical iPhone Safari test.

**Next:** use the research register to design the seven-piece open-field scenario matrix. Keep each route generated/verified by sim-core. Do not expand into wall finesse until the current first milestone's tests can be executed on an approved no-cost runner.


## 2026-12-29 — Finesse research expansion 2: practice systems and input fidelity

- Expanded [`docs/FINESSE_GUIDE_RESEARCH.md`](./FINESSE_GUIDE_RESEARCH.md) with nine further sources and a source-grounded audit of UTetris's actual horizontal handling implementation.
- Reviewed the tetris-io `PRACTICE.md` drill library: 60 packs, technique-specific goals, retry-after-miss, progressive/requested hints, first-try streak tracking, deterministic procedural drill generation, mirroring, rubble variation, hold-order changes and engine-backed validation. Adopted these as UX/design references, not code to copy.
- Reviewed Tetresse's modular practice-tool architecture; WinterNebs' FAQ on both rotations, intuitive learning and personal controls; TETR.IO's official DAS/ARR/DCD mechanics; TETR.IO/Jstris handling differences; FOUR's SRS kick explanation; and a deterministic DAS/ARR input state-machine test specification.
- Reviewed adjacent learning evidence: Clark et al. (2022) on structured feedback in Space Fortress (not Tetris); Mayer et al. (2018) on limits to broader cognitive transfer from enhanced Tetris (not evidence against in-game finesse learning). The research register carefully limits claims to what these studies support.
- Source audit of UTetris `horizontal-repeat.ts`, `simulation.ts` and `input.ts`: 240 Hz; immediate first horizontal move on fresh key-down; DAS=40 ticks (~166.7 ms); ARR=8 ticks (~33.3 ms); release of active direction while opposite remains held starts a fresh DAS interval without immediate movement. This is not TETR.IO's zero-ARR behaviour. Touch taps release horizontal input one tick later; soft-drop tap release is separate.
- Adopted three distinct learning outcomes: exact correct placement; consistent taught technique; minimum-input finesse proven under a declared cost/search model. Correct but non-minimal placement must not be described as a placement failure.
- Adopted later UX candidates: retry same scenario after miss; requested/progressive hints; first-try vs assisted vs no-hint tracking; seeded mirrored/mixed cases; eventually integrate short drills with Sprint. These are hypotheses to validate, not proven learning outcomes.
- New validation checklist includes DAS/ARR boundaries, release/reversal fallback, deterministic mirror generation and exact-cell canonical verification. Minimum-input claims require more than exact target lock.
- No code, external assets, diagrams, dependencies or paid services added. No player study or external trainer execution claimed.
- PR #26 was at `ebb73bc6b3017a820502bf9ac981cc0b273ed9e5` before these documentation commits; it was open/draft. No merge/deploy or physical iPhone test. CI remains unverified for current head.

**Next:** use the research to specify a deterministic seven-piece open-field drill set, while ensuring the tests can execute on an approved no-cost runner. Keep DAS wall-finesse as the next advanced topic only after the foundational placements are validated.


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


## 2026-12-29 — FOUR full-catalogue research audit

- Reviewed the FOUR homepage and all 60 visible topic pages plus its About page (61 linked pages in total). Categories covered: Openers, Methods, Mid-game, Stacking, Perfect Clears, SRS, Tetris Effect and Misc.
- Created [docs/FOUR_REFERENCE_RESEARCH.md](./FOUR_REFERENCE_RESEARCH.md), a 24k-character structured synthesis and source index. It captures the main technique families, prerequisites, queue dependencies, strategic trade-offs, training implications, and a priority map for UTetris.
- Important product finding: FOUR is a broad knowledge map, not only a finesse resource. It can inform later SRS/T-Spin teaching, Tetris counting, donation/skimming decisions, stacking, opener recognition, perfect-clear practice, combo patterns and optional solo challenges.
- Important engineering finding: its routes, kick examples, spin rules, attack values and success percentages are conditional on its assumed Guideline mechanics and exact queue/hold state. UTetris must revalidate every adopted concept through versioned sim-core and explicit input/ruleset assumptions.
- FOUR's About page explicitly says its content is all rights reserved and may not be redistributed or adapted without permission. No FOUR prose, diagrams, images, Fumen, videos, code or assets were copied. The repository contains original paraphrased research notes and source links only.
- Review limitation: text-visible catalogue content was reviewed, including all category pages; linked visual examples and videos were not independently replayed, and published percentages were not independently recomputed. Some S/Z/I kick pages are marked work in progress; situational finesse is labelled theoretical. The site's footer carries a 2018–2022 copyright range, so freshness must be rechecked when implementing a specific mechanic.
- No gameplay source code or dependencies changed in this research increment. No tests, build, merge or deployment are claimed from this documentation-only step.
- Next: preserve the current Finesse validation gate; then use the documented roadmap to choose one focused, engine-verified player-facing improvement. Do not turn the research catalogue into an oversized implementation backlog.


## 2026-12-29 — FOUR audit committed; Finesse implementation review continued

- FOUR research document: [docs/FOUR_REFERENCE_RESEARCH.md](./FOUR_REFERENCE_RESEARCH.md), corrected inventory count to 60 topic pages plus About (61 linked pages total; PCO is cross-listed).
- Re-inspected the active Finesse scenario definitions, canonical target generation, local history, keyboard/touch routing, responsive lesson UI and both Playwright journeys. The two lessons remain intentionally limited to guided T-piece exact-placement examples.
- Re-read the CircleCI configuration and package scripts. CircleCI is configured for Node 22, deterministic unit tests, production build and Chromium E2E on feature branches. However, no accepted CircleCI run is available for the current head.
- Attempted a read-only local Git remote check to establish a local test path; the container cannot resolve github.com (DNS/network unavailable). No repository clone or test execution was possible. This is an environment limitation, not a code-test result.
- No reproducible source defect was identified by static review. No speculative gameplay edit was made. Do not expand the scenario corpus until the focused tests/build/E2E can run on the exact head.
- Latest research/documentation commit before this checkpoint: a1729b6a752df12d6acefd63a1ef53cf05bbe452. PR #26 remains open/draft. No merge, deployment or physical iPhone test.
- Next action: restore a no-cost CircleCI execution path or other explicitly accepted test environment, validate current Finesse lessons, then continue with the seven-piece canonical exercise set. Preserve Downstack PR #25 separately.


## 2026-12-29 — FOUR catalogue cross-check

- Re-opened FOUR's Puyo Puyo Tetris notes to ensure the Mid-game category was represented accurately in the research synthesis. Added a distinct ruleset-specific section to FOUR_REFERENCE_RESEARCH.md covering its attack/garbage tables, Puzzle League notes and player-tool ecosystem (replay/board/queue tooling and bots).
- Explicitly recorded that Puyo Puyo Tetris attack, garbage and platform details must not be transferred into UTetris core. The reusable product insight is the value of replay, queue, board-editing, score-analysis and bot-training tools, not the external game's implementation.
- Updated research document commit: 8a45100014f09e06e49fbc12f5ee7492e3a21093.
