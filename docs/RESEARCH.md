

### 2026-12-28 — exact-head Blockfish benchmark #182

- Exact-head [benchmark #182](https://github.com/sixtoast/Utetris-clean/actions/runs/52342595900) passed on source head `447f33165ae3ea5c73a11aba1ecba0dd334aea64`; inspected artifact [18069717839](https://github.com/sixtoast/Utetris-clean/actions/runs/52342595900/artifacts/18069717839). Pinned Blockfish revision: `739953f9331b7648f269fc52cff5aae330108ccd`. Corpus: 30 controlled synthetic positions across three seeds.
- Results: 537/537 suggestions reproduced and fully applied as input paths; 0 rejects, 0 blocked paths, 0 HOLD-classification mismatches. Exact 100L refill produced 85 later landing divergences; 13 full sequences completed, 524 were partial due to terminal HOLD-only extensions.
- UTetris retained 0/30 initial-bottom-garbage-row routes. All 30 beam searches were incomplete after pruning; none exhausted the node budget, hit candidate sampling limits or route caps. Therefore the missing witnesses do not prove route absence.
- Interpretation: confirms adapter/input-path compatibility under this corpus, not move quality or strategic superiority. The solver's no-refill model and terminal HOLD tail do not fully match UTetris's exact refill/spawn semantics. Keep Blockfish as a reference/compatibility tool, not a downstack coach oracle. Continue prioritising human replay evidence and canonical board/queue comparisons.
## Diverse beam experiment outcome — 2026-12-28 (exact-head validation)

Source head under test: `33fb500ff5a7b2a787102c9b10fcc9bcd57b7843`. The test-only correction made the small two-piece fixture expect `searchComplete=true` when its frontier was not pruned; the fixture itself does not prove pruning behaviour.

Exact-head workflows all passed:
- UTetris CI #347: https://github.com/sixtoast/Utetris-clean/actions/runs/52287144058 — simulation/web-input tests, browser production build and Chromium E2E.
- Blockfish benchmark #168: https://github.com/sixtoast/Utetris-clean/actions/runs/52287143994 — pinned Blockfish build, deterministic corpus, canonical comparison and report artifact.
- Blockfish adapter smoke #125: https://github.com/sixtoast/Utetris-clean/actions/runs/52287144021 — real service adapter and canonical replay checks.
- Benchmark artifact: [18047485555](https://github.com/sixtoast/Utetris-clean/actions/runs/52287143994/artifacts/18047485555).

On the same 30-position synthetic 100L corpus, beam width 128 (five known pieces, 512-node cap, 64 candidates/node) found **0/30** initial-bottom-garbage-row routes. All 30 searches were incomplete because beam pruning occurred; none was exhaustive and none should be described as proving no route exists. Aggregate: 12,258 expanded nodes, 202,091 discovered states and 392,450 candidates examined; candidate sampling was limited on 0/30. Per-depth expansions: [30, 708, 3,840, 3,840, 3,840]; candidates: [895, 22,524, 125,421, 120,253, 123,357].

Candidate count is lower than the earlier DFS (541,041), BFS (509,844) and target-directed (504,008) runs, but route discovery did not improve. This is a throughput reduction, not evidence of a better route policy. Beam diversity uses coarse contour/target buckets and may discard future-relevant states; it is approximate. **Decision: retain beam only as an offline experiment; do not promote it or change production DFS.** Do not increase node budgets as a substitute for search quality. Next, prioritise the documented missing deterministic edge-case fixtures and real-player/human coaching evidence, not another heuristic without a new falsifiable hypothesis.

Blockfish compatibility in #168: 537/537 suggestions reproduced and fully applied as input paths, zero rejects/blocked paths; 13 full sequences completed, 524 ended at a terminal HOLD-only extension, and 85 later landings diverged after exact 100L refill. Compatibility only, not route-quality ground truth.

PR #25 remains draft/open/unmerged; no deployment. Downstack coaching remains incomplete. GitHub Actions were used; CircleCI integration remains unconfirmed.

---

## Active experiment: bounded diverse beam search — 2026-12-28

Following the target-directed result, an optional `searchStrategy: "beam"` was added to the multi-piece route search.

- Expands states by piece depth and retains a bounded beam for the next depth (configurable width 1–128; current benchmark width 128).
- Ranks states with the target-directed heuristic, then uses a coarse contour/target-access diversity signature to avoid allowing near-identical stack shapes to fill the entire beam.
- Keeps exact state deduplication by the existing search key, which includes board and garbage provenance; target-row and refill cursor/progress are also included in the per-depth seen key.
- Separates the maximum number of expanded nodes from the larger bounded discovery/frontier allowance needed to select a beam.
- Marks search as incomplete whenever beam pruning discards states. A bounded beam's failure to find a route is not evidence that no route exists.
- Added deterministic two-piece route regression coverage and canonical simulation execution assertions. Benchmark report records strategy and beam width.

Source commits:
- `aee51f47f2513d330766950a62ff42f508677e72` — beam search implementation.
- `5c9af0c76f0c10d9c1dee702a9604fa00998300a` — frontier min-depth scan avoids spreading a potentially large array into function arguments.
- `221cd254849782059cbb717dc30160dac349bb2b` — beam pruning correctly makes `searchComplete` false.
- `239af83a9cb5c8aeeb232b3dde94cd01bfccf172` — deterministic beam fixture asserts incomplete status when pruning occurs.
- `5dfff69ee5b5459003fcdfe781b18a4b21252959` — benchmark records beam strategy and width.

Exact-head validation is running:
- UTetris CI #344: https://github.com/sixtoast/Utetris-clean/actions/runs/52284254137
- Blockfish benchmark #165: https://github.com/sixtoast/Utetris-clean/actions/runs/52284254139
- Blockfish adapter smoke #122: https://github.com/sixtoast/Utetris-clean/actions/runs/52284254144

No result is claimed until these workflows finish and the benchmark artifact is inspected. The production default remains DFS.

---

# UTetris research register

This is the durable research register for UTetris. Add an entry whenever implementation is blocked, a design choice needs outside evidence, or a benchmark produces a reusable finding. Record the question, sources, transferable ideas, limitations, experiments, results and next decision. Research is evidence for experiments, not proof that an approach will work in UTetris.

## Current focus: multi-piece downstack route search

**Updated:** 2026-12-28  
**Problem:** Find short, executable multi-piece placement sequences that clear a specific original Cheese garbage row (including exact 100L refill behaviour), without spending unbounded time or claiming that a bounded search proves no route exists.

### Research worth keeping

#### 1. Guideline-Tetris-AI — reachable SRS placements plus capped multi-piece beam search

Source: https://github.com/ezhao1/Guideline-Tetris-AI

- The project explicitly separates an SRS pathfinder from the game-tree planner. Its pathfinder expands left/right, soft-drop and rotations using SRS kicks; it notes that simply dropping every orientation misses tucks and spins.
- Its planner recognises the combinatorial cost of exhaustive multi-piece search. It evaluates placements at each preview depth and retains a limited number of the best states (the README describes a width of 15 over five previews).
- It uses a partial bitboard and a heuristic over line sends/clears, holes, bumpiness, wells and stack height.
- The repository declares an MIT licence.

**Transfer to UTetris:** Keep legal, engine-faithful placement generation separate from the multi-piece route planner. A capped beam is a concrete next experiment once the target-specific evaluation and diversity policy are better defined. Retain the canonical simulation as the final route verifier.

**Limitations:** The generic fitness function optimises ordinary Tetris play, not clearing a selected original garbage row. The repository is a small reference implementation (8 commits and low public adoption at time of review), so borrow the documented architecture, not assumptions about correctness or performance.

#### 2. Tetris Analyzer — board contour, cavities and selective search

Source: https://github.com/tengstrand/tetrisanalyzer

- Its documentation evaluates contour/column heights, enclosed contour regions and cavities.
- It is a useful reminder that board quality is more than total height or the number of immediately visible holes.
- The repository includes Scala and C++ implementations and an EPL-1.0 licence file.

**Transfer to UTetris:** Candidate ordering can include local geometry and cavity/accessibility features, but these should be measured against the target garbage objective rather than copied as generic weights.

**Limitations:** Its objective is long-term survival/line clearing, not a known target-row route with recorded refill. Do not import code without a separate licence and implementation review.

#### 3. Todd Gaunt — compact bitboards and fixed-depth DFS

Source: https://toddgaunt.com/tetris-ai

- Represents each board row as an integer bitmask. The article gives a 12×22 example reduced from 264 bytes to 44 bytes.
- Describes a memory-bounded DFS over important locked-piece states, looking two pieces ahead, with fixed-size stack allocation.
- Uses state evaluation and parent tracing to recover a plan.

**Transfer to UTetris:** Compact row masks and low-allocation search structures can make deeper bounded search cheaper. This is a future profiling-led optimisation, not a reason to rewrite the current board representation prematurely.

**Limitations:** Its fixed-depth survival strategy is not a target-directed Cheese route solver.

#### 4. smartspot2/tetris-ai — reachable end states, caching and control fidelity

Source: https://github.com/smartspot2/tetris-ai

- Enumerates reachable piece end states through BFS over control inputs, attempting hard drop from intermediate states; the README says this permits tucks, spins and slides.
- Accounts for gravity and lock delay in its reachability model.
- Uses state hashes and cache-check ordering; its author reports reducing a search from about 500 ms to 100 ms before optional worker parallelism.
- The repository declares an MIT licence.

**Transfer to UTetris:** State hashing, cache locality and separating reachable placement enumeration from the next-piece evaluator are useful performance ideas. The warnings about preview overfitting are also relevant: a planner must not sacrifice the current objective endlessly for hypothetical future gains.

**Limitations:** The README says its SRS implementation lacks wall kicks, so it is not a complete Guideline SRS reference despite its discussion of spins/slides. Its reported timings are author-specific and not comparable to UTetris benchmarks.

#### 5. Stanford CS221 Tetris paper — Monte Carlo Tree Search

Source: https://thawsitt.me/files/Tetris_AI_CS221_final_paper.pdf

- Compares Deep Q-Learning, limited-depth search and Monte Carlo Tree Search (MCTS).
- The abstract reports MCTS with heuristic rollouts as its strongest approach in that project's experimental setup, clearing over 3,500 lines.
- It emphasises that the feature set and rollout heuristic materially affect results.

**Transfer to UTetris:** MCTS is a candidate for a later research spike if deterministic bounded search remains ineffective. It may allocate effort towards promising multi-piece futures without enumerating the full tree.

**Limitations:** The paper uses a simplified, specified Tetris environment and maximises long-run line clears. It does not establish that MCTS will efficiently find a route to a particular garbage hole under UTetris's SRS, HOLD, lock-delay, replay and exact-refill rules. Random rollouts also complicate deterministic coaching unless seeds, budgets and tie-breaking are fully controlled.

#### 6. Tetris Analyzer workshop / beam-search explanation

Source: https://avalur.github.io/talks/TetrisWorkshop.html

- Explains beam search as retaining a limited set of promising states at each depth and presents comparisons with a deeper search using preview pieces.
- Useful educational material for the width-versus-quality trade-off.

**Transfer:** A small beam with diversity is worth comparing against current DFS/BFS and target-directed priority ordering.

**Limitations:** Tutorial results are tied to its own game/rules and hand-tuned evaluator; do not use its reported scores as UTetris performance claims.

### Current UTetris evidence

#### Earlier DFS versus BFS comparison

Same 30-position synthetic 100L corpus, three deterministic seeds, 512-node UTetris route-search limit per position:

| Measure | DFS | BFS |
|---|---:|---:|
| Positions | 30 | 30 |
| Initial bottom-garbage-row routes found | 0 | 0 |
| Node budgets exhausted | 30 | 30 |
| Nodes expanded per position | 512 | 512 |
| Candidates examined | 541,041 | 509,844 |
| Blockfish suggestions reproduced and fully applied | 537 / 537 | 537 / 537 |

BFS examined about 5.8% fewer candidates than DFS but found no additional routes. Production default remains DFS.

#### Target-directed best-first experiment

Implementation: optional `searchStrategy: "target-directed"` in `packages/sim-core/src/replay-downstack.ts`. It prioritises fewer occupied cells above the tracked target hole, fewer original-garbage rows above it, more lines cleared, then lower peak height/aggregate height and shorter route. It is benchmark-only; production remains DFS.

Benchmark artifact: GitHub Actions run [#153](https://github.com/sixtoast/Utetris-clean/actions/runs/52283077993), artifact `utetris-blockfish-100l-benchmark` (artifact ID `18045756203`), source head `86a272413727ffef749c4601c088479026a55ac5`.

- 30/30 positions found no route within the bounded search.
- 30/30 exhausted the 512-node budget; no search completed exhaustively.
- 504,008 candidates examined in total (about 1.1% fewer than BFS and 6.8% fewer than DFS on the previously reported corpus runs).
- Per-depth node expansions: [30, 708, 4,063, 5,148, 5,411].
- Per-depth candidate examinations: [895, 22,524, 136,092, 167,407, 177,090].
- Candidate sampling was not limited.
- All 537 Blockfish suggestions reproduced and fully applied as input paths; 0 rejected and 0 blocked paths.
- The Blockfish batch remains an external compatibility reference, not route-quality ground truth. It does not know the future 100L refill sequence; HOLD is not modelled in UTetris's current multi-piece route search; 524 sequences ended at a solver-only terminal HOLD extension; 85 later landings diverged after exact refill.
- The corpus is synthetic deterministic input, not a representative human-run corpus.

**Decision:** Target-directed ordering has not demonstrated route discovery. Its modest reduction in candidate count is not enough to promote it. Keep it as an experiment only; do not change the production default.

### Recommended next experiment

Build a **bounded, per-depth beam search with state diversity**, not another global priority queue and not a larger arbitrary node budget.

1. Preserve exact reachable-placement enumeration and canonical-engine execution validation.
2. Rank child states with target-specific features: target-row status and distance, number of original garbage rows remaining above the target, target-hole access/cover state, line-clear/refill progress, and stack-risk metrics.
3. Retain a configurable beam width at each piece depth (test small widths such as 8, 16 and 32 under the same total expansion budget).
4. Add diversity buckets so one geometrically similar family of boards cannot occupy the entire beam. Candidate dimensions to test: target-hole access signature, garbage-row progress, column-profile/contour signature and compact board hash.
5. Deduplicate equivalent states before beam selection using a key that includes board, garbage provenance, target-row tracking, refill cursor/state and any other future-relevant state. Do not merge states that differ in future refill or provenance.
6. Keep deterministic tie-breaking and record per-depth generated, deduplicated, retained, expanded and candidate counts.
7. Compare DFS, BFS, target-directed and beam search on the same fixed corpus, same 512-node/total expansion budget, same seeds and same engine build.
8. Measure route discovery, executable-route rate, route length, objective progress, peak stack risk, CPU time and memory. A reduction in candidates alone is not a success.
9. Expand the corpus to representative human Cheese replays and the planned seeded 10L/18L/100L fixtures before claiming generality.
10. Never describe budget exhaustion as proof that no route exists.

MCTS remains a later option if the deterministic beam experiment cannot allocate search effectively. Do not add a runtime dependency or paid service for these experiments.

## Research workflow requirement

For every future research-driven development decision, record:
- Date and concrete engineering question.
- Search terms and sources consulted (with URLs).
- Source credibility, licence/maintenance caveats where relevant.
- What is transferable and what is not.
- Hypothesis and measurable success criteria.
- Implementation commit(s), exact test/benchmark runs and artifact IDs.
- Results, failures and interpretation.
- Decision: adopt, retain as experiment, defer or reject, with reasons.
- Next step.

Keep this file as the durable index. Add detailed domain-specific acceptance criteria to the relevant plan, and link back here from project state and task tracking.


## 2026-12-28 — real-player audit and full-preview continuation

### Evidence from the corrected exact-head commit

- Source commit: `284548507682a52909f4df7b468e3222d1ec2bfb`.
- [UTetris CI #351](https://github.com/sixtoast/Utetris-clean/actions/runs/52292100744) passed simulation/web-input tests, browser build and **64/64 Chromium E2E**. The E2E suite includes the 10L, 18L and 100L real-player replay review journeys.
- Real-player audit sampled 12 confirmed lock positions per supplied replay (36 positions total):
  - 10L: 1 immediate-clear position, 0 two-piece setup positions, 0 multi-piece routes found; 10 multi-piece searches were bounded without a route.
  - 18L: 7 immediate-clear positions, 1 two-piece setup, 1 multi-piece route found; 3 searches were bounded without a route.
  - 100L: 1 immediate-clear position, 0 two-piece setup positions, 0 multi-piece routes found; 10 multi-piece searches were bounded without a route.
- The category counts overlap and must not be summed as mutually exclusive. The primary-witness counts were 1/12 (10L), 8/12 (18L) and 1/12 (100L). These are sampled evidence counts, not coaching-quality grades or proof of route absence.
- [Blockfish benchmark #172](https://github.com/sixtoast/Utetris-clean/actions/runs/52292100726) and [adapter smoke #129](https://github.com/sixtoast/Utetris-clean/actions/runs/52292100756) passed on the same source commit. The benchmark artifact is [18047104082](https://github.com/sixtoast/Utetris-clean/actions/runs/52292100726/artifacts/18047104082). Its 30-position synthetic corpus had 0/30 UTetris bottom-row routes retained; all 30 Blockfish frontiers were limited. Thirteen full-line suggestions completed with exact refill. This remains compatibility/benchmark evidence, not a route-quality result.
- The E2E audit is a replay-inspection regression, not a substitute for varied player submissions, human coaching review or physical iPhone Safari testing.

### Research update: temporary dirty placements and longer continuation

Sources reviewed:
- [How to Tetris — Advanced Downstacking](https://howtotetris.com/advanced-downstacking/): non-linear combinations and temporary dirty placements can be useful when they improve the continuation.
- [How to Tetris — The Whys of Downstacking and Skimming](https://howtotetris.com/the-whys-of-downstacking/): a temporary cover or skim can create access to later garbage rows; local neatness is not a sufficient objective.
- [Tetris Concept — Downstacking](https://www.tetrisconcept.com/2015/02/downstacking.html): judge the sequence by its resulting access and efficiency, not by whether each intermediate board looks tidy.
- [TETRIS-FAQ — Cheese Guide](https://winternebs.github.io/TETRIS-FAQ/cheese/): plan around the known preview and avoid blocking future holes, while recognising that a short preview cannot establish the globally best continuation.
- [How to Tetris — Downstacking and Combos](https://howtotetris.com/downstacking-and-combos/) and [Core Tetris Habits](https://howtotetris.com/core-tetris-habits/): sometimes building/upstacking is a practical route to a cleaner later clear.

These are player/strategy guides, not formal proofs or quantitative evaluations. Their shared implication is that an immediate first garbage clear or a tidy intermediate board cannot by itself establish route quality.

### Engineering gap and experiment

The existing route search can compare multiple routes from the same start and known pieces, but its default objective stops at the first original-garbage clear. It therefore cannot show how different first-clear routes use the *remaining* supplied preview. The new `known-piece-horizon` objective in `inspectMultiPieceDownstackRoute` continues through the supplied known sequence and returns factual route comparisons at the end of that horizon (or at challenge completion; top-out branches are rejected as non-viable continuations). It does not assign a weighted score or declare a best route.

Regression coverage compares the existing first-clear result with a three-piece full-preview continuation from the same board and queue. Search remains bounded; any route set is a witness sample, not exhaustive. Next experiment: construct and verify same-start/same-queue cases where a temporary cover/upstack yields a measurable later benefit, alongside a deliberately worse continuation, then compare exact refill/provenance, lines and original garbage cleared, pieces to first clear, peak/final height, holes/residue and search completeness. Keep production search strategy unchanged until discovery and quality evidence improves.


### CI finding: require a real garbage-clear witness

- Exact-head UTetris CI #353 on `b89ba92a7a0bd5ccd4544d6c20ab39002b8b0c53` failed because the new horizon objective recorded arbitrary full-length routes even when they had not cleared any original garbage. DFS reached the route cap on those paths before it found a useful downstack continuation.
- Corrective rule: a horizon route is retained only when the supplied-piece horizon is reached without top-out **and** at least one step cleared original garbage, or when the configured challenge objective completes. A no-clear path is not a downstack witness and must not consume the route cap.
- The regression asserts every retained horizon witness clears original garbage and contains the full known queue. Existing first-clear and initial-bottom-row objectives keep their previous stop conditions.
- This is a search correctness fix, not evidence that temporary cover/upstack routes are strategically better. The next experiment still needs a measured same-start/same-queue beneficial-vs-inferior continuation.


### 2026-12-28 — three-seed pinned Blockfish adapter smoke

Exact-head [Blockfish adapter smoke #134](https://github.com/sixtoast/Utetris-clean/actions/runs/52340946543) passed on the PR merge checkout containing source commit `092910b241af0856b16d80bf9a0f63546962cc3e`. It built pinned Blockfish revision `739953f9331b7648f269fc52cff5aae330108ccd`, generated one controlled synthetic 100L position from each of three deterministic seeds, and compared 45 suggestions across those positions.

Observed:
- 45/45 suggestions reproduced by the canonical UTetris engine and fully applied; 0 rejected, 0 blocked input paths, 0 hold-classification mismatches, and 45 opportunity matches.
- 31/45 exact-refill landing divergences. These suggestions therefore cannot be treated as equivalent to canonical UTetris landings without replay/verification.
- 0 bottom-garbage clears among the 45 suggestions.
- UTetris route comparison ran on all three positions but found 0 routes and retained 0 bottom-objective routes. No position was reported as a completed route search. The report also did not mark node-budget exhaustion, candidate-sampling limitation or route-cap truncation; this is not evidence that no route exists.
- The three positions are synthetic deterministic inputs, not human replays. Blockfish frontiers were limited on all three positions. Its suggestions establish adapter compatibility and replayability, not route quality or optimality.

The smoke passed, but it does not validate the new `known-piece-horizon` regression or the full CI job. Production search policy remains unchanged. Follow-up: inspect the 30-position benchmark, finish exact-head CI, and obtain additional varied human Cheese replays before making strategic claims.


### 2026-12-28 — 30-position Blockfish benchmark #177 and downstack-hole research

Exact-head [benchmark #177](https://github.com/sixtoast/Utetris-clean/actions/runs/52341494348) passed on branch head `10968b9773899e3bd33b5e1aef7f71f88808444d`, using pinned Blockfish revision `739953f9331b7648f269fc52cff5aae330108ccd`. Artifact `18067724857` contains the 30-position corpus and full JSON report.

Observed:
- 30/30 controlled synthetic positions produced suggestions; all 30 Blockfish frontiers were capped.
- 537/537 suggestions reproduced and fully applied in canonical UTetris; 0 rejected, 0 blocked input paths, 0 HOLD-classification mismatches, 537 opportunity matches.
- 85/537 suggestions diverged in landing when replayed with exact 100L refill. Only 13 full suggestion sequences completed; 524 were partial because Blockfish's final preview extension attempted a HOLD-only spawn after the supplied queue was exhausted. These are compatibility/replay observations, not quality grades.
- 0/537 suggestions cleared bottom garbage. UTetris retained 0 initial-bottom-garbage-row routes across the 30 positions.
- All 30 UTetris beam searches were incomplete after beam pruning. None reported node-budget exhaustion, candidate-sampling limitation or route-cap truncation. Therefore 0/30 retained routes is not evidence that no route exists.
- The corpus is synthetic deterministic play, not a human replay sample. Blockfish ratings only order suggestions within each position; they are not move grades or proof of optimality.
- The exact-refill divergence confirms that solver suggestions must be replayed through UTetris's canonical refill state before being shown as reproducible coaching lines.

Interpretation and decision:
- The adapter remains a useful compatibility/reference integration, but this benchmark does not validate Blockfish as a Cheese/downstack coach.
- Do not tune production search, infer move quality, or describe missing routes as impossible from this benchmark.
- The next useful experiment is to compare verified route witnesses on a controlled board/queue where a temporary cover is followed by a cleaner garbage-row continuation. Preserve exact refill metadata when testing 100L; for small synthetic hole-switching fixtures, report only the actual board/line-clear outcomes.
- Keep the current production search policy unchanged. Obtain additional varied human Cheese replays and human coaching review before acceptance.

Additional domain research:
- [How to Tetris — Downstacking](https://howtotetris.com/downstacking/) describes hole switching: line skims can change the exposed garbage-hole column and expose lower garbage. It also illustrates how residue over the next hole can force extra skims, and why a slightly flatter/temporary upstack can sometimes produce a smoother continuation. Relevant to UTetris's need to track original garbage provenance and future-hole access, but the guide is qualitative and does not establish optimality.
- [How to Tetris — The Whys of Downstacking and Skimming](https://howtotetris.com/the-whys-of-downstacking-and-skimming/) contrasts a placement that leaves blocks over the next hole with an alternative that exposes it more cleanly, and discusses the trade-off between skimming, upstacking, and survival. Use as a human-coaching hypothesis and example source, not a numeric scoring rule.
- Applicability: add factual metrics for future-hole access, residue, placements until next garbage clear, and stack-height cost to route comparisons; do not collapse these into one unvalidated weighted score. A temporary cover is only justified when the supplied sequence produces a demonstrably useful continuation.
- Limitations: these guides use illustrative human examples and general Tetris principles; they do not model UTetris's exact SRS reachability, tick timing, lock delay, refill sequence, or this project's Cheese rules. No code change is justified by the articles alone.


## Blockfish three-seed 100L comparison — exact head 2cc21b5 (2026-12-28)

Artifact: [workflow run #363 / artifact 18073768836](https://github.com/sixtoast/Utetris-clean/actions/runs/52354803122/artifacts/18073768836). Pinned solver build and comparison completed successfully.

- Corpus: 30 controlled synthetic positions across three fixed seeds; generated from canonical UTetris Cheese simulation, not human replays.
- Blockfish suggestions: 537/537 input paths reproduced and fully applied; 0 rejected, 0 blocked paths, 0 HOLD-classification mismatches.
- Exact 100L refill replay: 85 later landing divergences. 13 sequences completed all known placements; 524 ended with a terminal HOLD-only extension that UTetris cannot spawn after queue exhaustion. This difference must remain explicit in comparisons.
- UTetris bottom-original-garbage-row route search: 0/30 retained routes; all 30 searches incomplete due to frontier pruning. None exhausted the node budget, candidate sampling limit or route cap. This is not evidence that no route exists.
- 0/537 suggestions cleared the initial bottom garbage row. Blockfish's within-position ratings are not grades or proof of optimality. Current UTetris route search does not model future HOLD.

Conclusion: keep Blockfish as a pinned compatibility/reference comparator, not a downstack coach oracle. The benchmark validates input-path interoperability only. Next evidence must come from canonical route-level cases (especially temporary upstack/hole switching), real-player Cheese positions and human review.
