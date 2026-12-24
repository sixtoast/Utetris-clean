# Finesse Evidence Model — Sprint 40 v0.1.0

**Status:** Design gate; no finesse grade is currently implemented.
**Scope:** `utetris.sprint40@0.1.0`, replay schema and simulation contract currently in this repository.
**Decision:** Do not publish a finesse score until a reference path and an observed path use the same explicit input-cost model.

## 1. What the current engine establishes

The canonical simulation provides enough deterministic mechanics to build a ruleset-specific reference, but not enough to justify a generic key-count heuristic:

- Spawn origins and four orientation masks are explicit in `pieces.ts`.
- Wall/floor/stack collision and legal horizontal movement are defined in `board.ts`.
- SRS transitions and the JLSTZ/I kick tables are implemented in `rotation.ts`; O rotation is a position-preserving no-op.
- The logical horizontal profile moves immediately on a fresh key-down, then uses 40 ticks of DAS and 8 ticks of ARR (`horizontal-repeat.ts`).
- Gravity, soft drop, lock delay, hold and lock/clear ordering are processed by the canonical tick function (`simulation.ts`).
- Replays preserve ordered external key transitions and button presses; derived repeats and gravity are intentionally not stored as extra events (`REPLAY_EVENT_CONTRACT_V0_1.md`).

This is a concrete, versioned engine contract, not a universal Guideline or third-party game contract.

## 2. Why aggregate input counts are not finesse

A raw count of left/right events cannot represent horizontal travel: one held key can generate several DAS/ARR movements. Rotation inputs can fail, SRS kicks can change the final origin, and gravity/lock timing constrain which actions can be executed before a placement locks. Hold changes the active piece and spawn state. Counting button presses, key-down transitions, successful movement transitions and simulated ticks produces different metrics.

Therefore:
- Do not call total inputs, total key-downs or horizontal event counts a finesse score.
- Do not assume every placement has a solution with at most two horizontal shifts.
- Do not label a geometrically reachable placement as an optimal human input sequence.
- Do not compare results across ruleset, simulation, randomiser or input-profile versions.

## 3. Required reference definition

A future reference implementation must define all of the following before scoring:

1. **Target identity:** piece type and the exact final locked cell set (or a collision-safe canonical placement identity), not merely the piece's final x-coordinate.
2. **Starting state:** board, active piece spawn state, held-piece state and relevant timing state at the start of the piece.
3. **Rules:** exact ruleset, simulation, randomiser and rotation/kick versions.
4. **Input profile:** DAS/ARR and the treatment of key-down, key-up, rotation, hold, soft drop and hard drop.
5. **Cost function:** explicitly state whether cost counts physical key transitions, successful horizontal movements, rotation presses, or a weighted combination. Do not conflate these.
6. **Search bounds and completeness:** deterministic limits, state deduplication and a clear indication when a reference is unavailable or search is incomplete.
7. **Observed segment:** isolate events from the piece's actual spawn (including a successful hold replacement, if applicable) through the confirmed lock. A button press alone is not a placement.
8. **Output:** show the observed actions and reference assumptions; expose uncertainty and never claim engine optimality unless the search objective and completeness support that exact claim.

## 4. Candidate implementation sequence

- **A. Placement evidence:** derive each piece's spawn/hold-replacement state, ordered inputs, successful movement/rotation outcomes and confirmed lock from canonical replay snapshots. Reject ambiguous segments (e.g. multiple pieces or missing boundaries).
- **B. Reference fixtures:** create independently reviewable golden cases for each piece, target placement and relevant board condition. Include wall/floor/stack kick cases and DAS/ARR boundary cases.
- **C. Search prototype:** compare a bounded deterministic search against those fixtures. A geometry-only search may be useful for exploration, but must be labelled as geometric reachability and must not be used to grade replay finesse.
- **D. Conformance:** prove reference/observed parity for the declared cost model, including held-key repeats, failed rotations, hold, gravity and lock timing.
- **E. Lesson:** only after A–D pass, add a drill that teaches and measures the declared concept. Keep raw evidence visible and avoid an unsupported universal benchmark.

## 5. Acceptance criteria before a finesse grade

- The metric has one written cost definition and version.
- Golden fixtures cover all seven pieces, all legal orientations, both directions where applicable, SRS kicks, board obstructions, boundaries, hold and DAS/ARR timing.
- The reference search is deterministic, bounded and reports incomplete/unavailable outcomes rather than guessing.
- Replay-derived observed paths are tied to confirmed piece locks and the exact starting board/state.
- Tests demonstrate that a lower score corresponds only to the declared cost function, not a broader claim about player skill.
- UI wording explains the ruleset and metric; no skill rating is inferred from aggregate metrics.

## 6. Current conclusion

The current engine is a sound basis for a version-specific research prototype. It does not yet contain a finesse reference solver or validated finesse fixtures. The next safe work is placement-segment evidence and reference-fixture design, not a user-facing finesse score. If the required search is too expensive or cannot model the exact input profile, ship a transparent technique lesson without a score instead.


## 7. Placement segmentation implementation checkpoint

The first evidence layer is implemented in sim-core as `inspectReplayPiecePlacements`.

Each segment records:
- its start tick and whether it began at the initial spawn or a successful HOLD replacement;
- the canonical spawn piece state and board at the segment boundary;
- ordered replay events for the segment;
- whether the piece was confirmed locked, moved into HOLD, or remained unresolved;
- the confirmed lock tick when applicable.

For a lock without a line clear, the inspector compares the canonical board immediately before and after that lock. It exposes locked cells only when the board delta contains exactly four newly occupied cells. It deliberately withholds geometry for line-clear compaction, a same-tick HOLD-and-lock boundary, or an unexpected cell delta. These are unavailable-evidence states, not failed placements.

A reviewable minimal fixture lives at `docs/fixtures/replay-piece-placement-basic-v0.1.json`. It covers a one-tick hard-drop placement and asserts the lifecycle boundary and four-cell evidence. Sim-core tests additionally cover HOLD replacement, an unfinished segment and the ambiguous same-tick HOLD-and-lock case.

This is a first segmentation increment, not the complete golden fixture matrix. In particular, it does not yet provide independently derived fixtures for every piece/orientation, SRS kick, stack obstruction, line-clear compaction or DAS/ARR boundary. It does not calculate a finesse cost, reference path or grade.

## 8. Independent placement-orientation fixture increment

Added `docs/fixtures/finesse-placement-orientations-sprint40-v0.1.json` with 28 independently authored cases: each of I, J, L, O, S, T and Z in orientations 0, R, 2 and L, represented as four explicit board-cell coordinates at a fixed interior anchor.

The new `finesse-placement-fixtures.test.ts` suite checks that:
- all seven piece types and all four orientation values are represented;
- each canonical piece-cell set matches its fixture's explicit coordinates;
- locking the piece produces exactly those occupied board cells; and
- a blocker placed on an expected mino cell makes the active piece collide.

This is a geometry/locking fixture layer, not a reachability or finesse reference. The existing SRS kick, boundary and stack-obstruction fixtures remain the dedicated rotation-mechanics evidence; the existing DAS/ARR fixture remains the timing evidence. Replay-derived target-placement cases and observed/reference parity are still outstanding. No score or optimality claim is introduced.



## 9. Observed replay-path fixture increment

Added `docs/fixtures/replay-placement-paths-sprint40-v0.1.json` with two hand-derived seed-A I-piece paths:

- Clockwise rotation followed by hard drop. The initial I piece spawns at origin (3,17); the unobstructed 0>R transition uses the zero-offset SRS candidate, and the locked vertical cells are explicitly recorded as (5,36) through (5,39).
- Right key-down followed by the first DAS repeat at tick 40, then hard drop at tick 41. The immediate move and scheduled repeat move the I-piece origin from x=3 to x=5; the explicitly expected locked cells are x=5 through x=8 on row 39.

The sim-core replay-drill test runs each event stream through canonical replay playback and compares the segmented piece identity, spawn state, event slice, lock tick, availability reason and exact locked cells with the independent fixture.

This joins a small set of observed logical input paths to confirmed target placements. It is not yet a complete parity matrix: the rotation is unobstructed (kick index 0), and no stack-forced kick, wall/floor kick or stack-boundary target is represented. The fixture does not establish a finesse cost or optimality claim.


## 10. Replay ARR-boundary fixture increment

Added a third hand-derived I-piece replay case to `docs/fixtures/replay-placement-paths-sprint40-v0.1.json`: right key-down moves the origin from x=3 to x=4 on tick 0; DAS moves it to x=5 on tick 40; the first ARR repeat moves it to x=6 on tick 48; hard drop on tick 49 locks cells (6,39) through (9,39).

The existing replay fixture test iterates every case and compares the canonical replay segment to the explicit expected start state, lock tick and locked-cell coordinates. This extends timing evidence beyond the first DAS repeat. It still does not establish non-zero SRS kick replay parity or finesse optimality.


## 11. Observed floor-kick replay fixture

The replay-path fixture now includes a seed-A I-piece floor-boundary case. Soft drop moves the horizontal I from spawn origin (3,17) to (3,37) on ticks 12–240. A clockwise 0>R rotation on tick 252 occurs before that tick's due soft-drop step. The first four I-piece kick candidates leave a vertical mino below the board; candidate 4, offset [+1,+2] in the dy-up convention, yields origin (4,35). The same-tick soft-drop step produces (4,36), and hard drop on tick 253 locks cells (6,36) through (6,39).

The test asserts both the post-rotation-tick active-piece state and the confirmed four-cell lock. This provides an observed replay path through a non-zero floor kick. It does not yet cover a stack-obstructed kick, HOLD/reference parity, a reference search or a finesse cost.



## 12. Stack-obstructed replay kick fixture

Added a hand-derived seed-A replay path for the Z-piece 0>R transition. The first I piece hard-drops horizontally to row 39. The second piece, O, moves left and locks in columns 3–4 on rows 37–38. The third piece, Z, soft-drops to origin (3,35).

At that state, the rotated Z mask with candidate 0 at origin (3,35) intersects stack cell (4,37); candidate 1 at origin (2,35) intersects (3,37). Candidate 2 has offset (-1,+1) in the dy-up convention, producing origin (2,34), whose four cells are clear. The next downward row would intersect (3,37), so hard drop confirms locked cells (4,34), (3,35), (4,35) and (3,36).

The replay fixture records the complete event sequence, the eight-cell starting stack for the Z segment, the pre-rotation state, the post-rotation state and the exact locked-cell delta. The fixture-driven test independently checks both blockers and candidate-2 clearance before asserting canonical replay playback and placement segmentation. This adds one stack-obstructed non-zero-kick path; it does not establish a complete reference-search matrix, finesse cost or optimality.

## 13. HOLD-replacement observed replay fixture

Added a seed-A HOLD path to `docs/fixtures/replay-placement-paths-sprint40-v0.1.json`: the initial I piece is successfully stored on tick 0, the queued O piece enters play at its canonical spawn origin (4,18), and a hard drop on tick 1 locks the O at columns 4–5 on rows 38–39.

The dedicated sim-core test checks both lifecycle segments: the initial I segment ends as `held`, and the O segment begins at the HOLD event boundary with the empty starting board, the ordered HOLD/hard-drop events, and the exact four locked cells. It also verifies that I is the stored piece after the swap. This tests observed placement evidence across an empty-hold replacement; it does not yet establish occupied-hold swap parity across multiple pieces, a reference search, an input-cost model or a finesse grade.


## 14. Occupied-HOLD swap observed replay fixture

Added a seed-A path that first fills the hold slot (I → O), locks O, then performs an occupied-HOLD swap (Z → stored I) and locks the restored I above the O stack. The independent fixture expects four lifecycle segments: I held, O locked, Z held, I locked. The second replacement segment begins at HOLD event sequence 2, starts from the canonical I spawn state, and retains the O-occupied starting board; its confirmed lock cells are columns 3–6 on row 37.

This closes one occupied-HOLD observed-placement case alongside the empty-HOLD replacement case. Existing canonical simulation fixtures separately exercise a due DAS repeat after HOLD and soft-drop-held timing restart across HOLD. These are specific v0.1.0 cases, not a complete timing-state or reference-search matrix; no finesse cost, optimum or grade is established.


## 15. Occupied-HOLD ARR-continuity replay fixture

Added an independently derived seed-A path that keeps left held across an empty-HOLD replacement, an O lock and an occupied-HOLD swap. The initial I receives its immediate left movement and the tick-40 DAS repeat; O is spawned by HOLD on tick 44 and locks on tick 45; the occupied HOLD on tick 46 restores I from the hold slot. The existing ARR deadline remains tick 48 and moves that replacement I from spawn origin x=3 to x=2. Hard drop on tick 49 confirms the I lock above the O stack at columns 2–5, row 37.

The fixture and replay test assert the four piece lifecycles, both HOLD boundaries, the occupied starting board, the tick-48 post-ARR state and exact final lock cells. This adds one observed ARR-across-occupied-HOLD case. It does not establish every held-direction/phase combination, opposite-direction fallback, soft-drop interaction in the same replay, reference-search completeness or a finesse cost.


## 16. Opposite-direction fallback across occupied HOLD

Added an independently derived seed-A replay in which left is held first, then right takes most-recent-direction priority. An empty HOLD spawns O, O locks, and an occupied HOLD restores the stored I while both horizontal directions remain held. Releasing right after the swap falls back to left and starts a fresh 40-tick DAS interval; the repeat moves the restored I left on tick 87, and hard drop on tick 88 confirms its placement above the O stack.

The fixture asserts the held-direction state, fallback direction, fresh deadline, post-repeat active-piece origin, all four piece lifecycle segments, occupied starting board and exact lock cells. This adds one opposite-direction fallback path. It does not cover every key-transition ordering, all DAS/ARR phases, simultaneous soft-drop and lock-delay interactions, reference-search completeness or a finesse cost.


## 17. Opposite-direction fallback across occupied HOLD — validated

PR #115 adds an independently derived seed-A replay where left remains held while right takes most-recent-direction priority across an empty-HOLD replacement, an O lock and an occupied-HOLD swap. Releasing right after the swap falls back to left and starts a fresh 40-tick DAS interval; the restored I moves left on tick 87 and locks above the O stack on tick 88. The fixture and test assert held-direction state, fallback direction/deadline, four lifecycle segments, the occupied starting board and exact lock cells.

PR #115 was squash-merged at `c15fb064119d8bbe73c316ad6dd7f3907e045717`. CircleCI `test` and `browser-e2e` both passed on that exact merge SHA. This is one validated timing path only; it does not complete the input/timing matrix, establish reference-search completeness or justify a finesse cost/grade. Soft-drop plus horizontal fallback and lock-delay interactions remain open.


## 18. Soft drop, opposite-direction fallback and blocked grounded movement

The seed-A I/O/Z/I occupied-HOLD replay holds soft drop continuously across the initial I, empty-HOLD O replacement, O lock and occupied-HOLD restoration of I. The replacement I receives its first soft-drop step at tick 58 and reaches row 37 at tick 286 but is not yet grounded; it can descend once more, at the right wall.

On tick 286, releasing right falls back to the still-held left direction and starts a fresh DAS interval due at tick 326. The due repeat is blocked by the wall and the O stack. The scheduler consumes the repeat without moving the piece or consuming a lock-delay reset; grounded elapsed time reaches 28 ticks by the end of tick 326. Hard drop on tick 327 confirms the I locks at columns 6–9 on row 39.

This is one combined soft-drop/HOLD/blocked-fallback/lock-timing path under v0.1.0. It does not demonstrate a successful grounded reset, complete the key-transition or timing matrix, prove an optimal human sequence, or define a finesse cost. Bounded reference search and finesse grading remain blocked pending the full mechanics matrix, explicit cost model and search-completeness contract.




## 19. Grounded movement and the lock-reset cap

A hand-derived seed-A replay now soft-drops the initial I piece to grounded contact, then alternates successful horizontal movements while remaining supported by the floor. The first movement consumes reset 1; the fifteenth consumes reset 15. The sixteenth movement still changes the piece position, but the reset cap prevents it from restarting the timer, so grounded elapsed time advances to one tick. A hard drop then confirms the final four-cell placement.

This is replay-level integration evidence for the canonical movement/lock-delay interaction and the 15-reset limit. It is not a complete input/timing matrix, does not establish a reference path or finesse cost, and does not justify a finesse grade. The bounded reference search remains gated on broader mechanics parity, an explicit cost model and a search-completeness contract.


## 20. Grounded SRS rotation lock-reset unit coverage

Added a focused lock-delay integration test for a grounded T-piece clockwise SRS rotation on a flat floor. The initial orientation is grounded with 37 elapsed lock ticks and four resets used. The basic rotation candidate and first kick are blocked by the floor; kick index 2 succeeds while leaving the rotated piece grounded. The lock-aware action must therefore reset elapsed grounded time to zero and increment the reset count to five. The subsequent lock phase must preserve that zero elapsed value for the action tick.

This is deliberately a unit-level composition check of `rotatePiece`, `applyLockAwareAction` and `advanceLockPhase`; it is not yet a full replay fixture or proof of every grounded rotation/kick class. It does not establish a finesse cost, reference path or grade.


## 21. Grounded rotation lock-boundary coverage

Added three focused lock-delay tests around grounded SRS rotation outcomes:

- At the 15-reset cap, a successful grounded T rotation does not restart the timer; with 119 elapsed ticks, the following lock phase reaches 120 and locks.
- A T rotation from a single-cell ledge can leave the piece airborne. The grounded timer is suspended and the reset count is unchanged; the next lock phase keeps the timer inactive.
- A fully obstructed rotation returns no result. The failed action consumes no reset, and the grounded timer advances normally by one tick.

Together with section 20, these tests exercise successful grounded-to-grounded rotation below the cap, at the cap, grounded-to-airborne rotation, and failed rotation. They remain unit-level composition tests, not replay fixtures or a complete SRS transition/board matrix. No reference path, input-cost model or finesse grade is established.


## 22. Stack-obstructed SRS kick through the canonical replay executor

A replay integration test now executes the existing seed-A Z-piece placement path through `executeReplay`. The trace establishes the I and O stack, soft-drops the Z, then applies the clockwise 0>R rotation. The pre-rotation state is checked against the fixture; the rotation resolver confirms kick index 2; and the replay executor is checked against the post-rotation origin and orientation. The subsequent hard drop confirms the independently listed Z lock cells alongside the pre-existing stack.

This closes the gap between the earlier hand-derived placement fixture and the canonical replay executor for this specific non-zero-kick path. It is one SRS transition and one board arrangement only. It does not establish a complete rotation matrix, reference-optimal input sequence, input-cost model or finesse grade.


## 23. Same-tick opposite-direction event ordering

Added a paired canonical-replay test with the same initial inputs and the same two tick-10 events in opposite sequence order. Right is pressed first; left then takes priority while both directions remain held.

- **Release then re-press left:** releasing the active left direction first falls back to held right and starts a fresh DAS interval. Re-pressing left then takes priority, moves immediately and starts its own fresh deadline. At the checkpoint the piece is at x=2, left is active, both directions are held and the next repeat is tick 50. The tick-50 repeat moves left to x=1.
- **Re-press then release left:** the repeated key-down is a no-op because left is already held. Releasing left then falls back to right. At the checkpoint the piece remains at x=3, right is active, only right is held and the next repeat is tick 50. The tick-50 repeat moves right to x=4.

The paired test demonstrates that the canonical replay executor respects sequence order for same-tick opposite-direction events, including immediate movement, held-state resolution and subsequent DAS/ARR direction. It does not complete the full event-order/timing matrix, establish reference-search completeness, define an input cost or justify a finesse grade.


## 24. Same-tick soft-drop event ordering

Added a paired canonical-replay test for a soft-drop key-down and key-up on the same tick, with the two events in opposite sequence orders. When key-down precedes key-up, soft drop is released before the vertical-movement phase and no soft-drop step is scheduled; normal gravity continues accumulating. When key-up precedes key-down, the release is a no-op, soft drop remains held, and its first step occurs at tick 12. This verifies that the replay executor preserves same-tick sequence order for soft-drop held state and its derived deadline. It is one targeted event-order case, not completion of the broader input/timing matrix or approval for a finesse cost or grade.
