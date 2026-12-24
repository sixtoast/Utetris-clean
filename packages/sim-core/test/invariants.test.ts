import assert from "node:assert/strict";
import test from "node:test";

import {
  advanceSimulationTick,
  createSimulation,
  type SimulationEvent,
  type SimulationState,
} from "../src/simulation.ts";
import { collides } from "../src/board.ts";
import { pieceCells } from "../src/pieces.ts";

type Control = "left" | "right" | "soft_drop";

function makeActionStream(seed: number, tickCount: number): SimulationEvent[] {
  let randomState = (0x9e3779b9 ^ seed) >>> 0;
  let sequence = 0;
  const held = new Set<Control>();
  const events: SimulationEvent[] = [];
  const next = () => {
    randomState = (Math.imul(randomState, 1664525) + 1013904223) >>> 0;
    return randomState;
  };
  const press = (tick: number, action: "hard_drop" | "hold" | "rotate_clockwise" | "rotate_counter_clockwise") => {
    events.push({ tick, seq: ++sequence, type: "press", action });
  };
  const toggle = (tick: number, control: Control) => {
    if (held.has(control)) {
      held.delete(control);
      events.push({ tick, seq: ++sequence, type: "key_up", control });
    } else {
      held.add(control);
      events.push({ tick, seq: ++sequence, type: "key_down", control });
    }
  };

  for (let tick = 0; tick < tickCount; tick += 1) {
    const choice = next() % 10;
    const terminalAction = choice === 0 || choice === 1;
    switch (choice) {
      case 0: press(tick, "hard_drop"); break;
      case 1: press(tick, "hold"); break;
      case 2: press(tick, "rotate_clockwise"); break;
      case 3: press(tick, "rotate_counter_clockwise"); break;
      case 4: toggle(tick, "left"); break;
      case 5: toggle(tick, "right"); break;
      case 6: toggle(tick, "soft_drop"); break;
      case 7: break;
      case 8: toggle(tick, "left"); break;
      case 9: toggle(tick, "right"); break;
    }

    // Add a second ordered input only after non-terminal-prone input. This
    // exercises same-tick ordering without placing events after a terminal state.
    if (!terminalAction && next() % 9 === 0) {
      const control = (["left", "right", "soft_drop"] as const)[next() % 3];
      toggle(tick, control);
    }
  }

  return events;
}

function assertSimulationInvariants(state: SimulationState): void {
  assert.equal(state.board.length, 400);
  for (const cell of state.board) assert.ok(cell === 0 || cell === 1);

  assert.ok(state.queue.pending.length >= 5);
  assert.equal(state.elapsedTicks, state.nextTick);
  assert.ok(Number.isSafeInteger(state.elapsedTicks));
  assert.ok(state.elapsedTicks >= 0);
  assert.ok(state.piecesLocked <= state.elapsedTicks);
  assert.ok(state.linesCleared >= 0 && state.linesCleared <= 43);
  assert.ok(state.linesCleared <= state.piecesLocked * 4);
  assert.ok(state.lockDelay.resetsUsed >= 0 && state.lockDelay.resetsUsed <= 15);
  assert.ok(
    state.dropTiming.normalGravityElapsedTicks >= 0 &&
    state.dropTiming.normalGravityElapsedTicks < 240,
  );

  if (state.horizontal.nextRepeatTick !== null) {
    assert.ok(Number.isSafeInteger(state.horizontal.nextRepeatTick));
  }
  if (state.dropTiming.softDropNextTick !== null) {
    assert.ok(Number.isSafeInteger(state.dropTiming.softDropNextTick));
  }

  if (state.status === "active") {
    assert.equal(state.failureReason, null);
    assert.equal(collides(state.board, state.activePiece), false);
    for (const { x, y } of pieceCells(state.activePiece)) {
      assert.ok(x >= 0 && x < 10);
      assert.ok(y >= 0 && y < 40);
    }
  } else if (state.status === "complete") {
    assert.ok(state.linesCleared >= 40 && state.linesCleared <= 43);
    assert.equal(state.failureReason, null);
  } else {
    assert.equal(state.status, "failed");
    assert.notEqual(state.failureReason, null);
  }
}

function runActionStream(
  seed: readonly [string, string, string, string],
  events: SimulationEvent[],
  tickCount: number,
): SimulationState {
  let state = createSimulation(seed);
  let eventIndex = 0;

  while (state.nextTick < tickCount && state.status === "active") {
    const batch: SimulationEvent[] = [];
    while (events[eventIndex]?.tick === state.nextTick) {
      batch.push(events[eventIndex]);
      eventIndex += 1;
    }
    state = advanceSimulationTick(state, batch);
    assertSimulationInvariants(state);
  }

  return state;
}

test("seeded action streams preserve simulation invariants and replay deterministically", () => {
  const tickCount = 480;

  for (let run = 0; run < 20; run += 1) {
    const seed = [
      ((0x12345678 + run) >>> 0).toString(16).padStart(8, "0"),
      ((0x9abcdef0 + run * 17) >>> 0).toString(16).padStart(8, "0"),
      ((0x0badf00d ^ (run * 101)) >>> 0).toString(16).padStart(8, "0"),
      ((0xc001d00d + run * 313) >>> 0).toString(16).padStart(8, "0"),
    ] as const;
    const events = makeActionStream(Number.parseInt(seed[0], 16), tickCount);

    const first = runActionStream(seed, events, tickCount);
    const second = runActionStream(seed, events, tickCount);

    assert.deepEqual(second, first, `run ${run} diverged for an identical seed and event stream`);
  }
});
