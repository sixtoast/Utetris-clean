import assert from "node:assert/strict";
import test from "node:test";

import { advanceSimulationTick, createSimulation, getSimulationResult, type SimulationEvent } from "../../../packages/sim-core/src/simulation.ts";
import {
  advanceTickWithTerminalCutoff,
  controlTapReleaseTick,
  keyboardDownInput,
  keyboardUpInput,
  shouldIgnoreGameKeyboardTarget,
  shouldPreventDefaultKeyboardCode,
  stampPendingEvents,
} from "../src/input.ts";

test("maps every documented keyboard control to canonical simulation input", () => {
  assert.deepEqual(keyboardDownInput("ArrowLeft"), { type: "key_down", control: "left" });
  assert.deepEqual(keyboardDownInput("ArrowRight"), { type: "key_down", control: "right" });
  assert.deepEqual(keyboardDownInput("ArrowDown"), { type: "key_down", control: "soft_drop" });
  assert.deepEqual(keyboardDownInput("Space"), { type: "press", action: "hard_drop" });
  assert.deepEqual(keyboardDownInput("KeyC"), { type: "press", action: "hold" });
  assert.deepEqual(keyboardDownInput("ShiftLeft"), { type: "press", action: "hold" });
  assert.deepEqual(keyboardDownInput("ShiftRight"), { type: "press", action: "hold" });
  assert.deepEqual(keyboardDownInput("KeyZ"), { type: "press", action: "rotate_counter_clockwise" });
  assert.deepEqual(keyboardDownInput("KeyX"), { type: "press", action: "rotate_clockwise" });
  assert.deepEqual(keyboardDownInput("ArrowUp"), { type: "press", action: "rotate_clockwise" });
  assert.equal(keyboardDownInput("KeyA"), null);
});

test("only held controls generate key-up simulation inputs", () => {
  assert.deepEqual(keyboardUpInput("ArrowLeft"), { type: "key_up", control: "left" });
  assert.deepEqual(keyboardUpInput("ArrowRight"), { type: "key_up", control: "right" });
  assert.deepEqual(keyboardUpInput("ArrowDown"), { type: "key_up", control: "soft_drop" });
  assert.equal(keyboardUpInput("Space"), null);
  assert.equal(keyboardUpInput("KeyX"), null);
});

test("game keys suppress browser defaults without swallowing unrelated keys", () => {
  for (const code of ["ArrowLeft", "ArrowRight", "ArrowDown", "ArrowUp", "Space", "KeyZ", "KeyX", "KeyC", "Escape", "Enter", "ShiftLeft", "ShiftRight"]) {
    assert.equal(shouldPreventDefaultKeyboardCode(code), true, code);
  }
  assert.equal(shouldPreventDefaultKeyboardCode("KeyA"), false);
});

test("accessible control taps last one movement tick or one soft-drop interval", () => {
  assert.equal(controlTapReleaseTick(100, "left"), 101);
  assert.equal(controlTapReleaseTick(100, "right"), 101);
  assert.equal(controlTapReleaseTick(100, "soft_drop"), 113);
});


test("does not route editable-field keystrokes into gameplay", () => {
  assert.equal(shouldIgnoreGameKeyboardTarget({ tagName: "INPUT" }), true);
  assert.equal(shouldIgnoreGameKeyboardTarget({ tagName: "textarea" }), true);
  assert.equal(shouldIgnoreGameKeyboardTarget({ tagName: "SELECT" }), true);
  assert.equal(shouldIgnoreGameKeyboardTarget({ tagName: "DIV", isContentEditable: true }), true);
  assert.equal(shouldIgnoreGameKeyboardTarget({ tagName: "DIV" }), false);
  assert.equal(shouldIgnoreGameKeyboardTarget(null), false);
});



const replaySeed = ["12345678", "9abcdef0", "0badf00d", "c001d00d"] as const;

test("truncates same-tick events after a terminal hard drop", () => {
  let state = createSimulation(replaySeed);
  let reachedTerminal = false;
  while (state.status === "active" && state.elapsedTicks < 100) {
    const hardDrop: SimulationEvent = {
      tick: state.nextTick,
      seq: 0,
      type: "press",
      action: "hard_drop",
    };
    const candidate = advanceSimulationTick(state, [hardDrop]);
    if (candidate.status === "active") {
      state = candidate;
      continue;
    }

    const events: SimulationEvent[] = [
      hardDrop,
      { tick: state.nextTick, seq: 1, type: "key_up", control: "left" },
    ];
    const advanced = advanceTickWithTerminalCutoff(state, events);
    assert.equal(advanced.state.status, "failed");
    assert.ok(getSimulationResult(advanced.state)?.failureReason);
    assert.deepEqual(advanced.processedEvents, [hardDrop]);
    reachedTerminal = true;
    break;
  }
  assert.equal(reachedTerminal, true, "the deterministic hard-drop stream should top out");
});

test("preserves later same-tick key-up events after a non-terminal hard drop", () => {
  const state = createSimulation(replaySeed);
  const events: SimulationEvent[] = [
    { tick: 0, seq: 0, type: "press", action: "hard_drop" },
    { tick: 0, seq: 1, type: "key_up", control: "left" },
  ];

  const advanced = advanceTickWithTerminalCutoff(state, events);
  assert.equal(advanced.state.status, "active");
  assert.deepEqual(advanced.processedEvents, events);
  assert.equal(advanced.state.elapsedTicks, 1);
});

test("preserves later same-tick actions after a successful non-terminal hold", () => {
  const state = createSimulation(replaySeed);
  const events: SimulationEvent[] = [
    { tick: 0, seq: 0, type: "press", action: "hold" },
    { tick: 0, seq: 1, type: "press", action: "rotate_clockwise" },
  ];

  const advanced = advanceTickWithTerminalCutoff(state, events);
  assert.equal(advanced.state.status, "active");
  assert.deepEqual(advanced.processedEvents, events);
});


test("stamps replay sequence numbers in tick-processing order", () => {
  const tickZero = stampPendingEvents(0, [{ type: "key_down", control: "soft_drop" }], 0);
  const tickFive = stampPendingEvents(5, [{ type: "press", action: "hard_drop" }], tickZero.length);
  const tickThirteen = stampPendingEvents(13, [{ type: "key_up", control: "soft_drop" }], tickZero.length + tickFive.length);

  assert.deepEqual(
    [...tickZero, ...tickFive, ...tickThirteen].map((event) => [event.tick, event.seq]),
    [[0, 0], [5, 1], [13, 2]],
  );
});
