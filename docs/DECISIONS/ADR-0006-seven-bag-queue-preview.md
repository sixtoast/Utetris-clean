# ADR-0006 — Seven-bag queue and five-piece preview semantics

- **Status:** Proposed for review
- **Date:** 2026-12-20
- **Decision owners:** UTetris project owner
- **Related:** ADR-0004, `utetris.sprint40@0.1.0`, `xoshiro128ss-fy-v1`

## Context

The v0.1 ruleset requires a seven-bag randomiser and five upcoming preview pieces. Its earlier sentence said a new bag is generated only after all seven pieces from the previous bag have been dealt, without defining whether “dealt” meant appended to the queue or spawned as active. If it meant spawned, the preview could shrink below five at a bag boundary. A queue implementation must not make preview length depend on bag boundaries or alter deterministic PRNG consumption.

## Decision

Interpret **dealing a bag** as appending all seven shuffled pieces from that bag, in order, to the run's pending queue. Interpret **consuming a piece** as removing the queue head to become the active piece.

1. At run initialisation, create the seeded PRNG, generate one complete seven-piece bag, and append it to the pending queue.
2. Spawn the active piece by consuming the queue head.
3. Maintain **at least five pending pieces** beyond the active piece. Whenever fewer than five pending pieces remain, generate the next complete bag from the current PRNG state and append all seven pieces to the tail. The queue may therefore contain more than five pieces; the UI displays the first five as previews. Repeat only if needed to restore the minimum.
4. A new bag may therefore be generated while pieces from the preceding bag remain unconsumed. It is generated only after all seven pieces of the preceding bag have been appended to the queue; no piece from the later bag may be consumed before all earlier queued pieces.
5. Bag generation advances the PRNG only through the existing versioned Fisher–Yates algorithm. Preview rendering and reading the preview do not advance PRNG state or mutate the queue.
6. The active piece is not counted among the five previews. Empty-hold consumes the queue head and immediately replenishes previews under the same rule. Occupied-hold swaps without consuming the queue. It does not trigger refill; the active-run queue invariant already guarantees at least five pending pieces.
7. Queue state must be serialisable for deterministic replay: preserve the ordered pending pieces and the four-word PRNG state after the last generated bag. Do not regenerate bags from the original seed at arbitrary points in a run.

## Consequences

- The UI always displays five upcoming pieces while the run is active, including across bag boundaries; the internal pending queue may contain more than five because bags are appended whole.
- Piece order is exactly the concatenation of complete seeded bags; pre-generating a bag for preview does not reorder pieces or change the PRNG output stream.
- The implementation must distinguish pending pieces from the active piece and from generated-but-not-yet-consumed bag boundaries.
- The existing randomiser vectors remain authoritative for each bag. Queue fixtures must additionally test initial fill, crossing a bag boundary, refill after normal spawn, refill after empty hold, no refill after occupied hold, and save/restore of PRNG plus queue state.
- This is a clarification of queue lifecycle, not a change to the PRNG, shuffle algorithm, piece order, or gameplay timing constants. It does not certify external Guideline compatibility.

## Alternatives considered

- **Generate the next bag only after the prior bag's last piece becomes active:** rejected because the five-piece preview would temporarily contain fewer than five pieces.
- **Allow a partial preview near bag boundaries:** rejected because it contradicts the explicit five-preview requirement and creates avoidable UI state.
- **Generate arbitrary individual pieces to fill the preview:** rejected because it breaks the seven-bag invariant.

## Implementation gate

Implement a pure, serialisable queue owner with explicit PRNG snapshot/restore semantics. Add deterministic golden queue fixtures and tests before connecting it to hold and the canonical tick loop. The ADR remains proposed until reviewed; the ruleset wording below records the selected interpretation for implementation planning.
