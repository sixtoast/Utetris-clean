import assert from "node:assert/strict";
import testCase from "node:test";

import { BOARD_HEIGHT, BOARD_WIDTH } from "../src/board.ts";
import { createCheeseGarbageField, createCheeseRaceGarbageField, pushCheeseGarbageRow, DEFAULT_CHEESE_GARBAGE_HEIGHT } from "../src/cheese-garbage.ts";
import { createPieceQueue } from "../src/queue.ts";
import type { SeedWordsHex } from "../src/randomiser.ts";

const seedA = ["12345678", "9abcdef0", "0f1e2d3c", "4b5a6978"] as unknown as SeedWordsHex;
const seedB = ["87654321", "0fedcba9", "c3d2e1f0", "8796a5b4"] as unknown as SeedWordsHex;

function rowStart(row: number): number {
  return row * BOARD_WIDTH;
}

testCase("default Cheese field contains ten bottom rows with one hole per row", () => {
  const field = createCheeseGarbageField(seedA);

  assert.equal(field.height, DEFAULT_CHEESE_GARBAGE_HEIGHT);
  assert.equal(field.holes.length, field.height);
  assert.equal(field.generatorVersion, "utetris.cheese-garbage-v1");

  for (let row = BOARD_HEIGHT - field.height; row < BOARD_HEIGHT; row += 1) {
    const start = rowStart(row);
    const emptyCells = Array.from(field.board.slice(start, start + BOARD_WIDTH))
      .filter((cell) => cell === 0).length;
    assert.equal(emptyCells, 1);
    assert.equal(
      field.garbageMask.slice(start, start + BOARD_WIDTH).filter((cell) => cell === 1).length,
      BOARD_WIDTH - 1,
    );
  }

  assert.equal(field.board.slice(0, rowStart(BOARD_HEIGHT - field.height)).every((cell) => cell === 0), true);
  assert.equal(
    field.garbageMask.slice(0, rowStart(BOARD_HEIGHT - field.height)).every((cell) => cell === 0),
    true,
  );
});

testCase("same seed and height reproduce identical holes, board and provenance", () => {
  const first = createCheeseGarbageField(seedA, 18);
  const retry = createCheeseGarbageField(seedA, 18);

  assert.deepEqual(first.holes, retry.holes);
  assert.deepEqual(first.board, retry.board);
  assert.deepEqual(first.garbageMask, retry.garbageMask);
});

testCase("different seeds produce different garbage layouts for the fixture seeds", () => {
  const first = createCheeseGarbageField(seedA, 18);
  const second = createCheeseGarbageField(seedB, 18);

  assert.notDeepEqual(first.holes, second.holes);
});

testCase("garbage generation does not change the seven-bag queue for a seed", () => {
  const before = createPieceQueue(seedA);
  createCheeseGarbageField(seedA, 18);
  const after = createPieceQueue(seedA);

  assert.deepEqual(after, before);
});

testCase("supports configurable heights from one through twenty", () => {
  for (const height of [1, 10, 18, 20]) {
    const field = createCheeseGarbageField(seedA, height);
    assert.equal(field.height, height);
    assert.equal(field.holes.length, height);
  }
});

testCase("rejects invalid heights", () => {
  for (const height of [0, -1, 21, 1.5, Number.NaN]) {
    assert.throws(() => createCheeseGarbageField(seedA, height), /Garbage height/);
  }
});

testCase("100L Cheese Race precomputes a deterministic 100-hole sequence but starts with a bounded field", () => {
  const first = createCheeseRaceGarbageField(seedA, 10);
  const retry = createCheeseRaceGarbageField(seedA, 10);
  assert.equal(first.target, 100);
  assert.equal(first.height, 10);
  assert.equal(first.holes.length, 100);
  assert.equal(first.generatorVersion, "utetris.cheese-garbage-queue-v1");
  assert.deepEqual(first.holes, retry.holes);
  assert.deepEqual(first.board, retry.board);
  assert.equal(first.board.reduce((sum, cell) => sum + cell, 0), 90);
});

testCase("pushing a Cheese garbage row shifts board and provenance together", () => {
  const board = new Uint8Array(BOARD_HEIGHT * BOARD_WIDTH);
  const mask = new Uint8Array(board.length);
  board[0] = 1;
  mask[0] = 1;
  const pushed = pushCheeseGarbageRow(board, mask, 4);
  assert.equal(pushed.board[0], 0);
  assert.equal(pushed.garbageMask[0], 0);
  const bottom = (BOARD_HEIGHT - 1) * BOARD_WIDTH;
  assert.equal(pushed.board[bottom + 4], 0);
  assert.equal(pushed.garbageMask[bottom + 4], 0);
  assert.equal(pushed.board.slice(bottom, bottom + BOARD_WIDTH).filter((cell) => cell === 1).length, 9);
  assert.equal(pushed.garbageMask.slice(bottom, bottom + BOARD_WIDTH).filter((cell) => cell === 1).length, 9);
  assert.equal(board[0], 1);
});
