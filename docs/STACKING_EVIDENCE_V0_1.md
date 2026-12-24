# Replay-derived stacking observations v0.2

**Status:** Implemented in the simulation package; not yet a player-facing assessment or skill grade.

## Purpose

Provide transparent, deterministic board-shape observations from canonical replay playback. For each confirmed lock, the inspector records the board geometry and the simulation state plus inputs at the start of the tick in which the lock occurs.

## Measurements and decision context

For each confirmed piece lock, the inspector captures before/after column heights, aggregate height, maximum height, holes and surface bumpiness. It also records the active piece type/orientation and origin at tick start, the five upcoming preview pieces, the held piece, and every canonical input processed on that tick in sequence order.

This context is deliberately labelled tick-start state. A same-tick HOLD, rotation, movement or hard drop can change the piece state before lock; the recorded ordered inputs are retained so later analysis can reconstruct those transitions. The tick-start pose must not be mistaken for the final landing pose.

## Placement opportunity comparison

Replay placement comparison now evaluates the exact locked pose against untimed geometric hard-drop outcomes reachable from the tick-start pose on the pre-lock board. A match means only that the pose belongs to this candidate set under one-cell movement and SRS rotation. It does not establish timed-control reachability, optimality or strategic quality. Placements involving HOLD in the same tick are explicitly not assessed yet because their post-HOLD starting pose is not currently reconstructed for this comparison.

## Interpretation limits

- These are observations, not a composite score, placement grade or diagnosis.
- A hole, high stack or uneven surface is not automatically a mistake; setups and deliberate dependencies can temporarily worsen these measures.
- A line clear changes board geometry through row compaction. Such observations are retained, but geometryComparable is false so the before/after delta is not presented as an isolated placement effect.
- Recording preview and same-tick inputs is not yet queue-awareness assessment. The system does not yet score resulting board states, estimate future survivability or assess strategic quality.
- The focused hole-avoidance UI reports accumulated changes only for eligible non-line-clearing placements.
- No skill profile, recommendation or adaptive learning decision should consume these observations as a judgement until timed opportunity, future-state evaluation and suitable sample/confidence rules are implemented.

## Validation

Focused tests cover known board geometry, empty and malformed boards, a confirmed replay lock with independently checked tick-start preview/hold/input context, and a replay with no lock. CircleCI remains the authoritative validation; local execution is not claimed.