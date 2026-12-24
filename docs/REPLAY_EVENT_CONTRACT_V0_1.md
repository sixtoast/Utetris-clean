# UTetris Canonical Replay Event Contract — v0.1

**Ruleset target:** `utetris.sprint40@0.1.0`  
**Task:** UT-003 / UT-004  
**Status:** Initial bounded executor implemented and full repository tests passing; independent terminal golden traces and server-policy review remain outstanding  
**Last updated:** 2026-12-20

## 1. Purpose

A replay is a deterministic description of a run's initial random state and the player's canonical logical input stream. The simulation derives movement repeats, gravity, lock timing, line clears, top-out and completion from those inputs. A replay must not depend on rendered frames, wall-clock timestamps, device input sampling rate or visual effects.

This is a UTetris replay contract. It does not define compatibility with TETR.IO, Jstris or another game's replay format.

## 2. Replay envelope

A v0.1 replay record contains:

| Field | Type | Requirement |
|---|---|---|
| `replay_schema_version` | string | Required; `utetris.replay@0.1` |
| `ruleset_id` | string | Required; `utetris.sprint40` |
| `ruleset_version` | string | Required; `0.1.0` |
| `randomiser_version` | string | Required; `xoshiro128ss-fy-v1` |
| `seed` | four strings | Required; four 8-character lowercase hexadecimal uint32 words in s0,s1,s2,s3 order; not all zero |
| `simulation_build_id` | string | Required; immutable identifier for the simulation build that produced the replay |
| `duration_ticks` | positive safe integer | Required; exact number of active simulation ticks processed, including the final tick |
| `events` | array | Required; canonical logical input events, possibly empty; executor rejects more than 100,000 events |
| `expected_result` | object or null | Optional for local capture; required in golden fixtures and server submissions |
| `metadata` | object | Optional, non-authoritative display/client metadata only; JSON-compatible, at most 16 KiB UTF-8, nesting depth 4 and 512 values |

The seed is created by a platform cryptographic random source before GO. The simulation itself uses only the recorded seed and deterministic PRNG. A replay must not contain a wall-clock timestamp as an input to game logic.

## 3. Canonical event model

Each event is an object with:
- `tick`: non-negative integer active-run tick index.
- `seq`: non-negative integer global sequence number, strictly increasing in the stored array.
- `type`: one of the event types below.

The array is canonical only when:
1. Events are ordered by ascending `tick`.
2. For events sharing a tick, their order is the original input-arrival order, represented by ascending `seq`.
3. `seq` values are unique and strictly increasing across the complete array. They need not be contiguous.
4. No event is recorded before GO or after the run has become terminal.
5. Every event tick is less than `duration_ticks`; the event stream cannot address a tick outside the recorded capture interval.

### 3.1 Held controls

Use `key_down` and `key_up` for controls whose held state affects simulation:

- `left`
- `right`
- `soft_drop`

Example:
```json
{"tick":0,"seq":0,"type":"key_down","control":"right"}
{"tick":64,"seq":1,"type":"key_up","control":"right"}
```

A key-down event for a control that is already held is ignored: it does not move again and does not restart DAS. A key-up for a control that is not held is ignored. The initial key-down produces the immediate one-cell movement for left/right; soft drop begins its held interval according to the ruleset's soft-drop schedule.

### 3.2 One-shot actions

Use `press` for:
- `hard_drop`
- `rotate_clockwise`
- `rotate_counter_clockwise`
- `hold`

Example:
```json
{"tick":65,"seq":2,"type":"press","action":"rotate_clockwise"}
```

These are discrete actions. Repeated actions require repeated events. A held keyboard key must not be converted into repeated rotate/hold presses unless the platform adapter actually observed separate press events.

## 4. Tick and ordering semantics

- Tick indices are zero-based. Tick 0 is the first active simulation tick after GO; the first piece is already spawned at GO.
- The elapsed result is the number of active simulation ticks completed. Tick 0 is the first processed tick; each processed tick contributes one elapsed tick. If the run completes while resolving tick index N, elapsed ticks are N+1. This is the explicit convention in the updated ruleset.
- For each tick, process canonical external events in ascending `seq`, then due DAS/ARR repeats, then soft-drop or normal gravity, then grounded lock timing, then hard-drop/lock/clear/completion/top-out/spawn as defined by the ruleset.
- If a hard-drop press is processed, later gameplay events for that same tick are ignored. Later `key_up` events are still applied solely to clear held-control state; they cannot move a piece. Later `key_down` and `press` events are ignored. The hard-dropped piece locks at the tick's lock-resolution phase. A newly spawned piece cannot receive input until the next tick.
- If a run becomes complete or failed, all later events are invalid and must not be applied.
- Simultaneous left/right key-downs are resolved in event sequence order. The most recently pressed held direction is active after both events have been processed.

## 5. Deterministic derived behaviour

The replay stores only canonical external inputs. The simulation derives:
- DAS/ARR repeats from held left/right state and the fixed tick schedule;
- soft-drop movement from held soft-drop state (first step 12 ticks after key-down, then every 12 ticks; normal-gravity accumulation pauses while held);
- normal gravity;
- lock timer and reset count;
- piece queue from the seed and randomiser version;
- rotation kicks, collision, line clears, top-out and completion.

Do not record derived repeats as extra input events. Recording both a held key and its derived repeats would double-apply movement and make the replay ambiguous.

## 6. Expected result

When present, `expected_result` contains:
- `status`: `complete` or `failed`;
- `elapsed_ticks`: integer;
- `lines_cleared`: integer;
- `pieces_locked`: integer;
- `final_board`: 40 rows of 10 binary cell values, top row first;
- `failure_reason`: required for failed runs, using the ruleset failure values `spawn_collision`, `hold_spawn_collision` or `hidden_row_topout`; omitted for completion.

The authoritative result is always recomputed by the simulation. Stored expected values are comparison targets, not trusted instructions. A mismatch invalidates the replay for ranked submission.

## 7. Validation requirements

A replay validator must reject:
- unsupported replay schema, ruleset or randomiser versions;
- malformed, all-zero or incorrectly encoded seeds;
- unknown event types, controls or actions;
- more than 100,000 events;
- metadata that is non-JSON, cyclic, deeper than four levels, larger than 16 KiB UTF-8 or contains more than 512 values;
- negative/non-integer ticks or sequence numbers;
- events not ordered by tick and sequence;
- duplicate sequence numbers;
- events after terminal completion/failure;
- invalid final board dimensions or cell values;
- any mismatch between recomputed and submitted expected result.

Replay validation must use the exact versioned simulation contract. A newer engine must not silently reinterpret an older replay. If old replay support is retired, preserve the original data and record the compatibility policy rather than rewriting historical inputs.

## 8. Integrity, privacy and storage boundary

This document defines replay semantics, not a security signature scheme or storage provider.
- Replay inputs and expected results are untrusted client-supplied data.
- A server must independently simulate a submitted replay before granting ranked status.
- Client build identifiers are diagnostic metadata, not proof of trust.
- Do not include email addresses, legal names, precise location, device advertising identifiers or secrets in replay metadata.
- Replay access, retention, deletion, signatures, upload limits, compression, canonical JSON hashing and anti-abuse controls belong to UT-004 and the security/privacy design. They remain open.

## 9. Golden fixture policy

Golden replay fixtures must be authored independently of the production engine. Each fixture must include:
- exact ruleset/replay/randomiser versions;
- fixed seed;
- canonical input events;
- expected result and final board;
- a short explanation of the behaviour under test.

Do not invent a complete 40-line expected replay until the event stream has been simulated and independently checked. A fixture generated by the same implementation it tests is not an independent golden vector.

## 10. Contract clarification

The elapsed-tick convention is settled in the ruleset: event tick indices are zero-based, while elapsed time counts processed ticks. Therefore completion during tick index N records N+1 elapsed ticks. The first piece is spawned at GO before tick 0. Implementations and fixtures must use this convention consistently.



## Same-tick piece-transition clarifications

For v0.1, same-tick hard-drop and hold semantics are defined by ADR-0005:

- Accepted hard drop suppresses later same-tick key-down/press events, DAS/ARR repeats and vertical movement. Later key-up events still clear held state without movement.
- Hold is processed in event sequence order. Later same-tick external events target the replacement piece; due horizontal repeats later in that tick also target it.
- Horizontal held state and DAS/ARR deadlines persist across hold and ordinary lock/spawn. A piece spawned in the final lock phase cannot receive movement until the next tick.
- Soft-drop held state persists across replacement, but its next-step deadline restarts for the new piece (T+12 after a hold in phase 1; T+13 after ordinary spawn in phase 5 at tick T).

The fixture remains hand-authored. All six scenarios are executed by the `executes all hand-authored ADR-0005 same-tick integration scenarios` test in `packages/sim-core/test/simulation.test.ts`, which prepares each recorded state and advances it through the canonical `advanceSimulationTick` function before checking the recorded expectations. This is selected S-level simulation integration evidence for those six scenarios; it is not replay-executor coverage of the entire fixture, nor does it complete the broader pairwise/triple event-order matrix. Replay-level cases are tracked separately in `docs/MECHANICS_CONFORMANCE_MATRIX.md`.


## Hard-drop cutoff and due horizontal repeat

If a horizontal DAS/ARR repeat is due on a tick where hard drop has already created a movement cutoff, the simulation consumes the due repeat and advances its next deadline by ARR (8 ticks) without moving the landed piece. Key-up cleanup is processed earlier in phase 1; a direction fallback created by key-up receives a fresh DAS deadline at tick + 40. The scheduler state remains part of derived simulation state and is not added to the replay input stream.


## 11. Replay duration and execution bounds

- `duration_ticks` is the exact number of active simulation ticks processed for this capture. Tick indices therefore range from zero through `duration_ticks - 1`.
- `duration_ticks` is required even when `expected_result` is null. This lets a local partial capture stop deterministically after its recorded interval without pretending the run has terminated.
- When `expected_result` is present, it must describe a terminal run and `expected_result.elapsed_ticks` must equal `duration_ticks`. A terminal state reached before the final recorded tick makes the replay invalid; no ticks may be processed after terminal state.
- When `expected_result` is null, execution processes exactly `duration_ticks` ticks and may return an active, non-terminal simulation state.
- The replay executor must be given the exact accepted `simulation_build_id` and a caller-defined `max_duration_ticks` policy. It rejects a build-ID mismatch and any replay whose duration exceeds that execution budget. The schema does not silently impose a universal duration cap; server and local callers choose an explicit policy.
- The executor validates event ordering and tick bounds before simulation, then supplies only the events for each current tick to the canonical `advanceSimulationTick` function. If the run becomes terminal, the terminal tick must be the final processed tick and no later events may remain.


## 12. Initial executor implementation status

- `packages/sim-core/src/replay.ts` validates the v0.1 envelope, exact ruleset/randomiser/build ID, canonical seed, duration policy, event schema/order/tick bounds, a 100,000-event ceiling, bounded JSON-compatible metadata (16 KiB UTF-8, depth four, 512 values) and optional expected-result structure.
- `executeReplay` runs exactly `duration_ticks` through the canonical simulation, returns the terminal or partial state, and compares a supplied terminal expected result including the full 40×10 final board.
- The caller supplies the accepted immutable build ID and maximum duration budget; no hidden universal duration cap is assumed.
- The first executor tests cover partial capture, deterministic repeat execution, empty input, schema/build/seed/duration validation, event order/bounds/types, expected-result shape/mismatch and metadata validation. Same-tick events after a terminal hold-spawn collision are rejected by the simulation.
- Complete terminal golden traces, independent expected-board derivation, ranked-server integration, storage/integrity and cross-runtime parity remain outstanding.


## Web client capture/export status — 2026-12-20

- The browser Sprint client now records the canonical events consumed by the simulation, with globally increasing sequence numbers assigned in tick-processing order.
- At terminal state it creates a replay record containing the four-word seed, ruleset/randomiser identifiers, immutable build identifier, duration, ordered events and expected terminal result/final board.
- The client re-executes the record through the bounded canonical replay executor before enabling a local JSON download.
- Vercel, CircleCI or GitHub commit SHA supplies the build identifier; local development uses a clearly labelled fallback.
- This implements local capture/export and same-build verification only. Replay import and final-state inspection are now implemented. Frame-by-frame playback, scrubbing, analysis tools and replay integrity/storage policy remain outstanding.
- Exported records contain no player display name, avatar or local progress profile data.


## 2026-12-20 — Complete independent golden replay

- `docs/fixtures/replay-40line-sprint40-v0.1.json` provides a compact per-tick action trace and independently derived terminal expected result for a complete Sprint 40 run.
- `tools/reference/sprint40_40line.py` expands the trace to canonical logical actions and independently calculates the expected board/result. It does not import the production simulator or replay executor.
- The test expands the compact codec into globally increasing event sequence numbers, supplies the canonical replay envelope to `executeReplay`, and verifies completion, 100 elapsed ticks, 40 cleared lines, 100 locked pieces and the full final board.
- The compact action codec is a fixture storage optimisation, not a change to the v0.1 replay envelope or event schema. Exported replay records continue to use the canonical event objects defined in this contract.
- Replay integrity/signatures, trusted storage/retention, import/playback/analysis, cross-runtime parity and server verification remain future work.


## 2026-12-20 — Local replay import inspector

- PR #52 adds local JSON file import to the web client. The importer rejects files above 2 MiB before reading and parses the file as untrusted JSON.
- The parsed value is passed to `executeReplay` with the exact current immutable simulation build ID and caller-defined 1,000,000-tick budget. The canonical executor validates envelope, versions, seed, events, duration, metadata and expected-result structure, then deterministically recomputes the run and checks any supplied expected result.
- Only a successfully executed record is displayed. The UI shows terminal/partial metrics and the final visible 20-row board. It does not upload, persist or share the imported file.
- Exact-build matching is intentionally strict: a replay created by another simulation build is rejected rather than silently interpreted under new rules. A future compatibility/migration policy must be explicit and versioned.
- This is final-state inspection, not frame-by-frame playback. Playback stepping/scrubbing, replay analysis, integrity/signature policy, storage/retention, cross-runtime parity and server verification remain open.
