# Blockfish downstack benchmark

## Current status update — PR #18 (2026-12-26)

This section supersedes older statements below that describe the bottom-row objective or full-line replay as outstanding. PR #16's optional initial-bottom-row objective is implemented; PR #18 implements complete multi-placement replay. PR #18 remains open pending explicit owner approval to merge.

### Complete multi-placement replay

The adapter replays each Blockfish suggestion one hard-drop-delimited placement at a time through UTetris's canonical placement, lock, line-clear and garbage-provenance rules. It carries the active piece, preview queue and held piece between locks, including HOLD-empty and HOLD-occupied transitions. When exact 100L refill metadata is supplied, it feeds the recorded hole sequence after eligible garbage clears and tracks generated/cleared cursors. Completed, partial and rejected sequences are distinguished; queue exhaustion, malformed segments, top-out and target completion are not silently presented as a complete solver line. Trailing inputs after the final hard drop and terminal HOLD-only extensions are reported separately.

The 30-position synthetic benchmark produced 537 suggestions. All 537 first-placement paths reproduced and were fully applied. Complete-line replay completed 13/537 sequences within UTetris's known piece horizon; 524/537 ended at Blockfish's terminal HOLD-only extension after the known UTetris queue was exhausted. All 537 replayed prefixes were fully applied, so the 524 are solver-model boundary cases, not failed locks. Exact-refill versus no-refill replay showed 85/537 later landing divergences. All 30 UTetris bottom-row searches exhausted their 512-node budgets without retaining a route, which is inconclusive rather than proof that no route exists. All 30 Blockfish searches reached the configured 50,000-node frontier cap.

Exact-head main CI [run #170](https://github.com/sixtoast/Utetris-clean/actions/runs/51979129241) passed simulation/web-input tests, browser build and Chromium E2E on source head `b601973065cfa1a57fd275057e2722daf0f99b61`. Dedicated benchmark [run](https://github.com/sixtoast/Utetris-clean/actions/runs/51979129267) and adapter smoke [run](https://github.com/sixtoast/Utetris-clean/actions/runs/51979129286) also passed. Vercel's separate status check is blocked by its build-rate limit; no manual deployment was initiated.

This is compatibility/replay validation on a controlled synthetic corpus, not move grading, proof of Blockfish optimality or human-player evidence. Real-player 10L/18L/100L replay evaluation and human review remain required. Downstack coaching is not complete.

**Status:** optional offline adapter and canonical first-placement replay are merged. PR #16 adds exact 100L refill metadata, a deterministic 30-position corpus and an objective-aligned first-placement comparison. The 30-position run and three-seed smoke both completed with zero retained UTetris routes clearing the initial bottom row. Human replay evaluation remains outstanding.  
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
6. For objective-aligned comparisons, count only UTetris route witnesses whose residue trace confirms the initial bottom-most original-garbage row was cleared. Compare the same first landing and post-refill board/mask. The current route search stops at its first original-garbage clear, so routes that clear an upper row first are not continued to the bottom-row objective.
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

The batch report records per-position solver version/configuration, search counters and frontier-cap status, HOLD/no-HOLD suggestions, canonical input-path reproduction, geometric opportunity matches, blocked inputs, immediate bottom-row clears, bottom-objective route counts and UTetris search limits. It compares only no-HOLD Blockfish first placements with the first step of retained UTetris routes whose residue trace clears the initial bottom-most garbage row, applying the exact 100L refill sequence before comparing the resulting board and provenance mask. A match is positive evidence that the first move belongs to such a retained route. A missing match is inconclusive when node, candidate or route limits are reached. The existing UTetris search stops at its first original-garbage clear; if that is an upper row, it does not continue to see whether the bottom row could be cleared later. HOLD placements are not comparable with the current route-search model. Full Blockfish multi-placement line replay, a bottom-row-targeted route-search mode, varied real-player replays and human review remain outstanding.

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

## Three-seed batch smoke

The objective-aligned PR smoke [#61](https://github.com/sixtoast/Utetris-clean/actions/runs/51972305305) generated one canonical position from each of the three fixed seeds and ran the pinned real solver. It processed **3 positions and 45 suggestions**: all 45 reproduced, were fully applied and matched the geometric placement-opportunity set; zero were rejected, blocked or had HOLD-classification mismatches. There were 27 HOLD and 18 no-HOLD suggestions.

The route search found some original-garbage routes in all three positions, but **zero retained routes cleared the initial bottom-most garbage row**. All three searches exhausted the 256-node budget, candidate sampling and 16-route retention limit. This is not proof that no bottom-row route exists: the current route search stops after its first original-garbage clear, even when that clear is an upper row. None of the 45 first placements immediately cleared bottom garbage.

This is a three-position integration smoke, not the 30-position benchmark. The generated positions are synthetic and do not represent human play.
## 30-position benchmark

The initial 30-position baseline, [#1](https://github.com/sixtoast/Utetris-clean/actions/runs/51970294182), processed 537 suggestions and validated canonical reproduction, but its route comparison counted any original-garbage clear. Those two generic route matches were not aligned with Blockfish's bottom-row objective and must not be interpreted as move-quality matches.

The higher-budget run [#19](https://github.com/sixtoast/Utetris-clean/actions/runs/51971644213) reported eight generic route matches, but it used the same any-row objective and is superseded by the objective-aligned filter. Those counts are retained only as historical diagnostics.

The final objective-aligned 30-position run, [#26](https://github.com/sixtoast/Utetris-clean/actions/runs/51972305285), processed **30 positions and 537 suggestions**. All 537 reproduced through UTetris, were fully applied and matched the geometric placement-opportunity set; there were zero rejected, blocked or HOLD-classification-mismatched paths. The suggestions comprised 269 HOLD and 268 no-HOLD. No first placement immediately cleared bottom garbage.

UTetris found routes clearing some original-garbage row in seven positions, but **zero retained routes cleared the initial bottom-most garbage row**. Consequently, zero of 268 no-HOLD suggestions and zero of the 30 top-ranked no-HOLD suggestions matched an objective-aligned bottom-row route witness. All 30 route searches exhausted the 256-node budget and candidate-sampling limit; four reached the 16-route retention limit; none completed exhaustively. All 30 Blockfish searches reached the configured 50,000-node frontier cap.

The missing bottom-row witnesses do not prove that no such route exists. The current UTetris search stops at its first original-garbage clear and does not continue after an upper-row clear to search for the initial bottom row. The next improvement is an optional bottom-row-targeted search mode that tracks the target row through compaction and exact refill. These positions are synthetic and not representative human play.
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
- The objective-aligned 30-position run and three-seed smoke have completed. They found zero retained UTetris routes clearing the initial bottom row under the current first-garbage-clear search. A bottom-row-targeted search mode and complete Blockfish multi-placement line replay remain outstanding. The generated corpus is synthetic; real-player replay evaluation and human review are still required.
- No player-facing move-grade UI is included in this increment.
