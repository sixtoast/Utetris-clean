## 2027-01-02 — exact-head 18L route comparison and CI result

- [x] Validate source head `3a248dd7887f35ac4728dbcbe718073feb26133e` with GitHub Actions main CI #53310169049: 580 simulation, 98 web-input and 14 Blockfish-adapter tests; browser build; 65/65 Chromium E2E.
- [x] Confirm the actual post-witness O placement matches the route's first landing and board.
- [x] Confirm the actual following T placement matches the route's second landing and board; it clears one additional original garbage row (16 → 15 remaining).
- [x] Confirm the O → T route is executable through canonical tick simulation (4 ticks advanced).
- [ ] Human-review whether the route is a useful, understandable counterfactual lesson; do not present it as an endorsed move until reviewed.
- [ ] Add more varied human Cheese replays across targets, queues, stack states and outcomes; keep target strata separate.
- [ ] Physically validate replay review, route stepping and touch controls on iPhone Safari.
- [ ] Complete the remaining downstack acceptance review before moving to other training systems. The bounded route search is incomplete and cannot establish optimality or impossibility.

## 2027-01-02 — 18L actual-versus-route comparison

- [x] Validate prior source head `0f6294a05414c0adf40a4d2410c9225d81fdafce` with GitHub Actions main CI #53212467584, Blockfish benchmark #53212467694 and adapter smoke #53212467667.
- [x] Clarify replay seek boundary: tick 5,502's L lock is the preceding lock; the next actual lock is O at (5,21), matching the geometric witness's first O placement and board.
- [x] Add regression assertions for the actual O landing/board and a canonical tick-engine execution diagnostic for the full 18L route.
- [ ] Validate the new code commit `9e647e207c93d0fe987a20348b89091a940572ca` on the exact head with GitHub Actions.
- [ ] Inspect whether the route's T follow-up is canonically executable and whether the actual replay later matches it.
- [ ] Human-review the complete route and decide whether it teaches a useful, repeatable recovery idea; do not present it as a lesson until reviewed.
- [ ] Add more varied human Cheese replays across targets, queues, stack states and outcomes; keep target strata separate.
- [ ] Physically validate replay review, route stepping and touch controls on iPhone Safari.
- [ ] Complete the remaining downstack acceptance review before moving to finesse. Bounded no-route results are not proof of impossibility.

## 2026-12-30 — expanded real-player audit and exact-head CI

- [x] Expand the real-player audit from 12 to the production sample cap of 32 positions per replay (or all confirmed positions when fewer exist).
- [x] Verify the three supplied Cheese replays against canonical simulation.
- [x] Validate exact source head `2d5477cf323a06f3e44ab684c19704de6ce22408` in GitHub Actions run #454: 580 simulation, 98 web-input and 14 adapter tests passed; production browser build passed; Chromium E2E 65/65 passed.
- [x] Record expanded sample findings: 10L 32 sampled/1 immediate/0 two-piece/0 route; 18L 14 sampled/7 immediate/2 two-piece/1 route; 100L 32 sampled/1 immediate/0 two-piece/0 route. No covered opening in 78 sampled positions.
- [ ] Human-review the 18L multi-piece witness, including exact starting state, queue, every intermediate board, garbage provenance and whether the explanation teaches a useful repeatable idea.
- [ ] Add more varied human Cheese replays across targets, queues, stack states and outcomes; keep target strata separate.
- [ ] Physically validate replay review, route stepping and touch controls on iPhone Safari.
- [ ] Complete the remaining downstack acceptance review before moving to finesse. Bounded no-route results are not proof of impossibility.

## 2026-12-29 — canonical downstack route comparison

- [x] Extend the same-start/same-queue T → O → I comparison to execute two distinct full-preview alternatives through the canonical tick engine.
- [x] Assert each route's three locks, original-garbage clear count, exact terminal board and garbage provenance; assert the final boards remain distinct.
- [ ] Validate the new regression on the exact current head with GitHub Actions simulation/web-input tests, production build and Chromium E2E.
- [ ] Continue varied human Cheese replay review and physical iPhone Safari validation. Downstack remains incomplete.

## 2026-12-29 — CI platform migration

- [x] Standardise the repository on GitHub Actions via `.github/workflows/ci.yml`.
- [x] Add a manual `workflow_dispatch` trigger while preserving pull-request and main-branch push validation.
- [x] Remove the obsolete `.circleci/config.yml` configuration.
- [x] Confirm PR #25 exact-head GitHub Actions run #421 passed tests, browser build and Chromium E2E.
- [ ] Confirm PR #26 exact-head GitHub Actions run #450 completes successfully.
- [ ] Continue the highest-priority player-facing downstack/replay-coaching work; downstack remains incomplete.

## 2026-12-29 — route-stage and hole-switch coaching precision

- [x] Require a different original-hole column and a later garbage-clear placement before coaching claims a hole switch.
- [x] Avoid implying hole-switching in the title or next-step instruction when no later distinct-hole trace exists.
- [x] Explain at each route stage whether original garbage was cleared or only a non-garbage line was cleared; show remaining original garbage-row count.
- [x] Add unit tests for same-hole, out-of-order follow-up and stage-level garbage accounting.
- [x] Validate the corrected covered-hole fixture on exact head `68fc43029e0df3f19e2d3e60ad6f904b530a29cc`: 580 simulation tests, 95 web-input tests, 14 replay-review tests and 65/65 Chromium E2E passed in GitHub Actions run #387.
- [ ] Validate latest coaching changes and documentation on exact head `77c178bb7eed215e0eb06a4cc0bbb06e4f2a8790` with simulation/web-input tests, replay-review tests, browser build and Chromium E2E.
- [ ] Inspect actual route boards and canonical tick frames for the covered-opening T → T → T fixture.
- [ ] Continue varied human Cheese replay evaluation and physical iPhone Safari validation before downstack completion.

## 2026-12-29 — precise route-stage and hole-switch coaching

- [x] Require a distinct original-hole column before coaching says a covered opening is followed by a different opening.
- [x] Avoid implying hole-switching in the title or next-step instruction when no distinct-hole trace exists.
- [x] Explain at each route stage whether original garbage was cleared or only a non-garbage line was cleared; show remaining original garbage-row count.
- [x] Add unit tests for same-hole non-switching and stage-level garbage accounting.
- [x] Validate the corrected covered-hole fixture on exact head `68fc43029e0df3f19e2d3e60ad6f904b530a29cc`: 580 simulation tests, 95 web-input tests, 14 replay-review tests and 65/65 Chromium E2E passed in GitHub Actions run #387.
- [ ] Validate latest coaching changes and documentation on exact head `6c8616edb915106fbbe0e82732314b38e5d89d43` with simulation/web-input tests, replay-review tests, browser build and Chromium E2E.
- [ ] Inspect actual route boards and canonical tick frames for the covered-opening T → T → T fixture.
- [ ] Continue varied human Cheese replay evaluation and physical iPhone Safari validation before downstack completion.

## 2026-12-29 — exact stage-level downstack coaching

- [x] Require a distinct original-hole column before coaching says a covered opening is followed by a different opening.
- [x] Avoid implying hole-switching in the next-step instruction when no distinct-hole trace exists.
- [x] Explain at each route stage whether original garbage was cleared or only a non-garbage line was cleared; show remaining original garbage-row count.
- [x] Add unit tests for same-hole non-switching and stage-level garbage accounting.
- [ ] Validate latest head `55e193592d27dbb72b9fcafb5c70b7b7c1f4e37b` with simulation/web-input tests, replay-review tests, browser build and Chromium E2E.
- [ ] Inspect actual route boards and canonical tick frames for the covered-opening T → T → T fixture.
- [ ] Continue varied human Cheese replay evaluation and physical iPhone Safari validation before downstack completion.

## 2026-12-29 — covered-opening recovery coaching

- [x] Add a deterministic route-level fixture for a player-built cover above one original garbage hole, followed by recovery through that row and a different lower original-garbage hole.
- [x] Assert the three-stage I → T → T route's cleared rows, original-garbage counts, cover-removal placement and distinct hole columns.
- [x] Integrate measured residue-trace facts into plain-English replay coaching; avoid guessing from board shape or solver ranking.
- [x] Add a unit test for the covered-opening explanation and one-based user-facing column numbers.
- [ ] Validate exact branch head `94d2b6d15e0a931af2317f83f6fb80e19917aeae` with simulation/web-input tests, replay-review unit tests, browser build and Chromium E2E.
- [ ] Review the actual route boards visually and confirm the displayed replay path matches canonical simulation.
- [ ] Continue varied human Cheese replay evaluation and physical iPhone Safari validation before completion.

## 2026-12-28 — downstack coaching resumed by owner direction

- [x] Add factual replay-review language for temporary upstack recovery, gated by measured peak and final stack height rather than a heuristic grade.
- [x] Integrate the explanation into the multi-piece recovery coach focus.
- [x] Add unit cases for true temporary upstack and a route whose final height does not justify that label.
- [x] Strengthen the four-O route fixture: three setup placements raise the stack while preserving the original garbage row; the fourth clears it. Actual comparison: peak max height +1 cell, final max-height delta 0 (returns to starting maximum height).
- [x] Assert the bottom-row objective follows the lower row's distinct column-8 hole after the upper column-4 row clears/refills.
- [ ] Run exact-head simulation/web-input tests, replay-review unit tests, browser build and Chromium E2E on `5ccee7d887b1d697ddeee5f7f5349659b9c3d601`. No run is currently visible; local execution was unavailable.
- [ ] Review the resulting board-stage explanation against a real player replay and verify that the route's displayed pieces, intermediate height and final clear match the canonical board sequence.
- [ ] Add a deterministic route-level example for recovering after a covered opening while switching to another surviving original-garbage row/hole.
- [ ] Continue varied human replay review and physical iPhone Safari validation before downstack completion.


## 2026-12-28 — owner direction: accelerate the first playable release

- [x] Located the current Vercel preview for exact branch head `e8f69144d3b9b79fde62ffd27d425f8ed70d71cb`; Vercel reports deployment `dpl_3Afz5pFdRNqNvs68hoajpPGWRESV` as READY (preview only): https://utetris-clean-git-feat-visual-first-replay-review-sixtoast1.vercel.app .
- [x] Confirmed latest adapter smoke #144 passed; Blockfish benchmark #187 completed successfully. These experiments are now paused rather than expanded.
- [ ] Confirm exact-head UTetris CI #366, including the new keyboard gameplay E2E regression.
- [ ] Owner/device play-through: open preview, start Sprint, test controls, pause/resume, restart, result screen and replay review. Capture the first concrete blocker and fix it before adding features.
- [ ] Audit first-time learning path and make the existing Sprint Foundations / beginner drills discoverable from the first session.
- [ ] Produce a release candidate with the core play-and-learn loop; request explicit approval before production deployment.
- [ ] Keep downstack quality work parked at its current evidence-based status; do not advance to finesse until its documented completion criteria are met, but do not let it block core gameplay or beginner onboarding.

**Priority rule:** no new solver/search experiments or synthetic benchmark expansion until the owner has had a chance to play and learn from the preview, unless a correctness issue directly blocks player-facing functionality.

---


## 2026-12-28 — keyboard gameplay E2E DOM sampling correction

- [x] Diagnosed CI #363: 64/65 Chromium E2E passed; the keyboard gameplay test itself reached its active-cell sampler, where a cell had no parent element and the test helper threw while reading `parentElement.children`.
- [x] Replaced parent-index sampling with rendered cell bounding-box coordinates. This observes player-visible movement without depending on DOM parent structure; no gameplay runtime code changed.
- [ ] Validate the corrected helper on the next exact-head CI run.
- [x] Inspected Blockfish benchmark #363 artifact: 30 synthetic positions, 537/537 suggestions reproduced and fully applied, 0 rejected/blocked paths, 85 exact-refill landing divergences; 524 sequences end in a solver-only terminal HOLD extension. UTetris bounded bottom-row route search retained 0 routes and was incomplete on all 30 positions. This is compatibility evidence, not strategy validation.
- [ ] Continue downstack route-level temporary-upstack/hole-switching fixtures, real-player sample review and physical iPhone Safari validation.
- PR #25 remains draft/open/unmerged; no deployment. Downstack remains incomplete.

---



## 2026-12-28 — keyboard gameplay E2E selector/timing correction

- [x] Diagnosed CI #362 keyboard-test failure: spawn is above the visible 20-row field; all other 64 Chromium E2E tests passed.
- [x] Corrected the regression to soft-drop the active piece into view before sampling; runtime gameplay code unchanged.
- [ ] Validate the corrected keyboard gameplay regression on the next exact-head CI run.
- [ ] Continue focused Sprint audit only where evidence identifies player-visible gaps.
- [ ] Complete human-reviewed downstack coaching evidence and physical iPhone Safari validation before declaring downstack complete.
- PR #25 remains draft/open/unmerged; no deployment.

---



## 2026-12-28 — exact-head validation and Sprint keyboard-control regression

- [x] Exact-head CI #361 passed all simulation/input, browser build and Chromium E2E jobs on `447f33165ae3ea5c73a11aba1ecba0dd334aea64`.
- [x] Inspected Blockfish benchmark #182 and adapter smoke #139; findings and limitations recorded in the project state and research register.
- [x] Added a focused Sprint E2E test for keyboard movement, soft drop and hard drop; awaiting validation on the new commit.
- [ ] Continue the Sprint experience audit against remaining gameplay, touch, focus, replay and responsive acceptance criteria.
- [ ] Complete human-reviewed downstack coaching evidence and physical iPhone Safari validation before declaring downstack complete.
- PR #25 remains draft/open/unmerged; no deployment.

---

## 2026-12-28 — diverse beam exact-head result

- [x] Fixed the small beam witness test: a complete unpruned fixture now expects `searchComplete=true`; this is not the pruning regression itself.
- [x] Exact-head UTetris CI #347 passed on `33fb500ff5a7b2a787102c9b10fcc9bcd57b7843`: simulation/web-input tests, production browser build and Chromium E2E.
- [x] Blockfish benchmark #168 and adapter smoke #125 passed; [benchmark artifact 18047485555](https://github.com/sixtoast/Utetris-clean/actions/runs/52287143994/artifacts/18047485555) inspected.
- [x] Beam width 128: 0/30 routes; 30/30 searches incomplete due to pruning; 12,258 expanded nodes; 392,450 candidates; no candidate-sampling-limited positions. Lower candidate count than prior DFS/BFS/target-directed runs did not improve route discovery. Keep beam benchmark-only; production remains DFS.
- [ ] Add/verify the outstanding deterministic non-linear/dirty-stack, temporary-upstack, covered-hole recovery and target-row compaction/refill fixtures identified by the downstack plan.
- [ ] Collect varied real-player Cheese runs, human-review multiple coaching moments and canonical routes, and physically test replay review on iPhone Safari.
- Downstack coaching remains incomplete. PR #25 remains draft/unmerged; no deployment. GitHub Actions passed; CircleCI integration remains unconfirmed.

---

## 2026-12-28 — research register and target-directed benchmark outcome

- [x] Created durable [docs/RESEARCH.md](RESEARCH.md), consolidating prior research worth keeping and adding sources on SRS-aware placement enumeration, capped beam search, compact bitboards, state hashing/caching, board evaluation and MCTS.
- [x] Recorded source credibility/licence/maintenance caveats, transferable ideas, limits, benchmark results and a standing research documentation workflow.
- [x] Target-directed benchmark #153 passed: 30/30 synthetic positions exhausted 512-node budget; 0 routes found; 504,008 candidates. Slightly fewer candidates than BFS/DFS, no discovery improvement. Keep experimental only.
- [x] Blockfish adapter smoke #110 passed: 537/537 suggestions reproduced and fully applied as input paths; this validates input compatibility, not route quality.
- [ ] Await UTetris CI #332 exact-head simulation tests, browser build and Chromium E2E.
- [ ] Next search experiment: bounded per-depth beam search with diversity buckets and deduplication that preserves garbage provenance/refill state; compare against DFS/BFS/target-directed at the same total node budget.
- Downstack acceptance criteria, representative human replay coverage and physical iPhone testing remain incomplete.

---

## 2026-12-28 — online search research and target-directed experiment

- [x] Reviewed public Tetris AI search implementations. Relevant patterns: SRS-aware reachable-placement enumeration separate from placement-sequence search; capped greedy beam search; board-state hashing/caching; compact bitboards; board contour/cavity evaluation; gravity and lock-delay-aware route generation.
- [x] Added an experimental target-directed best-first strategy using target-hole obstruction, original-garbage rows above the target, lines cleared and stack-risk tie-breakers. Kept production default as DFS.
- [x] Added deterministic target-directed two-piece fixture and canonical simulation assertions.
- [ ] Validate latest exact head and compare target-directed against DFS/BFS on the same 30-position synthetic corpus at the same 512-node limit. Keep only if route discovery or route quality improves and every retained witness executes canonically.
- [ ] If results are poor, inspect per-depth diagnostics and refine target potential; do not simply raise node budget or adopt generic Tetris fitness.
- Downstack coaching remains incomplete; human review, broader real-player samples and physical iPhone Safari testing remain outstanding.

---## 2026-12-28 — breadth-first search experiment validated

- [x] Exact-head `136742b6d2b57736801ca7afdb5a71a8f66b09b1`: [UTetris CI #323](https://github.com/sixtoast/Utetris-clean/actions/runs/52280245816) passed simulation/web-input tests, production browser build and Chromium E2E.
- [x] [Blockfish benchmark #144](https://github.com/sixtoast/Utetris-clean/actions/runs/52280245777) passed and published [artifact 18044052512](https://github.com/sixtoast/Utetris-clean/actions/runs/52280245777/artifacts/18044052512); [adapter smoke #101](https://github.com/sixtoast/Utetris-clean/actions/runs/52280245836) passed.
- [x] Compared BFS with DFS on the same 30 synthetic 100L positions: both found 0/30 initial-bottom-row routes and exhausted 30/30 512-node budgets. BFS examined 509,844 candidates vs DFS 541,041 (~5.8% fewer), without improving route discovery. Both had zero candidate-sampling-limited positions.
- [ ] Keep BFS benchmark-only; investigate a deterministic search-order heuristic that prioritises progress towards the tracked original bottom garbage row without changing correctness, objective semantics, or the 512-node budget. Instrument per-depth expansion/frontier and route discovery; compare on the same fixed corpus and retain only if route discovery or useful route quality improves. Avoid merely increasing the node budget.
- [ ] Add exact deterministic fixtures for non-linear/dirty setups, temporary upstack, covered-hole recovery and target-row compaction/refill cases still missing from the acceptance plan.
- [ ] Human-review multiple actual coaching moments/routes; collect broader varied real-player runs; physically test on iPhone Safari.
- PR #25 remains draft/unmerged; no deployment. Downstack coaching remains incomplete.

---

## 2026-12-28 — candidate-ordering exact-head validation

- [x] Exact-head `32d509c7881298b597432d88b51bd5b255264675`: [UTetris CI #320](https://github.com/sixtoast/Utetris-clean/actions/runs/52214366340) passed simulation/web-input tests, production browser build and 64/64 Chromium E2E; constrained candidate-cap regression passed.
- [x] [Blockfish benchmark #141](https://github.com/sixtoast/Utetris-clean/actions/runs/52214366327) passed and published [artifact](https://github.com/sixtoast/Utetris-clean/actions/runs/52214366327/artifacts/18016094938).
- [x] Compared #141 with #138 on the same 30 synthetic positions: both found 0 bottom-objective routes, exhausted 512 nodes on all 30 positions, and reported candidate sampling limited on 0/30. Candidate counts were identical (5,805–21,348 per position). The candidate-ranking fix addresses a constrained regression but did not change this benchmark.
- [ ] Investigate and measure an alternative bounded search strategy against the same fixed corpus; retain deterministic behaviour and report runtime, nodes, route discovery and route fidelity. Do not simply raise the 512-node limit.
- [ ] Human-review multiple actual coaching moments/routes; collect broader varied real-player runs; physically test on iPhone Safari.
- PR #25 remains draft/unmerged; no deployment. Downstack coaching remains incomplete.

---

## Expanded six-lock downstack validation — 2026-12-28 (PR #25 head 079b9aa)

- Exact-head [UTetris CI #317](https://github.com/sixtoast/Utetris-clean/actions/runs/52211543346) passed on `079b9aa501407e5a7417f668b230744b7243e800`: 574 simulation-core tests, 92 web-input tests, production browser build and **64/64 Chromium E2E**. This includes all three real-player replay review journeys, 390×844 layout/overflow checks, retry stale-analysis handling, and replay move-number regression coverage.
- The expanded synthetic solver-guided test passed: **12 traces** (four deterministic seeds × 10L/18L/100L), **71 observed locks and 71 route searches**. Of those locks, **54** followed a bounded multi-piece witness (route depths 1–5), **5** used direct-clear witnesses, and **12** used fallback placements when no qualifying witness was found. Ten traces remained active after six locks; two 18L traces terminated after five locks. All 12 traces cleared between one and three original-garbage rows. This is controlled synthetic, solver-guided evidence, not human gameplay or a route-quality grade.
- Exact-head [Blockfish benchmark #138](https://github.com/sixtoast/Utetris-clean/actions/runs/52211543367) passed and published [artifact](https://github.com/sixtoast/Utetris-clean/actions/runs/52211543367/artifacts/18015823057). The report contains 30 synthetic 100L positions (three seeds × ten locks), 537/537 suggestions reproduced and fully applied, 13 full sequences completed within the known queue and 524 partial sequences ending at Blockfish's terminal HOLD-only extension. **All 30 Blockfish searches hit the 50,000-node frontier cap; all 30 UTetris bottom-garbage route searches hit their 512-node cap; no bottom-garbage route was retained and no bottom-garbage clear was observed.** Exact-refill replay had 85 later landing divergences. This is compatibility evidence only; it provides no route-quality or optimality validation.
- PR [#25](https://github.com/sixtoast/Utetris-clean/pull/25) remains draft/open/unmerged. No production deployment. Chromium checks are not physical iPhone Safari validation; no human coaching review has been completed. Broader real-player runs remain outstanding. Downstack coaching is not complete.

---

## Expanded downstack corpus validation — 2026-12-28

- Exact source head `24fb225b5dfe15ee602acb42e79b60eb1b54bfa7` passed [UTetris CI #315](https://github.com/sixtoast/Utetris-clean/actions/runs/52133204283): 574 simulation-core tests, 92 web-input tests, 14 Blockfish-adapter tests, browser production build and **64/64 Chromium E2E**.
- Exact-head [Blockfish benchmark #136](https://github.com/sixtoast/Utetris-clean/actions/runs/52133204291) passed pinned solver build, three-seed synthetic 100L corpus generation, canonical comparison, coverage/report and artifact upload. [Artifact](https://github.com/sixtoast/Utetris-clean/actions/runs/52133204291/artifacts/17985856096). It remains bounded compatibility evidence, not an optimality oracle.
- The 12-case controlled corpus now spans four deterministic seeds × three Cheese targets (10L, 18L, 100L). The solver-guided trace test searched all 36 exact post-lock positions: 33 placements followed a bounded multi-piece route witness (depths 1–5), 3 used a direct-clear witness, and 0 fell back to an arbitrary placement. All 12 traces were still active after their three tested locks and each cleared 1–3 garbage rows. This is synthetic, solver-guided evidence only; it does not represent human behaviour or route quality.
- Follow-up source head `5fc19643503b1ed1b846f7699c9dbbd35ec88ac1` extends each solver-guided trace from at most three to at most six locks and requires at least 48 observed placements across the same 12 seed/target cases. Exact-head UTetris CI #316 and Blockfish #137 are running; no result is claimed yet.
- PR [#25](https://github.com/sixtoast/Utetris-clean/pull/25) remains draft/open/unmerged. No deployment, local test or physical iPhone Safari test is claimed. Human review and broader real-player runs remain outstanding; downstack coaching is not complete.

---

## 2026-12-27 — PR #25 exact-head validation passed

- [x] Correct the delayed-lock move-number E2E fixture to expect `Executed` for a replay with no expected-result record; leave runtime import behaviour unchanged.
- [x] Exact-head `290911183ca030c0cc243f6531b045ad3130b0aa`: [UTetris CI #307](https://github.com/sixtoast/Utetris-clean/actions/runs/52123088387) passed simulation/web-input tests, production browser build and **64/64 Chromium E2E**.
- [x] [Blockfish benchmark #128](https://github.com/sixtoast/Utetris-clean/actions/runs/52123088383) passed; [artifact](https://github.com/sixtoast/Utetris-clean/actions/runs/52123088383/artifacts/17980839124).
- [ ] Gather more varied real-player Cheese runs across targets, queues, stack states and outcomes.
- [ ] Human-review multiple actual coaching moments and route demonstrations for fidelity, usefulness, clarity and unsupported claims.
- [ ] Physically test replay review and route playback on iPhone Safari.
- [ ] Reconcile CircleCI preference against current GitHub Actions validation without disrupting working CI.
- PR #25 remains draft/unmerged; no deployment. Downstack coaching remains incomplete; later training stages remain blocked.

---

## 2026-12-27 — Mobile replay review checks passed

- [x] On tested code head `afa10e629be8104f4619264e9360922a6bd6ab5f`, [UTetris CI #302](https://github.com/sixtoast/Utetris-clean/actions/runs/52118424664) passed simulation/web-input tests, browser build and **63/63 Chromium E2E**.
- [x] Real-player 18L and 100L replay review tests now exercise 390×844: review panel remains within viewport, no document horizontal overflow, and move list has no horizontal overflow.
- [x] [Blockfish benchmark #123](https://github.com/sixtoast/Utetris-clean/actions/runs/52118424671) passed and published [its report artifact](https://github.com/sixtoast/Utetris-clean/actions/runs/52118424671/artifacts/17979697621).
- [ ] Physically test replay review and route playback on iPhone Safari.
- [ ] Human-review multiple coaching moments/routes for fidelity, usefulness and unsupported claims.
- [ ] Gather more varied real-player Cheese runs across targets, queues and outcomes.
- [ ] Reconcile CI provider preference: CircleCI configuration exists, while current PR validation is running on GitHub Actions. Inspect actual CircleCI project integration before changing workflows.
- Keep PR #25 draft/unmerged; no deployment. Downstack coaching remains incomplete; later training stages remain blocked.

---

## 2026-12-27 — PR #25 exact-head validation complete

- [x] Latest code head `732112efc550b7b5c0f598e46e05b3a5284ee7ef`: [UTetris CI #299](https://github.com/sixtoast/Utetris-clean/actions/runs/52112866457) passed simulation/web-input tests, production build and **63/63 Chromium E2E**.
- [x] New 18L browser review test passed: imports the real player replay, verifies all 14 placement entries, selects the last placement and checks run metrics.
- [x] New 100L browser review test passed: imports the real player replay, verifies all 91 placement entries, selects the last placement and checks run metrics.
- [x] [Blockfish benchmark #120](https://github.com/sixtoast/Utetris-clean/actions/runs/52112866535) passed on the same head; benchmark artifact published.
- [ ] Gather more varied real-player Cheese runs per target, including varied queues, stack states and outcomes.
- [ ] Human-review multiple actual coaching moments and route demonstrations for accuracy, usefulness, clarity and unsupported claims.
- [ ] Physically test replay review and route playback on iPhone Safari.
- [ ] Resolve the CircleCI preference versus current GitHub Actions validation discrepancy without disrupting working CI.
- Keep PR #25 draft/unmerged; no deployment. Downstack coaching remains incomplete and later training stages remain blocked.

---

## 2026-12-27 — three real-player Cheese replay fixtures validated on exact head

- [x] Re-execute the real-player 10L, 18L and 100L Cheese replay JSON files through the canonical `executeReplay` simulation.
- [x] For each replay, assert terminal failed status and `hidden_row_topout`, elapsed tick count, lines cleared, pieces locked, garbage rows/cells cleared, and exact final board against the replay's expected result.
- [x] Exact source head `92338ef38b98c9461eac2aea9aa039d6a8fdd8ad` passed [UTetris CI #296](https://github.com/sixtoast/Utetris-clean/actions/runs/52111448187), including simulation/web-input tests, production browser build and 61/61 Chromium E2E.
- [x] Exact-head pinned Blockfish 30-position benchmark [#117](https://github.com/sixtoast/Utetris-clean/actions/runs/52111448219) passed build, three-seed corpus generation, comparison, coverage/report and artifact publication.
- [ ] Collect more varied real-player runs per target, including different queues, stack states and outcomes; current coverage is one failed run per target.
- [ ] Human-review multiple coaching moments for exact position, route fidelity, placement count, explanation clarity and unsupported claims.
- [ ] Physically test replay review and route playback on iPhone Safari; Chromium checks are not device validation.
- [ ] Reconcile the active CI provider with the CircleCI project preference; do not change workflows until the live integration is understood.
- Downstack remains incomplete. Keep PR #25 draft; do not merge/deploy or start finesse/lookahead/T-spins before the documented completion standard and approval requirements are met.

---

## 2026-12-27 — PR #25 exact-head CI passed; human downstack evidence remains

- [x] Exact source head `e92f39be5f7615422c9ba0a6887ca2512d4ec4b8` passed UTetris CI [#292](https://github.com/sixtoast/Utetris-clean/actions/runs/52108116999): simulation/web-input/Blockfish-adapter tests, production build and 61/61 Chromium E2E.
- [x] Real 10L replay review E2E covers 307/307 placements, multiple key moments, run analytics and route demonstration.
- [x] 390×844 Chromium layout checks cover route-panel overflow, visible controls and viewport containment; deferred Cheese analysis is discarded after immediate retry.
- [x] Blockfish benchmark [#114](https://github.com/sixtoast/Utetris-clean/actions/runs/52108116992) passed its pinned build, three-seed 100L corpus, comparison and report workflow.
- [ ] Human-review multiple coaching moments for exact position, route fidelity, placement count, explanation clarity and unsupported claims.
- [ ] Obtain consented real-player 18L and 100L Cheese replays; broaden varied real-player samples across 10L/18L/100L, queues, placements and outcomes.
- [ ] Physically test the review route playback on iPhone Safari; Chromium viewport checks are not device validation.
- [ ] Reconcile CI provider: this run used GitHub Actions despite the CircleCI project preference; inspect why the existing CircleCI config is not the active validation path before changing workflows.
- Downstack remains incomplete. Keep PR #25 draft; do not merge/deploy or start finesse/lookahead/T-spins until the documented completion standard and approval requirements are met.

---

## 2026-12-27 — downstack route validation complete for current technical fixtures

- [x] Canonical route execution fixtures: soft-drop cadence, held-input release, gravity divergence, lock-delay expiry, two-piece queue progression and exact 100L refill-hole progression.
- [x] Exact-head CI #292: 572 simulation-core, 91 web-input and 14 Blockfish adapter tests; production browser build; 61/61 Chromium E2E.
- [x] 390×844 responsive replay-review route-panel check: no horizontal overflow; visible controls stay within viewport and meet the 38px minimum height.
- [x] Deferred Cheese analysis is invalidated on retry/new run; exact immediate-analysis-then-retry regression passed.
- [x] Exact-head Blockfish #114 completed its 30-position synthetic 100L corpus and comparison report. All 30 bounded UTetris bottom-row searches exhausted 512 nodes; no conclusion that a route is impossible is supported.
- [ ] Obtain consented real-player 18L and 100L Cheese replays; broaden the sample across 10L/18L/100L, outcomes and piece sequences.
- [ ] Human-review multiple actual coaching moments for exact position, route fidelity, piece count, explanation clarity and unsupported claims.
- [ ] Physically test route review on iPhone Safari.
- Downstack remains incomplete. Keep PR #25 draft; do not merge or deploy without required approval. Do not start finesse/lookahead/T-spins before the downstack completion standard is met.

---

## 2026-12-27 — downstack route playback validation and next acceptance gaps

- [x] Validate canonical route playback against the real engine: soft-drop cadence, held-input release, gravity-induced landing divergence, lock-delay expiry, multi-piece queue progression and exact 100L refill-hole progression.
- [x] Exact-head CI #290 passed: 572 simulation-core, 91 web-input and 14 Blockfish adapter tests; production browser build; 60/60 Chromium E2E.
- [x] Exact-head Blockfish #112 completed its 30-position synthetic 100L corpus and comparison report. All 30 bounded UTetris bottom-row searches exhausted 512 nodes; no conclusion that a route is impossible is supported.
- [ ] Run the new 390×844 replay-review route-panel overflow/control-size assertions on exact-head CI.
- [ ] Obtain consented real-player 18L and 100L Cheese replays; broaden the real-player sample across 10L/18L/100L, outcomes and piece sequences.
- [ ] Human-review multiple actual coaching moments for exact position, route fidelity, piece count, explanation clarity and unsupported claims.
- [ ] Add an explicit retry/new-run stale-analysis regression and physically test route review on iPhone Safari.
- Downstack remains incomplete. Keep the visual-first replay review in PR #25 draft; do not merge or deploy without the required approval. Do not start finesse/lookahead/T-spins before the downstack completion standard is met.

---

## 2026-12-27 — canonical route execution prototype in progress (PR #25)

- Repository: `sixtoast/Utetris-clean`; active branch: `feat/visual-first-replay-review`; [PR #25](https://github.com/sixtoast/Utetris-clean/pull/25) remains draft, open and unmerged.
- The simulation core now has `executeDownstackRouteWithSimulation`, which starts from the exact captured `SimulationState` and advances the canonical tick engine for each route action. It checks actual locked poses, resulting boards, garbage provenance, line clears, per-step garbage clears/refills and the next active piece.
- The executor respects gravity, soft-drop cadence, SRS and lock delay. It releases controls left held by the source replay before applying fresh route actions. A route that diverges, locks early, tops out or exceeds the tick budget is rejected.
- The replay-review UI animates frames only for a route that passes the complete canonical execution check. Otherwise it labels the result as a static geometric witness and gives the reason; it does not present untimed geometry as playable.
- Regression fixtures cover a successful timed soft-drop route, a mismatched landing, an already-due held soft drop and a held horizontal key whose ARR repeat would otherwise change the route.
- Validation boundary: earlier CI on commit `84108d0` passed simulation/web-input tests and the browser build, but it predates the latest UI and held-input changes. Exact-head CI [run #52096184911](https://github.com/sixtoast/Utetris-clean/actions/runs/52096184911) was still running on the immediately preceding code head when this documentation update was prepared. Do not claim current-head CI or Chromium E2E success until a fresh run completes.
- Blockfish benchmark [run #52095076235](https://github.com/sixtoast/Utetris-clean/actions/runs/52095076235) passed on commit `84108d0`; it is an offline synthetic 100L benchmark, not proof of route optimality or live execution.
- Still outstanding: exact 100L refill-route fixture, gravity/lock-delay divergence fixtures, multi-piece queue progression coverage, varied consented real-player 10L/18L/100L replay corpus, and human review of multiple coaching moments.
- No merge or production deployment has occurred. Downstack coaching remains incomplete; do not move to finesse/lookahead/T-spins.

---


## 2026-12-27 — complete move coverage and full-run key-moment timeline (PR #25 in progress)

- The replay review now builds a selectable entry for **every confirmed placement**, with no 500-move ceiling. The scrollable move list retains the original move numbers and lets each placement jump the canonical replay board to its post-lock state.
- The review also displays a scrollable list of **all evidence-backed key moments** found across the full replay. Selecting a moment jumps to its exact move; previous/next navigation remains available.
- Whole-run metrics are derived from the complete replay analytics, not the selected coaching focus. They include time, lines, pieces, average lines per piece and recorded input totals.
- Both Cheese downstack and placement-continuation samples now have a default maximum of **32 positions** (previous defaults were 12). The UI requests 32. This remains a bounded sample, not an analysis of every placement; move-by-move factual observations and key-moment detection do cover every confirmed lock.
- A found multi-piece route can be replayed as actual one-cell moves, SRS rotations and locks when the route input path is verified against the exact starting state. Gravity, DAS/ARR and lock-delay timing remain excluded; otherwise the UI falls back to static board stages and does not claim an execution replay.
- **Validation:** latest code head is pending exact-head UTetris CI and the separate pinned Blockfish synthetic 100L benchmark. No merge or production deployment has occurred. The preview remains preview-only.
- **Still incomplete:** varied consented real-player 10L/18L/100L replay coverage, human review of multiple coaching moments, and timed-route/survivability evidence. Downstack is not complete; do not move to finesse.

---

## 2026-12-27 — full-run coaching and playable route demonstration (PR #25 in progress)

- Replay stacking analysis already records every confirmed lock. The player-facing move list now displays up to 500 placements; the key-moment scan runs over **all** confirmed placements, including moments between any bounded list entries.
- Cheese downstack and placement-continuation searches now inspect up to 32 evenly distributed positions rather than 8. These deeper geometric searches remain bounded samples, not exhaustive analysis of every placement.
- The run recap reports how many placements are listed and how many full-run key moments were flagged. Placement explanations use simpler language (for example, “more trapped gaps” rather than raw metric terminology).
- A playable step-through has been added for a found multi-piece route witness: Back, Play Demonstration and Next Move show each resulting board in sequence. It is a board-by-board replay of the solver's untimed geometric witness, not a timed-input replay or proof that the sequence is fastest, safest or executable under live gravity/lock delay.
- **Validation:** implementation is on feat/visual-first-replay-review, PR [#25](https://github.com/sixtoast/Utetris-clean/pull/25), still open/draft. Exact-head CI is pending after these edits. No merge or production deployment has occurred.
- **Still incomplete:** human review of explanations, varied real-player 10L/18L/100L replay coverage, and proof that recommended continuations are useful and faithful. Downstack is not complete; do not move to finesse.

---

## 2026-12-27 — mobile post-run fix merged; Cloudflare production deployed

- [x] Merge PR [#21](https://github.com/sixtoast/Utetris-clean/pull/21) after explicit owner approval; merge commit `55c5ded13a0366823ce54004fa3c416ec0ba71e0`.
- [x] Exact PR-head GitHub Actions [run #180](https://github.com/sixtoast/Utetris-clean/actions/runs/52021234869) passed simulation/web-input tests, production browser build and Chromium E2E, including 390px mobile viewport assertions for Sprint and Cheese terminal actions.
- [x] Reconnect Cloudflare Pages project `utetris` from the legacy `sixtoast/UTetris` repository to `sixtoast/Utetris-clean`, production branch `main`; preserve `npm run build` and `dist/web` settings.
- [x] Enable Cloudflare production Git deployments; Vercel's free build-rate limit remains the reason for using the Cloudflare fallback.
- [x] Cloudflare production deployment `3b0d8e29-087a-49ab-841c-32a4c6a0072b` completed successfully; canonical production URL is https://utetris.pages.dev (version URL https://3b0d8e29.utetris.pages.dev). The deployment was built from main commit `92bc6c7b3f60a4364e02a85208be51b7526221df`.
- [ ] User to re-test the loss screen on a physical iPhone/mobile Safari; automated 390px Chromium checks are not device validation.
- [ ] Continue collecting consented real-player Cheese replays and human-review downstack explanations. Downstack remains incomplete; do not start finesse yet.

---

## 2026-12-27 — mobile post-run actions fix (implementation awaiting CI)

- [x] Put a dedicated **Export Replay** action on the result overlay after replay verification succeeds, using the same existing replay download handler.
- [x] Keep the result overlay in a compact single-column mobile layout after Sprint or Cheese ends; bring it into view and preserve a scrollable result card on narrow screens.
- [x] Add Chromium E2E assertions at a 390px viewport for the retry and replay-export actions on failed Sprint and terminal 100L Cheese runs.
- [ ] Run exact-PR-head simulation/web-input tests, production build and Chromium E2E.
- [ ] Review the diff and await explicit owner approval before merge. No deployment without approval.
- **Previous merge:** PR #20 is merged at `2123f878c3338ef373865c0a97792c380ceb9fc4`; post-merge workflow [#178](https://github.com/sixtoast/Utetris-clean/actions/runs/52020441301) passed all three CI stages.
- **Still outstanding:** real-player Cheese replay coverage and human review for downstack coaching; no physical iPhone/mobile Safari validation.

---

## 2026-12-26 — local human review for replay coaching (CI passed; awaiting merge approval)

- [x] Add a local-only assessment panel to the selected Replay Inspector explanation: accurate, unclear, misleading or unsupported, plus an optional bounded note.
- [x] Keep review records in memory only; no localStorage, server endpoint, upload or automatic telemetry.
- [x] Add an allow-listed, versioned JSON export with replay payload, board/queue state, seeds and generated player/profile identifiers excluded. User notes are included verbatim, so the UI warns against personal details.
- [x] Add unit coverage for field allow-listing, privacy exclusions, bounds, duplicate event ticks, assessment validation and export ordering.
- [x] Add a Chromium E2E for selecting a coaching explanation, saving a review, exporting JSON and restoring the assessment when returning to the same replay placement.
- [x] Exact-head GitHub Actions [run #175](https://github.com/sixtoast/Utetris-clean/actions/runs/51985569734) passed simulation/web-input tests, browser build and Chromium E2E on `7e22206a9571ecf72d8d7a1ce48c0bdf4a2aed6c`.
- [x] Inspect the exact PR diff and confirm the PR is mergeable with no outstanding review threads.
- [ ] Request explicit owner approval before merging PR [#20](https://github.com/sixtoast/Utetris-clean/pull/20).
- [ ] Inspect new feedback controls on narrow screens and with keyboard navigation; CI is not a substitute for physical iPhone/mobile Safari testing.
- [ ] Collect consented human Cheese replays across 10L/18L/100L and conduct review against the separate original replay. Feedback exports alone do not prove replay fidelity.
- Vercel status is blocked by the free build-rate limit; no deployment was initiated.
- Downstack remains incomplete. Do not start finesse/lookahead/T-spins/openers before the documented completion standard is met.

---

## 2026-12-26 — PR #18 merged; downstack evidence is the next blocker

- [x] PR [#18](https://github.com/sixtoast/Utetris-clean/pull/18) merged into `main` at `6445eea003d6b1f964822ae08aa74cbf51549ae5`.
- [x] Exact PR-head UTetris CI [#171](https://github.com/sixtoast/Utetris-clean/actions/runs/51981230089): simulation/web-input tests, browser build and Chromium E2E all passed on `185ae51e3baf58876e3426d7b4ef545bc330c943`.
- [x] Exact-head Blockfish adapter smoke [#100](https://github.com/sixtoast/Utetris-clean/actions/runs/51981230102) and 30-position benchmark [#65](https://github.com/sixtoast/Utetris-clean/actions/runs/51981230075) passed.
- [x] Multi-placement replay carries exact piece queue/HOLD state and 100L refill metadata; partial solver-only terminal HOLD extensions are explicitly reported.
- [ ] Obtain and evaluate consented real-player 10L/18L/100L Cheese replays; current benchmark positions are synthetic only.
- [ ] Human-review representative coaching explanations for route fidelity, placement counts, counterfactual claims and clarity.
- [ ] Define evidence coverage and publish limitations before declaring downstack coaching complete. Do not begin finesse/lookahead/T-spins/openers before this review.
- Vercel status check is blocked by its free build-rate limit; no manual deployment was initiated. Physical iPhone/mobile Safari testing remains outstanding.

---

## 2026-12-26 — Complete Blockfish multi-placement replay (PR #18)

- [x] Replay each Blockfish suggestion one hard-drop-delimited placement at a time through UTetris's canonical simulation.
- [x] Preserve active-piece, preview-queue and HOLD state across successive locks, including empty/occupied HOLD transitions.
- [x] Apply exact Cheese 100L refill holes and cursors between placements; report queue exhaustion, malformed segments, top-out and 100L completion explicitly.
- [x] Run the 30-position synthetic benchmark: 537/537 first-placement paths reproduced and fully applied; 13/537 complete lines finished within the known queue; 524/537 ended at Blockfish's terminal HOLD-only extension; 85/537 later landings diverged between no-refill and exact-refill replay.
- [x] Exact source-head CI [#170](https://github.com/sixtoast/Utetris-clean/actions/runs/51979129241) passed simulation/web-input tests, browser build and Chromium E2E on `b601973065cfa1a57fd275057e2722daf0f99b61`. Benchmark [#51979129267](https://github.com/sixtoast/Utetris-clean/actions/runs/51979129267) and adapter smoke [#51979129286](https://github.com/sixtoast/Utetris-clean/actions/runs/51979129286) passed.
- [ ] Validate the documentation follow-up on its new exact head before merge.
- [ ] Obtain explicit owner approval before merging PR #18, as required by `AGENTS.md`.
- [ ] Build a consented, privacy-safe sample of real-player 10L/18L/100L Cheese replays and conduct human review. Synthetic solver output is not human-player evidence. Downstack remains incomplete.

## 2026-12-26 — Blockfish bottom-row objective benchmark (PR #16)

Earlier dated checklists below preserve the state recorded at the time; this section is current.

- [x] PR [#15](https://github.com/sixtoast/Utetris-clean/pull/15) merged at `f30678ce7c18df01c50627f60a76efca27cbe23d`; exact-head and post-merge CI passed.
- [x] Generate deterministic 100L Cheese positions from three fixed seeds, reconstructed through the canonical engine, preserving and fingerprinting the exact refill-hole sequence and cursor.
- [x] Run pinned Blockfish offline and replay every first-placement suggestion through UTetris's canonical SRS/lock/provenance logic.
- [x] Add the optional `initial-bottom-garbage-row-clear` objective. It tracks the original bottom-most garbage row through line-clear compaction and exact refill, and can continue after clearing an upper row. The existing default objective remains unchanged.
- [x] Add a regression proving a target-row clear that immediately tops out is not accepted as a successful recovery.
- [x] Compare no-HOLD first placements with retained UTetris route witnesses, requiring the route's residue trace to clear the initial bottom-most garbage row. Blocked paths and HOLD-classification mismatches are excluded.
- [x] Three-seed smoke [run #79](https://github.com/sixtoast/Utetris-clean/actions/runs/51974050579): 45/45 suggestions reproduced and were fully applied; zero bottom-row route witnesses. All three bottom-row searches exhausted their node budgets.
- [x] Objective-aligned 30-position run [#44](https://github.com/sixtoast/Utetris-clean/actions/runs/51974050613): 537/537 suggestions reproduced and were fully applied; zero blocked paths. All 30 bottom-row searches exhausted the 512-node budget; none completed exhaustively and none retained a route. This is inconclusive, not proof of no route.
- [x] Exact code-head CI [run #144](https://github.com/sixtoast/Utetris-clean/actions/runs/51974050626) and post-merge main CI [run #145](https://github.com/sixtoast/Utetris-clean/actions/runs/51974839782): 555 simulation tests, 83 web-input tests, 12 adapter/corpus tests, production build and 56/56 Chromium E2E passed.
- [x] PR #16 merge triggered automatic Vercel production deployment `dpl_JAB2RSR54yuJu9iSN27d6Gba3VSV`, which reached READY. No manual deployment was initiated and no physical-device gameplay test is claimed.
- [ ] Replay complete Blockfish multi-placement lines through UTetris with exact queue/HOLD/refill handling. Current comparison validates only the first placement.
- [ ] Add varied real-player 10L/18L/100L Cheese replays, coverage reporting and human review. Downstack remains incomplete.

## 2026-12-26 — slower successful Sprint record integrity

- [x] PR [#12](https://github.com/sixtoast/Utetris-clean/pull/12) merged at `3a7f1737ade07bd1a6d174507bc1d9197f559697`.
- [x] Exact-head run [#43](https://github.com/sixtoast/Utetris-clean/actions/runs/51936413522): 537 simulation tests, 83 web-input tests, production build and 55/55 Chromium E2E passed.
- [x] Confirmed Vercel production deployment for the PR #12 merge commit reached READY.
- [x] Added a deterministic E2E for a slower successful 40-line run preserving the existing faster PB and verified Foundations baseline.
- [x] Initial run [#45](https://github.com/sixtoast/Utetris-clean/actions/runs/51937199149): 537 simulation tests, 83 web-input tests and production build passed; slower-success test passed; 55/56 Chromium E2E passed. The unrelated timer test failed because it waited for an exact `00:00.00` after restart even though the live timer advances immediately.
- [x] Made the timer assertion frame-safe by checking the restarted value remains below half a second.
- [x] Exact-head run [#48](https://github.com/sixtoast/Utetris-clean/actions/runs/51937981874) passed 537 simulation tests, 83 web-input tests, production build and 56/56 Chromium E2E; PR #13 merged at `549ceed4258234122b300fb1cb531b3f795f9b32`.
- [ ] Continue the wider Sprint audit; physical iPhone/mobile Safari validation remains outstanding.
- [ ] Downstack remains incomplete pending varied real-player 10L/18L/100L replay evaluation, representative corpus coverage, human review and fair optional Blockfish comparison.

## 2026-12-26 — PR #11 merged; Sprint timer lifecycle audit continued

- [x] PR [#11](https://github.com/sixtoast/Utetris-clean/pull/11) squash-merged at `58780d69880a2e9d77f2b46a0f669de5ad788157`.
- [x] Exact PR-head run [#39](https://github.com/sixtoast/Utetris-clean/actions/runs/51935576492): 537 simulation tests, 83 web-input tests, production build and 54/54 Chromium E2E passed.
- [x] Failed-run E2E verifies starts/history increment, previous PB and Foundations baseline remain unchanged, and the failed replay remains verified/exportable.
- [x] Confirmed Vercel production deployment for the merge commit reached READY.
- [x] Opened PR [#12](https://github.com/sixtoast/Utetris-clean/pull/12) with a focused timer lifecycle E2E: timer advances, freezes on pause, resumes, and resets on restart.
- [ ] Validate the final PR #12 head and review the exact diff before merging.
- [ ] Continue the wider Sprint audit; physical iPhone/mobile Safari validation remains outstanding.
- [ ] Downstack remains incomplete pending varied real-player 10L/18L/100L replay evaluation, representative corpus coverage, human review and fair optional Blockfish comparison.

## 2026-12-26 — PR #10 merged; Sprint result-record audit started

- [x] PR [#10](https://github.com/sixtoast/Utetris-clean/pull/10) squash-merged at `9c1f1a5aaa1b5553825100864e51ca3eb91f64a6` after exact final PR-head CI passed.
- [x] Exact final PR-head run [#38](https://github.com/sixtoast/Utetris-clean/actions/runs/51934494694): 537 simulation tests, 83 web-input tests, production build, and 54/54 Chromium E2E passed.
- [x] Confirmed Vercel production deployment for the merge commit reached READY; production alias is https://utetris-clean.vercel.app.
- [x] Started the focused Sprint audit with an E2E regression for failed-run record integrity: preserve PB and Foundations baseline, count the failed attempt, and retain its verified replay.
- [ ] Validate the new regression on the exact feature-branch head and inspect the broader Sprint journey before claiming the audit complete.
- [ ] Physical iPhone/mobile Safari validation remains outstanding.
- [ ] Downstack remains incomplete pending varied real-player 10L/18L/100L replays, representative coverage, human review, and fair optional Blockfish comparison.

## 2026-12-26 — exact-head validation after replay-inspector visibility fix

- [x] Confirmed replay-derived downstack practice retains the Replay Inspector only when a verified source replay exists; ordinary active gameplay still hides it.
- [x] Exact PR-head GitHub Actions run [#36](https://github.com/sixtoast/Utetris-clean/actions/runs/51933561534) passed on `c6eff8e1bdae7ba8edc58b555cf3fada567712d8`.
- [x] Simulation tests: 537 passed; web-input tests: 83 passed; production build passed; Chromium E2E: 54/54 passed.
- [x] Confirmed the Sprint keyboard start/pause/resume journey, including focus transfer, and replay-derived Cheese practice/export visibility both pass in Chromium.
- [ ] Update the final project-state, task, session and analysis/review documentation; validate the resulting documentation commit on exact head.
- [ ] Complete final PR diff/history/review-thread inspection and merge only after the final documentation commit is green.
- [ ] Physical iPhone/mobile Safari testing remains outstanding.
- [ ] Downstack completion remains blocked on varied real-player replay evaluation, representative corpus coverage, human review and fair optional Blockfish comparison.

## 2026-12-25 — bounded downstack route-search correction

- [x] Replace the accidental breadth-first frontier traversal with actual bounded depth-first traversal.
- [x] Order sampled candidates by how many original-garbage openings they fill; this affects search order only and is not a move-quality score.
- [x] Correct the two O-piece route-comparison fixtures to contain two separate, individually clearable two-cell openings.
- [x] Update the node-budget regression to describe and assert depth-first discovery behaviour.
- [ ] Validate simulation/web-input tests, production build and Chromium E2E on exact head `f98bffe77d15b68e7037948ccc68fb5aa36b4779` (Actions run [#17](https://github.com/sixtoast/Utetris-clean/actions/runs/51771880384)).
- [ ] Recheck Sprint keyboard E2E and physical iPhone separately.

## 2026-12-25 — Sprint Space resume isolation

- [x] Assert that Space resumes a paused run without also hard-dropping or locking the active piece.
- [ ] Execute the focused Sprint keyboard journey on the exact PR head; then run the wider checks.


## 2026-12-25 — PR diff documentation integrity

- [x] Review the complete PR diff and identify the accidental replacement of the 1,009-line project-state history with only the recent update log.
- [x] Restore the original project-state history and retain the recent branch updates, with a new authoritative status section at the top.
- [ ] Recheck the final PR diff and exact-head validation before merge.


## 2026-12-25 — Sprint native keyboard control activation

- [x] Preserve native Enter activation for focused buttons rather than consuming it as a game key.
- [x] Preserve native Space activation for focused buttons, with the deliberate active-play exception that Space on the focused Pause button remains hard drop; when paused, Space activates Resume.
- [x] Extend the Sprint controls journey regression to cover Space hard drop while active, Enter pause, Space resume, Escape pause and visible-control resume.
- [ ] Execute the focused Sprint E2E and broader exact-head suite; inspect narrow viewport and physical iPhone separately.


## 2026-12-24 — Sprint keyboard-start focus coverage

- [x] Extend the Sprint start/pause/resume browser test to start from the visible overlay using Enter, then assert focus transfers to the visible pause control.
- [ ] Execute the focused browser test and broader suite on the exact PR head; physical iPhone validation remains separate.

## 2026-12-24 — balanced Sprint and downstack workstreams

- [ ] Audit the complete Sprint player journey against the v0.1 ruleset and existing tests: start/restart/pause/resume, timer/result semantics, input/focus, replay capture/review, local records and responsive controls.
- [x] Fix the evidenced focus loss when the start overlay is hidden; transfer focus to the visible pause control and update its E2E expectation.
- [ ] Run the focused Sprint E2E and broader exact-head suite when a free runner is available; verify on a physical iPhone separately.
- [ ] Close downstack's existing real-run/human-review and validation gaps without adding solver depth or synthetic-only work unless a concrete blocker requires it.
- [ ] After Sprint audit, select the next highest-value solo-play milestone from the roadmap; do not wait for downstack completion to make unrelated player-facing improvements.

## 2026-12-24 — Sprint start focus hand-off

- [x] When starting from the visible run overlay, move keyboard focus to the visible pause control after the overlay is hidden.
- [x] Update the Sprint start/pause/resume E2E expectation to verify focus remains on visible, actionable UI.
- [ ] Execute the focused Sprint E2E and the full suite on the exact branch head; inspect desktop and narrow-screen behaviour.
- [ ] Continue the wider Sprint completion review rather than treating this accessibility fix as Sprint completion.

## 2026-12-24 — synthetic route depth and outcome reporting

- [x] Report each found witness's placement depth.
- [x] Report each run's Cheese target, confirmed lock count, original garbage rows cleared and terminal status.
- [ ] Execute and inspect the diagnostic output; distinguish route discovery from actual garbage-clearing outcomes.
- [ ] Add varied real player replays and human review.

## 2026-12-24 — measurable solver-guided trace coverage

- [x] Count route-guided, direct-clear-guided and fallback placements in the synthetic corpus.
- [x] Emit the coverage distribution as a test diagnostic and ensure every replay lock is accounted for.
- [x] Set each replay's validation duration ceiling from its actual deterministic duration.
- [ ] Execute focused tests and inspect the reported distribution; still blocked by unavailable free runner/local checkout.
- [ ] Add real player replays and human review before completion.

## 2026-12-24 — solver-guided Cheese trace coverage

- [x] Add deterministic solver-guided synthetic replay traces across 10L, 18L and 100L Cheese.
- [x] Execute chosen route/direct-clear input paths through the canonical tick engine and reconstruct the same run from replay events.
- [x] Check deterministic replay-derived coaching observations and one lock per selected placement.
- [ ] Execute the focused simulation tests and inspect the trace distribution; the new test is authored but unexecuted.
- [ ] Add real player replay evaluation and human review before making downstack completion claims.

## 2026-12-24 — alternative route outcome context

- [x] Show each retained alternative's first-placement board together with its complete bounded witness outcome (garbage rows, placements, lines, peak maximum-height increase and remaining holes).
- [ ] Browser-verify the route panel at desktop and narrow widths; then expand garbage-directed trace coverage and human review.
- [ ] Run exact-head unit tests, production build and E2E when a free runner is available.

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
## 2026-12-24 — connect bounded longer routes to replay review

- Sampled Cheese replay positions now run the bounded four-/five-piece route search only when no direct, two-piece or three-piece witness was found and at least four exact upcoming pieces are available.
- The first search piece starts from the replay's actual active pose; future HOLD is not searched. For 100L, the search receives the exact hole sequence and generated/cleared row cursors from replay state.
- Replay review can identify a four-/five-piece recovery key moment and display the post-lock board after each placement in a horizontally scrollable five-stage sequence.
- Search budgets remain bounded (96 nodes, 12 candidates per node, eight route witnesses; at most eight replay positions). It runs during replay analysis, not the live input loop.
- Added tests for key-moment labelling and replay evidence exposure. Tests are authored but **not executed**; exact 100L replay integration still needs a dedicated fixture.

## 2026-12-24 — correct covered-hole tracing and final-state reporting

- Changed residue tracing to enumerate original hole columns from garbage provenance, including holes currently covered by player-built cells. Added `initialHoleOpen` to distinguish a covered hole from cells stacked above it.
- Changed trace status to describe the latest board while preserving the first historical residue-clear placement separately. Later placements that rebuild residue now report `residue-remains`.
- Added regression fixtures for a covered original hole and residue rebuilt after a natural clear. Tests are authored but **not executed**.

## 2026-12-24 — trace residue above original garbage holes

- Added `inspectDownstackRouteResidue` to follow each initial original-garbage row and open column through route snapshots, line-clear compaction and 100L refill.
- Records player-built cells above each hole, whether the hole remains open, and whether residue disappears after a line clear above the tracked garbage row. It distinguishes garbage-row clear, residue-cleared-before-garbage, residue remaining, no observed residue and row shifted out.
- Added fixtures for a reproducible T placement clearing a player-built row above a garbage hole and for an uncleared row tracked through a bottom-row clear plus refill. Tests are authored but **not executed**.
- This is exact row/column observation, not yet proof of extra placements avoided/required; no counterfactual route comparison or replay UI integration yet.

## 2026-12-24 — collect and compare bounded downstack route alternatives

- Extended `inspectMultiPieceDownstackRoute` to retain up to eight distinct terminal board/provenance witnesses by default (hard cap 32), rather than returning immediately on the first original-garbage clear. Each witness stops at its first garbage clear and routes are discovered by piece depth.
- Added factual per-route comparisons: placements to clear, total lines, original-garbage rows, rows without original-garbage provenance, remaining garbage openings, occupied cells above surviving openings, and initial/final/peak stack-height and hole metrics.
- Equivalent terminal states with identical piece depth, line-clear total and peak-height history are deduplicated; distinct measured upstack histories are retained. Route-limit truncation is explicit and makes the search incomplete. Different input histories with the same signature can still be merged.
- These are descriptive measurements, not route grades. Non-garbage rows cleared are not automatically labelled as residue, and occupied cells above a remaining opening are not asserted to require an extra placement.
- Added regression fixtures for multiple distinct routes from the same position and route-cap truncation. Tests are authored but **not executed**. Replay UI integration, exact residue lineage, and real-run evaluation remain outstanding.

## 2026-12-24 — implement first bounded multi-piece downstack search

- Added `inspectMultiPieceDownstackRoute` to the simulation package. It searches one to five exact known pieces, deduplicates board/provenance states, and enforces configurable caps on total discovered states (including queued frontier states) and per-state candidate sampling, preventing the frontier from growing beyond the node budget.
- Route witnesses preserve each landing/input path and post-resolution board + original-garbage mask. Optional 100L refill uses only the supplied deterministic hole sequence, generated-row cursor and already-cleared-row count; it preserves the canonical engine's clear-objective-before-top-out/refill ordering.
- Search stops at the first original-garbage clear; it does not yet compare complete routes, measure residue cost, search HOLD or integrate with replay review. No route within a bounded search is not described as impossible.
- Added unit tests for a multi-piece witness with a five-piece preview, exact refill, budget-limited no-route wording, queued-frontier state caps and the five-piece horizon. Tests are authored but **not executed**; no runtime or CI validation is claimed.
- Continue on PR #10's existing branch. Next: validate this core increment, then add multi-route comparison and integrate it into selected replay positions.

## 2026-12-24 — assess Blockfish maintenance and solver alternatives

- Reviewed Blockfish's formal release history separately from repository activity. The release age is a valid maintenance concern, but GitHub's organisation listing reports later source activity (13 July 2025), so the source should not be described as untouched for five years.
- Compared Cold Clear 2, Tetr Online, Zetris and ZetrisV2. None is established by the available evidence as a direct Cheese downstack replacement; their objectives and/or coaching outputs differ.
- Added [DOWNSTACK_SOLVER_RESEARCH.md](DOWNSTACK_SOLVER_RESEARCH.md) with evidence, licensing notes, fit assessment and a fair benchmark approach.
- Decision: implement bounded route analysis in UTetris's canonical simulation engine; retain Blockfish as an optional, ruleset-aligned external benchmark. No dependency, external code or service added.
- Source review only: no candidate was executed or benchmarked. PR #10 remains open/unmerged; no exact-head test run is claimed.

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

## 2026-12-24 — community-informed garbage-opening coaching

- Reviewed player downstack guidance from Tetris Concept, the TETRIS-FAQ Cheese guide and How to Tetris, plus community tools Blockfish, four-tris and Fumen.
- Changed replay review focus priority so a recorded lock that covers previously empty cells in a surviving original-garbage row, with no immediate clear for the next piece, takes precedence over a generic sampled-alternative comparison.
- The coach now names the affected columns and explains the potential extra upstack required before reaching the garbage. It remains a cue, not a mistake verdict.
- Blockfish is retained as a future benchmark/reference only: it is a separate Rust Cheese solver under LGPL-2.1, not a drop-in dependency. No external code or dependency was added.
- Added a regression assertion for exact affected-column coaching. Exact-head tests/build/E2E have not run; no runtime validation is claimed.

## 2026-12-24 — specify next-stage community-informed downstack analysis

- Added [docs/DOWNSTACK_ANALYSIS_PLAN.md](DOWNSTACK_ANALYSIS_PLAN.md) covering an explicitly bounded search over up to five known preview pieces, original-garbage row tracking, real residue cost, temporary-upstack and dirty/non-linear route comparisons, board-centred route review, and fair Blockfish benchmark criteria.
- Grounded the scope in Tetris Concept, TETRIS-FAQ Cheese guidance, How to Tetris' advanced downstacking material, Blockfish's own README/licence, and Four-tris practice references.
- Important correction to overly simple coaching: covering a hole is not automatically a mistake. Residue can clear naturally, and a temporary upstack or dirty placement can create a better continuation. Existing access warnings must remain cues, not grades.
- This is a documented design/roadmap increment only. No five-piece search, route-cost engine, new dependency or solver integration has been implemented yet. Existing analysis remains bounded to direct, two-piece and three-piece witnesses.
- Exact-head tests/build/E2E remain unrun; no runtime validation is claimed.

# UTetris Active Tasks

**Last updated:** 2026-12-24  
**Canonical repository:** `sixtoast/Utetris-clean`

## Completed — clean port PR #1 merged

- [x] Sync the latest PR source to the GitLab Beta mirror.
- [x] Run deterministic simulation tests: 519 passed, 0 failed.
- [x] Run web input tests: passed.
- [x] Build the production web application: passed.
- [x] Run Chromium Playwright E2E: 54 passed, 0 failed, including worker fallback, pause/resume focus, replay playback, mobile layouts, Cheese races and both prepared lessons.
- [x] Verify the source-matched GitLab validation mirror, merge PR #1 at its exact head SHA, and confirm the resulting `main` commit `9177af15045eb129db71729165e2845b7f88e852`.
- [ ] Validate the complete player journey on a physical iPhone/mobile Safari. This remains a separate acceptance step.

Successful CI evidence: [pipeline 3243672060](https://gitlab.com/six-group5701852/utetris/-/pipelines/3243672060) validated the code changes and [pipeline 3243688950](https://gitlab.com/six-group5701852/utetris/-/pipelines/3243688950) revalidated the final documentation update. No local tests were run. CircleCI usage is exhausted; do not trigger CircleCI or use paid CI.

The source transfer itself is complete and verified: 152 files, including all seven original incoming images, match the legacy main tree by Git blob SHA.

## Completed — replay-derived downstack coaching PR #2 merged

- [x] Add a replay-level next-practice focus based on actual Cheese placements and link it to the relevant replay tick.
- [x] Show bounded direct, two-piece and three-piece geometric route witnesses with concrete input-path examples.
- [x] Offer one-to-three-piece practice only where a witness exists, starting from the exact replay board, active piece, queue and original-garbage provenance.
- [x] Preserve the source replay for review/export and keep practice attempts separate from Sprint results and personal bests.
- [x] Merge PR #2 at `e79ca5b1c5b86d5705ab0261be0955fe87f465ae` after full CI validation.
- [x] Pass source-matched GitLab Beta pipeline [3243790304](https://gitlab.com/six-group5701852/utetris/-/pipelines/3243790304): 519 simulation tests, 58 web tests, production build and 54/54 Chromium E2E tests.

## Current product priority — finish downstack coaching

Continue UT-012 using sustained Cheese runs, varied piece sequences and garbage patterns, and replay evidence. Build coaching around what the player actually did, not predetermined permutations or generic stack advice. Replay-derived attempts are tracked locally against the exact board, garbage mask, active piece, queue and witness window; repeat guidance is limited to the same exact position. PR #4 added exact-position history, and PR #6 made its identity ruleset/randomiser-version-aware and showed that history during practice. PR #8 added descriptive cross-run sample summaries across distinct seeds, separated by witness window, Cheese target (10L, 18L or 100L), garbage generator and mechanics version. It was squash-merged at `cdf8e8c18dc17d551e2154ad4843e2c4b0943136`; source-matched GitLab Beta pipeline [3244187652](https://gitlab.com/six-group5701852/utetris/-/pipelines/3244187652) passed 519 simulation tests, 64 web tests, production build and 54/54 Chromium E2E tests. Pass rates are attempt-weighted and shown with distinct seed/position counts; they are not a skill rating. The next increment adds an earliest-retained-completed result per exact position so repeated retries do not dominate every summary. PR #10 also introduces an interactive replay game review: a chronological lock list selects the corresponding post-lock board state, updates evidence-based coaching, and shows the observed landing beside bounded geometric alternatives. See [REPLAY_GAME_REVIEW.md](REPLAY_GAME_REVIEW.md) for the interaction design, evidence rules, limitations and next stages. The position-balanced evidence passed GitLab pipeline 3244391568. The first interactive-review snapshot passed pipeline [3244414388](https://gitlab.com/six-group5701852/utetris/-/pipelines/3244414388) with 519 simulation tests, 70 web tests, a production build and 54/54 Chromium E2E tests. Final exact-source pipeline [3244443066](https://gitlab.com/six-group5701852/utetris/-/pipelines/3244443066) passed 519 simulation tests, 70 web tests, production build and 54/54 Chromium E2E tests, including the live-Cheese alternative comparison. All 13 changed files matched between GitHub and GitLab. Validate the player journey across varied Cheese runs and define a defensible completion standard before moving on to finesse.

## Replay review increment — PR #10

The review now also has evidence-based **Previous / Next key moment** navigation across its sampled move list. In Cheese replays it promotes exact replay-derived direct-clear, two-piece setup, three-piece recovery and blocked/narrowed original-garbage opening witnesses ahead of generic line-clear/hole/height events at the same tick. Destinations must match a sampled move-list entry; detail text explains the bounded untimed witness. Every destination remains selectable in the move list. No severity threshold or strategic move grade is inferred. Unit and seeded Sprint browser E2E coverage were added; all 15 changed PR file contents match exactly in the GitLab validation mirror, including the three follow-up status-document updates; pipeline [3244554783](https://gitlab.com/six-group5701852/utetris/-/pipelines/3244554783) was rejected before runner startup with `ci_quota_exceeded`, so no tests ran.

The review now supports move selection, post-lock board navigation, factual coaching, bounded alternative-board comparisons and a one-placement retry from the exact pre-lock replay state. The retry is verified by re-executing its inputs through the canonical tick engine, compares the original landing and full resulting board, preserves Cheese/100L state and HOLD availability, exposes a retry action after review, and returns to the original review. It is deliberately not a move grade and does not affect Sprint records or persistent practice history. Unit and seeded browser E2E coverage were added. Exact-source GitLab pipeline [3244499666](https://gitlab.com/six-group5701852/utetris/-/pipelines/3244499666) was rejected before runner startup due to exhausted CI quota; this is blocked validation, not a code-test failure. Subsequent HOLD-state and retry-action corrections are also unvalidated and require a fresh exact-head pipeline when quota is available. A fresh Vercel preview was blocked by the free daily deployment limit. The latest available preview is from an earlier commit and is not valid evidence for the retry feature.

## Next training priorities

After downstack coaching is complete:
1. Finesse, grounded in the active input model and actual input logs.
2. Lookahead and queue planning.
3. T-spins, openers, combos and perfect clears.

## Legacy PR review

Old-repository PRs #213–#217 and #268 were selectively consolidated into clean PR #1 and squash-merged at `9177af15045eb129db71729165e2845b7f88e852`. PR #2 then added replay-level downstack focus, concrete geometric route guidance and replay-derived practice, and was squash-merged at `e79ca5b1c5b86d5705ab0261be0955fe87f465ae`. Both increments are now part of `main`. Do not recreate old branches or import unrelated stacked-branch changes.

## Ongoing constraints

- One active feature branch wherever possible; reuse it for related work.
- No live human multiplayer, matchmaking or online lobbies.
- Bots are approved as a future offline/solo feature.
- R0 budget; no paid services or deployments without explicit approval.
- Do not claim CI, build, browser, mobile or production validation that has not occurred.


## Long-run replay key-moment alignment — PR #10

The 200-placement move-list sampler now reserves the exact ticks used by the Cheese downstack key-moment analysis, then samples the remaining slots across the replay. This keeps every bounded downstack key moment selectable on long runs without increasing the list cap; original move numbers remain intact. A 401-placement unit test was added. Validation has not run locally or in CI; keep PR #10 open until exact-head checks pass.


The latest documentation checkpoint is `e97be61d7601a9835181bc1137db8d26bf8e275c`; the long-run move-list fix itself is in implementation commit `f6f37e84055d4287210e13a841ab6807218bf846`. Exact-head tests/build/E2E remain pending. The Vercel check is a deployment-rate-limit failure, not a test result.


## Progressive replay retry hints — PR #10

The retry's fixed generic hint text has been replaced with a three-step sequence grounded in the selected replay lock: piece/stack observation, recorded orientation and column relative to the retry's starting orientation, then exact pose and line-clear outcome. The final hint explicitly avoids claiming optimality. A focused unit regression test verifies the evidence is reflected accurately. Exact-head CI remains blocked by GitLab's exhausted quota; do not merge until validation succeeds.


## Cheese terminal paint responsiveness

A mobile Safari report showed a frozen Cheese board with no result panel. Replay verification and multiple coaching inspections were running synchronously immediately after the result overlay was revealed. The focused fix defers that work until after a browser frame/task boundary and guards against stale completion after a retry. A 390×844 Cheese terminal E2E viewport was added. Exact-head validation is pending; do not merge or deploy until checks pass.


## Cheese result actions — merged; physical verification pending

PR #23 was squash-merged to `main` at `46a286d805358aea003e7fa7a48a891aaba1b998` after exact-head simulation/web-input, browser build and Chromium E2E checks passed. Cheese retry explicitly restarts the same seeded challenge; verified replay export is no longer gated by optional coaching inspection. The 390×844 browser regression journey passed. Physical iPhone verification remains outstanding, and production deployment requires explicit owner approval.


## Cheese result-screen responsiveness follow-up — validation pending

The owner confirmed that PR #23's deployed fix still leaves both Cheese result actions unusable on iPhone, including on the exact deployment URL. The mobile-sized Chromium click test was insufficient evidence of Safari touch behaviour.

The follow-up keeps the verified replay export and retry controls out of the synchronous coaching-analysis path. Cheese replay coaching is now prepared only after the player explicitly selects **VIEW RUN ANALYSIS**; the verified replay summary/playback and export remain available first. The focused E2E journey now uses a Playwright context with mobile emulation and touchscreen taps rather than desktop-style clicks.

This is a targeted hypothesis-driven correction, not proof of an iPhone fix. Exact-head CI, production build, browser E2E and physical iPhone Safari verification remain pending. Do not merge or deploy until the exact PR head passes CI and the owner can retest the live result screen.


### Owner observation: challenge-length-specific delay

The owner reports that the frozen result screen and missing replay reproduce on Cheese 10L and 100L, while 18L eventually recovers and displays the updated result. This supports a workload-sensitive main-thread blocking hypothesis but does not prove it. The PR #24 mobile touchscreen regression journey now covers 10L, 18L and 100L separately, requiring replay export and same-challenge retry on each.


### CI finding — PR #24 run 52029872918

The first mobile E2E attempt timed out on the 10L and 18L cases because the test waited only for `TOP OUT`. Cheese can also terminate successfully with `CHEESE CLEARED`; the test did not accept both valid terminal outcomes. The custom browser context also closed during timeout teardown and masked the original assertion, so teardown now tolerates an already-closed context. The regression now waits for either terminal status before checking replay export and same-challenge retry. This corrects the test assumption; it does not establish the original iPhone bug is fixed. Re-run exact-head CI before any merge.


### CI finding — PR #24 run 52030649983

Simulation/web-input tests passed (88 tests) and the production browser build passed. Chromium E2E passed 56 tests, then the new 10L touchscreen journey timed out waiting for `#mode-cheese-button`: the test created its own browser context but never navigated that page to the app. The 18L and 100L journeys did not run. Commit `b115fce1273f6cc22cc58d2e84147ba239965904` sets a base URL and explicitly loads the app before tapping. This is a regression-test harness fix only; it does not prove the iPhone Safari issue is fixed. Await a new exact-head CI run.


### PR #24 accuracy correction — replay capture versus verification

The latest exact-head CI run `52032098601` passed, including the 10L/18L/100L touchscreen-emulated journeys. Code review found that `createReplayPlayback()` validates the replay envelope and creates its initial state, but does not execute the event stream to the terminal tick. The Cheese result UI therefore must say **captured**, not **verified**, until playback reaches the end and `expectedResultVerified` becomes true. The result path still exposes export after structural validation; this wording correction does not claim full replay verification or physical iPhone Safari success. PR #24 remains open and unmerged pending a fresh exact-head CI run for this correction and owner device retest.


## Visual-first replay review — PR #25

Use the owner's uploaded `utetris-cheese-failed-2026-12-27T01-03-00-026Z.json` as the first real-player case. The branch re-executes the replay through UTetris's canonical engine, checks terminal result and final board, and inspects eight replay positions for downstack evidence. The visual summary presents the run result and one focus position; board comparisons must be tied to that same tick. Detailed metrics stay in the closed advanced section. Practice is only offered from the exact focus position when a reproducible route exists. Exact-head CI is running on the latest branch commit; no production deployment is requested. Downstack is not complete and finesse remains blocked.


## PR #25 — next validation checkpoint

- Continue on `feat/visual-first-replay-review`; do not create another branch.
- Validate sampled-alternative practice against the owner's 10L replay: exact pre-lock state and queue, alternative landing, line-clear result, resulting board and return to the original review.
- Require exact-head CI, inspect any failing browser assertion, and retain the explicit limitations around untimed geometric evidence. Review varied 10L/18L/100L Cheese replays and human feedback before calling downstack coaching complete.
- PR #25 remains draft and unmerged. Do not merge or deploy without explicit owner approval.


### Latest CI correction

Run `52040552213` passed simulation/web-input tests and the browser build; 59/60 Chromium E2E tests passed. The 100L failure was a test-only selector assumption that visual alternative practice and downstack practice must share a tick. The test now validates the downstack drill through its own evidence button. Re-run exact-head CI before considering the PR complete.


### PR #25 exact-head CI result

Run [#52041107657](https://github.com/sixtoast/Utetris-clean/actions/runs/52041107657) passed on `2ac97cc9caeb1eb06c4d7556619578878e9b4878`: simulation/web-input tests, production browser build and 60/60 Chromium E2E. The Cloudflare Pages PR preview check passed. Next: human-review the real-player analysis and validate varied Cheese replays; do not mark downstack complete or move to finesse yet.

## PR #25 — canonical route execution regression follow-up

The exact-head CI run `52100056793` failed one assertion in the held-soft-drop fixture (567/568 simulation tests passed; browser build and E2E were skipped). The fixture starts with soft drop already due on the initial tick, so the first drop does not incur a 12-tick wait. The second drop is 12 ticks later and hard drop takes one more tick: 14 total, not 26. The test now expects 14 while retaining checks for exactly two drops, 12-tick spacing and the exact resulting board. Correction commit: `c44aa0d622b0de602f2c850c65cc101a6a9863e8`. Exact-head CI is pending. Continue on the same branch; do not merge/deploy or move on from downstack.

## PR #25 — exact 100L canonical route execution

Added commit `e41f93efcf4453b56fee45d23f08e47845090709` with a simulation regression that obtains a one-piece 100L route witness and executes it through the canonical engine, asserting the exact next refill hole, garbage counters, board and provenance. Exact-head CI #282 is pending. Continue with gravity-induced divergence, lock-delay/survivability, and multi-piece queue progression; retain real-player replay, human-review and physical iPhone requirements. Do not merge/deploy or mark downstack complete.



## PR #25 — exact-head validation checkpoint (2026-12-27)

- Source head `9a80966f77b73267666e081f58395fbf15680a90` on the existing `feat/visual-first-replay-review` branch; keep PR #25 draft and unmerged.
- [UTetris CI #311](https://github.com/sixtoast/Utetris-clean/actions/runs/52127849795) passed 574 simulation-core, 92 web-input and 14 Blockfish-adapter tests, browser production build and 64/64 Chromium E2E tests.
- The move-number/practice-position regression is green: sampled-alternative practice begins before the selected move; downstack-route practice begins after it. The latest commit changes only the E2E assertion.
- [Blockfish #132](https://github.com/sixtoast/Utetris-clean/actions/runs/52127849794) passed its pinned build and bounded three-seed synthetic 100L comparison; [artifact](https://github.com/sixtoast/Utetris-clean/actions/runs/52127849794/artifacts/17983785652). Compatibility evidence only, not optimality proof.
- Next highest-value work: broaden varied real-player Cheese runs, human-review multiple replay moments and canonical routes, and physically test route review on iPhone Safari. Keep the 32-position analysis/search bounds explicit. Downstack completion remains blocked on these criteria.
- No merge, deployment, local test or physical-device test is claimed. GitHub Actions ran these checks; CircleCI integration remains unconfirmed.


## 2026-12-28 — real-player audit and continuation comparison checkpoint

- Current source head before this follow-up: `284548507682a52909f4df7b468e3222d1ec2bfb`; exact-head [UTetris CI #351](https://github.com/sixtoast/Utetris-clean/actions/runs/52292100744) passed simulation/web-input, browser build and 64/64 Chromium E2E.
- The 10L/18L/100L replay audit sampled 12 lock positions per replay. Primary witnesses: 1/12, 8/12 and 1/12 respectively. The 10L and 100L searches were frequently bounded without a route; no impossibility claim is supported.
- Existing fixtures already cover covered-hole O/O setup, three-piece overhang recovery, residue tracking/rebuilding, exact refill/row compaction, same-position route comparisons and four-/five-placement recovery. These are not outstanding test gaps.
- New implementation adds the opt-in `known-piece-horizon` route objective, which continues after the first garbage clear through the remaining supplied pieces and records factual terminal comparisons. The existing first-clear objective and production DFS default remain unchanged.
- New regression uses the same board and `T,O,I` queue to assert the distinction between the two-piece first-clear witness and the three-piece continuation. Exact-head CI for this follow-up is pending.
- Outstanding acceptance: representative additional human Cheese replays, human review of coaching claims/routes, temporary-cover/upstack continuation examples with measurable outcomes, and physical iPhone Safari validation. Downstack coaching remains incomplete; do not move to finesse/lookahead/T-spins/openers.
- PR #25 remains draft/open/unmerged. No deployment. CircleCI integration remains unconfirmed; validation is GitHub Actions.

- [ ] Fix known-piece-horizon route retention: no-clear full-preview paths must not consume the route cap; require a garbage-clear witness before recording a horizon route. CI #353 identified this defect on `b89ba92`; correction pending exact-head CI.


## 2026-12-28 — latest validation checkpoint

- [Blockfish adapter smoke #134](https://github.com/sixtoast/Utetris-clean/actions/runs/52340946543) passed on source commit `092910b241af0856b16d80bf9a0f63546962cc3e`: 45/45 suggestions from three synthetic 100L positions reproduced and fully applied; 0 rejected, 0 blocked paths, 0 HOLD classification mismatches.
- Important limitation: 31/45 exact-refill landing divergences, 0 bottom-garbage clears, and 0 UTetris bottom-objective routes found. All three corpus positions are synthetic; route searches did not report completion. Do not interpret this as evidence of route absence or strategy quality.
- Exact-head UTetris CI #355 and Blockfish 30-position benchmark #176 are still running. Wait for exact results before accepting the full-preview test or drawing further conclusions.


## 2026-12-28 — benchmark #177 checkpoint

- [Benchmark #177](https://github.com/sixtoast/Utetris-clean/actions/runs/52341494348) passed: 30 synthetic positions, 537/537 suggestions reproduced/applied, 85 exact-refill landing divergences, 13 complete sequences, 524 HOLD-only partial tails, 0 bottom-garbage clears and 0 retained bottom-objective routes. All 30 beam searches were incomplete after pruning; do not infer route impossibility.
- Simulation/input tests and browser build passed in CI #355 on head `10968b9`; Chromium E2E was still running at last poll.
- The full-preview comparison test was bounded to 96 nodes in commit `5b99731`; exact-head CI is still required for that change.
- [x] Fix known-piece-horizon route retention: no-clear full-preview paths no longer consume the route cap; require an original-garbage-clear witness (or configured challenge completion) before retaining a horizon route. Simulation/input test stage passed on head `10968b9`; final browser E2E and latest-head validation remain separate gates.
- [ ] Obtain more varied human Cheese replays and human review of route/coaching claims.
- [ ] Produce a canonical-engine temporary-cover or hole-switching example with a measured better continuation under an explicitly stated objective.
- [ ] Complete physical iPhone Safari validation.
- Downstack coaching remains incomplete; do not move to finesse/lookahead/T-spins/openers. PR #25 remains draft/open/unmerged; no deployment.



### 2026-12-29 — temporary-cover comparison progress

- Added same-start/same-queue T → O → I continuation assertions: two retained routes share the same three-covered/two-open first-placement access, clear the same garbage row after two placements, and have matching peak metrics; terminal outcomes differ by final aggregate-height delta (+3 vs +4) and holes (1 vs 2).
- This is a narrow measured comparison, not a weighted route grade. It is not yet canonical-engine verification for both alternatives and does not complete the lower-hole-switch comparison requirement.
- Commit: `5737f27e4b0cd09fb03127caaa7e2bf644008ce1`. Tests not executed for this commit.
- [ ] Canonically execute both comparison alternatives from the same exact simulation state and queue.
- [ ] Add a measured alternative comparison for the two-original-garbage-hole switch fixture.
- [ ] Obtain more varied human Cheese replays and human review of route/coaching claims.
- [ ] Complete physical iPhone Safari validation.
