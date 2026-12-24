import assert from "node:assert/strict";
import test from "node:test";

import { BOARD_HEIGHT, BOARD_WIDTH } from "../src/board.ts";
import { pieceCells } from "../src/pieces.ts";
import {
  advanceSimulationTick,
  createCheeseSimulation,
  createCheeseRaceSimulation,
  createSimulation,
  getSimulationResult,
  type SimulationState,
} from "../src/simulation.ts";
import type { SeedWordsHex } from "../src/randomiser.ts";

const seed = ["12345678", "9abcdef0", "0badf00d", "c001d00d"] as unknown as SeedWordsHex;

test("Cheese simulation starts on generated garbage while retaining the Sprint seven-bag queue", () => {
  const sprint = createSimulation(seed);
  const cheese = createCheeseSimulation(seed);

  assert.deepEqual(cheese.queue, sprint.queue);
  assert.deepEqual(cheese.activePiece, sprint.activePiece);
  assert.equal(cheese.garbageRowsTarget, 10);
  assert.equal(cheese.garbageRowsCleared, 0);
  assert.equal(cheese.garbageCellsCleared, 0);
  assert.equal(cheese.garbageGeneratorVersion, "utetris.cheese-garbage-v1");
  assert.equal(cheese.garbageMask?.length, BOARD_HEIGHT * BOARD_WIDTH);
  assert.equal(cheese.board.reduce((sum, cell) => sum + cell, 0), 90);
  assert.equal(getSimulationResult(cheese), null);
});

test("Cheese line clear counts only original garbage and completes at its garbage-row target", () => {
  const initial = createCheeseSimulation(seed, 1);
  const board = initial.board.slice();
  const garbageMask = initial.garbageMask!.slice();
  board.fill(0);
  garbageMask.fill(0);

  // The bottom row has six original garbage cells and four adjacent holes.
  // The horizontal I fills exactly those four holes.
  const rowStart = (BOARD_HEIGHT - 1) * BOARD_WIDTH;
  for (const x of [0, 1, 2, 7, 8, 9]) {
    board[rowStart + x] = 1;
    garbageMask[rowStart + x] = 1;
  }

  const prepared: SimulationState = {
    ...initial,
    board,
    garbageMask,
    activePiece: { type: "I", orientation: 0, x: 3, y: 38 },
  };
  assert.deepEqual(
    pieceCells(prepared.activePiece).map(({ x, y }) => [x, y]),
    [[3, 39], [4, 39], [5, 39], [6, 39]],
  );

  const next = advanceSimulationTick(prepared, [
    { tick: 0, seq: 1, type: "press", action: "hard_drop" },
  ]);

  assert.equal(next.status, "complete");
  assert.equal(next.linesCleared, 1);
  assert.equal(next.garbageRowsCleared, 1);
  assert.equal(next.garbageCellsCleared, 6);
  assert.equal(next.piecesLocked, 1);
  assert.equal(next.board.reduce((sum, cell) => sum + cell, 0), 0);
  assert.equal(next.garbageMask?.reduce((sum, cell) => sum + cell, 0), 0);
  assert.deepEqual(getSimulationResult(next), {
    status: "complete",
    elapsedTicks: 1,
    linesCleared: 1,
    piecesLocked: 1,
    failureReason: null,
    garbageRowsCleared: 1,
    garbageCellsCleared: 6,
  });
});

test("player-built line clears do not advance Cheese garbage progress", () => {
  const initial = createCheeseSimulation(seed, 1);
  const board = initial.board.slice();
  const garbageMask = initial.garbageMask!.slice();
  board.fill(0);
  garbageMask.fill(0);

  const rowStart = (BOARD_HEIGHT - 1) * BOARD_WIDTH;
  for (const x of [0, 1, 2, 7, 8, 9]) board[rowStart + x] = 1;

  const prepared: SimulationState = {
    ...initial,
    board,
    garbageMask,
    activePiece: { type: "I", orientation: 0, x: 3, y: 38 },
  };
  const next = advanceSimulationTick(prepared, [
    { tick: 0, seq: 1, type: "press", action: "hard_drop" },
  ]);

  assert.equal(next.status, "active");
  assert.equal(next.linesCleared, 1);
  assert.equal(next.garbageRowsCleared, 0);
  assert.equal(next.garbageCellsCleared, 0);
});

test("Cheese state copies garbage provenance without mutating the previous state", () => {
  const initial = createCheeseSimulation(seed, 2);
  const next = advanceSimulationTick(initial);
  assert.notEqual(next.garbageMask, initial.garbageMask);
  assert.deepEqual(initial.garbageMask, createCheeseSimulation(seed, 2).garbageMask);
});

test("100L Cheese Race feeds deterministic garbage after each original garbage row is cleared", () => {
  const initial = createCheeseRaceSimulation(seed, 1);
  const board = initial.board.slice();
  const garbageMask = initial.garbageMask!.slice();
  board.fill(0);
  garbageMask.fill(0);
  const rowStart = (BOARD_HEIGHT - 1) * BOARD_WIDTH;
  for (const x of [0, 1, 2, 7, 8, 9]) {
    board[rowStart + x] = 1;
    garbageMask[rowStart + x] = 1;
  }
  const prepared: SimulationState = {
    ...initial, board, garbageMask,
    activePiece: { type: "I", orientation: 0, x: 3, y: 38 },
  };
  const next = advanceSimulationTick(prepared, [
    { tick: 0, seq: 1, type: "press", action: "hard_drop" },
  ]);
  const bottom = (BOARD_HEIGHT - 1) * BOARD_WIDTH;
  const expectedHole = initial.garbageHoles![1];
  assert.equal(next.status, "active");
  assert.equal(next.garbageRowsTarget, 100);
  assert.equal(next.garbageRowsCleared, 1);
  assert.equal(next.garbageRowsGenerated, 2);
  assert.equal(next.board.slice(bottom, bottom + BOARD_WIDTH).filter((cell) => cell === 1).length, 9);
  assert.equal(next.board[bottom + expectedHole], 0);
  assert.equal(next.garbageMask?.slice(bottom, bottom + BOARD_WIDTH).filter((cell) => cell === 1).length, 9);
  assert.deepEqual(initial.board, createCheeseRaceSimulation(seed, 1).board);
});

test("100L multi-line garbage clears feed the same number of deterministic replacement rows", () => {
  const initial = createCheeseRaceSimulation(seed, 4);
  const board = initial.board.slice();
  const garbageMask = initial.garbageMask!.slice();
  board.fill(0);
  garbageMask.fill(0);
  for (let row = BOARD_HEIGHT - 4; row < BOARD_HEIGHT; row += 1) {
    const start = row * BOARD_WIDTH;
    for (let x = 0; x < BOARD_WIDTH; x += 1) {
      if (x === 5) continue;
      board[start + x] = 1;
      garbageMask[start + x] = 1;
    }
  }
  const prepared: SimulationState = {
    ...initial, board, garbageMask,
    activePiece: { type: "I", orientation: 1, x: 3, y: BOARD_HEIGHT - 4 },
  };
  const next = advanceSimulationTick(prepared, [
    { tick: 0, seq: 1, type: "press", action: "hard_drop" },
  ]);
  assert.equal(next.status, "active");
  assert.equal(next.garbageRowsCleared, 4);
  assert.equal(next.garbageRowsGenerated, 8);
  assert.equal(next.board.reduce((sum, cell) => sum + cell, 0), 36);
  assert.equal(next.garbageMask?.reduce((sum, cell) => sum + cell, 0), 36);
  const bottom = (BOARD_HEIGHT - 1) * BOARD_WIDTH;
  for (let row = 0; row < 4; row += 1) {
    const expectedHole = initial.garbageHoles![7 - row];
    const start = bottom - row * BOARD_WIDTH;
    assert.equal(next.board.slice(start, start + BOARD_WIDTH).filter((cell) => cell === 0).length, 1);
    assert.equal(next.board[start + expectedHole], 0);
  }
});

test("100L player-built clears do not advance progress or feed replacement garbage", () => {
  const initial = createCheeseRaceSimulation(seed, 1);
  const board = initial.board.slice();
  const garbageMask = initial.garbageMask!.slice();
  board.fill(0);
  garbageMask.fill(0);
  const rowStart = (BOARD_HEIGHT - 1) * BOARD_WIDTH;
  for (const x of [0, 1, 2, 7, 8, 9]) board[rowStart + x] = 1;
  const prepared: SimulationState = {
    ...initial, board, garbageMask,
    activePiece: { type: "I", orientation: 0, x: 3, y: 38 },
  };
  const next = advanceSimulationTick(prepared, [
    { tick: 0, seq: 1, type: "press", action: "hard_drop" },
  ]);
  assert.equal(next.status, "active");
  assert.equal(next.garbageRowsCleared, 0);
  assert.equal(next.garbageRowsGenerated, 1);
  assert.equal(next.board.reduce((sum, cell) => sum + cell, 0), 0);
  assert.equal(next.garbageMask?.reduce((sum, cell) => sum + cell, 0), 0);
});

test("100L garbage refill can cause hidden-row top-out after pushing the stack upwards", () => {
  const initial = createCheeseRaceSimulation(seed, 1);
  const board = initial.board.slice();
  const garbageMask = initial.garbageMask!.slice();
  board.fill(0);
  garbageMask.fill(0);
  board[19 * BOARD_WIDTH] = 1;
  const rowStart = (BOARD_HEIGHT - 1) * BOARD_WIDTH;
  for (const x of [0, 1, 2, 7, 8, 9]) {
    board[rowStart + x] = 1;
    garbageMask[rowStart + x] = 1;
  }
  const prepared: SimulationState = {
    ...initial, board, garbageMask,
    activePiece: { type: "I", orientation: 0, x: 3, y: 38 },
  };
  const next = advanceSimulationTick(prepared, [
    { tick: 0, seq: 1, type: "press", action: "hard_drop" },
  ]);
  assert.equal(next.status, "failed");
  assert.equal(next.failureReason, "hidden_row_topout");
  assert.equal(next.garbageRowsCleared, 1);
  assert.equal(next.garbageRowsGenerated, 2);
});

test("100L completes on the hundredth original garbage row without feeding beyond the target", () => {
  const initial = createCheeseRaceSimulation(seed, 4);
  const board = initial.board.slice();
  const garbageMask = initial.garbageMask!.slice();
  board.fill(0);
  garbageMask.fill(0);
  for (let row = BOARD_HEIGHT - 4; row < BOARD_HEIGHT; row += 1) {
    const start = row * BOARD_WIDTH;
    for (let x = 0; x < BOARD_WIDTH; x += 1) {
      if (x === 5) continue;
      board[start + x] = 1;
      garbageMask[start + x] = 1;
    }
  }
  const prepared: SimulationState = {
    ...initial, board, garbageMask,
    garbageRowsCleared: 96,
    garbageRowsGenerated: 100,
    activePiece: { type: "I", orientation: 1, x: 3, y: BOARD_HEIGHT - 4 },
  };
  const next = advanceSimulationTick(prepared, [
    { tick: 0, seq: 1, type: "press", action: "hard_drop" },
  ]);
  assert.equal(next.status, "complete");
  assert.equal(next.garbageRowsCleared, 100);
  assert.equal(next.garbageRowsGenerated, 100);
  assert.equal(next.board.reduce((sum, cell) => sum + cell, 0), 0);
  assert.equal(getSimulationResult(next)?.garbageRowsCleared, 100);
});
