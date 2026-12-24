# UTetris 40-Line Sprint Conformance Test Plan

**Ruleset:** `utetris.sprint40@0.1.0`  
**Task:** UT-002 / UT-003  
**Status:** The canonical deterministic run loop and replay executor are implemented. Every JSON fixture file currently under `docs/fixtures/` is referenced by at least one automated test. Seeded invariant/property-style runs now exercise 20 seeds × up to 480 ticks and 32 seeds × up to 1,000 ticks, with replay parity checks. Full CF-001–CF-056 audit, a complete 40-line golden replay, broader property/fuzz coverage, cross-runtime parity and browser/device validation remain outstanding.  
**Last updated:** 2026-12-20

## Purpose

Prove that independent implementations of the UTetris simulation produce identical state transitions and results from the same ruleset version, seed and tick-stamped logical input stream.

Tests must target the simulation domain, not rendered pixels. Rendering and input adapters have separate platform tests.

## Test levels

1. **Unit:** individual piece masks, collision, rotation, bag, line clear, lock and input-repeat functions.
2. **State transition:** complete tick/update transitions and event ordering.
3. **Golden replay:** known seed + known input events -> expected event log, board and result.
4. **Cross-runtime conformance:** same fixtures on browser TypeScript and iPhone runtime.
5. **Property/fuzz:** random legal and illegal action streams with invariants checked after every transition.
6. **Performance:** simulation throughput, catch-up behaviour and input latency on representative devices.

## Required deterministic fixtures

| ID | Area | Fixture / assertion |
|---|---|---|
| CF-001 | Board | Logical board is 10×40; visible rows are 20–39; hidden rows are 0–19. |
| CF-002 | Pieces | All seven spawn masks contain exactly four minos and match the documented mask/origin. |
| CF-003 | Randomiser | Every complete bag contains exactly one I, J, L, O, S, T and Z. |
| CF-004 | Randomiser | The xoshiro128** output stream matches the first eight outputs for each fixed seed in `docs/fixtures/sprint40-v0.1.json`. |
| CF-005 | Randomiser | The first ten Fisher–Yates bags match the fixed-seed sequences in the fixture file. |
| CF-006 | Randomiser | Different bag boundaries do not repeat or omit pieces within a bag. |
| CF-007 | Collision | Horizontal movement cannot cross either wall or overlap locked cells. |
| CF-008 | Rotation | All four states for every piece match the frozen rotation masks in the fixture file. |
| CF-009 | SRS | Every JLSTZ and I transition tries kicks in the specified order and selects the first legal candidate. Fixture data: `docs/fixtures/srs-kicks-sprint40-v0.1.json`; board-boundary cases: `docs/fixtures/srs-boundary-sprint40-v0.1.json`. |
| CF-010 | SRS | If all five candidates are blocked, the piece state remains unchanged. Fixture data: `docs/fixtures/srs-kicks-sprint40-v0.1.json`. |
| CF-011 | O rotation | O rotation is a no-op and does not translate the piece. |
| CF-012 | Gravity | Normal gravity advances one row every 240 ticks. |
| CF-013 | Soft drop | Held soft drop advances one row every 12 ticks and replaces normal gravity. |
| CF-014 | Hard drop | Hard drop reaches the lowest legal position and locks in the same tick. |
| CF-015 | Lock | Ground contact begins a 120-tick lock interval. |
| CF-016 | Lock | Fifteen eligible grounded movement/rotation resets are allowed; the sixteenth does not reset. |
| CF-017 | Lock | Failed movement/rotation does not consume a reset or change lock deadline. |
| CF-018 | Lock | Moving off a ledge suspends grounded timing; landing again starts a new interval without replenishing reset count. |
| CF-019 | Hold | Empty hold stores active piece and consumes next queue item. |
| CF-020 | Hold | Occupied hold swaps pieces; both spawn at canonical origin/orientation. |
| CF-021 | Hold | Second hold before lock is ignored. Hold becomes available after lock/spawn. |
| CF-022 | Hold | Spawn collision after hold causes top-out. |
| CF-023 | Clear | One, two, three and four simultaneous full rows clear correctly; fixture: `line-clear-sprint40-v0.1.json`. |
| CF-024 | Clear | Non-full rows retain cell order and shift down correctly; expected post-clear cells are included in `line-clear-sprint40-v0.1.json`. |
| CF-025 | Clear | Full hidden rows are handled by the same simultaneous clear rule. |
| CF-026 | Top-out | Spawn collision fails immediately. |
| CF-027 | Top-out | Any locked mino remaining in hidden rows after line-clear resolution fails the run. |
| CF-028 | Completion | 39 lines followed by a four-line clear completes at 43 and freezes elapsed ticks on that clear. |
| CF-029 | Completion | Exactly 40 lines completes; no further input is accepted. |
| CF-030 | Failure | Top-out before 40 lines creates no valid completion time. |
| CF-031 | Timer | Countdown time is excluded; elapsed ticks begin at GO/first active spawn. |
| CF-032 | Input | Left/right key-down moves immediately; DAS begins after 40 ticks; ARR repeats every 8 ticks. |
| CF-033 | Input | Most-recent horizontal direction wins; releasing it restores the still-held direction with fresh DAS. |
| CF-034 | Event order | External inputs are processed in recorded order, then due DAS/ARR repeats, gravity/soft drop, grounded timer, and lock/clear/top-out/spawn. |
| CF-035 | Event order | Hard drop locks at end of its tick; subsequent same-tick gameplay actions are ignored; spawned piece accepts input next tick. |
| CF-036 | Replay | Replaying identical seed and logical input events reproduces identical final state, event log and elapsed ticks. |
| CF-037 | Cross-runtime | Browser and iPhone implementations pass every golden fixture with identical serialized state. |
| CF-038 | Invariants | Every locked cell is in bounds, no two locked cells overlap, and active piece never overlaps locked cells. |
| CF-039 | Spawn bounds | Generic spawn placement rejects any mino outside the 10×40 board; canonical origins remain the frozen ruleset values. Diagnostic cases: `spawn-boundary-sprint40-v0.1.json`. |
| CF-040 | Lock | Initial contact, reset and re-grounding ticks set lock elapsed to zero and are not counted; 120 subsequent grounded ticks expire the timer. Fixture: `lock-delay-sprint40-v0.1.json`. |
| CF-041 | Lock | Fifteen grounded-to-grounded resets are allowed; the sixteenth does not reset and a failed move does not reset. Fixture: `lock-delay-sprint40-v0.1.json`. |
| CF-042 | Clear/top-out | Hidden-row top-out is evaluated after simultaneous clear and row collapse; a hidden mino shifted into visible rows by a clear does not top out. Fixture: `hidden-row-topout-sprint40-v0.1.json`. |
| CF-043 | Clear/completion | Zero through four simultaneous clears, exact 40-line completion and overclear to 43 are represented. Fixture: `line-clear-sprint40-v0.1.json`.
| CF-044 | Hard-drop cutoff | Accepted hard drop suppresses later same-tick gameplay events, due DAS/ARR and vertical movement; later key-up still clears held state. Fixture: `same-tick-integration-sprint40-v0.1.json`. |
| CF-045 | Hold event order | A successful hold immediately replaces the active piece; later same-tick ordered events target the replacement. Fixture: `same-tick-integration-sprint40-v0.1.json`. |
| CF-046 | Hold and DAS/ARR | A due horizontal repeat in the hold tick applies to the replacement piece; held direction and scheduler deadline persist. Fixture: `same-tick-integration-sprint40-v0.1.json`. |
| CF-047 | Lock/spawn input carry-over | Ordinary lock/spawn preserves held horizontal state and DAS/ARR deadlines; the new piece cannot move until the next tick. Fixture: `same-tick-integration-sprint40-v0.1.json`. |
| CF-048 | Soft-drop piece timing | Held soft drop persists across hold/spawn but restarts its per-piece interval: T+12 after hold and T+13 after ordinary spawn at tick T. Fixture: `same-tick-integration-sprint40-v0.1.json`. |
| CF-049 | Hard-drop/DAS cutoff | A due horizontal repeat is consumed without movement after hard-drop cutoff; the next ARR deadline advances by 8 ticks and can move the next piece at the following due tick. Fixture: `same-tick-integration-sprint40-v0.1.json`. |

| CF-050 | Queue | Initial queue is exactly the first complete seeded seven-bag and records the PRNG state immediately after that bag. Fixture: `queue-sprint40-v0.1.json`. |
| CF-051 | Queue | Fourteen draws preserve the concatenation of the first two complete bags for all three fixed seeds. Fixture: `queue-sprint40-v0.1.json`. |
| CF-052 | Queue/preview | After each draw, at least five upcoming pieces remain; the preview exposes only the first five in pending order. |
| CF-053 | Queue/immutability | Preview reads do not mutate pending pieces or PRNG state; draw returns a new queue without mutating its input. |
| CF-054 | Queue/refill | When a draw would leave fewer than five pending pieces, append one complete next bag without interleaving or dropping earlier pieces. |
| CF-055 | Queue/replay | JSON serialisation and restore preserve the future draw sequence from pending pieces plus the four-word PRNG snapshot. |
| CF-056 | Queue/validation | Reject invalid piece types, fewer than five pending pieces in an active snapshot, and malformed/all-zero PRNG state. |

## Required golden artefacts

Before engine implementation is considered conformant, commit machine-readable fixtures for:
- the PRNG output stream for at least three fixed 128-bit seeds;
- the first 10 bags for each seed;
- all spawn masks and rotation states;
- the exact xoshiro128** PRNG state transition and unbiased bounded-sampling procedure;
- the exact simulation tick order and hard-drop same-tick behaviour;
- each of the 8 JLSTZ and 8 I kick transitions, including basic-rotation, first-kick-success and all-five-fail cases for every applicable piece; see `docs/fixtures/srs-kicks-sprint40-v0.1.json` (48 piece/transition records and 144 generated scenarios across J, L, S, T, Z and I, plus 48 board-boundary kick cases);
- line-clear collapse examples in `docs/fixtures/line-clear-sprint40-v0.1.json` (no clear, 1–4 lines, exact 40-line completion and 39→43 overclear);
- hold sequence examples;
- grounded lock/reset edge cases in `docs/fixtures/lock-delay-sprint40-v0.1.json` (initial expiry, 15-reset cap, failed move and ledge/re-grounding);
- hold sequences in `docs/fixtures/hold-sprint40-v0.1.json`;
- DAS/ARR timing boundaries and same-tick hard-drop input rejection in `docs/fixtures/das-arr-sprint40-v0.1.json`;
- soft-drop interval, release and gravity-accumulator behaviour in `docs/fixtures/soft-drop-sprint40-v0.1.json`;
- a hand-derived one-tick hard-drop replay transition checkpoint in `docs/fixtures/replay-traces-sprint40-v0.1.json`;
- a hand-derived replay checkpoint exercising immediate horizontal movement, the 40-tick DAS deadline and same-tick hard-drop key release in `docs/fixtures/replay-horizontal-das-sprint40-v0.1.json`;
- stack-obstructed SRS kick selection in `docs/fixtures/srs-stack-sprint40-v0.1.json`.
- DAS/ARR timing boundaries;
- deterministic queue refill and snapshot/restore vectors in `docs/fixtures/queue-sprint40-v0.1.json` (three seeds, first two bags, PRNG state after first bag and first fourteen draws);
- one independently hand-derived hidden-row top-out replay in `docs/fixtures/replay-topout-sprint40-v0.1.json` (11 hard drops, full 40×10 expected board, hidden-row failure);
- one complete deterministic 40-line Sprint run (still outstanding).

Spawn-collision fixtures in `docs/fixtures/spawn-collision-sprint40-v0.1.json` (14 cases) and defensive spawn-boundary diagnostics in `docs/fixtures/spawn-boundary-sprint40-v0.1.json` (4 cases) are executed by `board.test.ts` following PR #34. Hidden-row clear/top-out ordering in `docs/fixtures/hidden-row-topout-sprint40-v0.1.json` is now exercised by `simulation.test.ts` through the canonical run loop. The SRS kick, board-boundary and stack-obstruction fixtures are loaded and executed by `rotation.test.ts`; line-clear fixture cases are loaded by `line-clear.test.ts`. The initial seed and rotation masks remain documented in `docs/fixtures/sprint40-v0.1.json`. The independent standard-library reference generator is `tools/reference/sprint40_vectors.py`; its PRNG and bag vectors were independently recomputed and compared during the earlier fixture-generation checkpoint. Fixture files must state the ruleset version, PRNG version, coordinate convention and expected output. Do not generate expected outputs from the same function under test; hand-check or independently calculate reference fixtures.

## Property invariants

- A bag contains seven unique pieces.
- Every piece always contains four minos.
- Rotation preserves mino count.
- A failed movement or rotation leaves state unchanged.
- A successful movement never overlaps locked cells or leaves the logical board.
- A hard drop cannot leave a legal downward position beneath the locked piece.
- Clearing k rows removes exactly k full rows and preserves the relative order of remaining rows.
- Cumulative line count never decreases.
- Elapsed ticks never decrease.
- A completed or failed run is terminal.
- Replaying the same canonical input stream from the same initial state is deterministic.

## Acceptance gate

UT-002 is complete only when:
1. The ruleset contract has no unresolved gameplay semantics.
2. All golden artefacts above exist and are reviewed.
3. The simulation passes unit, state-transition, property and golden replay tests.
4. Cross-runtime conformance passes for the supported web and iPhone runtimes.
5. Any unresolved device-performance issue is recorded and does not silently change simulation rules.

Historical local Node runs were reported for the randomiser, geometry/collision, SRS smoke, gravity/soft-drop and lock-delay helpers. A 46-test reconstructed run was also reported on the line-clear branch, but it was not executed against a verified checkout of the exact merged commit and is not accepted as passing evidence. SRS rotation was additionally checked against all 238 fixture scenarios. Lock delay covers initial contact/expiry, 15/16 reset boundary, failed action and ledge departure/re-grounding. The canonical state machine is implemented; all six same-tick fixture-file scenarios are executed directly by `simulation.test.ts` following PR #33. ADR-0005 freezes the semantics. See `docs/SIMULATION_STATE_MACHINE_V0_1.md` and ADR-0005 for the integration design and settled same-tick semantics. The canonical tick orchestrator is implemented in `packages/sim-core/src/simulation.ts`; `replay.ts` validates bounded replay envelopes/events and re-executes canonical ticks. Run-level tests cover startup, ordered inputs, hold, hard drop, DAS/ARR, soft drop, lock delay, line-clear completion/top-out, hold-spawn collision, queue refill and replay execution. Fixture-driven tests load SRS kick/boundary/stack, line-clear and hidden-row top-out fixtures. Replay tests execute three independent checkpoints: first-piece hard drop, horizontal-DAS/hard-drop and terminal hidden-row top-out. Coverage is still partial: there is no complete 40-line run fixture, no full audit of every CF case, no cross-runtime parity, no exhaustive property-fuzz acceptance and no device-performance acceptance. Two deterministic seeded invariant suites now provide bounded action-stream coverage; they are not exhaustive. The 240 Hz tick rate and fixed input handling values are provisional until measured on real devices. If changed, issue a new ruleset version and regenerate/review fixtures; do not mutate an already published version.


## Same-tick fixture status

ADR-0005 freezes the semantics for CF-044 through CF-049. All six golden cases in `same-tick-integration-sprint40-v0.1.json` are executed against `advanceSimulationTick` by `simulation.test.ts` following PR #33. The six scenarios cover hard-drop cutoff/key-up, hold ordering/replacement targeting, DAS persistence across hold and ordinary spawn, soft-drop interval restart, and due-repeat consumption. This fixture execution is not a substitute for the remaining full CF-001–CF-056 audit.


## Queue helper status

CF-050–CF-056 have a standalone implementation in `packages/sim-core/src/queue.ts` and fixture-driven tests in `packages/sim-core/test/queue.test.ts`. The canonical run loop now carries queue state through initial spawn, empty/occupied hold, ordinary lock/spawn and bag-boundary refill; `simulation.test.ts` includes an integrated bag-boundary check. The complete repository `npm test` suite runs in CircleCI. The queue fixture tests remain helper-level checks; broader multi-bag replay golden vectors and a full CF-050–CF-056 audit remain outstanding.


## 2026-12-20 — CircleCI verification and clean canonical branch

- CircleCI is connected to the private repository on the Free plan. Bootstrap PR #24 merged at `d3f4183e5b6b4af4efcf2a765889f2de6056d407`.
- Deterministic queue PR #22 merged at `6b675168c77689c2a5e2fef102aea9635232a90a`; the full `npm test` job passed on `cd126ca6a1e6bdd44b0054a0873d34d218d555db`.
- Canonical simulation's initial commit `21dda2511d67a7dfd0830a517006b6de09aea5de` passed full `npm test`. An expanded test commit failed; detailed logs were unavailable. Static review corrected the grounded-rotation setup from y=37 to y=38.
- Corrected canonical simulation commit `d52cf9eba68acb924feed1e7d9bf6ba4b91c3a5a` passed CircleCI.
- The clean review branch is based directly on main and excludes queue code/configuration already merged separately.
- A complete 40-line golden replay, full CF audit, cross-runtime parity, browser/device/accessibility validation, a reproducible dependency lockfile and native iPhone client remain outstanding.
- No paid CI, overage, public repository change, deployment or media mutation was used.


## 2026-12-20 — Current executable coverage after replay/top-out integration

- Canonical simulation run loop is implemented and integrated with queue, hold, rotation, horizontal repeat, gravity/soft drop, lock delay, line clear, top-out and completion.
- `simulation.test.ts` contains run-level tests for startup, hard-drop/hold event ordering, held controls, soft drop, terminal states, line-clear completion precedence, hidden-row top-out after clear resolution, hold-spawn collision, lock reset, queue refill and same-tick event rejection.
- `rotation.test.ts` loads and executes the committed SRS kick, boundary and stack-obstruction fixture cases.
- `line-clear.test.ts` loads and executes the committed line-clear fixture cases.
- `replay.test.ts` executes three independent replay references: the one-tick first-piece hard-drop checkpoint, the 42-tick horizontal-DAS/hard-drop checkpoint and the 11-hard-drop hidden-row top-out terminal trace, including full final-board comparisons.
- PR #31 adds run-loop execution for both cases in `hidden-row-topout-sprint40-v0.1.json`: surviving hidden mino causes top-out; a hidden mino shifted to row 20 by a clear does not.
- These are meaningful implementation-level checks, but they do not constitute full conformance. Keep unexecuted CF cases marked outstanding, especially complete 40-line completion traces, cross-runtime parity, broader property/fuzz coverage beyond the seeded runs and device performance. The six same-tick fixtures are now executed by PR #33.


## 2026-12-20 — Fixture execution update after PRs #32–#34

- PR #32 corrected the status narrative and recovery docs after the replay/top-out work.
- PR #33 executes all six ADR-0005 same-tick integration scenarios through the canonical tick loop. The earlier paragraph saying these fixtures were not executed is superseded.
- PR #34 executes all 14 spawn-collision cases and all four defensive spawn-boundary cases against the real piece masks and collision function. The earlier paragraph saying spawn-boundary diagnostics were not consumed is superseded.
- Main SHA `79a7878311fa8cb4946f62b54672cf7106b9be4e` has a successful CircleCI `ci/circleci: test` status.
- Still outstanding: full CF-001–CF-056 audit, complete 40-line golden replay, broader property/fuzz coverage beyond the seeded runs, cross-runtime parity, browser/device/accessibility validation and reproducible lockfile.


## 2026-12-20 — Fixture-consumption checkpoint after PR #37

- Every JSON file currently in `docs/fixtures/` is now referenced by at least one automated test in `packages/sim-core/test/`.
- PR #33 executes all six ADR-0005 same-tick scenarios through the canonical run loop.
- PR #34 executes all 14 canonical spawn-collision cases and all four defensive out-of-bounds spawn cases against the real masks/collision logic.
- PR #35 executes all five hold scenarios through the canonical run loop, including hold-spawn collision top-out.
- PR #37 executes the independent one-tick first-piece replay trace through the replay executor. Together with PR #28 and PR #30, replay fixtures now cover first-piece hard drop, horizontal DAS/hard drop and terminal hidden-row top-out.
- Exact PR heads #33, #34, #35 and #37 passed CircleCI's complete `npm test` suite and web production build.
- Fixture consumption is not the same as complete conformance: some fixtures validate isolated helpers, and CF-001–CF-056 still require a case-by-case evidence audit. A complete 40-line Sprint golden replay and cross-runtime parity are still missing.


## 2026-12-20 — Seeded invariant/property-style coverage

- PR #40 adds a deterministic generated action stream across 20 seeds, up to 480 ticks per seed, with per-tick board, active-piece, queue, timing, lock-reset and counter invariants. Each stream is executed twice and final states are compared.
- PR #38 adds a complementary longer run across 32 seeds, up to 1,000 ticks per seed, checking four unique active minos, board bounds/collision, queue/PRNG validity and deep state equality after every tick.
- Exact PR heads #40 `7399e4e6252ab1317838ad19799cdccb7526b3a2` and #38 `eff86a2df4588574a51c3ab09c3913d3923fde83` passed CircleCI's full test suite and web build.
- These are deterministic seeded property-style checks, not exhaustive fuzzing or a proof of conformance. Full CF-001–CF-056 audit, complete 40-line golden replay, cross-runtime parity and real-device/browser validation remain outstanding.


## 2026-12-20 — Web input and local profile/progress checkpoint

- PR #43 adds pure keyboard mapping tests and touch/assistive input support. These unit tests verify the input adapter contract; they are not browser DOM or real-device end-to-end tests.
- PR #44 adds a local-only profile with four selectable original avatar assets and a sanitised display name.
- PR #45 adds local Sprint progress and recent-run history. These UI features do not alter deterministic simulation rules or the CF-001–CF-056 engine conformance matrix.
- Browser automation, keyboard/screen-reader end-to-end checks, mobile Safari real-device validation and storage reset UX remain outstanding.


## 2026-12-20 — Client replay export clarification

- PR #48 adds browser-side capture/export and same-build replay re-execution tests. This verifies the client event recorder and replay envelope round-trip.
- The scripted terminal replay test is production-generated and is not an independently authored golden trace.
- The full independently derived 40-line completion replay remains required; replay export does not close CF-001–CF-056 gaps or establish formal Guideline conformance.


## 2026-12-20 — Independent complete Sprint replay evidence

- PR #50 adds a complete independently derived `utetris.sprint40@0.1.0` completion trace and a test that executes it through the canonical replay executor.
- Reference generator: `tools/reference/sprint40_40line.py`; fixture: `docs/fixtures/replay-40line-sprint40-v0.1.json`.
- The reference independently derives the seed's seven-bag sequence, reachable SRS/horizontal placements, locks and line clears; expected result is 40 lines, 100 pieces, 100 ticks and an empty final board. It does not call production simulation/replay code.
- This closes the complete 40-line golden replay item in UT-002/UT-003. It does not close the remaining partial/missing CF-001–CF-056 evidence, prove formal Guideline conformance, or replace cross-runtime parity, broader fuzzing and real-device acceptance.
