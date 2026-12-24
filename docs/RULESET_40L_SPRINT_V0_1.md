# UTetris 40-Line Sprint Ruleset

**Ruleset ID:** `utetris.sprint40`  
**Version:** `0.1.0`  
**Status:** Prototype contract candidate — not yet approved for ranked/public release  
**Task:** UT-002  
**Decision record:** ADR-0004  
**Last reviewed:** 2026-12-20

## 1. Purpose and scope

This document defines the first UTetris solo engine target: a 40-line Sprint-style time trial. The player clears at least 40 lines as quickly as possible.

This is a UTetris-authored, versioned ruleset. It is **not** a claim of official Tetris Guideline certification, TETR.IO compatibility, Jstris compatibility or replay compatibility with another game. Public documentation describes common modern mechanics, but the Tetris Guideline is not available as a complete, current, official public specification. Where this document adopts a familiar convention, it records the actual UTetris choice rather than relying on a vague “Guideline” label.

No multiplayer, attack, garbage, matchmaking or opponent state exists in this mode.

## 2. Run objective and result

- Target: clear **at least 40 lines**.
- Primary result: elapsed simulation time, represented as an integer number of simulation ticks.
- The run completes immediately after the line-clear resolution that raises the cumulative line count to 40 or more.
- If a clear takes the player from 39 to 43 lines, the run completes at 43. The result stores both elapsed time and actual lines cleared.
- There is no score, combo bonus, back-to-back bonus, attack value or T-spin bonus in this mode.
- A run that tops out before reaching 40 lines is failed and is not a valid completion time.
- Two runs with the same elapsed tick count share the same time rank; there is no hidden tie-break metric.
- The timer starts on the GO event when the first piece becomes active. A visible three-second countdown may precede GO; no gameplay input is accepted during the countdown.
- Pause, rewind and undo are disabled in a ranked-eligible run. A local practice run may later offer accessibility pause, but that run must be marked ineligible for ranked submission.

## 3. Playfield

| Property | Value |
|---|---|
| Width | 10 cells |
| Visible height | 20 rows |
| Hidden buffer | 20 rows above the visible field |
| Logical board | 10 × 40 cells |
| Coordinate origin | top-left of the logical board |
| X axis | increases to the right |
| Y axis | increases downwards |
| Visible rows | y = 20 through y = 39 |
| Hidden rows | y = 0 through y = 19 |
| Cell state | empty or occupied by one locked mino |

All seven tetrominoes consist of four minos. The active piece is not part of the locked board until it locks. A ghost/landing preview is visual-only and never changes simulation state.

### 3.1 Spawn masks and origin

Use these spawn-state masks. Rows are shown top to bottom; `1` is occupied and `0` is empty. Coordinates in each mask are local to its top-left origin.

| Piece | Spawn mask | Spawn origin (x, y) |
|---|---|---|
| I | `0000 / 1111 / 0000 / 0000` | (3, 17) |
| J | `100 / 111 / 000` | (3, 18) |
| L | `001 / 111 / 000` | (3, 18) |
| O | `11 / 11` | (4, 18) |
| S | `011 / 110 / 000` | (3, 18) |
| T | `010 / 111 / 000` | (3, 18) |
| Z | `110 / 011 / 000` | (3, 18) |

These are UTetris v0.1 spawn coordinates, frozen by the conformance fixtures. Do not “centre” pieces dynamically at runtime.

## 4. Randomiser and queue

Queue generation, preview refill and the meaning of “dealt” are clarified by [ADR-0006](DECISIONS/ADR-0006-seven-bag-queue-preview.md).

- Piece set: I, J, L, O, S, T and Z.
- Randomiser: 7-bag. Each bag contains exactly one of each piece, shuffled before dealing.
- Each generated bag is a complete Fisher–Yates shuffle of all seven pieces. “Dealt” means appended in full to the pending queue; “consumed” means removed from the queue head to become active.
- Keep at least five upcoming pieces pending beyond the active piece. Generate and append the next complete bag whenever fewer than five pending pieces remain, even if pieces from the preceding bag are still pending. The internal queue may contain more than five pieces because bags are appended whole; the UI displays the first five as previews. Earlier queued pieces are always consumed first, so piece order remains the concatenation of complete bags.
- At run start, generate one bag, consume its head as the active piece, then generate another complete bag if needed to fill the five previews. Empty hold consumes the queue head and triggers the same refill rule; occupied hold does not consume a queue piece.
- Each run has a recorded 128-bit non-zero seed. The seed and randomiser algorithm version are part of replay metadata.
- The randomiser must be deterministic from the seed. Do not use platform `Math.random()` or a platform-specific random API inside the simulation.
- PRNG: **xoshiro128****, randomiser algorithm version `xoshiro128ss-fy-v1`.
- The seed is four unsigned 32-bit words in state order `s0,s1,s2,s3`, represented in JSON as four 8-character lowercase hexadecimal strings. The all-zero state is invalid. The platform cryptographic random source may create the seed before the run; the simulation receives and records the completed seed.
- For each PRNG output, use unsigned 32-bit arithmetic: `result = rotl32((s1 × 5) mod 2^32, 7) × 9 mod 2^32`. Then update state in this exact order: `t = s1 << 9`; `s2 ^= s0`; `s3 ^= s1`; `s1 ^= s2`; `s0 ^= s3`; `s2 ^= t`; `s3 = rotl32(s3, 11)`. Store every state word modulo 2^32. `rotl32(x,k)` rotates a 32-bit word left by k bits.
- For an unbiased integer in `[0,n)`, compute `limit = floor(2^32 / n) × n`; draw a PRNG word until it is less than `limit`, then return `word mod n`.
- Shuffle a fresh copy of `[I,J,L,O,S,T,Z]` with descending Fisher–Yates: for `i = 6` down to `1`, choose `j` uniformly in `[0,i]` and swap entries i and j.
- Golden outputs and ten-bag sequences for two fixed seeds are stored in `docs/fixtures/sprint40-v0.1.json`. The independent standard-library Python reference generator is `tools/reference/sprint40_vectors.py`.

## 5. Rotation

- Rotation system: standard SRS-style 90-degree rotation with separate JLSTZ and I kick tables.
- Supported rotation inputs: clockwise and counter-clockwise 90 degrees only.
- 180-degree rotation is not supported in v0.1.
- O rotation is a no-op and does not translate the piece.
- Rotation tests the basic rotated position first, then the four kick candidates in the exact order in the tables below. The first collision-free candidate is accepted. If all five candidates collide or leave the logical board, the rotation fails without changing piece state.
- Kick coordinates are written as (dx, dy-up). Convert dy-up to the board's downward-positive Y coordinate at the simulation boundary.
- JLSTZ pieces rotate within their 3×3 spawn mask about its centre cell; I rotates within its 4×4 mask about its geometric centre; O is unchanged. The clockwise transform of a square mask maps local cell (x,y) to (size−1−y,x); counter-clockwise applies the inverse. The four resulting masks are frozen in `docs/fixtures/sprint40-v0.1.json`. Do not infer them from a rendered sprite.
- No T-spin classification or spin bonus is required for this mode.

### 5.1 JLSTZ kick tests

| Transition | Test 1 | Test 2 | Test 3 | Test 4 | Test 5 |
|---|---|---|---|---|---|
| 0→R | (0,0) | (-1,0) | (-1,+1) | (0,-2) | (-1,-2) |
| R→0 | (0,0) | (+1,0) | (+1,-1) | (0,+2) | (+1,+2) |
| R→2 | (0,0) | (+1,0) | (+1,-1) | (0,+2) | (+1,+2) |
| 2→R | (0,0) | (-1,0) | (-1,+1) | (0,-2) | (-1,-2) |
| 2→L | (0,0) | (+1,0) | (+1,+1) | (0,-2) | (+1,-2) |
| L→2 | (0,0) | (-1,0) | (-1,-1) | (0,+2) | (-1,+2) |
| L→0 | (0,0) | (-1,0) | (-1,-1) | (0,+2) | (-1,+2) |
| 0→L | (0,0) | (+1,0) | (+1,+1) | (0,-2) | (+1,-2) |

### 5.2 I-piece kick tests

| Transition | Test 1 | Test 2 | Test 3 | Test 4 | Test 5 |
|---|---|---|---|---|---|
| 0→R | (0,0) | (-2,0) | (+1,0) | (-2,-1) | (+1,+2) |
| R→0 | (0,0) | (+2,0) | (-1,0) | (+2,+1) | (-1,-2) |
| R→2 | (0,0) | (-1,0) | (+2,0) | (-1,+2) | (+2,-1) |
| 2→R | (0,0) | (+1,0) | (-2,0) | (+1,-2) | (-2,+1) |
| 2→L | (0,0) | (+2,0) | (-1,0) | (+2,+1) | (-1,-2) |
| L→2 | (0,0) | (-2,0) | (+1,0) | (-2,-1) | (+1,+2) |
| L→0 | (0,0) | (+1,0) | (-2,0) | (+1,-2) | (-2,+1) |
| 0→L | (0,0) | (-1,0) | (+2,0) | (-1,+2) | (+2,-1) |

These tables are the commonly documented standard SRS kick data, reproduced here as the v0.1 implementation contract. The source is community documentation rather than an official current Tetris Company specification; implementation must be checked against the independent conformance fixtures before the ruleset is considered verified.

## 6. Hold

- One hold slot is available.
- Hold may be used once per active piece; it becomes available again only after the current piece locks and the next piece spawns.
- If the hold slot is empty, the active piece is stored and the next queue piece becomes active.
- If the hold slot is occupied, the active and held pieces are swapped.
- A held/recalled piece returns in spawn orientation at its fixed spawn origin.
- Hold resets the active piece's position, gravity accumulator and lock state.
- If the held/recalled piece cannot spawn without collision, the run tops out.
- Hold is unavailable after the run completes or fails.

## 7. Gravity, soft drop and hard drop

The following timings are explicit UTetris v0.1 choices, not universal Tetris defaults.

| Behaviour | Value |
|---|---|
| Simulation tick rate | 240 ticks per second |
| Gravity | 1 row per 240 ticks (1 row/second) |
| Soft drop | 20 rows per second (1 row per 12 ticks) while held |
| Hard drop | Move to the lowest legal position and lock immediately |
| Gravity during soft drop | Soft-drop rate replaces normal gravity while held |
| Clear delay | 0 ticks; line clear resolves immediately |

- Gravity accumulates in integer ticks; do not use floating-point frame delta to decide cell movement. The normal-gravity accumulator advances only on ticks when soft drop is not held; it is paused, not reset, while soft drop is held.
- A soft-drop key-down at tick t starts a fresh interval; the first soft-drop step is due at t+12, then every 12 ticks while held. Key-up is processed before due movement on that tick and cancels a due soft-drop step. Re-pressing starts a fresh interval.
- A downward step is accepted only if the resulting piece position is legal. A blocked soft-drop step does not reset the lock timer.
- A blocked normal-gravity attempt retains the accumulator at 239 ticks and retries on the next tick. If the piece becomes unblocked, it moves on that next tick; a successful gravity step resets the accumulator to zero. This avoids discarding a gravity interval that has already elapsed while the piece was grounded. Fixture: `docs/fixtures/gravity-sprint40-v0.1.json`.
- Soft drop does not bypass collision checks or lock delay.
- Hard drop locks the piece in the same simulation tick after moving it to the lowest legal position.
- A hard-dropped piece cannot be moved or rotated before it locks.

## 8. Lock delay and top-out

| Property | Value |
|---|---|
| Initial grounded lock delay | 120 ticks (500 ms) |
| Reset policy | Move reset |
| Maximum grounded lock resets | 15 per piece |
| Lock after hard drop | Immediate |

- The lock timer begins when the active piece first becomes grounded.
- A successful horizontal move or rotation that begins while grounded and ends grounded resets the timer to zero, up to the 15-reset limit. The reset tick itself does not increment the newly reset timer.
- Failed moves/rotations do not reset the timer or change the lock deadline; normal grounded-time accounting still occurs on that tick.
- Moving off a ledge suspends the grounded timer. If the piece becomes grounded again, that first grounded tick sets the timer to zero and is not counted as elapsed grounded time; the 15-reset counter is not replenished.
- Once 15 resets have been used, further movement/rotation does not reset the timer. If the piece remains grounded, that tick counts normally toward the existing deadline.
- A piece locks when its grounded timer reaches 120 ticks. The initial contact tick and any reset/re-grounding tick set the counter to zero; 120 subsequent grounded ticks are required to reach the lock threshold.
- After locking, complete rows are cleared simultaneously and all rows above them shift down.
- After line-clear resolution, the run tops out if any locked mino remains in hidden rows y = 0..19.
- A new piece that overlaps any occupied cell or is outside the logical board at spawn causes immediate top-out.
- A piece may occupy hidden rows while active; it may not remain locked in hidden rows after line-clear resolution.

## 9. Input handling

- Logical actions: move-left, move-right, soft-drop, hard-drop, rotate-clockwise, rotate-counter-clockwise and hold.
- Keyboard bindings are remappable, but bindings map only to these logical actions.
- Default keyboard map: Left/Right arrows move; Down soft-drops; Space hard-drops; Up or X rotates clockwise; Z rotates counter-clockwise; C or Shift holds.
- A left/right key-down moves one cell immediately.
- Delayed Auto Shift (DAS): 40 ticks (approximately 167 ms).
- Auto Repeat Rate (ARR): 8 ticks (approximately 33 ms).
- A key-down at tick t moves one cell immediately and schedules its first repeat for tick t+40. If still active and held, repeats occur at t+40, t+48, t+56, and every 8 ticks thereafter.
- Key-up is processed in the external-input phase before due DAS/ARR repeats for that tick; releasing a key on its repeat deadline cancels that repeat.
- If both horizontal directions are held, the most recently pressed direction is active. If it is released while the other remains held, the still-held direction becomes active with a fresh DAS interval beginning on the release tick; its first repeat is 40 ticks later.
- Releasing a key cancels its repeat state. The key-down immediate move has already occurred and is not undone.
- Input is accepted only while the run is active and a piece is active. No IRS/IHS or pre-spawn input buffering exists in v0.1.
- The simulation receives logical actions with integer tick indices. Platform input events must be converted to this representation by the platform adapter; rendering frame rate must not alter simulation outcomes.
- **Exact tick order:** (1) consume external logical input events for this tick in recorded arrival order; (2) process due horizontal DAS/ARR repeat events for the currently active direction; (3) apply soft-drop movement if its interval is due, otherwise normal gravity if its interval is due; (4) update grounded lock timing; (5) resolve a pending hard drop or expired lock, clear rows, evaluate completion/top-out, and spawn the next piece if the run remains active.
- A hard-drop action moves the active piece to its landing position and marks it for lock at step 5; later gameplay events in that same tick are ignored. A later `key_up` event in that tick is still applied to clear held-control state, but causes no movement. Later `key_down` and `press` events are ignored. A newly spawned piece cannot receive input until the next tick.
- A piece's first grounded tick sets its lock elapsed counter to zero. Each subsequent tick that ends grounded increments it by one; it locks when the counter reaches 120. An airborne piece has no running grounded timer.
- The elapsed run time is the integer count of processed simulation ticks since GO. Replay event tick indices are zero-based: tick 0 is the first processed active tick. Each processed tick contributes exactly one elapsed tick, so a run that completes while resolving tick index t records `elapsed_ticks = t + 1`; after N processed active ticks the result is N ticks. The first active piece is spawned at GO, before tick 0 is processed.

## 10. Line clear, completion and failure

1. A piece locks.
2. All full rows across the 10-column logical board are identified and removed simultaneously.
3. Remaining rows above cleared rows shift down by the number of removed rows.
4. The cumulative line count is incremented by the number of rows removed.
5. If cumulative lines are now at least 40, mark the run complete immediately and freeze elapsed ticks.
6. Otherwise, if hidden rows contain locked minos, mark the run failed by top-out.
7. Otherwise spawn the next piece and continue.

A completed run records at minimum:
- ruleset ID and version;
- randomiser/PRNG version and seed;
- elapsed ticks and derived display time;
- actual lines cleared;
- pieces locked;
- canonical logical input events;
- final board state;
- client build identifier and replay schema version.

The canonical replay schema and integrity envelope are specified under UT-003/UT-004, not improvised by UI code.

## 11. Ranked eligibility

A run is only eligible for a future ranked board if:
- it used this exact ruleset ID/version and approved simulation build;
- it was not paused, edited, rewound or resumed from an untrusted state;
- its replay validates from the recorded seed and canonical input events;
- the server reproduces the same completion result and elapsed tick count;
- no gameplay-affecting setting differs from the board definition.

Display-only options (theme, piece skin, ghost visibility, animations, audio, UI scale and remapped keys) do not alter simulation and must not fragment the board. Custom gravity, DAS, ARR, soft-drop speed, lock settings or rotation settings are not permitted in ranked v0.1.

## 12. Explicit exclusions

- Multiplayer, opponents, attacks, garbage and matchmaking.
- Scoring, level progression, combos and back-to-back bonuses.
- T-spin detection/rewards.
- 180-degree rotation.
- Custom gameplay settings in ranked mode.
- Replays imported from other games.
- User-created maps or starting boards.
- Pause, undo, redo and rewind in ranked runs.

## 13. Verification status and unresolved engineering work

This ruleset is a detailed prototype contract, not yet verified code. Before UT-002 can be marked complete:

1. PRNG algorithm, seed encoding and unbiased shuffle are specified; verify the independent vectors in `docs/fixtures/sprint40-v0.1.json` against the reference generator.
2. Spawn masks and four rotation states are stored in the fixture file; validate all SRS transition/kick fixtures.
3. Review and execute the spawn collision, defensive bounds and hidden-row top-out fixtures.
4. Implement the tick-order and lock-reset accounting contract above and cover it with same-tick action/replay fixtures.
5. Create golden fixtures for hold, DAS/ARR, stack-obstructed SRS and a complete 40-line run; line-clear, lock-reset and top-out fixture definitions now exist.
6. Confirm 240 Hz simulation and input latency are viable in browser and on the target iPhone; if not, revise the ruleset version rather than silently changing tick semantics.
7. Verify that the proposed fixed handling values are fair and playable with keyboard and touch; ranked touch support must not be assumed before device testing.

Any change to a gameplay-affecting value creates a new ruleset version. Never silently change v0.1 after results have been recorded.

## 14. References and evidence limits

- [TETR.IO official website](https://tetr.io/) — documents its Solo 40 Lines objective as completing 40 lines quickly. This supports mode selection, not our detailed mechanics.
- [TETR.IO official mechanics FAQ](https://tetrio.github.io/faq/mechanics.html) — documents handling concepts including DAS, ARR and SRS in TETR.IO. Its values and behaviour are specific to TETR.IO.
- [Jstris official guide](https://jstris.jezevec10.com/about) — identifies 7-bag as its standard/default randomiser, five previews by default, and documents lock-delay/gravity configuration. These are Jstris facts, not automatically UTetris rules.
- [TetrisWiki: Guideline](https://www.tetris.wiki/Guideline) — community-maintained reconstruction based on interviews, an old leaked document and observed games; explicitly not a current official public spec. Used only as a reference for common conventions.
- [TetrisWiki: Super Rotation System](https://www.tetris.wiki/Super_Rotation_System) — community-maintained SRS explanation and kick tables. The tables are reproduced here as a chosen baseline and must be independently tested.

All references accessed 2026-12-19. See `docs/RESEARCH_REGISTER.md` for the evidence record.


## Same-tick integration clarifications (ADR-0005)

The following clarifications resolve ordering gaps without changing any v0.1 timing constants:

- An accepted hard drop is a movement cutoff for the remainder of that tick. Later key-down/press events are ignored; later key-up events still clear held state. Due DAS/ARR repeats and gravity/soft-drop movement are suppressed. The lock phase still runs once and the hard-drop lock resolves in the final lock phase.
- Hold is an immediate external event. Later same-tick external events act on the replacement piece. A due horizontal DAS/ARR repeat in the same tick also acts on that replacement piece.
- Physical left/right held state and horizontal DAS/ARR deadlines persist across hold and ordinary lock/spawn. A piece spawned during final lock resolution cannot receive movement until the next tick.
- Soft-drop held state persists across piece replacement, but its per-piece interval restarts. After hold at tick T, the first possible soft-drop step is T+12. After ordinary spawn in final phase at tick T, the first eligible tick is T+1 and the first possible step is T+13.
- Hold resets per-piece gravity and lock-delay state. A hold-spawn collision ends the run immediately.
- If hard drop precedes hold in the same tick, hold is ignored; if hold precedes hard drop, hard drop applies to the replacement piece.

See docs/DECISIONS/ADR-0005-same-tick-input-semantics.md and docs/fixtures/same-tick-integration-sprint40-v0.1.json. The fixtures are hand-authored and not engine-executed.


### Hard-drop cutoff and horizontal repeat deadline

When hard drop suppresses a due phase-2 horizontal repeat, the repeat is consumed without moving the piece and the next ARR deadline advances by 8 ticks. The scheduler remains attached to physical held-key state across the lock/spawn. Any key-up processed after hard drop can clear the active direction and start a fresh 40-tick fallback DAS before phase 2. Fixture: `same-tick-integration-sprint40-v0.1.json` case `hard-drop-cutoff-consumes-due-horizontal-repeat-without-moving`.
