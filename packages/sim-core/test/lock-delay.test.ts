import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { createEmptyBoard, movePiece } from "../src/board.ts";
import { rotatePiece } from "../src/rotation.ts";
import {
  advanceLockPhase,
  applyLockAwareAction,
  createLockDelayState,
  LOCK_DELAY_TICKS,
  MAX_LOCK_RESETS,
  type LockDelayState,
} from "../src/lock-delay.ts";
import type { PieceState } from "../src/pieces.ts";

type LockFixture = {
  timing: { lock_delay_ticks: number; max_resets_per_piece: number };
  cases: Array<{
    case_id: string;
    initial: { grounded: boolean; lock_elapsed_ticks: number | null; lock_resets_used: number };
    steps: Array<{
      action: string;
      ticks?: number;
      expected: {
        grounded: boolean;
        lock_elapsed_ticks: number | null;
        lock_resets_used: number;
        status: "active" | "locked";
      };
    }>;
  }>;
};

const fixture = JSON.parse(
  readFileSync(new URL("../../../docs/fixtures/lock-delay-sprint40-v0.1.json", import.meta.url), "utf8"),
) as LockFixture;

function boardWithSupport(cells: number[][]): Uint8Array {
  const board = createEmptyBoard();
  for (const [x, y] of cells) board[y * 10 + x] = 1;
  return board;
}

function assertMatches(state: LockDelayState, expected: LockFixture["cases"][number]["steps"][number]["expected"]) {
  assert.equal(state.grounded, expected.grounded);
  assert.equal(state.elapsedGroundedTicks, expected.lock_elapsed_ticks);
  assert.equal(state.resetsUsed, expected.lock_resets_used);
  assert.equal(state.status, expected.status);
}

test("lock constants match the versioned fixture", () => {
  assert.equal(LOCK_DELAY_TICKS, fixture.timing.lock_delay_ticks);
  assert.equal(MAX_LOCK_RESETS, fixture.timing.max_resets_per_piece);
});

test("first contact tick starts at zero and exactly 120 later grounded ticks lock", () => {
  const scenario = fixture.cases.find((item) => item.case_id === "initial-contact-and-expiry")!;
  const board = boardWithSupport(Array.from({ length: 10 }, (_, x) => [x, 39]));
  const piece: PieceState = { type: "I", orientation: 0, x: 3, y: 37 };
  let state = createLockDelayState({
    grounded: scenario.initial.grounded,
    elapsedGroundedTicks: scenario.initial.lock_elapsed_ticks,
    resetsUsed: scenario.initial.lock_resets_used,
  });

  state = advanceLockPhase(board, piece, state);
  assertMatches(state, scenario.steps[0].expected);
  for (let i = 0; i < scenario.steps[1].ticks!; i += 1) state = advanceLockPhase(board, piece, state);
  assertMatches(state, scenario.steps[1].expected);
  for (let i = 0; i < scenario.steps[2].ticks!; i += 1) state = advanceLockPhase(board, piece, state);
  assertMatches(state, scenario.steps[2].expected);
});

test("fifteen grounded-to-grounded moves reset; the sixteenth does not", () => {
  const scenario = fixture.cases.find((item) => item.case_id === "fifteenth-reset-allowed-sixteenth-does-not")!;
  const board = boardWithSupport(Array.from({ length: 10 }, (_, x) => [x, 39]));
  let piece: PieceState = { type: "I", orientation: 0, x: 3, y: 37 };
  let state = createLockDelayState({
    grounded: scenario.initial.grounded,
    elapsedGroundedTicks: scenario.initial.lock_elapsed_ticks,
    resetsUsed: scenario.initial.lock_resets_used,
  });

  for (const step of scenario.steps) {
    if (step.action === "wait_grounded_ticks") {
      for (let i = 0; i < step.ticks!; i += 1) state = advanceLockPhase(board, piece, state);
    } else if (step.action === "successful_grounded_move") {
      const moved = movePiece(board, piece, piece.x === 3 ? 1 : -1, 0);
      assert.ok(moved);
      state = applyLockAwareAction(board, piece, moved, state);
      piece = moved;
      state = advanceLockPhase(board, piece, state);
    } else {
      assert.fail(`Unexpected fixture action: ${step.action}`);
    }
    assertMatches(state, step.expected);
  }
});

test("failed grounded movement does not reset and the due timer expires", () => {
  const scenario = fixture.cases.find((item) => item.case_id === "failed-grounded-action-does-not-reset")!;
  const board = boardWithSupport(Array.from({ length: 10 }, (_, x) => [x, 39]));
  const piece: PieceState = { type: "I", orientation: 0, x: 0, y: 37 };
  let state = createLockDelayState({
    grounded: scenario.initial.grounded,
    elapsedGroundedTicks: scenario.initial.lock_elapsed_ticks,
    resetsUsed: scenario.initial.lock_resets_used,
  });
  const failed = movePiece(board, piece, -1, 0);
  assert.equal(failed, null);
  state = applyLockAwareAction(board, piece, failed, state);
  state = advanceLockPhase(board, piece, state);
  assertMatches(state, scenario.steps[0].expected);
});

test("moving off a ledge suspends the timer and re-grounding starts a fresh interval", () => {
  const scenario = fixture.cases.find((item) => item.case_id === "ledge-departure-and-regrounding")!;
  const board = boardWithSupport([[3, 39]]);
  let piece: PieceState = { type: "I", orientation: 0, x: 3, y: 37 };
  let state = createLockDelayState({
    grounded: scenario.initial.grounded,
    elapsedGroundedTicks: scenario.initial.lock_elapsed_ticks,
    resetsUsed: scenario.initial.lock_resets_used,
  });

  const movedOff = movePiece(board, piece, 1, 0);
  assert.ok(movedOff);
  state = applyLockAwareAction(board, piece, movedOff, state);
  piece = movedOff;
  state = advanceLockPhase(board, piece, state);
  assertMatches(state, scenario.steps[0].expected);

  for (let i = 0; i < scenario.steps[1].ticks!; i += 1) state = advanceLockPhase(board, piece, state);
  assertMatches(state, scenario.steps[1].expected);

  piece = { ...piece, y: 38 };
  state = advanceLockPhase(board, piece, state);
  assertMatches(state, scenario.steps[2].expected);

  for (let i = 0; i < scenario.steps[3].ticks!; i += 1) state = advanceLockPhase(board, piece, state);
  assertMatches(state, scenario.steps[3].expected);
});

test("invalid lock states are rejected", () => {
  assert.throws(() => createLockDelayState({ grounded: true, elapsedGroundedTicks: null }));
  assert.throws(() => createLockDelayState({ grounded: false, elapsedGroundedTicks: 1 }));
  assert.throws(() => createLockDelayState({ resetsUsed: 16 }));
});

test("no-op actions do not consume a grounded lock reset", () => {
  const board = boardWithSupport(Array.from({ length: 10 }, (_, x) => [x, 39]));
  const piece: PieceState = { type: "O", orientation: 0, x: 4, y: 37 };
  const initial = createLockDelayState({ grounded: true, elapsedGroundedTicks: 10, resetsUsed: 2 });
  const afterNoOp = applyLockAwareAction(board, piece, piece, initial);
  assert.equal(afterNoOp.resetsUsed, 2);
  assert.equal(afterNoOp.elapsedGroundedTicks, 10);
  const advanced = advanceLockPhase(board, piece, afterNoOp);
  assert.equal(advanced.resetsUsed, 2);
  assert.equal(advanced.elapsedGroundedTicks, 11);
});


test("successful grounded SRS rotation consumes one lock reset", () => {
  const board = boardWithSupport(Array.from({ length: 10 }, (_, x) => [x, 39]));
  const piece: PieceState = { type: "T", orientation: 0, x: 3, y: 37 };
  const initial = createLockDelayState({ grounded: true, elapsedGroundedTicks: 37, resetsUsed: 4 });
  const rotation = rotatePiece(board, piece, "cw");

  assert.ok(rotation);
  assert.equal(rotation.kickIndex, 2);
  assert.deepEqual(rotation.state, { type: "T", orientation: 1, x: 2, y: 36 });

  const afterRotation = applyLockAwareAction(board, piece, rotation.state, initial);
  assert.equal(afterRotation.grounded, true);
  assert.equal(afterRotation.elapsedGroundedTicks, 0);
  assert.equal(afterRotation.resetsUsed, 5);

  const afterLockPhase = advanceLockPhase(board, rotation.state, afterRotation);
  assert.equal(afterLockPhase.grounded, true);
  assert.equal(afterLockPhase.elapsedGroundedTicks, 0);
  assert.equal(afterLockPhase.resetsUsed, 5);
});


test("grounded rotation at the reset cap does not extend the lock timer", () => {
  const board = boardWithSupport(Array.from({ length: 10 }, (_, x) => [x, 39]));
  const piece: PieceState = { type: "T", orientation: 0, x: 3, y: 37 };
  const initial = createLockDelayState({ grounded: true, elapsedGroundedTicks: 119, resetsUsed: MAX_LOCK_RESETS });
  const rotation = rotatePiece(board, piece, "cw");

  assert.ok(rotation);
  assert.equal(rotation.kickIndex, 2);
  const afterAction = applyLockAwareAction(board, piece, rotation.state, initial);
  assert.equal(afterAction.resetsUsed, MAX_LOCK_RESETS);
  const afterLockPhase = advanceLockPhase(board, rotation.state, afterAction);
  assert.equal(afterLockPhase.elapsedGroundedTicks, LOCK_DELAY_TICKS);
  assert.equal(afterLockPhase.status, "locked");
});

test("grounded rotation that leaves a ledge suspends lock timing without using a reset", () => {
  const board = boardWithSupport([[0, 32]]);
  const piece: PieceState = { type: "T", orientation: 0, x: 0, y: 30 };
  const initial = createLockDelayState({ grounded: true, elapsedGroundedTicks: 37, resetsUsed: 4 });
  const rotation = rotatePiece(board, piece, "cw");

  assert.ok(rotation);
  assert.equal(rotation.kickIndex, 0);
  const afterRotation = applyLockAwareAction(board, piece, rotation.state, initial);
  assert.equal(afterRotation.grounded, false);
  assert.equal(afterRotation.elapsedGroundedTicks, null);
  assert.equal(afterRotation.resetsUsed, 4);
  const afterLockPhase = advanceLockPhase(board, rotation.state, afterRotation);
  assert.equal(afterLockPhase.grounded, false);
  assert.equal(afterLockPhase.elapsedGroundedTicks, null);
  assert.equal(afterLockPhase.resetsUsed, 4);
});

test("failed grounded rotation does not consume a reset", () => {
  const board = createEmptyBoard();
  const piece: PieceState = { type: "T", orientation: 0, x: 3, y: 37 };
  const occupied = [
    ...Array.from({ length: 40 }, (_, y) =>
      Array.from({ length: 10 }, (_, x) => [x, y] as [number, number]),
    ).flat(),
  ];
  const activeCells = new Set([[4, 37], [3, 38], [4, 38], [5, 38]].map(([x, y]) => y * 10 + x));
  for (const [x, y] of occupied) {
    if (!activeCells.has(y * 10 + x)) board[y * 10 + x] = 1;
  }

  const initial = createLockDelayState({ grounded: true, elapsedGroundedTicks: 37, resetsUsed: 4 });
  const rotation = rotatePiece(board, piece, "cw");
  assert.equal(rotation, null);
  const afterRotation = applyLockAwareAction(board, piece, null, initial);
  assert.equal(afterRotation.resetsUsed, 4);
  assert.equal(afterRotation.elapsedGroundedTicks, 37);
  const afterLockPhase = advanceLockPhase(board, piece, afterRotation);
  assert.equal(afterLockPhase.resetsUsed, 4);
  assert.equal(afterLockPhase.elapsedGroundedTicks, 38);
});
