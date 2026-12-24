import assert from "node:assert/strict";
import test from "node:test";
import { createEmptyBoard, hardDrop, movePiece } from "../src/board.ts";
import { rotatePiece } from "../src/rotation.ts";
import { enumeratePlacementOpportunities, PLACEMENT_OPPORTUNITY_METHOD } from "../src/placement-opportunity.ts";
import { createSpawnState, pieceCells } from "../src/pieces.ts";
import { PIECES } from "../src/randomiser.ts";

test("enumerates distinct untimed input-reachable drop outcomes for every piece", () => {
  const board = createEmptyBoard();

  for (const piece of PIECES) {
    const inspection = enumeratePlacementOpportunities(board, piece);
    assert.equal(inspection.status, "available");
    if (inspection.status !== "available") continue;

    assert.equal(inspection.method, PLACEMENT_OPPORTUNITY_METHOD);
    assert.ok(inspection.reachableStatesVisited > 0);
    assert.ok(inspection.candidates.length > 0);

    const keys = inspection.candidates.map(({ landing }) =>
      `${landing.orientation}:${landing.x}:${landing.y}`,
    );
    assert.equal(new Set(keys).size, keys.length);

    for (const candidate of inspection.candidates) {
      assert.ok(candidate.inputPath.length > 0);
      assert.equal(candidate.inputPath.at(-1), "hard_drop");
      let replayed = createSpawnState(piece);
      for (const action of candidate.inputPath.slice(0, -1)) {
        if (action === "left") replayed = movePiece(board, replayed, -1, 0)!;
        else if (action === "right") replayed = movePiece(board, replayed, 1, 0)!;
        else if (action === "down") replayed = movePiece(board, replayed, 0, 1)!;
        else if (action === "rotate_cw") replayed = rotatePiece(board, replayed, "cw")!.state;
        else if (action === "rotate_ccw") replayed = rotatePiece(board, replayed, "ccw")!.state;
      }
      assert.deepEqual(hardDrop(board, replayed), candidate.landing);
      assert.equal(candidate.landingCells.length, 4);
      assert.deepEqual(candidate.landingCells, pieceCells(candidate.landing));
      assert.equal(candidate.linesCleared, 0);
      assert.equal(candidate.resultingBoard.length, 400);
      assert.equal(candidate.resultingBoard.reduce((sum, cell) => sum + Number(cell !== 0), 0), 4);
    }
  }
});

test("replays input routes from the supplied current piece state, not spawn", () => {
  const board = createEmptyBoard();
  const spawned = createSpawnState("T");
  const movedRight = movePiece(board, spawned, 1, 0);
  assert.ok(movedRight);
  const currentState = movePiece(board, movedRight, 0, 2);
  assert.ok(currentState);

  const inspection = enumeratePlacementOpportunities(board, "T", currentState);
  assert.equal(inspection.status, "available");
  if (inspection.status !== "available") return;
  assert.ok(inspection.candidates.length > 0);

  for (const candidate of inspection.candidates) {
    assert.equal(candidate.inputPath.at(-1), "hard_drop");
    let replayed = { ...currentState };
    for (const action of candidate.inputPath.slice(0, -1)) {
      if (action === "left") replayed = movePiece(board, replayed, -1, 0)!;
      else if (action === "right") replayed = movePiece(board, replayed, 1, 0)!;
      else if (action === "down") replayed = movePiece(board, replayed, 0, 1)!;
      else if (action === "rotate_cw") replayed = rotatePiece(board, replayed, "cw")!.state;
      else if (action === "rotate_ccw") replayed = rotatePiece(board, replayed, "ccw")!.state;
    }
    assert.deepEqual(hardDrop(board, replayed), candidate.landing);
  }
});

test("reports a blocked spawn without inventing placement opportunities", () => {
  const board = createEmptyBoard();
  board[18 * 10 + 4] = 1;

  const inspection = enumeratePlacementOpportunities(board, "T");
  assert.equal(inspection.status, "spawn-blocked");
  assert.equal(inspection.method, PLACEMENT_OPPORTUNITY_METHOD);
  assert.equal(inspection.reachableStatesVisited, 0);
  assert.deepEqual(inspection.candidates, []);
});

test("candidate outcomes retain line-clear and post-clear board context", () => {
  const board = createEmptyBoard();
  for (let x = 0; x < 10; x += 1) {
    if (x !== 4 && x !== 5) board[39 * 10 + x] = 1;
  }

  const inspection = enumeratePlacementOpportunities(board, "O");
  assert.equal(inspection.status, "available");
  if (inspection.status !== "available") return;

  assert.ok(inspection.candidates.some((candidate) => candidate.linesCleared > 0));
  for (const candidate of inspection.candidates) {
    assert.equal(candidate.resultingBoard.length, 400);
    assert.ok(candidate.linesCleared >= 0 && candidate.linesCleared <= 4);
  }
});
