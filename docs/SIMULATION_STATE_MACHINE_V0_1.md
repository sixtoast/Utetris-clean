# Sprint 40 v0.1 — Simulation State Machine Integration Contract

**Ruleset:** `utetris.sprint40@0.1.0`  
**Status:** First canonical tick orchestrator implemented on draft PR #23 (`engine/canonical-simulation`); static review only, runtime tests not yet executed  
**Task:** UT-002 / UT-003  
**Base:** PR #22 queue branch at `91524c0d8130e8014c7c000eb868bc8a32f81dbc` (stacked draft)  
**Purpose:** Define how the existing deterministic helpers compose into one authoritative run simulation before adding orchestration code.

## 1. Current implementation inventory

The following pure or mostly pure building blocks exist on `main` or the current integration branch:

| Module | Responsibility | Integration gap |
|---|---|---|
| `randomiser.ts` | xoshiro128**, unbiased bounded draws, Fisher–Yates 7-bag, serialisable four-word snapshot | Queue/run-state orchestration remains separate |
| `queue.ts` | Seeded complete-bag queue, five-piece preview accessor, whole-bag refill, JSON snapshot/restore | Integrated into run creation, hold and ordinary spawn in `simulation.ts` |
| `simulation.ts` | Immutable run-state transitions, event validation, canonical tick phases, hold/queue lifecycle, line-clear/top-out/spawn and result extraction | Runtime tests, replay executor, browser UI and device validation outstanding 
| `pieces.ts` | Seven masks, orientations, spawn origins, cell enumeration | Spawn lifecycle and top-out are composed by `simulation.ts` |
| `board.ts` | 10×40 board, collision, movement, hard drop, immutable lock | No active-run ownership |
| `rotation.ts` | SRS CW/CCW and kick selection | Caller must update lock-reset state |
| `drop-timing.ts` | Normal gravity and soft-drop scheduling | Caller must compose with horizontal repeat |
| `horizontal-repeat.ts` | Held left/right controls, 40-tick DAS, 8-tick ARR, direction priority/fallback and hard-drop repeat consumption | Integrated into `simulation.ts`; run-level execution still outstanding |
| `lock-delay.ts` | Grounded timer, reset cap, ledge departure | Caller must perform actual lock/clear lifecycle |
| `line-clear.ts` | Lock, simultaneous full-row removal, compaction, cumulative line target | Does not check hidden-row top-out or spawn next piece |

`horizontal-repeat.ts`, `queue.ts`, gravity, lock-delay, rotation and line-clear helpers are composed by `packages/sim-core/src/simulation.ts` on `engine/canonical-simulation`. The orchestrator owns the queue, held piece, counters, clock and input/timing state; empty hold draws through the queue, occupied hold does not consume it. PR #20's standalone hold helper remains separate and is not imported. The new orchestrator has not yet been executed in a Node test run, and no replay executor or UI exists.

## 2. State ownership

The orchestrator should own one immutable `SimulationState` value. A proposed shape:

- Identity: ruleset ID/version, randomiser version and four-word seed.
- Clock: `nextTick` (initially 0), `elapsedTicks` (initially 0).
- Run status: `countdown`, `active`, `complete` or `failed`; production simulation begins at GO, so the initial engine state is active.
- Board: the 10×40 locked-cell array.
- Pieces: active `PieceState`, deterministic upcoming queue, optional held piece, `holdUsedThisPiece`.
- Counters: cumulative lines, pieces locked.
- Per-piece timing: `DropTimingState` and `LockDelayState`.
- Input: left/right held flags, most-recent horizontal direction, active DAS deadline, ARR deadline, and soft-drop held/deadline (the soft-drop fields should have one owner, not be duplicated).
- Terminal result: failure reason or completion result, frozen at terminal transition.

The queue keeps at least five upcoming pieces beyond the active piece; the UI displays the first five. `createPieceQueue` starts from one complete bag; `drawNextPiece` consumes the head and appends complete bags whenever fewer than five pending pieces remain. The queue snapshot contains ordered pending pieces and the four-word PRNG state after the last generated bag. `getPreviewPieces` is read-only. The queue must never call platform randomness after the initial seed is supplied.

All transitions should return a new state and must not mutate the caller's state or board. An invalid event batch must fail atomically: no partially updated state may escape.

## 3. Public transition boundary

Implemented API surface (runtime validation still pending):

- `createSimulation(seed) -> SimulationState`
- `advanceSimulationTick(state, events) -> SimulationState`
- `getSimulationResult(state) -> RunResult | null`

`advanceSimulationTick` processes exactly one zero-based tick: `tickEvents` must all target `state.nextTick` and be strictly ordered by ascending `seq`. Skipping ticks is an error; the platform adapter must catch up by invoking every required tick, not by passing a large frame delta into the simulation.

The first piece is spawned at GO before tick 0. After a non-terminal tick N, `nextTick` becomes N+1 and `elapsedTicks` becomes N+1. If the run completes or fails while resolving tick N, the terminal result records N+1 elapsed ticks and the state becomes immutable/terminal. No later gameplay event is accepted.

## 4. Canonical tick phases

For an active run, each tick must follow the ruleset's order:

1. **Validate and consume external events** in ascending `seq`. Apply key-down/up and one-shot actions in arrival order. Left/right key-down moves immediately. Rotation uses `rotatePiece`. Successful horizontal moves and rotations pass through `applyLockAwareAction`; failed actions and no-op O rotations do not reset lock delay. Soft-drop transitions use `applySoftDropKeyEvent`.
2. **Process due horizontal DAS/ARR repeats.** The most recently pressed held direction is active. Initial key-down moves immediately; first repeat is at key-down tick + 40; later repeats are every 8 ticks. Key-up on a due tick is processed first and cancels that repeat. If the active direction is released while the other remains held, fallback starts a fresh 40-tick DAS interval on the release tick. Each successful repeat is a lock-aware horizontal movement; blocked repeats do not move the piece.
3. **Advance vertical movement.** Call `advanceDropPhase` exactly once. Soft drop replaces normal gravity while held; normal gravity accumulator pauses, not resets. A blocked soft-drop step does not reset lock delay.
4. **Advance grounded lock timing.** Call `advanceLockPhase` exactly once after player movement and vertical movement. The first grounded tick sets elapsed to zero. The 120th subsequent grounded tick locks. A successful grounded-to-grounded movement/rotation reset tick is not counted.
5. **Resolve lock and terminal transitions.** If hard drop is pending or lock delay expired, lock the active piece and resolve all full rows simultaneously. Increment pieces locked and cumulative lines. If cumulative lines are now at least 40, complete immediately and freeze the result. Otherwise, if any locked mino remains in hidden rows y=0..19 after clear resolution, fail with hidden-row top-out. Otherwise draw/spawn the next piece; if its spawn collides or is out of bounds, fail with spawn-collision top-out. Reset per-piece hold availability, gravity and lock state for the new active piece.

The order above follows sections 9–10 of `RULESET_40L_SPRINT_V0_1.md`. Completion takes precedence over hidden-row top-out when the same lock both reaches 40 lines and leaves hidden locked cells, because the ruleset evaluates completion first.

## 5. Hold transition

Hold is an external one-shot event and is valid once per active piece:

- If hold is already used, ignore the action without changing state.
- If hold is empty, store the active type and consume the next queue item as active.
- If hold is occupied, swap the active and held types without consuming the queue.
- The recalled/next piece uses its canonical spawn origin and orientation.
- Reset the active piece's gravity accumulator and lock-delay state.
- If the new active piece collides at spawn, fail immediately with hold-spawn top-out.
- Set `holdUsedThisPiece` true. Re-enable only after a later lock and successful next-piece spawn.

The existing hold fixture is the acceptance source for these cases.

## 6. Horizontal input state

DAS/ARR helper functions are implemented in `horizontal-repeat.ts` (PR #19), but orchestration is still outstanding. The tick loop must call them as a deterministic scheduler, not use browser key-repeat:

- Duplicate key-down for an already-held direction is ignored.
- Each new direction key-down moves immediately and becomes the most-recent direction.
- When the active direction is released, a still-held opposite direction becomes active with a fresh DAS deadline at current tick + 40.
- A repeat that collides with a wall/stack leaves the piece unchanged but the schedule continues at the 8-tick ARR cadence.
- Horizontal held state and its scheduler must have a single owner in the simulation state.
- The UI adapter sends only logical key-down/up events; it must not synthesize repeat movement.

The six DAS/ARR fixture cases and replay event contract define the expected boundary behaviour.

## 7. Hard-drop cutoff — resolved by ADR-0005

Once a hard_drop press is accepted in external-event phase 1:

- Move the active piece to its lowest legal position and set pendingHardDrop.
- Ignore later same-tick external key-down and press events.
- Continue processing later key-up events only for held-state cleanup; they cannot move the piece.
- Suppress same-tick DAS/ARR repeats and gravity/soft-drop movement.
- Still call advanceLockPhase exactly once in phase 4, then resolve the pending hard-drop lock in phase 5.
- If hold occurred earlier in phase 1, hard drop applies to the replacement piece. If hard drop occurred first, later hold is ignored.

This cutoff is covered by docs/fixtures/same-tick-integration-sprint40-v0.1.json and docs/DECISIONS/ADR-0005-same-tick-input-semantics.md.

## 8. Hold and held-input transitions — resolved by ADR-0005

- Hold is immediate and is processed in external-event sequence order.
- Later same-tick external events target the replacement piece. A later hard drop therefore drops the held/recalled piece.
- Physical left/right held flags and horizontal DAS/ARR deadlines persist across hold and ordinary lock/spawn.
- A due phase-2 DAS/ARR repeat on a hold tick applies to the replacement piece. Ordinary lock/spawn occurs in phase 5, after the input/repeat phases, so a newly spawned piece cannot move until the next tick.
- Soft-drop held state persists across piece replacement, but its per-piece deadline restarts: hold at tick T schedules the first possible step at T+12; ordinary spawn at tick T schedules the first eligible step at T+1 and the first soft-drop step at T+13.
- Reset normal gravity and lock-delay state for each replacement piece. Hold remains unavailable until that piece locks.
- A second hold for the same active piece is ignored. Hold-spawn collision is immediately terminal and stops the tick.
- A key-up after hard drop still clears held state, but no movement is performed.

The five hand-authored, non-executed golden cases are in docs/fixtures/same-tick-integration-sprint40-v0.1.json. See ADR-0005 for rationale and exact event-order consequences.

## 9. Top-out and terminal precedence

- Spawn collision: check every mino against board bounds and occupied cells immediately after ordinary spawn or hold replacement.
- Hidden-row top-out: only after locking and resolving all simultaneous line clears; scan the resulting locked board for occupied cells in rows 0–19.
- Completion: if cumulative lines reach 40 or more during that clear, completion takes precedence over hidden-row top-out for that lock.
- Failure before 40 lines has no valid completion time.
- Terminal state is absorbing: no input, movement, gravity, lock timing, queue draw or further tick is processed after complete/failed.

## 10. Replay boundary

The replay stores only canonical external events. The simulation derives DAS/ARR repeats, gravity, lock timing, queue, kicks, hold effects, line clears, top-out and completion. The same seed + ruleset version + ordered events must reproduce the same terminal result.

The replay contract remains a draft and is not implemented. The simulation should not invent hashing, signing, compression or persistence as part of this task; those belong to UT-004/security design.

## 11. Required modules and implementation sequence

1. **Implemented:** `randomiser.ts` exposes a four-word `snapshot()`, and `queue.ts` implements serialisable queue creation, draw/refill, five-preview reads and restore. Twelve queue tests passed in an isolated Node v22.16.0 harness with exact source/test/fixture blob verification; full repository tests remain outstanding.
2. Add horizontal DAS/ARR state and pure event/advance functions. **Implemented as `horizontal-repeat.ts` and merged in PR #19; integration outstanding.**
3. Add/integrate the hold transition helper with spawn-collision handling. PR #20 has a standalone candidate but remains draft and unmerged pending full-checkout testing.
4. Add a top-out resolver that runs after `resolveLockAndClear`.
5. Add the canonical `SimulationState` type, constructor and one-tick orchestrator.
6. Add integration fixtures for hold/spawn, hidden-row top-out, lock expiry, exact completion and overclear. The same-tick hard-drop/hold cases are authored in same-tick-integration-sprint40-v0.1.json but remain not engine-executed.
7. Add complete deterministic top-out and 40-line replay golden fixtures, authored independently of the engine.
8. **Next validation gate:** execute `npm test` against a complete checkout of this exact branch, fix all failures, then run integration fixtures and independent replay vectors. No runtime test has yet been run against `simulation.ts`; static review is not execution evidence.

## 12. Non-goals

- No multiplayer, opponent, attack, garbage, matchmaking or real-time network state.
- No UI, rendering, audio, backend, leaderboard or deployment implementation.
- No change to v0.1 timing values or ruleset semantics without a versioned ruleset decision.
- No paid CI or public repository visibility to work around exhausted Actions minutes.


## 13. Same-tick decisions

The two same-tick ambiguities identified in sections 7–8 are now frozen for v0.1 integration by ADR-0005. The timing constants are unchanged. Golden fixtures are authored but not engine-executed. No runtime implementation or conformance claim follows from this documentation decision alone.


## 14. First orchestrator implementation checkpoint

`packages/sim-core/src/simulation.ts` now provides a first end-to-end deterministic Sprint transition layer:

- `createSimulation(seed)` builds the seeded queue, draws the first active piece and initialises the 240 Hz run clock.
- `advanceSimulationTick(state, events)` validates event tick/sequence, copies state before transition, and composes external events, horizontal DAS/ARR, vertical timing, one lock-delay advance, then lock/clear/top-out/spawn.
- Hold is integrated with the queue: empty hold consumes/refills, occupied hold swaps without drawing. Horizontal held state/deadlines persist; soft-drop timing restarts per piece.
- Hard drop cuts off later key-down/press and suppresses same-tick repeat/drop movement while still allowing key-up cleanup and one lock-phase advance.
- Completion precedes hidden-row top-out for the same lock; hidden-row top-out precedes next spawn; spawn collision is terminal.
- `getSimulationResult` returns the terminal result, while active runs return null.

Added `packages/sim-core/test/simulation.test.ts` with thirteen initial cases for seeded startup, hard-drop lock/spawn, hold/hard-drop order, hard-drop cutoff/key-up cleanup, soft-drop first-step timing, invalid event atomicity, terminal absorption, DAS continuity through hold and ordinary spawn, 40-line completion precedence, hidden-row top-out and grounded lock expiry.

**Validation status:** source and tests have been added but have not been executed. The latest GitHub Actions job failed after about eight seconds with no steps or log URL; there is no evidence that `npm test` ran. This is not classified as a test assertion failure. No TypeScript compile, Node test, full-suite or replay conformance pass is claimed. Review this first integration pass carefully before considering it complete; additional fixture-driven tests for hold-spawn collision, rotation/lock-reset composition, queue bag-boundary refill and soft-drop timing through ordinary spawn are still required.


## 15. Validation blocker and static-review follow-ups

- PR #23 remains draft and stacked on PR #22. Both are unmerged.
- Latest GitHub Actions run #50554599402 failed after about eight seconds. The job record has no steps and no log URL; the steps endpoint is empty and the log download returns 404. No evidence that checkout or `npm test` executed. The exact platform cause is unconfirmed, although this is consistent with the previously recorded hosted-runner allowance/availability blocker.
- Thirteen run-level tests are authored and **unexecuted**. Do not call this a test failure or a pass.
- The startup test title says “five previews” but currently asserts the six-element pending queue. Correct it by asserting `getPreviewPieces(state.queue)` has exactly five entries, while separately asserting pending queue state if useful.
- Add run-level cases for hold-spawn collision, rotation and lock-reset composition, bag-boundary refill and soft-drop timing across ordinary lock/spawn.
- No replay executor, browser UI or iPhone client exists yet. The next product milestone after validated run orchestration is the first playable solo Sprint UI, followed by lessons/drills, replay analytics/progression and asynchronous solo challenges/leaderboards.


## 16. CircleCI validation and integration coverage update — 2026-12-20

- PR #24 added the CircleCI Node 22 pipeline and was squash-merged into `main` at `d3f4183e5b6b4af4efcf2a765889f2de6056d407`. Its bootstrap commit had a successful `ci/circleci: test` status.
- PR #22's deterministic queue was squash-merged at `6b675168c77689c2a5e2fef102aea9635232a90a`. The exact queue branch commit `cd126ca6a1e6bdd44b0054a0873d34d218d555db` passed the configured full-repository `npm test` job on CircleCI.
- The first canonical-simulation branch commit `21dda2511d67a7dfd0830a517006b6de09aea5de` also passed CircleCI's configured full-repository `npm test` job.
- Corrected the startup test so it separately asserts six pending queue pieces and exactly five public preview pieces via `getPreviewPieces()`.
- Added integration tests for occupied-hold spawn collision, grounded rotation/lock-reset composition, queue refill across the seven-bag boundary, and held soft-drop timing after ordinary lock/spawn.
- These additional tests require a fresh CircleCI run on the updated branch commit. A green `npm test` result validates the current repository test suite only; it does not by itself prove every conformance-plan case, independent replay parity, or Guideline certification.
- Replay execution, full-run golden traces, browser UI and native iPhone client remain outstanding. Keep PR #23 draft until the updated exact commit is green and its final diff is reviewed.


## Expanded integration test CI failure review — 2026-12-20

- CircleCI reported `ci/circleci: test` as failed for expanded-test commit `0f7c54feed3edff6dc752b3d1f1513a425da3649`. The available GitHub status gives only “Job failed”; the CircleCI job detail/log is not accessible through the connected tools, so the exact failing assertion is unconfirmed.
- Static inspection identified a likely defect in the new grounded-rotation test setup: the T piece at y=37 is not grounded under the committed mask. Moved the test piece to y=38 so it begins grounded and the clockwise SRS rotation must use a legal floor kick while remaining grounded.
- This is a test-fixture correction, not a confirmed engine defect. The next CircleCI result must determine whether the expanded suite is green; do not merge PR #23 based on inference.


## 2026-12-20 — CircleCI verification and clean canonical branch

- CircleCI is connected to the private repository on the Free plan. Bootstrap PR #24 merged at `d3f4183e5b6b4af4efcf2a765889f2de6056d407`.
- Deterministic queue PR #22 merged at `6b675168c77689c2a5e2fef102aea9635232a90a`; the full `npm test` job passed on `cd126ca6a1e6bdd44b0054a0873d34d218d555db`.
- Canonical simulation's initial commit `21dda2511d67a7dfd0830a517006b6de09aea5de` passed full `npm test`. An expanded test commit failed; detailed logs were unavailable. Static review corrected the grounded-rotation setup from y=37 to y=38.
- Corrected canonical simulation commit `d52cf9eba68acb924feed1e7d9bf6ba4b91c3a5a` passed CircleCI.
- The clean review branch is based directly on main and excludes queue code/configuration already merged separately.
- Replay execution, independent full-run/top-out golden traces, broader fixture conformance, browser UI and native iPhone client remain outstanding.
- No paid CI, overage, public repository change, deployment or media mutation was used.
