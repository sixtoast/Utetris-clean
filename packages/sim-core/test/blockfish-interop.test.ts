import assert from "node:assert/strict";
import test from "node:test";

import { BOARD_HEIGHT, BOARD_WIDTH, createEmptyBoard } from "../src/board.ts";
import {
  replayBlockfishFirstPlacement,
  replayBlockfishPlacementSequence,
} from "../src/blockfish-interop.ts";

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


test("replays a complete no-HOLD Blockfish line across successive locks", () => {
  const result = replayBlockfishPlacementSequence({
    ...smokePosition(),
    placements: [
      ["ccw", "hd"],
      ["left", "left", "left", "hd"],
    ],
  });

  assert.equal(result.status, "reproduced");
  if (result.status !== "reproduced") return;
  assert.equal(result.completedAllPlacements, true);
  assert.equal(result.placementsReplayed, 2);
  assert.equal(result.steps[0]?.pieceUsed, "I");
  assert.equal(result.steps[1]?.pieceUsed, "T");
  assert.equal(result.allInputPathsFullyApplied, true);
  assert.equal(result.totalGarbageRowsCleared, 1);
  assert.equal(result.totalGarbageRowsFed, 0);
  assert.equal(result.terminalStatus, "placements-complete");
});

test("replays HOLD state across placements and consumes the preview queue exactly once", () => {
  const result = replayBlockfishPlacementSequence({
    ...smokePosition(),
    placements: [
      ["hold", "hd"],
      ["hold", "hd"],
    ],
  });

  assert.equal(result.status, "reproduced");
  if (result.status !== "reproduced") return;
  assert.equal(result.completedAllPlacements, true);
  assert.equal(result.steps[0]?.pieceUsed, "T");
  assert.equal(result.steps[0]?.usedHold, true);
  assert.equal(result.steps[1]?.pieceUsed, "I");
  assert.equal(result.steps[1]?.usedHold, true);
  assert.equal(result.holdPiece, "O");
  assert.equal(result.nextActivePiece, "S");
  assert.deepEqual(result.previewPieces, ["Z"]);
});

test("feeds exact 100L refill holes between Blockfish placements", () => {
  const result = replayBlockfishPlacementSequence({
    ...smokePosition(),
    placements: [
      ["ccw", "hd"],
      ["left", "left", "left", "hd"],
    ],
    refill: {
      holes: [4, 5, 6, 7],
      rowsGenerated: 1,
      rowsCleared: 0,
      rowsTarget: 4,
    },
  });

  assert.equal(result.status, "reproduced");
  if (result.status !== "reproduced") return;
  assert.equal(result.completedAllPlacements, true);
  assert.equal(result.steps[0]?.garbageRowsCleared, 1);
  assert.equal(result.steps[0]?.garbageRowsFed, 1);
  assert.equal(result.steps[1]?.garbageRowsFed, 0);
  assert.deepEqual(result.refillState, {
    rowsGenerated: 2,
    rowsCleared: 1,
    rowsTarget: 4,
  });
  const bottom = 39 * BOARD_WIDTH;
  assert.equal(result.finalGarbageMask[bottom + 5], 0);
  assert.equal(
    Array.from(result.finalGarbageMask.slice(bottom, bottom + BOARD_WIDTH))
      .filter((cell) => cell === 1).length,
    9,
  );
});

test("rejects a complete-line replay when the Blockfish sequence exceeds the known queue", () => {
  const result = replayBlockfishPlacementSequence({
    ...smokePosition(),
    previewPieces: [],
    placements: [
      ["ccw", "hd"],
      ["hd"],
    ],
  });

  assert.equal(result.status, "partial");
  if (result.status !== "partial") return;
  assert.equal(result.reason, "placement-sequence-exceeds-known-piece-queue");
  assert.equal(result.placementsReplayed, 1);
  assert.equal(result.completedAllPlacements, false);
  assert.equal(result.steps[0]?.pieceUsed, "I");
});

test("rejects malformed placement segments instead of silently truncating a line", () => {
  const result = replayBlockfishPlacementSequence({
    ...smokePosition(),
    placements: [
      ["ccw", "hd"],
      ["left", "left"],
    ],
  });

  assert.equal(result.status, "partial");
  if (result.status !== "partial") return;
  assert.equal(result.reason, "placement-2-expected-exactly-one-hard-drop");
  assert.equal(result.placementsReplayed, 1);
  assert.equal(result.steps[0]?.pieceUsed, "I");
});


test("stops after the exact 100L target is cleared without feeding another row", () => {
  const result = replayBlockfishPlacementSequence({
    ...smokePosition(),
    placements: [["ccw", "hd"], ["hd"]],
    refill: {
      holes: [4],
      rowsGenerated: 1,
      rowsCleared: 0,
      rowsTarget: 1,
    },
  });

  assert.equal(result.status, "reproduced");
  if (result.status !== "reproduced") return;
  assert.equal(result.terminalStatus, "100l-complete");
  assert.equal(result.placementsReplayed, 1);
  assert.equal(result.completedAllPlacements, false);
  assert.equal(result.steps[0]?.garbageRowsFed, 0);
  assert.equal(result.nextActivePiece, null);
  assert.deepEqual(result.refillState, {
    rowsGenerated: 1,
    rowsCleared: 1,
    rowsTarget: 1,
  });
});

test("detects hidden-row top-out after line-clear compaction before feeding exact refill", () => {
  const position = smokePosition();
  position.board[18 * BOARD_WIDTH] = 1;
  const result = replayBlockfishPlacementSequence({
    ...position,
    placements: [["ccw", "hd"], ["hd"]],
    refill: {
      holes: [4, 5, 6],
      rowsGenerated: 1,
      rowsCleared: 0,
      rowsTarget: 3,
    },
  });

  assert.equal(result.status, "reproduced");
  if (result.status !== "reproduced") return;
  assert.equal(result.terminalStatus, "top-out");
  assert.equal(result.placementsReplayed, 1);
  assert.equal(result.completedAllPlacements, false);
  assert.equal(result.allInputPathsFullyApplied, false);
  assert.equal(result.steps[0]?.garbageRowsFed, 0);
  assert.equal(result.nextActivePiece, null);
});


test("reports every input applied when the final lock itself causes top-out, but not a completed run", () => {
  const position = smokePosition();
  position.board[18 * BOARD_WIDTH] = 1;
  const result = replayBlockfishPlacementSequence({
    ...position,
    placements: [["ccw", "hd"]],
    refill: {
      holes: [4, 5, 6],
      rowsGenerated: 1,
      rowsCleared: 0,
      rowsTarget: 3,
    },
  });

  assert.equal(result.status, "reproduced");
  if (result.status !== "reproduced") return;
  assert.equal(result.placementsReplayed, 1);
  assert.equal(result.completedAllPlacements, false);
  assert.equal(result.allInputPathsFullyApplied, true);
  assert.equal(result.terminalStatus, "top-out");
});


test("labels Blockfish's hold-only tail after queue exhaustion as non-spawnable in UTetris", () => {
  const result = replayBlockfishPlacementSequence({
    ...smokePosition(),
    previewPieces: ["T"],
    placements: [
      ["hold", "hd"],
      ["hold", "hd"],
    ],
  });

  assert.equal(result.status, "partial");
  if (result.status !== "partial") return;
  assert.equal(
    result.reason,
    "blockfish-hold-only-terminal-placement-not-spawnable-in-utetris",
  );
  assert.equal(result.placementsReplayed, 1);
  assert.equal(result.replayedPrefixFullyApplied, true);
  assert.equal(result.holdPiece, "I");
  assert.equal(result.nextActivePiece, null);
});
