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

