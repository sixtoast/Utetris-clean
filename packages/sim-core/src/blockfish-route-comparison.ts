import { BOARD_HEIGHT, BOARD_WIDTH, type Board } from "./board.ts";
import { pushCheeseGarbageRow } from "./cheese-garbage.ts";
import type { BlockfishFirstPlacementReplay } from "./blockfish-interop.ts";
import type { MultiPieceDownstackRouteResult } from "./replay-downstack.ts";

export type BlockfishUtetrisRefill = {
  holes: readonly number[];
  rowsGenerated: number;
  rowsCleared: number;
  rowsTarget: number;
};

export type BlockfishRouteMatchStatus =
  | "not-replayed"
  | "not-comparable-hold-not-modelled"
  | "not-run-missing-refill-metadata"
  | "matched-bounded-bottom-row-route-witness"
  | "landing-matched-but-bottom-row-route-outcome-differed"
  | "not-observed-within-bounded-bottom-row-route-search"
  | "not-run-missing-bottom-garbage-row";

export type BlockfishRouteMatch = {
  status: BlockfishRouteMatchStatus;
  retainedLandingMatches: number;
  retainedOutcomeMatches: number;
  retainedBottomObjectiveRoutes: number;
};

function hasHiddenOccupancy(board: Board): boolean {
  for (let index = 0; index < 20 * 10; index += 1) {
    if (board[index] === 1) return true;
  }
  return false;
}

function initialBottomGarbageRowIndex(garbageMask: Uint8Array): number | null {
  if (!(garbageMask instanceof Uint8Array) || garbageMask.length !== BOARD_WIDTH * BOARD_HEIGHT) {
    throw new TypeError("Initial garbage mask must be a 10×40 Uint8Array");
  }
  for (let row = BOARD_HEIGHT - 1; row >= 0; row -= 1) {
    const start = row * BOARD_WIDTH;
    if (garbageMask.subarray(start, start + BOARD_WIDTH).some((cell) => cell === 1)) {
      return row;
    }
  }
  return null;
}

function routeClearsInitialBottomGarbageRow(
  routeComparison: MultiPieceDownstackRouteResult["comparisons"][number],
  bottomRow: number,
): boolean {
  return routeComparison.residueTraces.some((trace) =>
    trace.initialGarbageRow === bottomRow && trace.garbageRowClearedAtPlacement !== null,
  );
}

export function countBottomObjectiveRouteWitnesses(
  routeSearch: MultiPieceDownstackRouteResult | null,
  initialGarbageMask: Uint8Array,
): number {
  if (!routeSearch) return 0;
  const bottomRow = initialBottomGarbageRowIndex(initialGarbageMask);
  if (bottomRow === null) return 0;
  return routeSearch.comparisons.filter((comparison) =>
    routeClearsInitialBottomGarbageRow(comparison, bottomRow),
  ).length;
}

function sameLanding(
  left: { type: string; orientation: number; x: number; y: number },
  right: { type: string; orientation: number; x: number; y: number },
): boolean {
  return left.type === right.type &&
    left.orientation === right.orientation &&
    left.x === right.x &&
    left.y === right.y;
}

function sameCells(left: Board, right: readonly number[]): boolean {
  return left.length === right.length &&
    left.every((cell, index) => cell === right[index]);
}

function replayOutcomeAfterRefill(
  replay: Extract<BlockfishFirstPlacementReplay, { status: "reproduced" }>,
  refill: BlockfishUtetrisRefill,
): {
  board: Board;
  garbageMask: Uint8Array;
  rowsFed: number;
  objectiveComplete: boolean;
  topOut: boolean;
} {
  let board = replay.resultingBoard.slice();
  let garbageMask = replay.resultingGarbageMask.slice();
  let rowsFed = 0;
  const objectiveComplete = refill.rowsCleared + replay.garbageRowsCleared >= refill.rowsTarget;
  let topOut = !objectiveComplete && hasHiddenOccupancy(board);

  if (!objectiveComplete && !topOut && replay.garbageRowsCleared > 0) {
    const remainingToGenerate = refill.rowsTarget - refill.rowsGenerated;
    const rowsToFeed = Math.min(replay.garbageRowsCleared, remainingToGenerate);
    for (let index = 0; index < rowsToFeed; index += 1) {
      const hole = refill.holes[refill.rowsGenerated + index];
      if (hole === undefined) throw new Error("100L refill sequence is incomplete for this route comparison");
      const fed = pushCheeseGarbageRow(board, garbageMask, hole);
      board = fed.board;
      garbageMask = fed.garbageMask;
      rowsFed += 1;
      if (hasHiddenOccupancy(board)) {
        topOut = true;
        break;
      }
    }
  }

  return { board, garbageMask, rowsFed, objectiveComplete, topOut };
}

/**
 * Compares a replayed no-HOLD Blockfish first placement with retained
 * UTetris multi-piece route witnesses. A missing witness is not proof that
 * no route exists because the route search is bounded and sampled.
 */
export function compareBlockfishFirstPlacementToRouteSearch(
  replay: BlockfishFirstPlacementReplay,
  routeSearch: MultiPieceDownstackRouteResult | null,
  refill: BlockfishUtetrisRefill | null | undefined,
  initialGarbageMask: Uint8Array,
): BlockfishRouteMatch {
  if (replay.status !== "reproduced" || !replay.inputPathFullyApplied) {
    return {
      status: "not-replayed",
      retainedLandingMatches: 0,
      retainedOutcomeMatches: 0,
      retainedBottomObjectiveRoutes: 0,
    };
  }
  if (replay.firstPlacementUsesHold) {
    return {
      status: "not-comparable-hold-not-modelled",
      retainedLandingMatches: 0,
      retainedOutcomeMatches: 0,
      retainedBottomObjectiveRoutes: 0,
    };
  }
  if (!routeSearch || !refill) {
    return {
      status: "not-run-missing-refill-metadata",
      retainedLandingMatches: 0,
      retainedOutcomeMatches: 0,
      retainedBottomObjectiveRoutes: 0,
    };
  }

  const bottomRow = initialBottomGarbageRowIndex(initialGarbageMask);
  if (bottomRow === null) {
    return {
      status: "not-run-missing-bottom-garbage-row",
      retainedLandingMatches: 0,
      retainedOutcomeMatches: 0,
      retainedBottomObjectiveRoutes: 0,
    };
  }
  const bottomObjectiveRoutes = routeSearch.routes.flatMap((route, index) => {
    const routeComparison = routeSearch.comparisons[index];
    return route.length > 0 && routeComparison &&
      routeClearsInitialBottomGarbageRow(routeComparison, bottomRow)
      ? [route]
      : [];
  });
  const firstSteps = bottomObjectiveRoutes.flatMap((route) => route.length > 0 ? [route[0]!] : []);
  const landingMatches = firstSteps.filter((step) => sameLanding(step.landing, replay.landing));
  const expected = replayOutcomeAfterRefill(replay, refill);
  const outcomeMatches = landingMatches.filter((step) =>
    step.linesCleared === replay.linesCleared &&
    step.garbageRowsCleared === replay.garbageRowsCleared &&
    step.garbageRowsFed === expected.rowsFed &&
    step.objectiveComplete === expected.objectiveComplete &&
    step.topOut === expected.topOut &&
    sameCells(expected.board, step.board) &&
    sameCells(expected.garbageMask, step.garbageMask)
  );

  return {
    status: outcomeMatches.length > 0
      ? "matched-bounded-bottom-row-route-witness"
      : landingMatches.length > 0
        ? "landing-matched-but-bottom-row-route-outcome-differed"
        : "not-observed-within-bounded-bottom-row-route-search",
    retainedLandingMatches: landingMatches.length,
    retainedOutcomeMatches: outcomeMatches.length,
    retainedBottomObjectiveRoutes: bottomObjectiveRoutes.length,
  };
}
