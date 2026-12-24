import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { createEmptyBoard, BOARD_WIDTH } from "../src/board.ts";
import { resolveLockAndClear } from "../src/line-clear.ts";
import type { PieceState } from "../src/pieces.ts";

type LineClearFixture = {
  cases: Array<{
    case_id: string;
    locked_cells_before: number[][];
    piece_cells_to_lock: number[][];
    cumulative_lines_before: number;
    expected_cleared_rows: number[];
    cumulative_lines_after: number;
    expected_actual_lines_cleared: number;
    expected_status: "continue" | "complete";
    expected_remaining_cells_after_clear: number[][];
  }>;
};

const fixture = JSON.parse(
  readFileSync(new URL("../../../docs/fixtures/line-clear-sprint40-v0.1.json", import.meta.url), "utf8"),
) as LineClearFixture;

function boardFromCells(cells: number[][]): Uint8Array {
  const board = createEmptyBoard();
  for (const [x, y] of cells) board[y * BOARD_WIDTH + x] = 1;
  return board;
}

function cellsFromBoard(board: Uint8Array): number[][] {
  const cells: number[][] = [];
  for (let y = 0; y < 40; y += 1) {
    for (let x = 0; x < BOARD_WIDTH; x += 1) {
      if (board[y * BOARD_WIDTH + x] === 1) cells.push([x, y]);
    }
  }
  return cells;
}

for (const scenario of fixture.cases) {
  test(`line clear: ${scenario.case_id}`, () => {
    const board = boardFromCells(scenario.locked_cells_before);
    const piece: PieceState = { type: "I", orientation: 1, x: 7, y: 36 };
    assert.deepEqual(
      cellsFromBoard(new Uint8Array(scenario.piece_cells_to_lock.reduce((flat, [x, y]) => {
        flat[y * BOARD_WIDTH + x] = 1;
        return flat;
      }, Array.from(board)))),
      [...scenario.locked_cells_before, ...scenario.piece_cells_to_lock].sort((a, b) => a[1] - b[1] || a[0] - b[0]),
    );

    const result = resolveLockAndClear(board, piece, scenario.cumulative_lines_before);
    assert.deepEqual(result.clearedRows, scenario.expected_cleared_rows);
    assert.equal(result.linesCleared, scenario.expected_actual_lines_cleared);
    assert.equal(result.cumulativeLinesAfter, scenario.cumulative_lines_after);
    assert.equal(result.status, scenario.expected_status);
    assert.deepEqual(cellsFromBoard(result.board), scenario.expected_remaining_cells_after_clear);
    assert.deepEqual(cellsFromBoard(board), scenario.locked_cells_before, "input board must not be mutated");
  });
}

test("invalid cumulative line totals are rejected", () => {
  assert.throws(() => resolveLockAndClear(createEmptyBoard(), {
    type: "I", orientation: 1, x: 7, y: 36,
  }, -1));
  assert.throws(() => resolveLockAndClear(createEmptyBoard(), {
    type: "I", orientation: 1, x: 7, y: 36,
  }, 1.5));
});
