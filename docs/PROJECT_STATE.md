## 2026-12-24 — external downstack solver assessment

- Added `docs/DOWNSTACK_SOLVER_RESEARCH.md` comparing Blockfish, Cold Clear 2, Tetr Online, Zetris and ZetrisV2. Blockfish remains the closest Cheese-specific reference, but is not a runtime dependency or unquestionable oracle. Its old formal release history is a support concern; later repository activity means release age alone does not prove the source has been untouched for five years.
- Decision: implement bounded, inspectable route analysis against UTetris's canonical simulation; use Blockfish only as an optional benchmark when rules, garbage, queue and objective align. No alternative is proven to replace it for Cheese coaching.
- Source review only. No solver was executed or benchmarked; no code/dependency integration and no exact-head validation occurred.

