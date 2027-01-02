## 2027-01-02 — 18L route witness: actual O → T continuation confirmed

The exact-head source commit `3a248dd7887f35ac4728dbcbe718073feb26133e` passed GitHub Actions main CI #53310169049 (580 simulation tests, 98 web-input tests, 14 adapter tests, production browser build and 65 Chromium E2E).

At the witness state (tick 5,502), the bounded geometric route proposes O at orientation 0, x=5, y=21, then T at orientation 3, x=3, y=22. Replay seek semantics mean the L transition at the capture tick is the preceding lock. The next actual lock is O, and its landing and resulting board match the route's first step exactly. The following actual lock is T, and its landing and resulting board also match the route's second step exactly. That T clears one original garbage row, reducing remaining original garbage from 16 to 15.

The route was also executed from the captured state through `executeDownstackRouteWithSimulation`; it returned executable after four ticks. This is stronger evidence than a geometric-only route: the two placements are legal under canonical tick simulation and match the player's actual next two placements. It is still not evidence that the route is better than the player's choice, that it is safest or fastest, or that it is optimal. Search expanded 69 nodes/825 candidates and remained incomplete with candidate sampling limited.

Next: obtain human review of whether the route is an understandable and useful counterfactual coaching example. Expand varied human replay coverage and physically test the replay/coaching experience on iPhone Safari. Downstack coaching remains incomplete.

## 2027-01-02 — 18L route witness: actual first placement and canonical follow-up pending

The 18L route witness at tick 5,502 begins with O active and proposes O at (x=5,y=21), followed by T at orientation 3, x=3, y=22. The bounded geometric search expanded 69 nodes and 825 candidates but did not complete and sampling was limited.

The actual replay comparison must account for the seek boundary: the L lock reported at tick 5,502 is the preceding lock, not a new post-capture placement. The next actual lock is O at (x=5,y=21), and its resulting board matches the route's first O step. This confirms the first setup placement against real play; it does not yet confirm the T follow-up.

A new regression assertion checks the actual O landing and board. A diagnostic now runs the entire geometric route from the captured replay state through the canonical tick engine, including gravity, input, lock delay, line clears and garbage provenance. Source commit `9e647e207c93d0fe987a20348b89091a940572ca` is pending exact-head GitHub Actions validation; the canonical execution result must be inspected before treating the route as a reliable counterfactual.

The route is not proven optimal. Human review, a broader varied replay corpus and physical iPhone Safari validation remain outstanding. Downstack coaching is not complete.

## 2026-12-30 — expanded real-player audit result

The audit now uses the production cap of 32 evenly distributed confirmed lock positions per replay, or all confirmed positions when fewer are available. Exact source head `2d5477cf323a06f3e44ab684c19704de6ce22408` passed GitHub Actions run #454 (580 simulation, 98 web-input and 14 adapter tests; browser build; 65/65 Chromium E2E).

| Replay | Confirmed locks | Sampled | Immediate clear | Two-piece setup | Three-piece recovery | Multi-piece route found | Bounded no-route | Covered opening |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 10L | 307 | 32 | 1 | 0 | 0 | 0 | 30 | 0 |
| 18L | 14 | 14 | 7 | 2 | 0 | 1 | 4 | 0 |
| 100L | 91 | 32 | 1 | 0 | 0 | 0 | 30 | 0 |
| **Total** | **412** | **78** | **9** | **2** | **0** | **1** | **64** | **0** |

Placement-impact samples were 31/32, 13/14 and 31/32; primary witness positions were 1, 9 and 1. The 18L replay contains the only found multi-piece route in this corpus. Search-bounded no-route outcomes are not proofs of impossibility. Zero covered openings in these 78 sampled positions does not establish that covered openings never occur; the synthetic covered-opening fixture remains a separate constructed correctness example.

The three replay executions also verified their recorded terminal results: 10L 307 locks/116 lines/7 garbage rows cleared; 18L 14 locks/5 lines/3 garbage rows; 100L 91 locks/32 lines/3 garbage rows before hidden-row top-out (not a completed 100L clear).

Next evidence gate: manually inspect the 18L route from exact captured state through each intermediate board and garbage-provenance transition, and review the explanation for player usefulness. Then add more varied human replays. Physical iPhone Safari validation and broader human review remain outstanding. Downstack coaching is not complete.

## 2026-12-29 — canonical execution of same-queue route alternatives

- Extended the same-start/same-board T → O → I temporary-cover comparison to execute its first two distinct full-preview witnesses through `executeDownstackRouteWithSimulation`.
- Both alternatives now start from one identical active-T simulation state and identical O → I queue, and must lock all three pieces, clear the same original-garbage row, and reproduce their exact geometric terminal board and garbage provenance through canonical gravity, input, lock and line-clear ticks.
- The test asserts the two terminal boards remain distinct after canonical execution. The comparison still reports factual per-route measurements, not a universal best-route grade.
- Exact-head GitHub Actions validation is pending. This proves these two synthetic witnesses are tick-executable if the test passes; it does not complete downstack coaching or replace varied human replay review and physical iPhone Safari validation.

## 2026-12-29 — route-level covered-opening recovery

A new deterministic route fixture is intended to prove a recovery sequence that the earlier residue tracker alone could not establish:

1. A player-built row sits directly above an upper original-garbage hole at column 4, covering access to it.
2. A horizontal I clears that player-built cover row without clearing original garbage.
3. A T fills the exposed upper garbage hole and clears that original-garbage row.
4. A second T reaches a different lower original-garbage hole at column 8 and clears the bottom target row.

Known queue: I → T → T. The route test asserts each lock's cleared row, garbage-row count, residue removal placement and the two distinct original hole columns. The replay coach derives its explanation from the selected route's actual `residueTraces`, not from a search heuristic. It states one-based columns to the player while preserving zero-based engine coordinates.

Implementation commit: `94d2b6d15e0a931af2317f83f6fb80e19917aeae`. Exact-head validation is pending. If the route witness passes, inspect each intermediate board and replay input path against canonical simulation before relying on the coaching explanation. If it fails, correct the fixture or route behaviour based on the actual trace; do not weaken assertions to force a green result.

## 2026-12-28 — temporary upstack teaching and hole-switching evidence

The owner has explicitly resumed downstack coaching work because the current website does not yet teach effectively. The earlier pause on solver/downstack work is superseded.

### Temporary upstack

A temporary upstack is not automatically a mistake: a setup piece may need to build above the garbage before a later placement clears the obstructing row. The replay coach now explains this only from factual route-comparison metrics:

- `peakMaxHeightIncrease`: measured maximum rise above the starting board.
- `finalMaxHeightDelta`: measured final height relative to the starting board.
- `placementsToFirstGarbageClear`: the number of placements before the first original-garbage clear.

The label is used only when the measured peak is positive, exceeds the final height delta, and the first garbage clear takes more than one placement. The copy must state the measured facts and explain that the follow-up has to clear the garbage; it must not call the route optimal, safest or best.

The deterministic four-O fixture checks three non-clearing setup placements that each raise the stack above its initial height, followed by a fourth placement that clears the original row. Expected comparison: peak max height +1 cell; final max-height delta 0. The remaining setup cells mean the tallest stack returns to its starting height, rather than ending lower.

### Switching between original garbage holes

The bottom-row objective fixture already models two different original holes: an upper row with a column-4 hole and a lower target row with a column-8 hole. It clears the upper row first, applies the exact refill, then clears the tracked lower row. The test now explicitly asserts the lower residue trace retains column 8 and clears at placement 2.

### Validation status

Implementation and regression assertions are committed through `5ccee7d887b1d697ddeee5f7f5349659b9c3d601`. Exact-head test/build/E2E validation is pending; no local test execution or CI success is claimed. The next action is exact-head validation, then a further deterministic covered-opening recovery example and human review of the board sequence.

## Diverse beam experiment result — 2026-12-28

The optional width-128 per-depth diverse beam strategy was validated on the fixed 30-position synthetic 100L corpus at source head `33fb500ff5a7b2a787102c9b10fcc9bcd57b7843`. Exact-head UTetris CI #347, Blockfish benchmark #168 and adapter smoke #125 passed. Artifact: [18047485555](https://github.com/sixtoast/Utetris-clean/actions/runs/52287143994/artifacts/18047485555).

Results: 0/30 bottom-garbage routes; all 30 searches were incomplete because beam pruning occurred; 12,258 expanded nodes and 392,450 candidates; candidate sampling was not limited. It reduced candidate processing versus earlier DFS/BFS/target-directed results but discovered no route. A bounded beam failure is not proof that no route exists. Coarse diversity buckets are approximate and may discard future-relevant states. Keep beam benchmark-only and production DFS unchanged.

Next priority is not another search heuristic without a new testable hypothesis. Complete the documented non-linear/dirty setup, temporary upstack, covered-hole recovery and target-row compaction/refill fixtures, then collect varied human replays, conduct human coaching review and physically test on iPhone Safari. Downstack coaching remains incomplete.

---

## Research register and target-directed benchmark outcome — 2026-12-28

See [docs/RESEARCH.md](RESEARCH.md) for the consolidated research register and source notes. The register preserves prior findings from Guideline-Tetris-AI, Tetris Analyzer, Todd Gaunt, smartspot2, Blockfish, DFS/BFS and adds Stanford MCTS research.

Target-directed benchmark #153 completed successfully on the fixed 30-position synthetic corpus:
- 0/30 initial-bottom-garbage-row routes found; all 30 positions exhausted the 512-node budget.
- 504,008 candidates examined; candidate sampling was not limited.
- This is about 1.1% fewer candidates than BFS and 6.8% fewer than DFS in earlier runs, but it found no additional route.
- Keep target-directed search benchmark-only. Production default remains DFS.
- Blockfish adapter smoke #110 passed and reproduced/applied 537/537 suggestions, but this is input compatibility, not proof of route quality; exact-refill divergences and HOLD limitations remain.

Next experiment should be a deterministic bounded per-depth beam with state diversity and future-state-safe deduplication, tested against DFS/BFS/target-directed on the same corpus and total node budget. Do not increase the node budget arbitrarily. MCTS is a later candidate, not the immediate next implementation.

---

## Online algorithm research and target-directed search experiment — 2026-12-28

Reviewed published/public Tetris AI implementations:
- [Guideline-Tetris-AI](https://github.com/ezhao1/Guideline-Tetris-AI) separates SRS-reachable placement enumeration from multi-piece search and uses a capped greedy beam across previews. Its README explicitly notes the combinatorial growth of exhaustive multi-piece placement sequences.
- [Tetris Analyzer](https://github.com/tengstrand/tetrisanalyzer) uses board-contour/cavity evaluation and selective deeper search/pruning rather than blindly expanding every branch.
- [Todd Gaunt's Tetris AI](https://toddgaunt.com/tetris-ai) uses compact bitboards and fixed-depth search, showing the value of compact states for search-heavy workloads.
- [smartspot2/tetris-ai](https://github.com/smartspot2/tetris-ai) documents state hashing/cache checks and gravity/lock-delay-aware reachability, reinforcing that legal placement generation must remain separate from the board-sequence evaluator.

Research conclusion: generic Tetris fitness (low height, fewer holes, smooth contour) is insufficient for a downstack route objective. The route search needs a goal-directed estimate tied to the tracked original garbage hole, while retaining exact state transitions and canonical-engine verification. A deterministic target-directed best-first experiment has been added alongside DFS/BFS. Its lexicographic priority currently favours fewer occupied cells above the target hole, fewer original-garbage rows above the target, more lines cleared, then safer peak board metrics and shorter routes. It is experimental and is not the production default.

The experiment is configured only in the offline 30-position benchmark. Acceptance requires: deterministic repeated results; exact canonical execution of retained routes; comparison against DFS and BFS on the same corpus and 512-node budget; route-discovery improvement rather than candidate throughput alone; and no misleading "no route exists" claims when the budget is exhausted. No heuristic is admissible or optimality proof is claimed.

---## Breadth-first search experiment — 2026-12-28

- Exact-head UTetris CI #323, Blockfish benchmark #144 and Blockfish adapter smoke #101 passed on runtime source head `136742b6d2b57736801ca7afdb5a71a8f66b09b1`.
- On the same 30-position, three-seed synthetic 100L corpus, breadth-first and depth-first both found 0/30 initial-bottom-garbage-row routes and exhausted 30/30 512-node budgets. BFS examined 509,844 candidates versus DFS 541,041 (~5.8% fewer), with no candidate-sampling-limited positions. The BFS result is a modest processing reduction, not improved route discovery.
- Keep depth-first as the production default and breadth-first as an offline benchmark option. Do not increase the node budget as a substitute for a better search policy.
- Next search investigation: expose per-depth expansion/frontier diagnostics, then test a deterministic target-row-progress-aware frontier ordering against the same corpus. Require exact canonical execution of every retained witness and compare route discovery, not merely candidate throughput.
- This corpus is controlled synthetic play. It does not replace varied real-player samples, human explanation review or physical iPhone Safari validation. Downstack coaching remains incomplete.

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

## Current acceptance status — 2026-12-27 (PR #25)

- Exact-head UTetris CI [#311](https://github.com/sixtoast/Utetris-clean/actions/runs/52127849795) passed 574 simulation-core, 92 web-input and 14 Blockfish-adapter tests, the browser production build and 64/64 Chromium E2E tests on `9a80966f77b73267666e081f58395fbf15680a90`.
- Canonical route execution regression coverage includes soft-drop cadence, already-due held soft drop, stale horizontal-input release, mismatched landing, gravity-induced divergence, lock-delay expiry, multi-piece queue progression and exact 100L refill-hole progression. This is test coverage, not proof that every candidate route can be executed.
- Blockfish benchmark [#132](https://github.com/sixtoast/Utetris-clean/actions/runs/52127849794) passed on the same source head; its [artifact](https://github.com/sixtoast/Utetris-clean/actions/runs/52127849794/artifacts/17983785652) is a bounded synthetic three-seed comparison, not an optimality oracle.
- Still incomplete: deterministic varied-route corpus across the full target/ruleset strata; additional varied real-player runs; human review of multiple coaching moments and route demonstrations; physical iPhone Safari route-review testing. Replay analysis still samples at most 32 positions and route search is bounded.
- PR #25 remains draft/unmerged; no production deployment. Do not advance to finesse/lookahead/T-spins/openers until the documented downstack completion review is satisfied.

---

## Exact-head validation update — 2026-12-27 (PR #25, 2909111)

[UTetris CI #307](https://github.com/sixtoast/Utetris-clean/actions/runs/52123088387) passed simulation/web-input tests, browser production build and **64/64 Chromium E2E** on exact head `290911183ca030c0cc243f6531b045ad3130b0aa`. The delayed-lock move-number regression passed after its fixture was corrected to expect the existing `Executed` status when no expected result is supplied.

Pinned [Blockfish benchmark #128](https://github.com/sixtoast/Utetris-clean/actions/runs/52123088383) passed its solver build, three-seed synthetic 100L corpus generation, comparison, coverage/report and [artifact upload](https://github.com/sixtoast/Utetris-clean/actions/runs/52123088383/artifacts/17980839124). This remains bounded offline compatibility evidence, not proof of optimality or human coaching quality.

PR #25 remains draft/open/unmerged; no deployment. The deeper analysis is still bounded to 32 sampled positions, not exhaustive. Outstanding acceptance: varied real-player samples, human review of multiple coaching explanations/routes, physical iPhone Safari validation, and confirmation of CircleCI project integration. Downstack coaching remains incomplete.

---

## Mobile replay-review validation — 2026-12-27 (PR #25)

Tested code head `afa10e629be8104f4619264e9360922a6bd6ab5f` passed [UTetris CI #302](https://github.com/sixtoast/Utetris-clean/actions/runs/52118424664): simulation/web-input tests, browser build and 63/63 Chromium E2E. The 18L and 100L real-player replay-review tests now include 390×844 checks for review-panel bounds, document horizontal overflow and move-list horizontal overflow; both passed. The 10L, 18L and 100L whole-run review tests all passed.

[Blockfish benchmark #123](https://github.com/sixtoast/Utetris-clean/actions/runs/52118424671) passed the pinned solver build, three-seed synthetic corpus generation, comparison and report upload. [Artifact](https://github.com/sixtoast/Utetris-clean/actions/runs/52118424671/artifacts/17979697621).

This is responsive Chromium evidence, not physical iPhone Safari validation. Human review of coaching quality and broader real-player coverage remain outstanding. The deeper route analysis remains bounded to 32 sampled positions, not exhaustive. Downstack coaching is not complete.

---

## Exact-head validation update — 2026-12-27 (PR #25)

The latest PR head `732112efc550b7b5c0f598e46e05b3a5284ee7ef` passed [UTetris CI #299](https://github.com/sixtoast/Utetris-clean/actions/runs/52112866457): simulation/web-input tests, browser production build and 63/63 Chromium E2E. The 18L and 100L real-player browser review tests both passed, verifying full placement-list availability (14 and 91 entries respectively) and navigation to the final placement with run metrics. The existing 10L whole-run review test also passed.

Pinned [Blockfish benchmark #120](https://github.com/sixtoast/Utetris-clean/actions/runs/52112866535) passed on the same head, including its three-seed synthetic corpus and comparison report. This is compatibility evidence, not human coaching-quality or optimality proof.

Remaining acceptance work: broaden the real-player corpus beyond one failed run per target; human-review multiple coaching moments and routes; physically test iPhone Safari; reconcile CI provider preference. Deeper downstack route analysis remains bounded to 32 sampled positions, not exhaustive. Downstack coaching is not complete.

---

## Current validation update — 2026-12-27 (three real-player replay executions)

The canonical simulation regression now re-executes all three owner-uploaded Cheese replays and compares terminal outcome, failure reason, elapsed ticks, line clears, locked-piece count, garbage cleared and exact final board to each replay's recorded expected result. Exact source head `92338ef38b98c9461eac2aea9aa039d6a8fdd8ad` passed [UTetris CI #296](https://github.com/sixtoast/Utetris-clean/actions/runs/52111448187), including 61/61 Chromium E2E.

Recorded runs: 10L = 307 locks / 116 lines; 18L = 14 locks / 5 lines; 100L garbage challenge = 91 locks / 32 lines before failure. The last is not a completed 100-line clear. This adds replay-fidelity coverage, not proof that coaching routes are high quality or optimal.

Pinned Blockfish benchmark [#117](https://github.com/sixtoast/Utetris-clean/actions/runs/52111448219) passed its three-seed synthetic 100L workflow. It remains an offline compatibility comparison, not ground truth.

Still required: broaden real-player samples beyond one failed run per target; stratify by target/ruleset/generator/mechanics and outcome; human-review multiple actual explanations/routes; physical iPhone Safari validation. Downstack coaching remains incomplete.

---

## Current validation update — 2026-12-27 (PR #25)

The canonical route-execution regression suite is now passing exact-head CI [#292](https://github.com/sixtoast/Utetris-clean/actions/runs/52108116999) on `e92f39be5f7615422c9ba0a6887ca2512d4ec4b8`: 572 simulation-core tests, 91 web-input tests, 14 Blockfish adapter tests, production browser build and 61/61 Chromium E2E. Fixtures cover soft-drop cadence, already-due soft drop, held-input release, geometric mismatch, gravity-induced divergence, lock-delay expiry, two-piece queue progression and exact 100L refill-hole progression.

The 10L review journey also passes 390×844 responsive checks for horizontal overflow, visible route controls, viewport containment and minimum control height. A separate E2E verifies deferred Cheese analysis is discarded when the player immediately retries. These are Chromium checks only; physical iPhone Safari remains outstanding.

The pinned offline Blockfish benchmark [#114](https://github.com/sixtoast/Utetris-clean/actions/runs/52108116992) passed on the same head. Its 30 positions are synthetic 100L positions, not human runs. It processed 537 suggestions (537 reproduced and fully applied, none rejected or blocked); all 30 solver frontiers and all 30 UTetris 512-node initial-bottom-row searches hit their limits; 85 later exact-refill landing divergences occurred; 13 full sequences completed within the known queue and 524 ended with terminal HOLD-only extensions. Missing route witnesses remain inconclusive; Blockfish ratings are not move grades or optimality proof.

This update supersedes older notes below that describe the exact 100L refill, gravity-divergence, lock-delay or multi-piece queue execution fixtures as outstanding: those deterministic fixtures are now implemented and passed in CI #292. Still required: consented real-player 18L and 100L replays, broader varied real-player samples across all three targets, human review of multiple coaching explanations and physical iPhone Safari testing. Downstack coaching remains incomplete.

---

## Current validation update — 2026-12-27 (PR #25)

Canonical timed route execution is now covered by passing exact-head CI [#290](https://github.com/sixtoast/Utetris-clean/actions/runs/52105831780) on `4286fb74ab6905abe6f5fec8bd27801782d2b5d0`: 572 simulation-core tests, 91 web-input tests, 14 Blockfish adapter tests, production browser build and 60/60 Chromium E2E. Execution fixtures cover soft-drop cadence, stale held horizontal input, geometric mismatch, gravity-induced divergence, lock-delay expiry, two-piece queue progression and exact 100L refill-hole progression. These establish tested examples, not universal reachability.

The pinned offline Blockfish benchmark [#112](https://github.com/sixtoast/Utetris-clean/actions/runs/52105831822) passed on the same head. Its 30 positions are synthetic 100L positions, not human runs. It processed 537 suggestions (537 reproduced and fully applied, none rejected or blocked); all 30 solver frontiers and all 30 UTetris 512-node initial-bottom-row searches hit their limits; 85 later exact-refill landing divergences occurred; 13 full sequences completed within the known queue and 524 ended with terminal HOLD-only extensions. Missing route witnesses remain inconclusive and Blockfish ratings are not move grades or optimality proof.

A 390×844 responsive Chromium check is being added for the real 10L review route panel (overflow, visible controls and 38px minimum control height). Exact-head validation for this addition is pending. Still required: consented real-player 18L and 100L replays, broader real-player samples across all three targets, human review of multiple route explanations, explicit stale-analysis/retry regression and physical iPhone Safari testing. Downstack coaching remains incomplete.

---

## Current status — PR #18 merged; human replay evaluation outstanding (2026-12-26)

PR [#18](https://github.com/sixtoast/Utetris-clean/pull/18) is merged at `6445eea003d6b1f964822ae08aa74cbf51549ae5`. Full Blockfish multi-placement replay now carries the known piece queue, HOLD transitions and exact 100L refill sequence through UTetris's canonical simulation. Exact-head UTetris CI [#171](https://github.com/sixtoast/Utetris-clean/actions/runs/51981230089), Blockfish adapter smoke [#100](https://github.com/sixtoast/Utetris-clean/actions/runs/51981230102) and 30-position benchmark [#65](https://github.com/sixtoast/Utetris-clean/actions/runs/51981230075) passed.

The 30-position corpus is synthetic, not human-played. It is compatibility/replay evidence only. The 537-suggestion run had 537/537 first placements reproduced/applied, 13 complete sequences within the known queue, 524 terminal HOLD-only extensions and 85 later no-refill/exact-refill landing divergences. All 30 bottom-row searches exhausted their 512-node budgets without a retained route; no impossibility claim is supported.

**Next acceptance work:** obtain consented real-player 10L/18L/100L Cheese replays; stratify by target, garbage generator, ruleset/mechanics version and outcome; measure coverage and failure cases; have humans review the exact replay position, route and wording for each representative coaching explanation. Do not infer player skill or issue move grades from synthetic solver outputs. Downstack coaching remains incomplete.

---

## Current validation status — 2026-12-26

PR [#16](https://github.com/sixtoast/Utetris-clean/pull/16) adds a deterministic 30-position 100L synthetic Blockfish benchmark, exact refill metadata, canonical first-placement replay and an optional `initial-bottom-garbage-row-clear` route-search objective.

Exact code-head CI [run #144](https://github.com/sixtoast/Utetris-clean/actions/runs/51974050626) passed 555 simulation tests, 83 web-input tests, 12 Blockfish adapter/corpus tests, the production build and 56/56 Chromium E2E on `296ea51a071fa2d2cec5aa8e48669a865a7c035e`. The pinned 30-position benchmark [run #44](https://github.com/sixtoast/Utetris-clean/actions/runs/51974050613) processed 537 suggestions: all 537 reproduced and were fully applied, with zero blocked input paths. The three-seed smoke [run #79](https://github.com/sixtoast/Utetris-clean/actions/runs/51974050579) likewise reproduced and fully applied all 45 suggestions.

The new bottom-row objective tracks the initial bottom-most garbage row through line-clear compaction and exact 100L refill, and continues after an upper-row clear. The existing `first-original-garbage-clear` default remains unchanged. A route that clears the target row but immediately tops out is not accepted.

**Benchmark limitation:** all 30 bottom-row searches exhausted the 512-node budget, found no retained route and completed exhaustively in none of the positions. The three smoke searches also exhausted their node budgets. These missing witnesses are inconclusive; they do not prove that no recovery route exists. The positions are synthetic, not human replay data. Blockfish's raw ratings are not move grades or proof of optimality.

Next: replay complete Blockfish multi-placement lines through the canonical UTetris engine, preserving exact piece order, HOLD transitions, queue consumption and refill holes. Then evaluate varied real-player 10L/18L/100L Cheese replays, report coverage and have the coaching explanations reviewed by humans. The current Blockfish comparison still validates only first placements. Downstack is not complete. Blockfish remains optional/offline, not a trusted oracle or runtime dependency. Physical iPhone/mobile Safari testing is also outstanding.

See [BLOCKFISH_BENCHMARK.md](BLOCKFISH_BENCHMARK.md).



---

## 2026-12-24 — synthetic corpus reports route depth and run outcomes

- Extended the nine-case solver-guided fixture's diagnostic with the depth of each discovered route witness and per-run outcome: target (10L/18L/100L), confirmed locks, original garbage rows cleared and terminal simulation status.
- This helps distinguish a search that finds a route from a run that actually clears garbage or survives the sampled segment. It remains a tiny synthetic, solver-guided corpus; it is not a human benchmark or evidence of route quality.
- The diagnostic is authored but unexecuted. Do not infer any rates or outcomes until the focused test runs.

## 2026-12-24 — evaluation fixture reports route-policy coverage

- The nine-case solver-guided replay test now counts placements selected from a multi-piece route witness, direct-clear witness, or hard-drop fallback, and emits the distribution as a test diagnostic. It checks that the three categories account for every replay-derived lock observation and that at least one placement is witness-guided.
- Replay execution now raises its per-case duration ceiling to the actual deterministic run duration instead of inheriting the unrelated 20-tick unit-test default. This avoids rejecting a valid multi-lock replay solely because a witness input path takes more than 20 ticks.
- These counts measure only the synthetic policy's fixture coverage. They do not measure player performance, route optimality or coaching effectiveness. Test remains authored, not executed.

## 2026-12-24 — solver-guided garbage-directed replay traces authored

- Added a deterministic synthetic replay corpus that starts from canonical 10L, 18L and 100L Cheese states across three fixed seeds. At each of up to three locks, it prefers the first step of the bounded multi-piece route witness, then an immediate garbage-clearing placement witness, and only then a hard-drop fallback.
- Each selected input path is executed through `advanceSimulationTickWithTransitions`, and the resulting event stream is reconstructed through `createReplayPlayback` before replay-derived downstack analysis is checked for deterministic equality.
- This is solver-guided synthetic play, not human behaviour, a player-skill benchmark, or evidence that the selected route is strategically best. It exercises the route-search → canonical tick engine → replay reconstruction → coach-analysis seam across three Cheese targets.
- The test is authored but **not executed**. The next evaluation increment should report route/direct-clear/fallback rates and route-depth outcomes across the corpus, then add human replay review. Do not compare Blockfish until the same positions, rules and queue are reproducible.

## 2026-12-24 — alternative route outcomes shown beside first-placement boards

- Each retained alternative first-placement board now includes the outcome of its complete bounded witness: original-garbage rows cleared, placements to first clear, total lines cleared, peak maximum-height increase and remaining holes.
- This prevents the first-placement snapshot from being mistaken for the whole route. Players can inspect the immediate board while seeing the demonstrated continuation's measurable outcome.
- These remain bounded retained witnesses from one exact starting board and preview, not all legal alternatives or a quality score. Lower height or fewer holes is not automatically a better route; the display does not rank moves.
- The underlying route-comparison metrics already have simulation assertions. The new UI copy has not been browser-tested; build/E2E remain unavailable and mobile rendering remains unverified.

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

## Fourth residue-trace correction — covered holes and final-state semantics

- Residue tracing now enumerates original hole columns from the garbage-provenance mask, not only currently empty cells. A hole remains traceable when a player-built cell covers it before the route begins.
- Each trace records `initialHoleOpen` separately from player-built cells above the hole. This distinguishes a covered hole from residue stacked above it.
- The `status` field now describes the latest observed board. `residueClearedAtPlacement` and `residueClearedByLineClear` preserve the first historical residue-clear event, even if a later placement rebuilds residue. A later rebuild therefore returns `residue-remains` rather than a stale cleared status.
- Added fixtures for a covered original hole with no route and for residue being rebuilt after a natural line-clear removal. Tests are authored but not executed.

# Downstack Analysis and Coaching Plan

**Status:** specification and bounded search prototype implemented; multi-route comparisons and original-hole residue tracing are in the simulation package; sampled four-/five-piece witnesses are connected to replay review. Genuine four- and five-placement synthetic helper fixtures and a post-lock replay-reconstructed 100L refill-state adapter test are authored but unexecuted. The replay-position adapter now has an authored, unexecuted fixture using a realistic nine-garbage-cell/one-hole Cheese row and verifying consumption of the exact next 100L generated hole; varied-run evaluation remains outstanding. Varied-run evaluation, realistic route-cost comparisons, human review and execution validation remain outstanding.  
**Owner priority:** finish downstack coaching before moving to finesse, lookahead, T-spins or openers.  
**Scope:** replay analysis and guided practice for Cheese 10L, 18L and 100L. No live multiplayer, paid service or mandatory external dependency.

**Solver research:** see [DOWNSTACK_SOLVER_RESEARCH.md](DOWNSTACK_SOLVER_RESEARCH.md) and [BLOCKFISH_BENCHMARK.md](BLOCKFISH_BENCHMARK.md). An optional offline Blockfish protobuf adapter is now authored, but no real solver benchmark has run. Blockfish is not a trusted oracle or runtime dependency; its snapshot objective is the current bottom-row clear and it does not model UTetris's future 100L refill sequence.

## Purpose

Move beyond isolated board metrics and one-to-three-piece geometric witnesses. Help a player understand the cost and consequences of a dig decision across the actual upcoming queue, then let them inspect and retry the relevant position.

The coach must answer practical questions:

- Which original-garbage row or opening can this queue reach, and how many placements does a demonstrated route take?
- Did a lock cover cells above a later garbage hole, and does that residue actually add placements in the continuation?
- Did a placement preserve or create access to later holes?
- Does a temporary upstack or dirty placement create a cleaner, lower-cost continuation than an apparently neat immediate clear?
- How do those observations vary across real 10L, 18L and 100L runs and their distinct garbage patterns?

## Community research informing the design

1. [Tetris Concept — Downstacking](https://www.tetrisconcept.com/2015/02/downstacking.html) explains minimising pieces per garbage row, the extra work caused by residue above a hole, and why residue can sometimes clear naturally without additional placements. It also discusses delaying an immediate clear when that preserves a better route.
2. [TETRIS-FAQ — Cheese Guide](https://winternebs.github.io/TETRIS-FAQ/cheese/) recommends protecting upcoming holes and planning around the next five previews; it warns against sacrificing an efficient dig solely to extend a combo.
3. [How to Tetris — Downstacking](https://howtotetris.com/downstacking/) and [Advanced Downstacking](https://howtotetris.com/advanced-downstacking/) add an important qualification: do not turn "never cover a hole" into a universal rule. A temporary upstack, dirty placement, skim or non-linear piece order can lead to a cleaner or cheaper continuation. The whole route matters.
4. [Blockfish](https://github.com/blockfish/blockfish) is a community Cheese Race solver/practice bot. Its README describes evaluating placements and minimising pieces in 100L Cheese; the repository declares LGPL-2.1. It is a potential offline benchmark/reference, not an integrated dependency. Any future integration or copied code requires a separate licence, architecture, maintenance and security review.
5. [Four-tris training references](https://howtotetris.com/14-mastering-downstacking-bookd/) describe randomized Cheese downstack training. [Fumen](https://harddrop.com/wiki/Fumen) is a useful notation/reference for sharing exact board positions and candidate continuations.

These sources are player guidance and community tooling, not proof that a particular move is optimal under UTetris's rules. The engine must independently reproduce all tested positions and mechanics.

## Analysis model

### 1. Exact position and ruleset fidelity

Every analysis sample must retain the exact replay tick, board, original-garbage mask/provenance, active piece pose, held piece, HOLD-used flag, visible/known queue, ruleset and version, randomiser version, and (for 100L) deterministic refill sequence and cursor. Do not pool evidence across incompatible rulesets, mechanics versions, garbage generators or queue windows.

Only use pieces actually visible in the replay/preview. Never invent future pieces or assume a hidden queue.

### 2. Multi-piece route evidence

Extend the existing direct, two-piece and three-piece witnesses to a bounded preview horizon of up to five upcoming pieces. The five-piece horizon is motivated by Cheese player guidance, not a promise of exhaustive search.

For every reported route, show:
- exact piece sequence and each landing;
- number of placements until the first and subsequent original-garbage clears;
- original-garbage rows cleared at each step;
- board snapshots after each placement;
- changes to remaining openings and their columns;
- holes, maximum/aggregate height and surface/residue measurements before and after;
- whether the route is a complete witness or only a partial continuation at the end of known preview.

Use deterministic, explicit search budgets (candidate sample/beam width/node cap) and expose when the search was bounded. A missing route means "not found within this search", never "impossible". Do not claim exhaustive search, a best route or optimality unless the algorithm and search space actually prove it.

### 3. Hole access and residue cost

Track original garbage rows through line-clear compaction and identify which occupied cells lie above each remaining hole. Do not infer cost from a covered-column count alone.

When comparing continuations, calculate whether residue above a hole:
- must be cleared by additional pieces before the garbage row can be reached;
- is removed naturally by later clears at no additional piece cost;
- is moved/compacted by intervening line clears;
- blocks one route but enables another.

Explain the actual demonstrated continuation, not a generic penalty.

### 4. Useful temporary upstack and route quality

Compare candidate continuations over the same known queue horizon. Include:
- pieces consumed to clear original garbage;
- garbage rows cleared and lines cleared;
- residual occupied cells and residue above future holes;
- holes, surface height and aggregate height;
- top-out/hidden-row outcomes;
- whether the route preserves further useful placements.

A temporary upstack is not automatically bad; a clean-looking board is not automatically efficient. Present meaningful trade-offs when routes differ. Avoid a single opaque weighted score until player testing and solver comparisons justify its weights.

### 5. Replay coach and practice loop

The board remains central. Selecting a coach cue must seek the exact replay position. The player should be able to inspect each candidate route side by side, step through its board states, and retry from the exact original state using the canonical simulation engine.

Coaching language must distinguish:
- **Observed:** facts from the actual replay.
- **Found route:** a reproducible continuation found within the stated search budget.
- **Comparison:** measured differences between named continuations.
- **Not established:** anything the search did not prove.

Never label a move a blunder, mistake, best move or optimal route based only on a heuristic or bounded sample.

## First bounded search implementation

The first core increment adds `inspectMultiPieceDownstackRoute` to `packages/sim-core/src/replay-downstack.ts`.

- Searches the exact supplied sequence of one to five pieces, in piece-depth order.
- Uses existing SRS placement enumeration, canonical lock geometry and garbage-provenance line clearing.
- The initial single-witness version deduplicated equivalent board + garbage-mask states at each depth; the current multi-route version also preserves distinct line-clear and peak-height histories.
- Default limits are 96 total discovered board/queue states (including queued frontier states) and 12 deterministically sampled landing candidates per expanded state; callers may raise them within hard caps (512 states and 128 candidates per state). This caps both search work and retained frontier memory, rather than limiting only the number of states eventually expanded.
- A found witness records each piece, landing pose, input path, resulting board and garbage mask, lines cleared, original-garbage rows cleared, refill rows fed, remaining garbage rows and top-out status.
- 100L refill is reproduced only when the exact replay hole sequence, generated-row cursor and target are supplied. No future garbage holes are invented.
- Each returned route stops at the first demonstrated original-garbage clear. The initial version returned the first witness; the second increment collects multiple distinct witnesses and descriptive comparisons. It still does not calculate proven residue cost or continue through subsequent clears.
- HOLD is not searched. The supplied piece sequence is treated as exact; callers must derive the post-HOLD sequence from replay state.
- A missing route returns `not-found-within-search` with budget/sampling completeness flags. It never claims that a route is impossible. A found witness is not a fastest or optimal route.
- This is a simulation-package prototype only. Replay review, route comparison UI and corpus evaluation are not yet connected.

Tests authored cover a multi-piece witness with a five-piece preview, exact 100L refill-hole handling, budget-limited no-route wording, queued-frontier state caps and rejection of previews longer than five. **These tests have not been executed.**

## Second bounded search increment — route alternatives and comparisons

The prototype now retains multiple distinct terminal board/provenance witnesses rather than returning immediately on the first garbage clear.

- Each route stops at its first demonstrated original-garbage clear. Routes are discovered by bounded recursive depth-first traversal, with deterministic candidate ordering; this is a search-order policy, not route ranking.
- Terminal states are deduplicated only when board/provenance, piece depth, total lines cleared and peak aggregate/maximum heights all match. This preserves distinct histories when they have different measured upstack or line-clear costs. Histories with the same signature may still be merged even if their exact input sequences differ.
- The default result cap is eight distinct routes (hard maximum 32). Reaching the cap sets `routeLimitReached` and makes `searchComplete` false.
- Each route has factual comparison data: placements to first clear, total lines, original-garbage rows, rows cleared without original-garbage provenance, remaining garbage rows/openings, occupied cells above remaining openings, initial/final/peak aggregate height and explicit peak/final height deltas, initial/peak/final maximum height and initial/final holes.
- These measurements are descriptive, not a weighted score. Rows without original-garbage provenance are **not automatically classified as residue above a particular hole**. Occupied cells above surviving openings are a geometric observation, not a proven extra-piece penalty.
- Candidate/node/route limits and untimed movement remain explicit. The search still does not model HOLD, gravity, DAS/ARR or lock-delay timing.
- The residue trace remains a simulation-core helper; it is not yet surfaced as a per-hole cost explanation in replay coaching. Exact counterfactual placement cost and real-run corpus evaluation remain outstanding.
- Regression fixtures were added for two distinct routes from one starting position and route-cap truncation. Tests are authored but have not been executed.

## Third bounded search increment — original-hole residue trace

Added `inspectDownstackRouteResidue` to trace player-built cells above each initially open original-garbage hole through route snapshots.

- Tracks each original garbage row and each initially open column independently.
- Follows the row through cleared-row compaction and 100L refill using the route step's exact `clearedRows` and `garbageRowsFed` data.
- Counts player-built (non-original-garbage) cells above the tracked hole at every placement, records whether the hole remains open, and identifies when those cells disappear after a line clear above the garbage row.
- Distinguishes a garbage row being cleared, residue clearing before that row, residue remaining, no player residue observed, and a row shifting out of the board.
- This is an observed row/column trace, not proof that residue required a specific number of extra pieces. It does not yet compare a counterfactual route without the residue or integrate the trace into replay coaching.
- Regression fixtures cover a T placement that clears a player-built row above an original garbage hole and a surviving original row tracked through a bottom-row clear plus 100L refill. Tests are authored but not executed.

## Fifth increment — replay integration for four-/five-piece routes

- Cheese replay analysis now attempts the bounded one-to-five-known-piece route search at sampled post-lock positions only when no direct, two-piece or three-piece witness was found and at least four exact upcoming pieces are available.
- The first piece uses the replay's actual active-piece pose, so a previously performed HOLD is already reflected. The search does not perform or invent a future HOLD.
- 100L searches receive the replay state's exact hole sequence, generated-row cursor, cleared-row count and target. 10L/18L runs omit refill state.
- A four-/five-piece witness is added to replay key-moment evidence and its post-lock board snapshots are shown as a horizontally scrollable sequence. The UI labels the result as a bounded untimed witness, not a best route.
- The search is limited to eight sampled replay positions, 96 discovered/expanded nodes, 12 landing candidates per node and eight route witnesses. It runs only as part of replay analysis, not the live input loop.
- Regression tests were added for the four-piece key-moment label and replay evidence exposure. The existing simulation fixture supplies five known pieces but finds a **two-placement** route; it does not prove a genuine four-/five-placement witness. A dedicated exact 100L replay-position integration fixture and runtime verification are also still required.

## Validation and acceptance criteria

The feature is not complete merely because a search function or panel exists. Completion requires:

1. Deterministic unit fixtures for direct, two-, three-, four- and five-placement routes; residue naturally removed; a temporarily covered hole that is still efficient; a deliberately inefficient cover; a useful temporary upstack; non-linear/dirty setup; line-clear row compaction; and no-route-within-budget wording.
2. Replay fidelity checks proving that each route starts from the exact 10L, 18L or 100L position, including HOLD and 100L refill state.
3. A deterministic seeded starting-position corpus covers four seeds each for 10L, 18L and 100L. A second fixture now replays nine controlled three-lock traces (three seeds per target) and analyses all 27 locks, but these are not human-played runs or a representative player corpus. Still required: varied garbage-directed traces and real player replays across all three targets, varied piece sequences and player outcomes. Report sample sizes and keep each target/ruleset/generator/mechanics stratum separate.
4. Compare a subset of reproducible 100L positions with Blockfish outputs where input rules and queue assumptions can be aligned. Document differences; do not treat Blockfish as unquestionable ground truth or compare mismatched rulesets.
5. Human review of coaching explanations: the stated route must reproduce, the piece count must be correct, and the explanation must not overstate what was searched.
6. Exact-head unit tests, production build and browser E2E for board navigation, route stepping, retry and narrow/mobile layouts. Physical iPhone testing remains a separate acceptance item.
7. Update the evidence and documentation with what was tested, what remains bounded, and known failure cases.
8. **Canonical-engine route execution:** prototype implemented in `executeDownstackRouteWithSimulation`. Starting from the exact captured `SimulationState`, it feeds route actions through `advanceSimulationTickWithTransitions`, including gravity, DAS/ARR scheduling, soft-drop cadence, SRS, lock delay, line clears, top-out and the recorded 100L refill sequence. It checks each actual lock pose, board, garbage provenance, line-clear/refill deltas and next active piece. Divergence or an exceeded tick budget is reported as not executable; engine timing is never changed to force a match. Exact 100L refill and multi-piece queue progression now have deterministic canonical-engine regression fixtures; these passed on exact-head CI #311. Broader corpus and human-review acceptance work remains outstanding.
9. **Execution playback tests:** current fixtures cover a successful soft-drop route, a deliberately mismatched landing, an already-due held soft drop and stale horizontal holds with ARR due. Regression fixtures now cover gravity-induced landing divergence, lock-delay/survivability failure, multi-piece queue progression, and an exact recorded 100L refill hole; these passed on exact-head CI #311. Human review and physical-device validation remain outstanding. Assert every animated frame comes from canonical simulation state; test stale-result handling and narrow/mobile controls. The UI must distinguish verified timed execution from static board stages.

## Delivery stages

- **A. Research-backed specification:** this document and the links above. Complete.
- **B. Route search design:** complete for the current bounded prototype. The search uses bounded recursive depth-first traversal over the exact known-piece horizon, deduplicates states per depth by board/provenance plus observable line-clear and peak-height history, samples a deterministic maximum number of landings per state, and enforces explicit node/candidate/route caps. Candidate ordering favours filling currently open cells in original-garbage rows; this is only a search-order heuristic. The prototype lives in `packages/sim-core/src/replay-downstack.ts` as `inspectMultiPieceDownstackRoute`.
- **C. Five-piece route witnesses:** partially implemented. The helper accepts one to five exact known pieces and returns reproducible landing/input-path and post-resolution board/provenance snapshots up to the first original-garbage clear. For 100L, callers must supply the exact hole sequence and generated-row cursor; the helper feeds only those recorded holes. HOLD is not searched, and the caller must provide the actual post-HOLD piece sequence. The corresponding deterministic unit fixtures were executed successfully in exact-head CI #311.
- **D. Route-cost comparison:** partially implemented in the simulation core. Multiple route witnesses now expose comparable piece counts, line/garbage clears, remaining openings, residue-above-opening geometry and peak/final stack metrics. The first original-hole residue trace is now attached to each route comparison and surfaced in four-/five-piece replay review copy. Same-position first-placement access comparisons are now attached to retained route witnesses and surfaced in replay review, including up to three distinct alternative first-placement boards. This is still not an exhaustive counterfactual or proof of additional placement cost; no single grade is produced.
- **E. Replay coach integration:** partially implemented for sampled Cheese replays, with two-or-more-piece witness key moments, board-stage snapshots and up to three distinct first-placement alternative boards. The route panel now invokes the canonical tick-engine executor. It animates only when the complete route matches the canonical locks and resulting boards; otherwise it displays the geometric stages as static evidence with a failure explanation. Per-hole residue evidence is surfaced for the first displayed longer-route witness; counterfactual residue-cost explanations and route retry are not yet integrated.
- **F. Varied-run evaluation:** validate across 10L/18L/100L corpora and compare selected 100L positions with Blockfish where fair.
- **G. Canonical-engine execution playback:** prototype implemented in the simulation core and wired into replay review. It uses the exact replay state and rejects routes that fail canonical tick execution; the UI falls back to a static geometric witness. Exact-head CI #311 passed the canonical execution fixtures and browser checks. Human review and physical iPhone Safari validation remain outstanding.
- **H. Downstack completion review:** publish corpus coverage, route-execution evidence, human review and remaining limitations before considering the next training priority.

## Explicit non-goals

- No live multiplayer, matchmaking or lobbies.
- No paid solver/API or paid CI.
- No external code/dependency adoption in this specification stage.
- No changes to simulation rules or replay format merely to support analysis.
- No public exposure of private replay or location data.


## 2026-12-28 — real-player evidence and continuation objective

The prior fixture checklist is now substantially covered by existing tests: covered-opening O/O setup, three-piece overhang recovery, residue cleared/rebuilt, exact refill and row compaction, same-position route comparisons, and four-/five-placement recovery. Do not treat these as missing tests.

The corrected real-player audit samples 12 confirmed lock positions from each of the available 10L, 18L and 100L replays (36 positions). Primary downstack witnesses were 1/12, 8/12 and 1/12 respectively. The 10L and 100L multi-piece searches were often bounded without a route. This is a small corpus and cannot establish route absence or coaching quality.

A new opt-in `known-piece-horizon` objective extends route comparison beyond the first garbage clear through the supplied known-piece sequence, stopping earlier on challenge completion; top-out branches are rejected rather than retained as viable witnesses. It returns factual metrics without a weighted route grade. A same-board/same-queue regression distinguishes the existing two-piece first-clear witness from the three-piece continuation. Exact-head CI is pending for this follow-up.

Next acceptance work:
1. Add deterministic same-start/same-queue examples where a temporary cover or upstack is justified by a better measured continuation, plus a deliberately worse alternative.
2. Compare piece count, lines and original garbage rows cleared, remaining openings/residue, peak/final height, holes, exact refill/provenance and search-completeness flags. Do not collapse trade-offs into an arbitrary score.
3. Expand varied real-player Cheese replay coverage and have a human review the visual explanations and route claims.
4. Physically validate the review and practice controls on iPhone Safari.
5. Keep search bounded and report beam/DFS incompleteness accurately. The new objective is an offline evidence capability, not a promotion of another search strategy or a claim of optimality.


### Known-piece-horizon witness validity

A route is not a downstack continuation merely because it survives through the preview. For the opt-in `known-piece-horizon` objective, retain a full-horizon witness only if at least one step clears original garbage and the route does not top out. A configured challenge completion remains a valid terminal witness. No-clear paths must not consume `maxRoutes`; otherwise bounded DFS can fill the result with irrelevant paths before finding a useful downstack route. The first-clear and initial-bottom-row objectives retain their prior stop conditions.


### 2026-12-28 — three-seed external-solver compatibility checkpoint

Pinned Blockfish adapter smoke #134 passed on the PR merge checkout. Across three controlled synthetic 100L positions it returned 45 suggestions; all 45 reproduced and fully applied in the canonical engine, with no blocked input paths or HOLD classification mismatches. However, exact-refill replay produced 31 landing divergences, none of the suggestions cleared bottom garbage, and UTetris found no bottom-objective route in the three bounded comparisons. These results are compatibility evidence only. The corpus is synthetic, all Blockfish frontiers were capped, and none of the route searches reported completion. Do not infer that no valid route exists or that Blockfish suggestions are strategically better.

The full UTetris CI and 30-position benchmark for source commit `092910b` remain in progress at this checkpoint. The known-piece-horizon regression is not yet validated by exact-head CI.


### 2026-12-28 — 30-position benchmark #177 evidence gate

[Benchmark #177](https://github.com/sixtoast/Utetris-clean/actions/runs/52341494348) passed on head `10968b9773899e3bd33b5e1aef7f71f88808444d`. Across 30 synthetic positions, 537/537 Blockfish suggestions reproduced and fully applied, but 85 exact-refill landing divergences occurred; only 13 sequences completed, with 524 ending in a solver-only HOLD extension. There were 0 bottom-garbage clears and 0 retained initial-bottom-row routes. All 30 bounded UTetris beam searches were incomplete because the beam pruned states. This does not prove route absence or move quality.

Next evidence gate:
- Keep production search unchanged.
- Build one controlled, exact-engine board/queue example where a temporary cover or short upstack is followed by a better evidenced access to a lower garbage hole.
- Compare the actual terminal board, garbage provenance, line clears, remaining openings, residue above openings, peak/final height and number of placements. Do not assign a single weighted score or call one route better without an explicit supported objective.
- Test hole switching and temporary cover separately; distinguish a changed hole column from merely clearing an upper row.
- Continue collecting varied human Cheese replay samples and request human review of coaching claims.



## 2026-12-29 — measured temporary-cover continuation comparison

The deterministic T → O → I known-piece-horizon fixture now asserts a same-start/same-queue comparison between two retained three-placement routes. Both share the same first-placement cover pattern (three original opening columns covered, two open), clear the same original-garbage row after two placements, and match on line/garbage clears and peak-height metrics. One retained continuation ends with aggregate-height delta +3 and one hole; the other ends at +4 and two holes. The comparison is deliberately limited to those measured outcomes; it is not a weighted grade or a universal route ranking. The regression also emits compact metrics rather than the full residue-trace payload.

This closes part of the controlled temporary-cover comparison requirement only. Both alternatives have not yet been checked through canonical tick-engine execution from an exact simulation state, and the separate two-original-hole switch fixture still needs an alternative-route comparison. The new assertions are committed but unexecuted. Do not mark downstack complete.
