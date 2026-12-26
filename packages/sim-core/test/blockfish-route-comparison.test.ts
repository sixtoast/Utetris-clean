import assert from "node:assert/strict";
import test from "node:test";

import { BOARD_HEIGHT, BOARD_WIDTH, createEmptyBoard } from "../src/board.ts";
import {
  compareBlockfishFirstPlacementToRouteSearch,
  countBottomObjectiveRouteWitnesses,
} from "../src/blockfish-route-comparison.ts";
import type { MultiPieceDownstackRouteResult } from "../src/replay-downstack.ts";
import { replayBlockfishFirstPlacement } from "../src/blockfish-interop.ts";
import { createSpawnState } from "../src/pieces.ts";
import { inspectMultiPieceDownstackRoute } from "../src/replay-downstack.ts";

function routeFixture() {
  const board = createEmptyBoard();
  const garbageMask = new Uint8Array(board.length);
  const bottomOffset = (BOARD_HEIGHT - 1) * BOARD_WIDTH;
  for (let x = 0; x < BOARD_WIDTH; x += 1) {
    if (x === 4) continue;
    board[bottomOffset + x] = 1;
    garbageMask[bottomOffset + x] = 1;
  }
  const refill = {
    // The visible bottom row uses holes[0] (column 4); the next generated row
    // deliberately changes to column 5 so the comparison proves cursor order.
    holes: Array.from({ length: 100 }, (_, index) => (index + 4) % 10),
    rowsGenerated: 1,
    rowsCleared: 0,
    rowsTarget: 100,
  };
  const routeSearch = inspectMultiPieceDownstackRoute(
    board,
    garbageMask,
    ["I", "T", "O", "S", "Z"],
    {
      initialPieceState: createSpawnState("I"),
      maxNodes: 96,
      maxCandidatesPerNode: 128,
      maxRoutes: 32,
      refill,
    },
  );
  return { board, garbageMask, refill, routeSearch };
}

test("matches a Blockfish no-HOLD first placement to an exact post-refill UTetris route witness", () => {
  const fixture = routeFixture();
  const replay = replayBlockfishFirstPlacement({
    board: fixture.board,
    garbageMask: fixture.garbageMask,
    activePiece: "I",
    previewPieces: ["T", "O", "S", "Z"],
    holdPiece: null,
    holdUsedThisPiece: false,
    inputs: ["ccw", "hd"],
  });

  assert.equal(replay.status, "reproduced");
  assert.equal(replay.garbageRowsCleared, 1);
  assert.equal(fixture.routeSearch.status, "found");
  assert.equal(fixture.routeSearch.routes[0]?.[0]?.garbageRowsFed, 1);
  assert.equal(countBottomObjectiveRouteWitnesses(fixture.routeSearch, fixture.garbageMask), 1);
  const comparison = compareBlockfishFirstPlacementToRouteSearch(
    replay,
    fixture.routeSearch,
    fixture.refill,
    fixture.garbageMask,
  );
  assert.deepEqual(comparison, {
    status: "matched-bounded-bottom-row-route-witness",
    retainedLandingMatches: 1,
    retainedOutcomeMatches: 1,
    retainedBottomObjectiveRoutes: 1,
  });
});

test("does not count a partially blocked Blockfish input path as a route match", () => {
  const fixture = routeFixture();
  const replay = replayBlockfishFirstPlacement({
    board: fixture.board,
    garbageMask: fixture.garbageMask,
    activePiece: "I",
    previewPieces: ["T", "O", "S", "Z"],
    holdPiece: null,
    holdUsedThisPiece: false,
    inputs: [...Array(10).fill("left"), "hd"],
  });

  assert.equal(replay.status, "reproduced");
  assert.equal(replay.inputPathFullyApplied, false);
  assert.deepEqual(
    compareBlockfishFirstPlacementToRouteSearch(
      replay,
      fixture.routeSearch,
      fixture.refill,
      fixture.garbageMask,
    ),
    {
      status: "not-replayed",
      retainedLandingMatches: 0,
      retainedOutcomeMatches: 0,
      retainedBottomObjectiveRoutes: 0,
    },
  );
});

test("does not count a route that clears an upper garbage row but not the initial bottom row", () => {
  const fixture = routeFixture();
  const replay = replayBlockfishFirstPlacement({
    board: fixture.board,
    garbageMask: fixture.garbageMask,
    activePiece: "I",
    previewPieces: ["T", "O", "S", "Z"],
    holdPiece: null,
    holdUsedThisPiece: false,
    inputs: ["ccw", "hd"],
  });
  const upperRowOnly = {
    ...fixture.routeSearch,
    comparisons: fixture.routeSearch.comparisons.map((comparison) => ({
      ...comparison,
      residueTraces: comparison.residueTraces.map((trace) => ({
        ...trace,
        initialGarbageRow: trace.initialGarbageRow - 1,
      })),
    })),
  } as MultiPieceDownstackRouteResult;

  assert.equal(countBottomObjectiveRouteWitnesses(upperRowOnly, fixture.garbageMask), 0);
  assert.equal(
    compareBlockfishFirstPlacementToRouteSearch(
      replay,
      upperRowOnly,
      fixture.refill,
      fixture.garbageMask,
    ).status,
    "not-observed-within-bounded-bottom-row-route-search",
  );
});

test("keeps HOLD placements outside the current multi-piece route-search comparison", () => {
  const fixture = routeFixture();
  const replay = replayBlockfishFirstPlacement({
    board: fixture.board,
    garbageMask: fixture.garbageMask,
    activePiece: "I",
    previewPieces: ["T", "O", "S", "Z"],
    holdPiece: null,
    holdUsedThisPiece: false,
    inputs: ["hold", "ccw", "ccw", "hd"],
  });

  assert.equal(replay.status, "reproduced");
  assert.equal(
    compareBlockfishFirstPlacementToRouteSearch(
      replay,
      fixture.routeSearch,
      fixture.refill,
      fixture.garbageMask,
    ).status,
    "not-comparable-hold-not-modelled",
  );
});

test("does not treat a missing refill cursor as a route-search disagreement", () => {
  const fixture = routeFixture();
  const replay = replayBlockfishFirstPlacement({
    board: fixture.board,
    garbageMask: fixture.garbageMask,
    activePiece: "I",
    previewPieces: ["T", "O", "S", "Z"],
    holdPiece: null,
    holdUsedThisPiece: false,
    inputs: ["ccw", "hd"],
  });

  assert.equal(
    compareBlockfishFirstPlacementToRouteSearch(
      replay,
      fixture.routeSearch,
      null,
      fixture.garbageMask,
    ).status,
    "not-run-missing-refill-metadata",
  );
});
