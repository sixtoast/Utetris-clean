import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import {
  BOARD_HEIGHT,
  BOARD_WIDTH,
  collides,
  createEmptyBoard,
  hardDrop,
  lockPiece,
  movePiece,
} from "../src/board.ts";
import { createSpawnState, PIECE_MASKS, pieceCells } from "../src/pieces.ts";
import { PIECES, type Piece } from "../src/randomiser.ts";

type MaskFixture = { rotation_masks: Record<string, string[][]> };
const fixture = JSON.parse(
  readFileSync(new URL("../../../docs/fixtures/sprint40-v0.1.json", import.meta.url), "utf8"),
) as MaskFixture;

test("board dimensions match the v0.1 logical playfield", () => {
  assert.equal(BOARD_WIDTH, 10);
  assert.equal(BOARD_HEIGHT, 40);
  assert.equal(createEmptyBoard().length, 400);
});

test("all four piece masks match the committed golden rotation masks", () => {
  for (const piece of PIECES) {
    assert.deepEqual(PIECE_MASKS[piece], fixture.rotation_masks[piece]);
    for (const mask of PIECE_MASKS[piece]) {
      assert.equal(mask.join("").split("1").length - 1, 4, `${piece} must contain four minos`);
    }
  }
});

test("all seven canonical spawn states fit an empty board", () => {
  const board = createEmptyBoard();
  for (const piece of PIECES) {
    const state = createSpawnState(piece);
    assert.equal(collides(board, state), false, `${piece} spawn must be legal`);
    assert.equal(pieceCells(state).length, 4);
  }
});

test("horizontal movement permits the wall edge but rejects crossing it", () => {
  const board = createEmptyBoard();
  const spawn = createSpawnState("I");
  const atLeftWall = movePiece(board, spawn, -3, 0);
  assert.ok(atLeftWall);
  assert.equal(atLeftWall.x, 0);
  assert.equal(movePiece(board, atLeftWall, -1, 0), null);
  const atRightWall = movePiece(board, spawn, 3, 0);
  assert.ok(atRightWall);
  assert.equal(atRightWall.x, 6);
  assert.equal(movePiece(board, atRightWall, 1, 0), null);
});

test("locked cells block movement and do not mutate the source board", () => {
  const board = createEmptyBoard();
  board[19 * BOARD_WIDTH + 6] = 1;
  const state = createSpawnState("T");
  assert.equal(collides(board, state), false);
  assert.equal(movePiece(board, state, 1, 0), null);
  assert.equal(board[19 * BOARD_WIDTH + 6], 1);
});

test("hard drop finds the lowest legal position and locking writes four cells", () => {
  const board = createEmptyBoard();
  const landed = hardDrop(board, createSpawnState("I"));
  assert.equal(landed.x, 3);
  assert.equal(landed.y, 38);
  const locked = lockPiece(board, landed);
  assert.equal(locked[39 * BOARD_WIDTH + 3], 1);
  assert.equal(locked[39 * BOARD_WIDTH + 4], 1);
  assert.equal(locked[39 * BOARD_WIDTH + 5], 1);
  assert.equal(locked[39 * BOARD_WIDTH + 6], 1);
  assert.equal(locked.reduce((sum, cell) => sum + cell, 0), 4);
  assert.equal(board.reduce((sum, cell) => sum + cell, 0), 0);
});

test("invalid boards, movement deltas and overlapping locks are rejected", () => {
  assert.throws(() => collides(new Uint8Array(399), createSpawnState("O")));
  assert.throws(() => movePiece(createEmptyBoard(), createSpawnState("O"), 0.5, 0));
  const board = createEmptyBoard();
  board[19 * BOARD_WIDTH + 4] = 1;
  assert.throws(() => lockPiece(board, createSpawnState("T")));
});

test("hard drop stops immediately above a locked stack", () => {
  const board = createEmptyBoard();
  for (let x = 3; x <= 6; x += 1) board[39 * BOARD_WIDTH + x] = 1;
  const landed = hardDrop(board, createSpawnState("I"));
  assert.equal(landed.y, 37);
  assert.equal(collides(board, landed), false);
  assert.equal(collides(board, { ...landed, y: landed.y + 1 }), true);
});

test("pieces outside the hidden ceiling are treated as collisions", () => {
  const board = createEmptyBoard();
  assert.equal(collides(board, { type: "I", orientation: 1, x: 3, y: -2 }), true);
});


test("executes all canonical spawn-collision fixture cases", () => {
  const fixture = JSON.parse(readFileSync(
    new URL("../../../docs/fixtures/spawn-collision-sprint40-v0.1.json", import.meta.url),
    "utf8",
  )) as {
    cases: Array<{
      case_id: string;
      piece: Piece;
      spawn_origin: [number, number];
      spawn_cells: number[][];
      locked_cells: number[][];
      expected: "spawn" | "topout";
    }>;
  };

  for (const scenario of fixture.cases) {
    const board = createEmptyBoard();
    for (const [x, y] of scenario.locked_cells) board[y * BOARD_WIDTH + x] = 1;
    const state = createSpawnState(scenario.piece);

    assert.deepEqual([state.x, state.y], scenario.spawn_origin, scenario.case_id);
    assert.deepEqual(
      pieceCells(state).map(({ x, y }) => [x, y]),
      scenario.spawn_cells,
      scenario.case_id,
    );
    assert.equal(
      collides(board, state),
      scenario.expected === "topout",
      scenario.case_id,
    );
  }
});

test("executes defensive out-of-bounds spawn-origin fixture cases", () => {
  const fixture = JSON.parse(readFileSync(
    new URL("../../../docs/fixtures/spawn-boundary-sprint40-v0.1.json", import.meta.url),
    "utf8",
  )) as {
    cases: Array<{
      case_id: string;
      piece: Piece;
      spawn_origin: [number, number];
      spawn_cells: number[][];
      expected: "topout";
    }>;
  };

  for (const scenario of fixture.cases) {
    const canonical = createSpawnState(scenario.piece);
    const defensiveState = {
      ...canonical,
      x: scenario.spawn_origin[0],
      y: scenario.spawn_origin[1],
    };

    assert.deepEqual(
      pieceCells(defensiveState).map(({ x, y }) => [x, y]),
      scenario.spawn_cells,
      scenario.case_id,
    );
    assert.equal(collides(createEmptyBoard(), defensiveState), true, scenario.case_id);
  }
});
