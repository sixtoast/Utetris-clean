# Blockfish downstack benchmark

**Status:** optional offline adapter and canonical first-placement comparison are implemented; the real-solver smoke has reproduced all 32 suggestions on one synthetic position; representative replay-corpus comparison not yet performed.  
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
- The adapter is merged; the canonical comparator is under exact-head CI validation in PR [#15](https://github.com/sixtoast/Utetris-clean/pull/15).
- No Blockfish binary is bundled or run by the web client.
- No representative Blockfish benchmark result is claimed yet. At least 30 comparable 100L positions across three deterministic seeds and human replay evaluation are still required.
- No player-facing move-grade UI is included in this increment.
