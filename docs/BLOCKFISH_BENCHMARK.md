## Expanded six-lock downstack validation — 2026-12-28 (PR #25 head 079b9aa)

- Exact-head [UTetris CI #317](https://github.com/sixtoast/Utetris-clean/actions/runs/52211543346) passed on `079b9aa501407e5a7417f668b230744b7243e800`: 574 simulation-core tests, 92 web-input tests, production browser build and **64/64 Chromium E2E**. This includes all three real-player replay review journeys, 390×844 layout/overflow checks, retry stale-analysis handling, and replay move-number regression coverage.
- The expanded synthetic solver-guided test passed: **12 traces** (four deterministic seeds × 10L/18L/100L), **71 observed locks and 71 route searches**. Of those locks, **54** followed a bounded multi-piece witness (route depths 1–5), **5** used direct-clear witnesses, and **12** used fallback placements when no qualifying witness was found. Ten traces remained active after six locks; two 18L traces terminated after five locks. All 12 traces cleared between one and three original-garbage rows. This is controlled synthetic, solver-guided evidence, not human gameplay or a route-quality grade.
- Exact-head [Blockfish benchmark #138](https://github.com/sixtoast/Utetris-clean/actions/runs/52211543367) passed and published [artifact](https://github.com/sixtoast/Utetris-clean/actions/runs/52211543367/artifacts/18015823057). The report contains 30 synthetic 100L positions (three seeds × ten locks), 537/537 suggestions reproduced and fully applied, 13 full sequences completed within the known queue and 524 partial sequences ending at Blockfish's terminal HOLD-only extension. **All 30 Blockfish searches hit the 50,000-node frontier cap; all 30 UTetris bottom-garbage route searches hit their 512-node cap; no bottom-garbage route was retained and no bottom-garbage clear was observed.** Exact-refill replay had 85 later landing divergences. This is compatibility evidence only; it provides no route-quality or optimality validation.
- PR [#25](https://github.com/sixtoast/Utetris-clean/pull/25) remains draft/open/unmerged. No production deployment. Chromium checks are not physical iPhone Safari validation; no human coaching review has been completed. Broader real-player runs remain outstanding. Downstack coaching is not complete.

---

## Current status — PR #18 merged (2026-12-26)

PR [#18](https://github.com/sixtoast/Utetris-clean/pull/18) is merged at `6445eea003d6b1f964822ae08aa74cbf51549ae5`. Exact-head UTetris CI [#171](https://github.com/sixtoast/Utetris-clean/actions/runs/51981230089), adapter smoke [#100](https://github.com/sixtoast/Utetris-clean/actions/runs/51981230102) and 30-position benchmark [#65](https://github.com/sixtoast/Utetris-clean/actions/runs/51981230075) passed on PR head `185ae51e3baf58876e3426d7b4ef545bc330c943`.

Multi-placement replay is integrated. The synthetic 30-position benchmark processed 537 suggestions: 537/537 first placements reproduced and applied; 13 full sequences completed within the known queue; 524 ended at Blockfish's terminal HOLD-only extension; 85 showed later landing divergence between no-refill and exact-refill replay. All 30 bounded bottom-row route searches exhausted their 512-node budget without a retained route, which is inconclusive. This remains compatibility evidence, not move grading, optimality or human-player evidence. Real-player replay evaluation and human review remain outstanding; downstack coaching is not complete. Vercel's separate check is blocked by its free build-rate limit; no manual deployment was initiated.

---

## Current status update — PR #18 (2026-12-26)

This section supersedes older statements below that describe the bottom-row objective or full-line replay as outstanding. PR #16's optional initial-bottom-row objective is implemented; PR #18 implements complete multi-placement replay. PR #18 remains open pending explicit owner approval to merge.

### Complete multi-placement replay

The adapter replays each Blockfish suggestion one hard-drop-delimited placement at a time through UTetris's canonical placement, lock, line-clear and garbage-provenance rules. It carries the active piece, preview queue and held piece between locks, including HOLD-empty and HOLD-occupied transitions. When exact 100L refill metadata is supplied, it feeds the recorded hole sequence after eligible garbage clears and tracks generated/cleared cursors. Completed, partial and rejected sequences are distinguished; queue exhaustion, malformed segments, top-out and target completion are not silently presented as a complete solver line. Trailing inputs after the final hard drop and terminal HOLD-only extensions are reported separately.

The 30-position synthetic benchmark produced 537 suggestions. All 537 first-placement paths reproduced and were fully applied. Complete-line replay completed 13/537 sequences within UTetris's known piece horizon; 524/537 ended at Blockfish's terminal HOLD-only extension after the known UTetris queue was exhausted. All 537 replayed prefixes were fully applied, so the 524 are solver-model boundary cases, not failed locks. Exact-refill versus no-refill replay showed 85/537 later landing divergences. All 30 UTetris bottom-row searches exhausted their 512-node budgets without retaining a route, which is inconclusive rather than proof that no route exists. All 30 Blockfish searches reached the configured 50,000-node frontier cap.

Exact-head main CI [run #170](https://github.com/sixtoast/Utetris-clean/actions/runs/51979129241) passed simulation/web-input tests, browser build and Chromium E2E on source head `b601973065cfa1a57fd275057e2722daf0f99b61`. Dedicated benchmark [run](https://github.com/sixtoast/Utetris-clean/actions/runs/51979129267) and adapter smoke [run](https://github.com/sixtoast/Utetris-clean/actions/runs/51979129286) also passed. Vercel's separate status check is blocked by its build-rate limit; no manual deployment was initiated.

This is compatibility/replay validation on a controlled synthetic corpus, not move grading, proof of Blockfish optimality or human-player evidence. Real-player 10L/18L/100L replay evaluation and human review remain required. Downstack coaching is not complete.
# Blockfish downstack benchmark

**Status:** optional offline adapter, canonical first-placement replay, deterministic 30-position corpus and optional initial-bottom-row route objective are implemented on PR #16. Exact-head CI passed; the 30-position benchmark and three-seed smoke passed their harnesses, but every bottom-row route search exhausted its node budget without a retained route. Human replay evaluation and full multi-placement replay remain outstanding.  
**Pinned source reference:** [blockfish/blockfish commit 739953f9331b7648f269fc52cff5aae330108ccd](https://github.com/blockfish/blockfish/commit/739953f9331b7648f269fc52cff5aae330108ccd), last updated 13 July 2025.  
**Licence:** Blockfish declares LGPL-2.1. UTetris does not copy, vendor, link or bundle its source or executable.

## Why use it

Blockfish is a specialist Cheese Race solver. Its documented purpose is to evaluate placements and find efficient ways to clear Cheese. Its service protocol accepts a board snapshot, hold piece and queue, then returns ranked input sequences, ratings and search statistics.

It is a useful independent reference for the existing UTetris downstack analysis. It is not ground truth: its search, objective and supported state differ from UTetris. The benchmark must expose those differences rather than conceal them.

## What the current Blockfish service actually compares

The service protocol contains:
- a snapshot with hold, queue and repeated board rows;
- an SRS-based shape table; the service's set-ruleset request is currently a no-op, so the adapter accepts only Guideline SRS;
- a configurable node limit, result count and maximum placement count;
- suggestions containing an abstract signed rating and input sequence;
- solver-reported node/iteration counters and elapsed-time statistics. In the pinned source, the node counter is the live search-frontier size (incremented on push and decremented on pop), not cumulative expansions; the iteration counter counts rating updates and rejected sequences.

Blockfish documents lower ratings as preferred **within that analysis**. The values are not calibrated move grades and must not be compared across unrelated positions, search budgets or engine versions. Its reported node/iteration counters are also not total-work measurements; the adapter records them as reported and flags when the frontier cap is reached.

The solver's search treats removal of the current bottom row as reaching its Cheese goal. Its AI snapshot state does not carry UTetris's 100L refill-hole sequence or original-garbage provenance. Therefore this benchmark compares the next bottom-most original-garbage row, not a complete 100L run or the globally best 100L strategy. The UTetris route search remains responsible for exact provenance and deterministic 100L refill evidence.

## Adapter and input contract

Run the optional tool with a compatible Blockfish service executable:

```sh
BLOCKFISH_BIN=/path/to/blockfish BLOCKFISH_REVISION=<source-commit> node scripts/blockfish-benchmark.mjs --input position.json --output blockfish-result.json
```

No npm package or runtime dependency is added. The tool speaks the public length-delimited protobuf service protocol using Node built-ins.

Input schema version 1 is a **post-lock 100L Cheese Race position**:
- boardRowsBottomUp: exactly 40 rows of 10 cells; G is original garbage, X is player-placed occupancy, and . is empty.
- garbageMaskRowsBottomUp: the same 40 rows, with G only for original-garbage cells.
- activePiece and at least four exact previewPieces.
- holdPiece, including explicit null when empty.
- holdUsedThisPiece: false, as the adapter is intended for canonical post-lock positions.
- ruleset: guideline-srs, mode: cheese-race, target: 100, and a stable positionId.

UTetris stores board rows top-down (`y=0` is the top); reverse both the board and garbage-mask row order when exporting this bottom-up format for Blockfish.

The adapter sends the active piece followed by four previews, preserves the held piece, and records the Blockfish version and source revision, UTetris CI revision when available, config, up to 32 suggestions, first-placement inputs and search statistics. Each suggestion is tagged when its first placement uses HOLD.

### Deliberate exclusions

The adapter rejects:
- a hold-locked position, because the protocol cannot represent the current piece's hold-used flag;
- a bottom row that is not an untouched, one-hole original-garbage row;
- inconsistent board/garbage provenance;
- full rows in a supposedly resolved post-lock position;
- completely empty rows inside the occupied stack, because Blockfish's matrix compaction removes empty rows as well as full rows.

Rows are sent bottom-up. Blockfish's matrix uses row index zero as the bottom row. These guards are necessary to avoid presenting a mismatched comparison as a fair benchmark.

## Benchmark procedure

1. Select reproducible post-lock positions from 100L replays, with exact board, active piece, four-piece preview, hold state and garbage mask.
2. Run Blockfish with recorded version, node limit, suggestion count and placement horizon.
3. Run UTetris's existing bounded analysis from the identical position and queue.
4. Replay each Blockfish first-placement input sequence through UTetris's canonical SRS simulation. Reject a sequence if it cannot be reproduced exactly.
5. The current UTetris route search does not model future HOLD. Compare only Blockfish suggestions whose first placement does not use HOLD; retain hold-using suggestions as a separate unsupported category, not as solver disagreements. A later hold-aware UTetris search can expand this common comparison set.
6. For objective-aligned comparisons, count only UTetris route witnesses whose residue trace confirms the initial bottom-most original-garbage row was cleared. Compare the same first landing and post-refill board/mask. The optional `initial-bottom-garbage-row-clear` search follows that target row through line-clear compaction and exact refill, continuing after an upper-row clear. The existing `first-original-garbage-clear` default still stops at its first original-garbage clear.
7. Record agreement, disagreement, no-solution-within-budget and invalid/mismatched positions separately. Do not count an uncomparable position as a solver disagreement.
8. Repeat on varied seeds and real player replays. Keep 10L/18L results separate; Blockfish is primarily a 100L Cheese reference.

Initial acceptance target: at least 30 valid positions across three distinct deterministic 100L seeds, followed by a separate human-replay sample. This is a first benchmark set, not proof of general solver superiority.

## Deterministic corpus and batch runner

The current corpus generator creates ten post-lock 100L positions from each of three fixed seeds (30 positions total). It starts each run with the canonical 100L Cheese simulation, enumerates SRS placement opportunities and chooses among a small stable set of low-stack outcomes that favour immediate original-garbage clears. The selected input path is applied through the canonical tick simulation. Each generated trace is then reconstructed with `createReplayPlayback` before its post-lock positions are exported and checked against the strict Blockfish input contract.

This is intentionally a **controlled synthetic corpus**, not a human-play sample. The policy is designed to produce reproducible, valid positions and keep the board within the comparable envelope; it does not represent how skilled or average players choose placements. It must not be used to claim player skill, representative move quality or general solver superiority.

Run the generator and batch comparator with a compatible Blockfish executable:

```sh
node --experimental-strip-types scripts/blockfish-corpus.mjs --output corpus.json --positions-per-seed 10
BLOCKFISH_BIN=/path/to/blockfish BLOCKFISH_REVISION=739953f9331b7648f269fc52cff5aae330108ccd node --experimental-strip-types scripts/blockfish-benchmark-batch.mjs --input corpus.json --output report.json
```

The path-filtered GitHub Actions workflow `Blockfish 30-position benchmark` runs on relevant pull requests and supports manual reruns. It builds the pinned executable, generates the corpus, replays every returned suggestion through UTetris's canonical first-placement helper, compares no-HOLD first moves against retained UTetris route witnesses using the exact refill cursor, and uploads the corpus/report. It is not part of gameplay or the production build.

The batch report records per-position solver version/configuration, search counters and frontier-cap status, HOLD/no-HOLD suggestions, canonical input-path reproduction, geometric opportunity matches, blocked inputs, immediate bottom-row clears, bottom-objective route counts and UTetris search limits. It compares only no-HOLD Blockfish first placements with the first step of retained UTetris routes whose residue trace clears the initial bottom-most garbage row, applying the exact 100L refill sequence before comparing the resulting board and provenance mask. A match is positive evidence that the first move belongs to such a retained route. A missing match is inconclusive when node, candidate or route limits are reached. The optional bottom-row objective now continues after upper-row clears, but all 30 searches in the current benchmark exhausted their 512-node budgets without finding a retained route; none completed exhaustively. HOLD placements are not comparable with the current route-search model. Full Blockfish multi-placement line replay, varied real-player replays and human review remain outstanding.

## Canonical first-placement replay

The adapter's returned inputs are now replayed through `packages/sim-core/src/blockfish-interop.ts`, which uses UTetris's own SRS rotation, movement, hard drop, lock and garbage-provenance line-clear functions. It supports one HOLD within the first placement, tracks the resulting held piece and preview queue, and checks the landing against `enumeratePlacementOpportunities`. Blockfish's `SD` input is a sonic drop to the landing position, not a one-cell soft drop; the replay helper preserves that distinction.

The comparison utility processes every returned suggestion and records whether it reproduced, whether its landing matches the UTetris geometric opportunity set, whether it clears the current bottom row immediately, and whether it matches a retained route that eventually clears that same initial bottom row. No-HOLD first placements are the shared comparison subset. HOLD first placements are replayed for validation but are labelled outside the current route-search model; they are not counted as disagreements. A route match concerns only the first placement's membership in a retained route, not the complete Blockfish line.

Run it after generating a Blockfish result:

```sh
node --experimental-strip-types scripts/blockfish-compare.mjs --input position.json --result blockfish-result.json --output comparison.json
```

The updated CI smoke workflow runs this comparison against the real pinned solver and requires both the top HOLD and top no-HOLD suggestions to reproduce and clear the original bottom garbage. Smoke run [#14](https://github.com/sixtoast/Utetris-clean/actions/runs/51965924116) passed this check.

## Synthetic smoke evidence

The pinned Blockfish service was built and run in GitHub Actions [smoke run #14](https://github.com/sixtoast/Utetris-clean/actions/runs/51965924116) using source commit `739953f9331b7648f269fc52cff5aae330108ccd` (the executable reports `DEV_BUILD`). On the synthetic one-row position it returned 32 suggestions: 19 whose first placement used HOLD and 13 that did not. The top HOLD suggestion was `hold, ccw, ccw, hd` (rank 1); the highest-returned no-HOLD suggestion was `ccw, hd` (rank 4). Both had Blockfish rating `1`.

The canonical comparison replayed all 32 suggestions through UTetris: **32/32 reproduced, 32/32 matched the geometric placement-opportunity set, zero rejected, zero blocked input paths**. Three HOLD suggestions and one no-HOLD suggestion cleared the original bottom garbage row; the top HOLD and top no-HOLD suggestions both cleared it. The run reported 50,000 queued nodes, 1,225 iterations and 77 ms, and reached the configured frontier cap. This is a successful cross-engine compatibility smoke test, not an exhaustive search, a representative benchmark or a move-quality result.

## Pre-target three-seed smoke (historical)

The earlier objective-filter smoke [#61](https://github.com/sixtoast/Utetris-clean/actions/runs/51972305305) generated one position from each fixed seed and processed 45 suggestions. All 45 reproduced, were fully applied and matched geometric placement opportunities. It used the old first-original-garbage-clear search, which stopped after any original-garbage clear; its zero bottom-row witnesses were therefore limited by that search behaviour. Keep this as historical integration evidence, not as a test of the later target-row search.

## Target-objective three-seed smoke

The updated target-objective smoke [#79](https://github.com/sixtoast/Utetris-clean/actions/runs/51974050579) processed **3 positions and 45 suggestions**. All 45 reproduced, were fully applied and matched geometric placement opportunities; zero were rejected, blocked or had HOLD-classification mismatches. There were 27 HOLD and 18 no-HOLD suggestions.

The optional initial-bottom-row search found **zero retained routes** in these three positions. All three searches exhausted the 512-node budget; none hit candidate-sampling or route-retention limits, and none completed exhaustively. This is inconclusive, not proof that no bottom-row route exists. The positions are synthetic and do not represent human play.

## 30-position benchmark

The initial baseline [#1](https://github.com/sixtoast/Utetris-clean/actions/runs/51970294182) and higher-budget run [#19](https://github.com/sixtoast/Utetris-clean/actions/runs/51971644213) used the earlier any-original-garbage-clear comparison. Their two and eight generic route matches respectively were not aligned to Blockfish's bottom-row objective and must not be interpreted as move-quality matches.

The pre-target objective-filter run [#26](https://github.com/sixtoast/Utetris-clean/actions/runs/51972305285) processed **30 positions and 537 suggestions**. All 537 reproduced, were fully applied and matched geometric placement opportunities; there were zero rejected, blocked or HOLD-classification-mismatched paths. Seven positions had routes clearing some original-garbage row, but zero retained routes cleared the initial bottom-most row. That search stopped at its first original-garbage clear, so an upper-row clear prevented it from continuing to the bottom-row objective. This run is historical and is superseded by the target-objective run below.

The target-objective benchmark [#44](https://github.com/sixtoast/Utetris-clean/actions/runs/51974050613) processed **30 positions and 537 suggestions** with the optional bottom-row objective enabled. All 537 reproduced, were fully applied and matched geometric placement opportunities; there were zero rejected, blocked or HOLD-classification-mismatched paths. The suggestions comprised 269 HOLD and 268 no-HOLD. No first placement immediately cleared bottom garbage.

The optional route search retained **zero bottom-row routes** across all 30 positions. All 30 searches exhausted the 512-node budget; none hit candidate-sampling or route-retention limits, and none completed exhaustively. All 30 Blockfish searches reached the configured 50,000-node frontier cap. The missing routes are inconclusive, not proof that no route exists; the known queue horizon and bounded node budget still constrain the search. These positions are synthetic, not representative human play.

## Turning it into Chess.com-style move analysis

The benchmark comes first. After the comparison is validated, the coach can use Blockfish's preferred first placement as an independent reference and explain it with UTetris's canonical engine:

- show the exact starting board and candidate landing;
- explain the immediate bottom-row clear or the demonstrated multi-piece setup;
- show what openings remain accessible or become covered;
- show the resulting board, stack-height and per-hole residue evidence;
- compare alternative first placements from the same board and queue;
- allow the player to step through the line, retry the position and compare their own move.

If Blockfish and UTetris disagree, the interface should show the evidence and disagreement rather than silently choose one. A recommendation may be labelled **engine-preferred** while it is being validated. Labels such as *best*, *blunder* or chess-style move grades require reproducible canonical outcomes, comparable search conditions and human-reviewed examples; they must not be inferred from Blockfish's raw rating alone.

## Current validation and remaining work

- The adapter, protobuf framing/decoding and input guards are covered by Node built-in tests, added to npm test.
- The dedicated Blockfish smoke workflow builds the pinned external solver, runs the adapter and compares every returned first placement through the canonical UTetris engine. The current synthetic run validated all 32 suggestions, but not benchmark quality.
- The adapter and canonical comparator are merged in PRs [#14](https://github.com/sixtoast/Utetris-clean/pull/14) and [#15](https://github.com/sixtoast/Utetris-clean/pull/15); exact-head and post-merge CI passed.
- No Blockfish binary is bundled or run by the web client.
- PR [#16](https://github.com/sixtoast/Utetris-clean/pull/16) is merged at `686ecf12243257c47c64f1aaf5e6ce2e4d340fd2`. Exact-head CI [#144](https://github.com/sixtoast/Utetris-clean/actions/runs/51974050626) and post-merge CI [#145](https://github.com/sixtoast/Utetris-clean/actions/runs/51974839782) passed 555 simulation tests, 83 web-input tests, 12 Blockfish adapter/corpus tests, production build and 56/56 Chromium E2E.
- No player-facing move-grade UI is included in this increment.
