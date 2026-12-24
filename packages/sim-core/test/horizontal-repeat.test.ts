import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import {
  HORIZONTAL_ARR_TICKS,
  HORIZONTAL_DAS_TICKS,
  advanceHorizontalRepeat,
  applyHorizontalKeyEvent,
  createHorizontalRepeatState,
} from "../src/horizontal-repeat.ts";

type DasArrFixture = {
  timing: { das_ticks: number; arr_ticks: number };
};

type SameTickFixture = {
  cases: Array<{ case_id: string; expected: Record<string, unknown> }>;
};
const fixture = JSON.parse(
  readFileSync(new URL("../../../docs/fixtures/das-arr-sprint40-v0.1.json", import.meta.url), "utf8"),
) as DasArrFixture;
const sameTickFixture = JSON.parse(
  readFileSync(new URL("../../../docs/fixtures/same-tick-integration-sprint40-v0.1.json", import.meta.url), "utf8"),
) as SameTickFixture;

test("horizontal scheduler constants match the v0.1 fixture", () => {
  assert.equal(HORIZONTAL_DAS_TICKS, fixture.timing.das_ticks);
  assert.equal(HORIZONTAL_ARR_TICKS, fixture.timing.arr_ticks);
});

test("key-down moves immediately, then DAS and ARR repeat on exact ticks", () => {
  const initial = createHorizontalRepeatState();
  const down = applyHorizontalKeyEvent(initial, 0, "right", "key_down");
  assert.equal(down.immediateMoveDirection, "right");
  assert.deepEqual(down.state, {
    leftHeld: false,
    rightHeld: true,
    activeDirection: "right",
    nextRepeatTick: 40,
  });

  const beforeDas = advanceHorizontalRepeat(down.state, 39);
  assert.equal(beforeDas.moveDirection, null);
  assert.equal(beforeDas.repeatConsumed, false);

  const das = advanceHorizontalRepeat(beforeDas.state, 40);
  assert.equal(das.moveDirection, "right");
  assert.equal(das.repeatConsumed, true);
  assert.equal(das.state.nextRepeatTick, 48);

  const arr = advanceHorizontalRepeat(das.state, 48);
  assert.equal(arr.moveDirection, "right");
  assert.equal(arr.state.nextRepeatTick, 56);
});

test("key-up before the first DAS deadline cancels the repeat", () => {
  const down = applyHorizontalKeyEvent(createHorizontalRepeatState(), 0, "left", "key_down");
  const up = applyHorizontalKeyEvent(down.state, 39, "left", "key_up");
  assert.equal(up.immediateMoveDirection, null);
  assert.equal(up.state.activeDirection, null);
  assert.equal(up.state.nextRepeatTick, null);
  const due = advanceHorizontalRepeat(up.state, 40);
  assert.equal(due.moveDirection, null);
  assert.equal(due.repeatConsumed, false);
});

test("key-up on the DAS deadline is processed before and cancels the repeat", () => {
  const down = applyHorizontalKeyEvent(createHorizontalRepeatState(), 0, "right", "key_down");
  const up = applyHorizontalKeyEvent(down.state, 40, "right", "key_up");
  const phase = advanceHorizontalRepeat(up.state, 40);
  assert.equal(phase.moveDirection, null);
  assert.equal(phase.repeatConsumed, false);
});

test("most-recent direction wins and fallback starts a fresh DAS interval", () => {
  const left = applyHorizontalKeyEvent(createHorizontalRepeatState(), 0, "left", "key_down");
  const right = applyHorizontalKeyEvent(left.state, 10, "right", "key_down");
  assert.equal(right.immediateMoveDirection, "right");
  assert.equal(right.state.activeDirection, "right");
  assert.equal(right.state.nextRepeatTick, 50);

  const releaseRight = applyHorizontalKeyEvent(right.state, 20, "right", "key_up");
  assert.equal(releaseRight.immediateMoveDirection, null);
  assert.equal(releaseRight.state.activeDirection, "left");
  assert.equal(releaseRight.state.nextRepeatTick, 60);

  assert.equal(advanceHorizontalRepeat(releaseRight.state, 59).moveDirection, null);
  assert.equal(advanceHorizontalRepeat(releaseRight.state, 60).moveDirection, "left");
});

test("releasing an inactive held direction preserves the active schedule", () => {
  const left = applyHorizontalKeyEvent(createHorizontalRepeatState(), 0, "left", "key_down");
  const right = applyHorizontalKeyEvent(left.state, 10, "right", "key_down");
  const releaseLeft = applyHorizontalKeyEvent(right.state, 20, "left", "key_up");
  assert.equal(releaseLeft.state.activeDirection, "right");
  assert.equal(releaseLeft.state.nextRepeatTick, 50);
});

test("duplicate key-down and key-up for unheld controls are ignored", () => {
  const initial = createHorizontalRepeatState();
  const duplicateUp = applyHorizontalKeyEvent(initial, 0, "left", "key_up");
  assert.deepEqual(duplicateUp.state, initial);
  const down = applyHorizontalKeyEvent(initial, 0, "left", "key_down");
  const duplicateDown = applyHorizontalKeyEvent(down.state, 10, "left", "key_down");
  assert.equal(duplicateDown.immediateMoveDirection, null);
  assert.equal(duplicateDown.state.nextRepeatTick, 40);
});

test("a due repeat is consumed without movement after a hard-drop cutoff", () => {
  const down = applyHorizontalKeyEvent(createHorizontalRepeatState(), 0, "right", "key_down");
  const suppressed = advanceHorizontalRepeat(down.state, 40, { suppressMovement: true });
  assert.equal(suppressed.repeatConsumed, true);
  assert.equal(suppressed.moveDirection, null);
  assert.equal(suppressed.state.nextRepeatTick, 48);

  const next = advanceHorizontalRepeat(suppressed.state, 48);
  assert.equal(next.moveDirection, "right");
  assert.equal(next.state.nextRepeatTick, 56);
});

test("key-up cleanup after a hard-drop cutoff can start fallback DAS without moving", () => {
  const left = applyHorizontalKeyEvent(createHorizontalRepeatState(), 0, "left", "key_down");
  const right = applyHorizontalKeyEvent(left.state, 10, "right", "key_down");
  // The orchestrator ignores key-down/press events after hard drop, but still
  // applies key-up cleanup before the phase-2 scheduler is advanced.
  const releaseRight = applyHorizontalKeyEvent(right.state, 20, "right", "key_up");
  assert.equal(releaseRight.state.activeDirection, "left");
  assert.equal(releaseRight.state.nextRepeatTick, 60);
  const suppressed = advanceHorizontalRepeat(releaseRight.state, 20, { suppressMovement: true });
  assert.equal(suppressed.moveDirection, null);
  assert.equal(suppressed.repeatConsumed, false);
});

test("scheduler rejects skipped repeat deadlines and invalid state", () => {
  const down = applyHorizontalKeyEvent(createHorizontalRepeatState(), 0, "right", "key_down");
  assert.throws(() => advanceHorizontalRepeat(down.state, 41), /deadline was skipped/);
  assert.throws(
    () => applyHorizontalKeyEvent(down.state, 41, "left", "key_up"),
    /deadline was skipped/,
  );
  assert.throws(() => advanceHorizontalRepeat(down.state, -1), /non-negative integer/);
  assert.throws(() => advanceHorizontalRepeat({
    leftHeld: false,
    rightHeld: true,
    activeDirection: "left",
    nextRepeatTick: 40,
  }, 40), /must be held/);
});

test("runtime-invalid directions and key events are rejected", () => {
  const initial = createHorizontalRepeatState();
  assert.throws(
    () => applyHorizontalKeyEvent(initial, 0, "up" as unknown as "left", "key_down"),
    /direction must be left or right/,
  );
  assert.throws(
    () => applyHorizontalKeyEvent(initial, 0, "left", "press" as unknown as "key_down"),
    /event must be key_down or key_up/,
  );
});

test("held direction and its repeat deadline survive ordinary piece replacement", () => {
  const down = applyHorizontalKeyEvent(createHorizontalRepeatState(), 0, "left", "key_down");
  // A lock/spawn in phase 5 does not reset the horizontal scheduler.
  const nextPieceRepeat = advanceHorizontalRepeat(down.state, 40);
  assert.equal(nextPieceRepeat.moveDirection, "left");
  assert.equal(nextPieceRepeat.state.nextRepeatTick, 48);
});


test("hard-drop cutoff repeat consumption matches the same-tick golden fixture", () => {
  const scenario = sameTickFixture.cases.find(
    (item) => item.case_id === "hard-drop-cutoff-consumes-due-horizontal-repeat-without-moving",
  )!;
  const down = applyHorizontalKeyEvent(createHorizontalRepeatState(), 0, "right", "key_down");
  const dueState = { ...down.state, nextRepeatTick: 40 };
  const suppressed = advanceHorizontalRepeat(dueState, 40, { suppressMovement: true });
  assert.equal(scenario.expected.due_horizontal_repeat_consumed, suppressed.repeatConsumed);
  assert.equal(scenario.expected.horizontal_repeat_movement_applied, suppressed.moveDirection !== null);
  assert.equal(scenario.expected.next_horizontal_repeat_tick, suppressed.state.nextRepeatTick);
});


test("most-recent direction wins symmetrically when right is pressed before left", () => {
  const right = applyHorizontalKeyEvent(createHorizontalRepeatState(), 0, "right", "key_down");
  assert.equal(right.immediateMoveDirection, "right");
  assert.equal(right.state.nextRepeatTick, 40);

  const left = applyHorizontalKeyEvent(right.state, 10, "left", "key_down");
  assert.equal(left.immediateMoveDirection, "left");
  assert.equal(left.state.activeDirection, "left");
  assert.equal(left.state.nextRepeatTick, 50);

  // Releasing the now-inactive right key must not disturb left's fresh DAS.
  const releaseRight = applyHorizontalKeyEvent(left.state, 20, "right", "key_up");
  assert.equal(releaseRight.state.activeDirection, "left");
  assert.equal(releaseRight.state.nextRepeatTick, 50);
  assert.equal(advanceHorizontalRepeat(releaseRight.state, 49).moveDirection, null);
  assert.equal(advanceHorizontalRepeat(releaseRight.state, 50).moveDirection, "left");
});

test("same-tick release then re-press creates a new immediate move and DAS deadline", () => {
  const right = applyHorizontalKeyEvent(createHorizontalRepeatState(), 0, "right", "key_down");
  const release = applyHorizontalKeyEvent(right.state, 12, "right", "key_up");
  assert.equal(release.state.activeDirection, null);

  const repress = applyHorizontalKeyEvent(release.state, 12, "right", "key_down");
  assert.equal(repress.immediateMoveDirection, "right");
  assert.equal(repress.state.nextRepeatTick, 52);
  assert.equal(advanceHorizontalRepeat(repress.state, 51).moveDirection, null);
  assert.equal(advanceHorizontalRepeat(repress.state, 52).moveDirection, "right");
});
