# Placement opportunity evidence v0.3

**Status:** Implemented in simulation-core replay inspection and shown in Sprint/replay analysis; evidence only, not a placement grade or player-facing coaching diagnosis.

## Purpose

Compare each confirmed replay lock with the untimed geometric hard-drop outcomes available from the actual tick-start piece pose. For ordinary placements without same-tick HOLD, the inspector also evaluates the first preview piece on each candidate's resulting board.

Each next-piece continuation count is the number of distinct untimed hard-drop landing outcomes for that preview piece. The observed placement's count is reported alongside the minimum and maximum counts across the current-piece candidate set. These are descriptive measures of immediate geometric flexibility, not a quality ranking. The player-facing analysis samples at most 12 confirmed locks, spread across the replay, to bound the added search cost; it reports the sample size and does not imply that unshown locks were assessed.

## Reachability contract

The search uses canonical board collision, one-cell horizontal/downward movement, SRS rotation, hard drop, lock and line-clear primitives. The replay comparison starts from the recorded tick-start pose rather than assuming canonical spawn. Equivalent landing states are deduplicated by orientation and origin.

The method identifier is `untimed-input-reachability-v1`. It omits elapsed-time constraints, DAS/ARR scheduling, gravity timing, lock-delay expiry and exact per-tick event ordering. It is not proof that every candidate can be executed in a real-time run.

## Continuation interpretation

- The next-piece check uses only the first preview piece after the observed lock.
- It counts distinct untimed landing outcomes after each candidate board, including line-clear compaction.
- A larger count means more geometric outcomes exist for that one next piece; it does not mean the board is strategically better or more survivable.
- The calculation does not look beyond one preview piece, evaluate hold choices, score resulting positions, or model timed controls.
- Same-tick HOLD placements remain unassessed because their post-HOLD starting pose is not reconstructed for the current-piece comparison.

## Player-facing presentation

The replay analysis displays up to three examples from the bounded sample, including the observed piece, next preview piece, observed continuation count and the range across alternative current-piece placements. The explanation explicitly states that the method omits timed controls and that the count is not a strategic-quality or survivability judgement. HOLD replacements, unmatched placements and missing preview context remain unassessed.

## Guardrails

- Candidate and continuation metrics are descriptive, not a universal placement-quality score.
- Holes, height, bumpiness and continuation count must be interpreted alongside setups, line-clear opportunities, queue horizon and future survivability.
- No player weakness, skill grade or coaching recommendation may be inferred from this evidence alone.
- Missing or ambiguous evidence remains unassessed rather than being treated as a failed placement.

## Validation

Focused replay tests cover ordinary hard-drop comparison, presence of next-piece continuation evidence and explicit HOLD exclusion. CircleCI is authoritative; local execution is not claimed.
