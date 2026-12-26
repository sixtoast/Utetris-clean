import assert from "node:assert/strict";
import test from "node:test";

import { BOARD_HEIGHT, BOARD_WIDTH, createEmptyBoard } from "../src/board.ts";
import { replayBlockfishFirstPlacement } from "../src/blockfish-interop.ts";

function smokePosition() {
  const board = createEmptyBoard();
  const garbageMask = new Uint8Array(board.length);
  const bottomOffset = (BOARD_HEIGHT - 1) * BOARD_WIDTH;
  for (let x = 0; x < BOARD_WIDTH; x += 1) {
    if (x === 4) continue;
    board[bottomOffset + x] = 1;
    garbageMask[bottomOffset + x] = 1;
  }
  return {
    board,
    garbageMask,
    activePiece: "I" as const,
    previewPieces: ["T", "O", "S", "Z"] as const,
    holdPiece: null,
    holdUsedThisPiece: false,
  };
}

test("replays Blockfish's top no-HOLD smoke suggestion through UTetris", () => {
  const result = replayBlockfishFirstPlacement({
    ...smokePosition(),
    inputs: ["ccw", "hd"],
  });

  assert.equal(result.status, "reproduced");
  if (result.status !== "reproduced") return;
  assert.equal(result.firstPlacementUsesHold, false);
  assert.equal(result.pieceUsed, "I");
  assert.equal(result.matchedPlacementOpportunity, true);
  assert.equal(result.comparableToCurrentRouteSearch, true);
  assert.equal(result.bottomGarbageRowCleared, true);
  assert.equal(result.linesCleared, 1);
  assert.equal(result.garbageRowsCleared, 1);
  assert.equal(result.garbageCellsCleared, 9);
  assert.equal(result.nextActivePieceAfterLock, "T");
  assert.deepEqual(result.previewPiecesAfterLock, ["O", "S", "Z"]);
});

test("replays Blockfish's top HOLD smoke suggestion and labels it outside the current route-search model", () => {
  const result = replayBlockfishFirstPlacement({
    ...smokePosition(),
    inputs: ["hold", "ccw", "ccw", "hd"],
  });

  assert.equal(result.status, "reproduced");
  if (result.status !== "reproduced") return;
  assert.equal(result.firstPlacementUsesHold, true);
  assert.equal(result.pieceUsed, "T");
  assert.equal(result.holdAfter, "I");
  assert.equal(result.matchedPlacementOpportunity, true);
  assert.equal(result.comparableToCurrentRouteSearch, false);
  assert.equal(result.bottomGarbageRowCleared, true);
  assert.equal(result.linesCleared, 1);
  assert.equal(result.garbageRowsCleared, 1);
  assert.equal(result.nextActivePieceAfterLock, "O");
  assert.deepEqual(result.previewPiecesAfterLock, ["S", "Z"]);
});

test("replays Blockfish SD as a sonic drop before a later lateral finesse input", () => {
  const board = createEmptyBoard();
  const garbageMask = new Uint8Array(board.length);
  // The I piece cannot move left at spawn or after a one-cell drop, but can
  // sonic-drop below this overhang and then move left along the floor.
  board[18 * BOARD_WIDTH + 2] = 1;
  board[19 * BOARD_WIDTH + 2] = 1;

  const result = replayBlockfishFirstPlacement({
    board,
    garbageMask,
    activePiece: "I",
    previewPieces: ["T", "O", "S", "Z"],
    holdPiece: null,
    inputs: ["sd", "left", "hd"],
  });

  assert.equal(result.status, "reproduced");
  if (result.status !== "reproduced") return;
  assert.equal(result.landing.x, 2);
  assert.equal(result.inputPathFullyApplied, true);
  assert.deepEqual(result.blockedActions, []);
  assert.equal(result.matchedPlacementOpportunity, true);
});

test("rejects a Blockfish HOLD path when HOLD was already used for the active piece", () => {
  const result = replayBlockfishFirstPlacement({
    ...smokePosition(),
    holdUsedThisPiece: true,
    inputs: ["hold", "ccw", "ccw", "hd"],
  });
  assert.deepEqual(result, {
    status: "rejected",
    reason: "hold-already-used",
  });
});

test("rejects incomplete or non-final Blockfish hard-drop paths", () => {
  const position = smokePosition();
  assert.deepEqual(replayBlockfishFirstPlacement({
    ...position,
    inputs: ["ccw"],
  }), {
    status: "rejected",
    reason: "expected-exactly-one-hard-drop",
  });
  assert.deepEqual(replayBlockfishFirstPlacement({
    ...position,
    inputs: ["hd", "left"],
  }), {
    status: "rejected",
    reason: "hard-drop-must-be-final-input",
  });
});

test("replays HOLD from an occupied hold slot without consuming the preview queue", () => {
  const result = replayBlockfishFirstPlacement({
    ...smokePosition(),
    activePiece: "T",
    holdPiece: "I",
    inputs: ["hold", "ccw", "hd"],
  });

  assert.equal(result.status, "reproduced");
  if (result.status !== "reproduced") return;
  assert.equal(result.firstPlacementUsesHold, true);
  assert.equal(result.pieceUsed, "I");
  assert.equal(result.holdAfter, "T");
  assert.equal(result.matchedPlacementOpportunity, true);
  assert.equal(result.comparableToCurrentRouteSearch, false);
  assert.equal(result.garbageRowsCleared, 1);
  assert.equal(result.nextActivePieceAfterLock, "T");
  assert.deepEqual(result.previewPiecesAfterLock, ["O", "S", "Z"]);
});

test("reports blocked solver inputs instead of treating the path as fully applied", () => {
  const result = replayBlockfishFirstPlacement({
    ...smokePosition(),
    inputs: ["left", "left", "left", "left", "ccw", "hd"],
  });

  assert.equal(result.status, "reproduced");
  if (result.status !== "reproduced") return;
  assert.ok(result.blockedActions.some((blocked) => blocked.action === "left"));
  assert.equal(result.inputPathFullyApplied, false);
});

test("marks a fully applied solver input path explicitly", () => {
  const result = replayBlockfishFirstPlacement({
    ...smokePosition(),
    inputs: ["ccw", "hd"],
  });

  assert.equal(result.status, "reproduced");
  if (result.status !== "reproduced") return;
  assert.deepEqual(result.blockedActions, []);
  assert.equal(result.inputPathFullyApplied, true);
});

test("rejects more than one HOLD in a first-placement path", () => {
  const result = replayBlockfishFirstPlacement({
    ...smokePosition(),
    inputs: ["hold", "hold", "ccw", "hd"],
  });

  assert.deepEqual(result, {
    status: "rejected",
    reason: "multiple-holds-in-one-placement",
  });
});
