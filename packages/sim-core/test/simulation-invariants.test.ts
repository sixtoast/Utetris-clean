import assert from "node:assert/strict";
import test from "node:test";

import { collides } from "../src/board.ts";
import { pieceCells } from "../src/pieces.ts";
import { PIECES, type SeedWordsHex } from "../src/randomiser.ts";
import { advanceSimulationTick, createSimulation, type SimulationEvent, type SimulationState } from "../src/simulation.ts";

function makeSeed(index: number): SeedWordsHex {
  const word = (value: number) => (value >>> 0).toString(16).padStart(8, "0");
  return [
    word(index ^ 0x12345678),
    word(index ^ 0x9abcdef0),
    word(index ^ 0x0badf00d),
    word(index ^ 0xc001d00d),
  ];
}

function makeRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return state >>> 0;
  };
}

function assertActiveStateInvariants(state: SimulationState, label: string): void {
  assert.equal(state.nextTick, state.elapsedTicks, `${label}: tick counters stay aligned`);
  assert.ok(Number.isSafeInteger(state.elapsedTicks) && state.elapsedTicks >= 0, `${label}: elapsed ticks are valid`);
  assert.ok(Number.isSafeInteger(state.linesCleared) && state.linesCleared >= 0, `${label}: line count is non-negative`);
  assert.ok(Number.isSafeInteger(state.piecesLocked) && state.piecesLocked >= 0, `${label}: lock count is non-negative`);

  assert.ok(state.board instanceof Uint8Array, `${label}: board is a Uint8Array`);
  assert.equal(state.board.length, 400, `${label}: board has exactly 400 cells`);
  for (const cell of state.board) {
    assert.ok(cell === 0 || cell === 1, `${label}: board cells are binary`);
  }

  const activeCells = pieceCells(state.activePiece);
  assert.equal(activeCells.length, 4, `${label}: active piece has four minos`);
  assert.equal(
    new Set(activeCells.map(({ x, y }) => `${x},${y}`)).size,
    4,
    `${label}: active piece minos are unique`,
  );
  assert.equal(collides(state.board, state.activePiece), false, `${label}: active piece is in bounds and does not overlap the stack`);

  assert.ok(state.queue.pending.length >= 5, `${label}: at least five previews remain`);
  assert.ok(state.queue.pending.every((piece) => (PIECES as readonly string[]).includes(piece)), `${label}: queue contains only valid pieces`);
  assert.ok(
    state.queue.randomState.some((word) => word !== "00000000"),
    `${label}: queue PRNG state is not all zero`,
  );
  assert.ok(PIECES.includes(state.activePiece.type), `${label}: active piece type is valid`);
  assert.ok(state.heldPiece === null || PIECES.includes(state.heldPiece), `${label}: held piece type is valid`);
}

function makeEvent(tick: number, choice: number): SimulationEvent | null {
  switch (choice % 12) {
    case 0: return { tick, seq: 0, type: "key_down", control: "left" };
    case 1: return { tick, seq: 0, type: "key_up", control: "left" };
    case 2: return { tick, seq: 0, type: "key_down", control: "right" };
    case 3: return { tick, seq: 0, type: "key_up", control: "right" };
    case 4: return { tick, seq: 0, type: "key_down", control: "soft_drop" };
    case 5: return { tick, seq: 0, type: "key_up", control: "soft_drop" };
    case 6: return { tick, seq: 0, type: "press", action: "rotate_clockwise" };
    case 7: return { tick, seq: 0, type: "press", action: "rotate_counter_clockwise" };
    case 8: return { tick, seq: 0, type: "press", action: "hold" };
    case 9: return { tick, seq: 0, type: "press", action: "hard_drop" };
    default: return null;
  }
}

test("seeded action streams preserve simulation invariants and deterministic state", () => {
  const runCount = 32;
  const maxTicksPerRun = 1_000;

  for (let run = 1; run <= runCount; run += 1) {
    const seed = makeSeed(run);
    const random = makeRandom(0x6d2b79f5 ^ run);
    let first = createSimulation(seed);
    let second = createSimulation(seed);

    assertActiveStateInvariants(first, `run ${run}, initial`);
    assert.deepEqual(first, second, `run ${run}: initial state is deterministic`);

    for (let tick = 0; tick < maxTicksPerRun && first.status === "active"; tick += 1) {
      const event = makeEvent(tick, random());
      const events = event ? [event] : [];

      first = advanceSimulationTick(first, events);
      second = advanceSimulationTick(second, events);

      assert.deepEqual(first, second, `run ${run}, tick ${tick}: identical input has identical state`);
      assert.equal(first.nextTick, tick + 1, `run ${run}, tick ${tick}: exactly one tick advanced`);
      assert.equal(first.elapsedTicks, tick + 1, `run ${run}, tick ${tick}: elapsed tick count is exact`);

      if (first.status === "active") {
        assertActiveStateInvariants(first, `run ${run}, tick ${tick}`);
      } else {
        assert.ok(first.status === "complete" || first.status === "failed");
        assert.ok(first.failureReason === null || first.status === "failed");
        assert.equal(first.elapsedTicks, first.nextTick);
      }
    }
  }
});
