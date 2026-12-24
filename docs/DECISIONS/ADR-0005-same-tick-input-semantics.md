# ADR-0005 — Same-tick hard-drop, hold and held-input semantics

**Status:** Accepted for the v0.1 integration contract; runtime implementation pending.  
**Date:** 2026-12-20  
**Context:** `docs/SIMULATION_STATE_MACHINE_V0_1.md` identified two same-tick ambiguities that must be resolved before a canonical tick orchestrator is implemented.

## Decision 1 — Hard drop is a same-tick movement cutoff

When a `hard_drop` press is accepted during external-event phase 1:

1. Apply hard drop immediately to the lowest legal position and set `pendingHardDrop`.
2. Ignore every later same-tick external key-down and press event. Earlier events in the sequence remain applied.
3. Continue processing later key-up events solely to update held-control state and any direction-fallback deadline. They must not move the piece.
4. Suppress phase-2 DAS/ARR repeats and phase-3 gravity/soft-drop movement for this tick.
5. Still call the grounded lock phase exactly once in phase 4.
6. Resolve the pending hard-drop lock in phase 5.

If hold occurred earlier in phase 1, hard drop applies to the replacement piece. If hard drop occurred first, a later hold is ignored. A key-up after hard drop can clear a held direction/soft-drop state, but cannot move either the landed piece or the next piece.

**Rationale:** Once hard drop has selected a landing position, no later movement source should alter that position. Key-up cleanup remains necessary so a released key does not stay stuck in the next piece's input state. Keeping lock resolution in phase 5 preserves the canonical tick pipeline.

## Decision 2 — Hold is immediate; physical horizontal input state persists

A successful hold is processed immediately in external-event sequence order:

1. Replace the active piece at its canonical spawn origin/orientation and set `holdUsedThisPiece`.
2. Reset per-piece gravity and lock-delay state.
3. Preserve physical left/right held flags and the horizontal DAS/ARR scheduler, including its current direction and deadlines.
4. Continue processing later same-tick external events in sequence order against the replacement piece. Thus a later key-down can move it immediately, a later rotation can rotate it, and a later hard drop can drop it.
5. The phase-2 DAS/ARR scheduler then runs normally. If a repeat is due on the hold tick, it applies to the replacement piece.
6. A second hold before the replacement piece locks is ignored.
7. If the replacement spawn collides, the run fails immediately; no later event or phase is processed.

**Rationale:** Hold is an immediate piece replacement in phase 1, so subsequent ordered input naturally targets the current active piece. Horizontal keys and DAS/ARR represent physical input state, not per-piece state; preserving them avoids lost or stuck input and keeps repeat timing deterministic.

## Decision 3 — Ordinary lock/spawn preserves horizontal input but cannot receive same-tick movement

Ordinary lock, clear and spawn occur in phase 5, after external events and DAS/ARR processing:

- Preserve physical left/right held flags and the current horizontal DAS/ARR direction/deadline across lock and spawn.
- The newly spawned piece receives no movement in the spawn tick because the input and repeat phases have already passed.
- A repeat due on a later tick may move the new piece normally.
- Preserve the soft-drop held flag across piece replacement, but restart its next-step interval for the new piece. For a hold in phase 1 at tick T, the first possible soft-drop step for the replacement is T+12. For an ordinary spawn in phase 5 at tick T, the first eligible tick is T+1 and the first soft-drop step is T+13.
- Reset the normal-gravity accumulator to zero for each new active piece.

**Rationale:** Horizontal repeat is tied to physical key state and should not be silently restarted. Vertical gravity/soft-drop timing is per active piece and should not inherit a partial interval from the previous piece. Phase ordering naturally prevents ordinary newly spawned pieces from moving until the next tick.

## Decision 4 — Terminal state is an immediate cutoff

If hold-spawn collision or any other terminal condition occurs, the run becomes terminal immediately. Remaining same-tick events and phases are not processed. This is consistent with the absorbing terminal-state rule in the simulation state-machine contract.

## Golden fixtures

The decisions above are represented by `docs/fixtures/same-tick-integration-sprint40-v0.1.json`. The fixture is hand-authored from the v0.1 board masks, spawn origins, tick order and event sequencing. It is **not engine-executed**; runtime acceptance remains blocked by the current no-test-runner constraint.

## Consequences

- The state-machine integration contract and replay event semantics must use these cutoffs.
- The input controller must separate physical held-key state from per-piece drop/lock timing.
- The canonical tick orchestrator must not call DAS/ARR or drop movement after a hard-drop cutoff.
- No timing constants change. This ADR clarifies v0.1 ordering and state lifetime only.


## Hard-drop cutoff and due horizontal repeat

If a horizontal DAS/ARR deadline is due in phase 2 on a tick where hard drop has already created a movement cutoff, consume the due repeat and advance the next deadline by the ARR interval (8 ticks), but do not move the landed piece. This prevents a stale due deadline from causing an immediate repeat on the following tick. Later key-up cleanup still runs in phase 1; if it releases the active direction and exposes the other held direction, the fallback receives a fresh DAS deadline at current tick + 40 before phase 2, so no repeat is due on the cutoff tick.
