# Downstack Solver Research

**Reviewed:** 2026-12-24  
**Decision:** Keep Blockfish as an optional external benchmark; do not adopt it as a runtime dependency. Build UTetris route analysis on the canonical UTetris simulation engine.  
**Scope:** Offline replay analysis and training only. No live multiplayer or paid service.

## Executive assessment

Blockfish remains the closest known specialist reference for Cheese Race. Its formal release history is old, which is a legitimate release/packaging and support concern. However, the GitHub organisation's repository listing reports later repository activity (updated 13 July 2025). Therefore, “last release five years ago” should not be treated as proof that the source itself has been untouched for five years. Release freshness and source maintenance are separate signals.

This does **not** establish that current Blockfish builds are reliable against UTetris's rules, nor that its search is still state-of-the-art. Its README describes a Cheese Race solver intended to minimise pieces used in 100L garbage, and the project declares LGPL-2.1. It remains useful as a research and comparison target, not a trusted oracle or drop-in dependency.

## Candidates

| Project | Focus and evidence | Fit for UTetris downstack coaching | Decision |
|---|---|---|---|
| [Blockfish](https://github.com/blockfish/blockfish) | Rust Cheese Race solver; README describes placement evaluation and minimising pieces in 100L Cheese. LGPL-2.1. Formal releases are old; repository activity is later than the release date. | Highest direct relevance. Its outputs can help challenge our search on aligned 100L positions, but rules, queue horizon, hold and refill assumptions must match first. | Keep as optional benchmark/reference. Do not add as dependency yet. |
| [Cold Clear 2](https://github.com/MinusKelvin/cold-clear-2) | Rewrite of Cold Clear; Tetris Bot Protocol; multithreaded search, transposition-aware game tree and MCTS-inspired expansion. Apache-2.0 or MIT. | Useful search-engine and performance ideas. It is a versus bot, not a Cheese-specific route-cost evaluator or replay coach. | Study techniques only; do not substitute for Blockfish. |
| [Tetr Online](https://github.com/xiyan128/tetr_online) | Rust/Bevy Guideline-style Tetris with deterministic engine and built-in AI across solo modes; substantial repository history. | Useful architecture and AI implementation reference. Available evidence does not establish specialist Cheese performance or explainable garbage-route costs. | Secondary architecture reference; no dependency adoption. |
| [Zetris](https://github.com/ZetrisAI/Zetris) | MisaMino-based bot for TETR.IO and Puyo Puyo Tetris; BSD-3-Clause. | Relevant to modern TETR.IO piece-placement behaviour, but designed to play rather than explain replay-derived Cheese routes. | Behavioural reference only. |
| [ZetrisV2](https://github.com/nevjin/ZetrisV2) | Reworked MisaMino-based Tetris AI for Puyo Puyo Tetris and TETR.IO; BSD-3-Clause. | Potential bot behaviour reference; not demonstrated as a Cheese-specific solver. | Secondary reference only. |
| [Cold Clear](https://github.com/MinusKelvin/cold-clear) | Earlier Tetris bot, archived by its owner on 22 January 2024; MPL-2.0. | Less attractive than Cold Clear 2 for new integration. | Do not adopt; historical reference only. |

## Why not import a solver directly?

UTetris needs more than a move selector. The coach must be able to:

- reproduce each proposed landing using the exact replay board and canonical SRS/lock/clear rules;
- preserve original-garbage provenance through row compaction and 100L refill;
- respect the known preview horizon without inventing hidden pieces;
- explain the actual sequence of placements and garbage clears;
- account for residue that clears naturally, useful temporary upstack and dirty/non-linear routes;
- distinguish a found route from an unproven or budget-limited search result.

A solver optimising a different objective or assuming a different ruleset could give attractive but invalid advice. A separate Rust runtime/service would also add integration, packaging and maintenance cost before player value is proven.

## Recommended approach

1. Implement deterministic, bounded multi-piece route search inside `packages/sim-core`, using the existing board, placement and garbage-provenance functions.
2. Keep the initial horizon to the actual known preview, capped at five pieces. Expose node/candidate budgets and return “not found within this search budget” when appropriate.
3. Store inspectable route witnesses: piece, landing pose, input path, board and garbage-mask snapshots, rows cleared, and whether the witness ends because the preview horizon ended.
4. Compare routes over the same queue horizon using explicit measurements. Do not collapse them into an opaque grade.
5. Build a small, reproducible set of 100L positions that can be represented in both UTetris and Blockfish. Compare only when garbage layout, queue, hold, rules and objective are aligned. Record mismatches rather than assuming either solver is correct.
6. Reconsider external integration only if benchmark evidence shows a material player benefit and the licence, maintenance, security, performance and deployment costs are acceptable.

## Sources

- [Blockfish repository](https://github.com/blockfish/blockfish) and [release history](https://github.com/blockfish/blockfish/releases).
- [Blockfish organisation activity](https://github.com/blockfish).
- [Cold Clear 2 repository](https://github.com/MinusKelvin/cold-clear-2).
- [Tetr Online repository](https://github.com/xiyan128/tetr_online).
- [Zetris repository](https://github.com/ZetrisAI/Zetris).
- [ZetrisV2 repository](https://github.com/nevjin/ZetrisV2).
- [Cold Clear repository](https://github.com/MinusKelvin/cold-clear).

This is a source review, not a benchmark. No candidate was built, executed against UTetris fixtures, or integrated during this review.
