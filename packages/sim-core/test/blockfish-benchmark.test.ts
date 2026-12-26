import assert from "node:assert/strict";
import test from "node:test";

import { BOARD_HEIGHT, BOARD_WIDTH, createEmptyBoard, hardDrop, lockPiece } from "../src/board.ts";
import { clearFullLinesWithGarbage } from "../src/garbage-provenance.ts";
import { enumeratePlacementOpportunities } from "../src/placement-opportunity.ts";
import { createSpawnState } from "../src/pieces.ts";
import { rotatePiece } from "../src/rotation.ts";

test("replays Blockfish's no-HOLD smoke suggestion through canonical SRS and clears the bottom garbage row", () => {
  // From the pinned Blockfish smoke run: its highest-returned no-HOLD
  // first-placement suggestion for the matching synthetic position was
  // CCW, hard drop. This verifies the same input path against UTetris.
  const board = createEmptyBoard();
  const garbageMask = new Uint8Array(board.length);
  const bottomRow = (BOARD_HEIGHT - 1) * BOARD_WIDTH;
  for (let column = 0; column < BOARD_WIDTH; column += 1) {
    if (column === 4) continue;
    board[bottomRow + column] = 1;
    garbageMask[bottomRow + column] = 1;
  }

  const spawn = createSpawnState("I");
  const rotated = rotatePiece(board, spawn, "ccw");
  assert.ok(rotated, "the SRS counter-clockwise rotation should be legal");
  const landing = hardDrop(board, rotated.state);

  const opportunities = enumeratePlacementOpportunities(board, "I");
  assert.equal(opportunities.status, "available");
  assert.ok(opportunities.candidates.some((candidate) =>
    candidate.landing.orientation === landing.orientation &&
    candidate.landing.x === landing.x &&
    candidate.landing.y === landing.y
  ), "Blockfish's first landing must be reachable in UTetris's geometric placement set");

  const cleared = clearFullLinesWithGarbage(lockPiece(board, landing), garbageMask);
  assert.equal(cleared.linesCleared, 1);
  assert.equal(cleared.garbageRowsCleared, 1);
  assert.equal(cleared.garbageCellsCleared, 9);
});
