import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { BOARD_WIDTH, createEmptyBoard, collides, lockPiece } from "../src/board.ts";
import { pieceCells, type Orientation, type PieceState } from "../src/pieces.ts";
import type { Piece } from "../src/randomiser.ts";

type PlacementFixture = {
  fixture_id: string;
  ruleset_id: string;
  ruleset_version: string;
  anchor: { x: number; y: number };
  cases: Array<{
    piece: Piece;
    orientation: Orientation;
    locked_cells: Array<[number, number]>;
  }>;
};

const fixture = JSON.parse(
  readFileSync(
    new URL("../../../docs/fixtures/finesse-placement-orientations-sprint40-v0.1.json", import.meta.url),
    "utf8",
  ),
) as PlacementFixture;

test("placement orientation fixture covers all seven pieces and four orientations", () => {
  assert.equal(fixture.ruleset_id, "utetris.sprint40");
  assert.equal(fixture.ruleset_version, "0.1.0");
  assert.equal(fixture.cases.length, 28);
  assert.deepEqual(
    [...new Set(fixture.cases.map(({ piece }) => piece))].sort(),
    ["I", "J", "L", "O", "S", "T", "Z"],
  );

  for (const piece of ["I", "J", "L", "O", "S", "T", "Z"] as const) {
    assert.deepEqual(
      fixture.cases.filter((item) => item.piece === piece).map(({ orientation }) => orientation).sort(),
      [0, 1, 2, 3],
    );
  }
});

for (const scenario of fixture.cases) {
  test(`placement cells: ${scenario.piece} orientation ${scenario.orientation}`, () => {
    const state: PieceState = {
      type: scenario.piece,
      orientation: scenario.orientation,
      x: fixture.anchor.x,
      y: fixture.anchor.y,
    };
    const expectedCells = scenario.locked_cells.map(([x, y]) => ({ x, y }));
    const board = createEmptyBoard();

    assert.equal(expectedCells.length, 4);
    assert.equal(collides(board, state), false);
    assert.deepEqual(pieceCells(state), expectedCells);

    const locked = lockPiece(board, state);
    const actualLockedCells: Array<[number, number]> = [];
    for (let y = 0; y < 40; y += 1) {
      for (let x = 0; x < BOARD_WIDTH; x += 1) {
        if (locked[y * BOARD_WIDTH + x] === 1) actualLockedCells.push([x, y]);
      }
    }
    assert.deepEqual(actualLockedCells, scenario.locked_cells);

    const obstructed = createEmptyBoard();
    const [blockX, blockY] = scenario.locked_cells[0];
    obstructed[blockY * BOARD_WIDTH + blockX] = 1;
    assert.equal(collides(obstructed, state), true);
  });
}
