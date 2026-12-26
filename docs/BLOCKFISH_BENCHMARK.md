# Blockfish downstack benchmark

**Status:** optional offline adapter and canonical first-placement replay are merged. PR #16 adds exact 100L refill metadata, a deterministic 30-position corpus, and no-HOLD first-placement comparison against UTetris route witnesses. The initial baseline, three-seed smoke and higher-budget 30-position run have completed. Human replay evaluation remains outstanding.  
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
6. Compare only the same objective: whether and how the candidate clears the current bottom-most original-garbage row. Then compare the resulting board, openings, residue traces, stack heights and remaining route witnesses.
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

The batch report records per-position solver version/configuration, search counters and frontier-cap status, HOLD/no-HOLD suggestions, canonical input-path reproduction, geometric opportunity matches, blocked inputs, immediate original-bottom-row clears, and UTetris route-search limits. It compares only no-HOLD Blockfish first placements with the first step of retained UTetris multi-piece route witnesses, applying the exact 100L refill sequence before comparing the resulting board and provenance mask. A match is positive evidence that the first move belongs to a retained UTetris route; a missing match is inconclusive when node, candidate or route limits are reached. HOLD placements are not comparable with the current route-search model. Full Blockfish multi-placement line replay, varied real-player replays and human review remain outstanding.

## Canonical first-placement replay

The adapter's returned inputs are now replayed through `packages/sim-core/src/blockfish-interop.ts`, which uses UTetris's own SRS rotation, movement, hard drop, lock and garbage-provenance line-clear functions. It supports one HOLD within the first placement, tracks the resulting held piece and preview queue, and checks the landing against `enumeratePlacementOpportunities`. Blockfish's `SD` input is a sonic drop to the landing position, not a one-cell soft drop; the replay helper preserves that distinction.

The comparison utility processes every returned suggestion and records whether it reproduced, whether its landing matches the UTetris geometric opportunity set, whether it clears the original bottom garbage row, and whether it is comparable to the current multi-piece route search. No-HOLD first placements are the shared comparison subset. HOLD first placements are replayed for validation but are labelled outside the current route-search model; they are not counted as disagreements.

Run it after generating a Blockfish result:

```sh
node --experimental-strip-types scripts/blockfish-compare.mjs --input position.json --result blockfish-result.json --output comparison.json
```

The updated CI smoke workflow runs this comparison against the real pinned solver and requires both the top HOLD and top no-HOLD suggestions to reproduce and clear the original bottom garbage. Smoke run [#14](https://github.com/sixtoast/Utetris-clean/actions/runs/51965924116) passed this check.

## Synthetic smoke evidence

The pinned Blockfish service was built and run in GitHub Actions [smoke run #14](https://github.com/sixtoast/Utetris-clean/actions/runs/51965924116) using source commit `739953f9331b7648f269fc52cff5aae330108ccd` (the executable reports `DEV_BUILD`). On the synthetic one-row position it returned 32 suggestions: 19 whose first placement used HOLD and 13 that did not. The top HOLD suggestion was `hold, ccw, ccw, hd` (rank 1); the highest-returned no-HOLD suggestion was `ccw, hd` (rank 4). Both had Blockfish rating `1`.

The canonical comparison replayed all 32 suggestions through UTetris: **32/32 reproduced, 32/32 matched the geometric placement-opportunity set, zero rejected, zero blocked input paths**. Three HOLD suggestions and one no-HOLD suggestion cleared the original bottom garbage row; the top HOLD and top no-HOLD suggestions both cleared it. The run reported 50,000 queued nodes, 1,225 iterations and 77 ms, and reached the configured frontier cap. This is a successful cross-engine compatibility smoke test, not an exhaustive search, a representative benchmark or a move-quality result.

## Three-seed batch smoke

The PR smoke workflow also generated one canonical post-lock position from each of the three fixed seeds and ran the pinned real solver through the batch comparator. Run [#24](https://github.com/sixtoast/Utetris-clean/actions/runs/51969297688) passed: **3/3 positions processed; 45/45 suggestions reproduced through UTetris; 45/45 matched the geometric placement-opportunity set; zero rejected suggestions; zero blocked input paths.** All three searches reached the configured 50,000-node frontier cap.

None of the 45 first placements immediately cleared the bottom garbage row. That is not automatically a solver failure: Blockfish analyses multi-placement lines, and the first placement can be a setup move. The current batch runner only replays the first placement, so this result demonstrates movement/landing compatibility, not completion of the solver's line or its quality. Full multi-piece input-sequence replay is the next comparison requirement.

This is a three-position integration smoke, not the 30-position benchmark. The generated positions are synthetic and do not represent human play.

## 30-position baseline and current rerun

The first full run, [#1](https://github.com/sixtoast/Utetris-clean/actions/runs/51970294182), processed 30 synthetic positions and 537 Blockfish suggestions. All 537 reproduced through UTetris and matched the geometric placement-opportunity set; there were zero rejected or blocked paths and zero immediate bottom-garbage clears. The suggestions comprised 269 HOLD and 268 no-HOLD. With the initial UTetris route budget (96 nodes, 12 candidates per node, eight retained routes), six positions had a retained route and two no-HOLD suggestions matched a route witness; no top-ranked no-HOLD suggestion matched. All 30 route searches reached the node budget and candidate-sampling limit, so this baseline cannot support negative move-quality conclusions.

The three-seed smoke [#52](https://github.com/sixtoast/Utetris-clean/actions/runs/51971334883) processed one position per seed. All 45 suggestions reproduced, fully applied and matched geometric opportunities; zero were rejected, blocked or had HOLD-classification mismatches. Four of 18 no-HOLD suggestions matched retained route witnesses, including one top-ranked no-HOLD suggestion. All three route searches still reached the 256-node, 32-candidate and 16-route limits. No first placement immediately cleared bottom garbage.

The full 30-position rerun [#17](https://github.com/sixtoast/Utetris-clean/actions/runs/51971334887) passed. It processed 30 positions and 537 suggestions: all 537 reproduced, were fully applied and matched geometric placement opportunities; zero were rejected, blocked or HOLD-classification mismatches. There were 269 HOLD and 268 no-HOLD suggestions. Eight of 268 no-HOLD suggestions matched retained route witnesses, including three of the 30 top no-HOLD suggestions; UTetris found at least one route in seven positions. No suggestion immediately cleared bottom garbage.

The offline route budget was 256 nodes, 32 candidates per node and 16 retained routes, compared with production coaching limits of 96/12/8. All 30 searches exhausted the node and candidate-sampling limits, four reached the route-retention limit, and none completed exhaustively. All 30 Blockfish searches reached their frontier cap. The result is a bounded comparison signal, not a move-quality verdict. These positions are synthetic and not representative human play.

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
- The first 30-position baseline, three-seed smoke and higher-budget 30-position rerun have completed. The batch compares no-HOLD first placements against retained UTetris route witnesses, but it does not yet replay the complete Blockfish multi-placement line. The generated corpus is synthetic; real-player replay evaluation and human review are still required.
- No player-facing move-grade UI is included in this increment.
