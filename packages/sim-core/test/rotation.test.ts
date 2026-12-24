import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { createEmptyBoard, BOARD_WIDTH, type Board } from "../src/board.ts";
import { rotatePiece, rotationDirectionForTransition, SRS_KICK_TABLES } from "../src/rotation.ts";
import type { Orientation, PieceState } from "../src/pieces.ts";
import type { Piece } from "../src/randomiser.ts";

type KickRecord = { transition: string; offsets: number[][] };
type KickFixture = {
  kick_tables: { JLSTZ: KickRecord[]; I: KickRecord[] };
  piece_cases: Array<{
    piece: Piece;
    transition: string;
    from_state: string;
    anchor: [number, number];
    cases: Array<{ id: string; locked_cells: number[][]; expected_kick_index: number | null }>;
  }>;
};
type BoundaryFixture = {
  cases: Array<{
    piece: Piece;
    transition: string;
    from_state: string;
    anchor: [number, number];
    expected_kick_index: number;
  }>;
};
type StackFixture = {
  cases: Array<{
    piece: Piece;
    transition: string;
    from_state: string;
    anchor: [number, number];
    locked_cells: number[][];
    expected_kick_index: number;
    expected_origin: [number, number];
  }>;
};

const kickFixture = JSON.parse(
  readFileSync(new URL("../../../docs/fixtures/srs-kicks-sprint40-v0.1.json", import.meta.url), "utf8"),
) as KickFixture;
const boundaryFixture = JSON.parse(
  readFileSync(new URL("../../../docs/fixtures/srs-boundary-sprint40-v0.1.json", import.meta.url), "utf8"),
) as BoundaryFixture;
const stackFixture = JSON.parse(
  readFileSync(new URL("../../../docs/fixtures/srs-stack-sprint40-v0.1.json", import.meta.url), "utf8"),
) as StackFixture;

const ORIENTATIONS: Record<string, Orientation> = { "0": 0, R: 1, "2": 2, L: 3 };

function stateFor(
  piece: Piece,
  fromState: string,
  anchor: [number, number],
): PieceState {
  return {
    type: piece,
    orientation: ORIENTATIONS[fromState],
    x: anchor[0],
    y: anchor[1],
  };
}

function boardWithCells(cells: number[][]): Board {
  const board = createEmptyBoard();
  for (const [x, y] of cells) {
    assert.ok(x >= 0 && x < BOARD_WIDTH && y >= 0 && y < 40, "fixture blocker must be in bounds");
    board[y * BOARD_WIDTH + x] = 1;
  }
  return board;
}

function direction(transition: string) {
  return rotationDirectionForTransition(transition as Parameters<typeof rotationDirectionForTransition>[0]);
}

test("SRS kick tables match every offset in the committed fixture", () => {
  assert.deepEqual(SRS_KICK_TABLES.JLSTZ, Object.fromEntries(
    kickFixture.kick_tables.JLSTZ.map(({ transition, offsets }) => [transition, offsets]),
  ));
  assert.deepEqual(SRS_KICK_TABLES.I, Object.fromEntries(
    kickFixture.kick_tables.I.map(({ transition, offsets }) => [transition, offsets]),
  ));
});

for (const pieceCase of kickFixture.piece_cases) {
  for (const scenario of pieceCase.cases) {
    test(`SRS ${pieceCase.piece} ${pieceCase.transition} / ${scenario.id}`, () => {
      const board = boardWithCells(scenario.locked_cells);
      const state = stateFor(pieceCase.piece, pieceCase.from_state, pieceCase.anchor);
      const result = rotatePiece(board, state, direction(pieceCase.transition));
      if (scenario.expected_kick_index === null) {
        assert.equal(result, null);
      } else {
        assert.ok(result);
        assert.equal(result.kickIndex, scenario.expected_kick_index);
        assert.equal(result.state.orientation, ORIENTATIONS[pieceCase.transition.split(">")[1]]);
      }
    });
  }
}

for (const scenario of boundaryFixture.cases) {
  test(`SRS boundary ${scenario.piece} ${scenario.transition}`, () => {
    const result = rotatePiece(
      createEmptyBoard(),
      stateFor(scenario.piece, scenario.from_state, scenario.anchor),
      direction(scenario.transition),
    );
    assert.ok(result);
    assert.equal(result.kickIndex, scenario.expected_kick_index);
  });
}

for (const scenario of stackFixture.cases) {
  test(`SRS stack ${scenario.piece} ${scenario.transition}`, () => {
    const result = rotatePiece(
      boardWithCells(scenario.locked_cells),
      stateFor(scenario.piece, scenario.from_state, scenario.anchor),
      direction(scenario.transition),
    );
    assert.ok(result);
    assert.equal(result.kickIndex, scenario.expected_kick_index);
    assert.deepEqual([result.state.x, result.state.y], scenario.expected_origin);
  });
}

test("O-piece rotation is a position-preserving no-op", () => {
  const state = stateFor("O", "0", [4, 18]);
  const result = rotatePiece(createEmptyBoard(), state, "cw");
  assert.ok(result);
  assert.equal(result.kickIndex, null);
  assert.deepEqual(result.state, state);
});
