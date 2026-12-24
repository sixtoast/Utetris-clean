import assert from "node:assert/strict";
import testCase from "node:test";

import { BOARD_HEIGHT, BOARD_WIDTH, createEmptyBoard } from "../src/board.ts";
import { clearFullLinesWithGarbage } from "../src/garbage-provenance.ts";

function rowStart(row: number): number {
  return row * BOARD_WIDTH;
}

function fillRow(board: Uint8Array, row: number, value = 1): void {
  board.fill(value, rowStart(row), rowStart(row) + BOARD_WIDTH);
}

testCase("player-built line clears do not count as removed garbage", () => {
  const board = createEmptyBoard();
  const garbage = new Uint8Array(board.length);
  fillRow(board, 39);

  const result = clearFullLinesWithGarbage(board, garbage);

  assert.equal(result.linesCleared, 1);
  assert.equal(result.garbageRowsCleared, 0);
  assert.equal(result.garbageCellsCleared, 0);
  assert.deepEqual(result.clearedRows, [39]);
});

testCase("a mixed row completed through a garbage hole counts as one garbage row", () => {
  const board = createEmptyBoard();
  const garbage = new Uint8Array(board.length);
  fillRow(board, 39);
  board[rowStart(39) + 4] = 0;
  garbage.fill(1, rowStart(39), rowStart(39) + BOARD_WIDTH);
  garbage[rowStart(39) + 4] = 0;
  board[rowStart(39) + 4] = 1; // Player's piece fills the original hole.

  const result = clearFullLinesWithGarbage(board, garbage);

  assert.equal(result.linesCleared, 1);
  assert.equal(result.garbageRowsCleared, 1);
  assert.equal(result.garbageCellsCleared, 9);
});

testCase("multiple simultaneous clears count each garbage-containing row once", () => {
  const board = createEmptyBoard();
  const garbage = new Uint8Array(board.length);
  fillRow(board, 38);
  fillRow(board, 39);
  garbage.fill(1, rowStart(38), rowStart(38) + BOARD_WIDTH);
  garbage.fill(1, rowStart(39), rowStart(39) + BOARD_WIDTH);

  const result = clearFullLinesWithGarbage(board, garbage);

  assert.equal(result.linesCleared, 2);
  assert.equal(result.garbageRowsCleared, 2);
  assert.equal(result.garbageCellsCleared, 20);
  assert.deepEqual(result.clearedRows, [39, 38]);
});

testCase("row compaction moves garbage provenance with the matching board cells", () => {
  const board = createEmptyBoard();
  const garbage = new Uint8Array(board.length);
  board[rowStart(38) + 2] = 1;
  garbage[rowStart(38) + 2] = 1;
  fillRow(board, 39);

  const result = clearFullLinesWithGarbage(board, garbage);

  assert.equal(result.board[rowStart(39) + 2], 1);
  assert.equal(result.garbageMask[rowStart(39) + 2], 1);
  assert.equal(result.board[rowStart(38) + 2], 0);
  assert.equal(result.garbageMask[rowStart(38) + 2], 0);
});

testCase("new top rows are empty in both board and garbage mask", () => {
  const board = createEmptyBoard();
  const garbage = new Uint8Array(board.length);
  fillRow(board, 0);
  garbage.fill(1, rowStart(0), rowStart(0) + BOARD_WIDTH);

  const result = clearFullLinesWithGarbage(board, garbage);

  assert.equal(result.board.slice(0, BOARD_WIDTH).every((cell) => cell === 0), true);
  assert.equal(result.garbageMask.slice(0, BOARD_WIDTH).every((cell) => cell === 0), true);
  assert.equal(result.garbageRowsCleared, 1);
});

testCase("rejects invalid masks and masks that mark empty cells as garbage", () => {
  const board = createEmptyBoard();
  const wrongLength = new Uint8Array(BOARD_HEIGHT * BOARD_WIDTH - 1);
  assert.throws(() => clearFullLinesWithGarbage(board, wrongLength), /10×40/);

  const invalidValue = new Uint8Array(board.length);
  invalidValue[0] = 2;
  assert.throws(() => clearFullLinesWithGarbage(board, invalidValue), /0 or 1/);

  const orphanedGarbage = new Uint8Array(board.length);
  orphanedGarbage[0] = 1;
  assert.throws(() => clearFullLinesWithGarbage(board, orphanedGarbage), /empty board cell/);
});

testCase("does not mutate the source board or source garbage mask", () => {
  const board = createEmptyBoard();
  const garbage = new Uint8Array(board.length);
  fillRow(board, 39);
  garbage.fill(1, rowStart(39), rowStart(39) + BOARD_WIDTH);
  const boardBefore = board.slice();
  const garbageBefore = garbage.slice();

  clearFullLinesWithGarbage(board, garbage);

  assert.deepEqual(board, boardBefore);
  assert.deepEqual(garbage, garbageBefore);
});
