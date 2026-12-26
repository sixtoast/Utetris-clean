import type { Board } from "./board.ts";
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
  | "matched-bounded-route-witness"
  | "landing-matched-but-refill-outcome-differed"
  | "not-observed-within-bounded-route-search";

export type BlockfishRouteMatch = {
  status: BlockfishRouteMatchStatus;
  retainedLandingMatches: number;
  retainedOutcomeMatches: number;
};

function hasHiddenOccupancy(board: Board): boolean {
  for (let index = 0; index < 20 * 10; index += 1) {
    if (board[index] === 1) return true;
  }
  return false;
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
): BlockfishRouteMatch {
  if (replay.status !== "reproduced" || !replay.inputPathFullyApplied) {
    return { status: "not-replayed", retainedLandingMatches: 0, retainedOutcomeMatches: 0 };
  }
  if (replay.firstPlacementUsesHold) {
    return { status: "not-comparable-hold-not-modelled", retainedLandingMatches: 0, retainedOutcomeMatches: 0 };
  }
  if (!routeSearch || !refill) {
    return { status: "not-run-missing-refill-metadata", retainedLandingMatches: 0, retainedOutcomeMatches: 0 };
  }

  const firstSteps = routeSearch.routes.flatMap((route) => route.length > 0 ? [route[0]!] : []);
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
      ? "matched-bounded-route-witness"
      : landingMatches.length > 0
        ? "landing-matched-but-refill-outcome-differed"
        : "not-observed-within-bounded-route-search",
    retainedLandingMatches: landingMatches.length,
    retainedOutcomeMatches: outcomeMatches.length,
  };
}
