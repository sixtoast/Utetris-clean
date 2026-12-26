import {
  BOARD_HEIGHT,
  BOARD_WIDTH,
  collides,
  hardDrop,
  lockPiece,
  movePiece,
  type Board,
} from "./board.ts";
import { clearFullLinesWithGarbage } from "./garbage-provenance.ts";
import { pushCheeseGarbageRow } from "./cheese-garbage.ts";
import {
  enumeratePlacementOpportunities,
  type PlacementInputAction,
} from "./placement-opportunity.ts";
import { createSpawnState, pieceCells, type PieceState } from "./pieces.ts";
import type { Piece } from "./randomiser.ts";
import { rotatePiece } from "./rotation.ts";

export type BlockfishInput =
  | "left"
  | "right"
  | "cw"
  | "ccw"
  | "hold"
  | "sd"
  | "hd";

export type BlockfishFirstPlacementReplayInput = {
  board: Board;
  garbageMask: Uint8Array;
  activePiece: Piece;
  previewPieces: readonly Piece[];
  holdPiece: Piece | null;
  holdUsedThisPiece?: boolean;
  inputs: readonly BlockfishInput[];
};

export type BlockfishFirstPlacementReplay =
  | {
      status: "reproduced";
      inputPath: BlockfishInput[];
      firstPlacementUsesHold: boolean;
      pieceUsed: Piece;
      holdAfter: Piece | null;
      nextActivePieceAfterLock: Piece | null;
      previewPiecesAfterLock: Piece[];
      landing: PieceState;
      landingCells: Array<{ x: number; y: number }>;
      canonicalInputPath: PlacementInputAction[] | null;
      matchedPlacementOpportunity: boolean;
      comparableToCurrentRouteSearch: boolean;
      blockedActions: Array<{ index: number; action: BlockfishInput }>;
      /** False when one or more solver inputs were blocked and therefore applied as no-ops. */
      inputPathFullyApplied: boolean;
      resultingBoard: Board;
      resultingGarbageMask: Uint8Array;
      linesCleared: number;
      garbageRowsCleared: number;
      garbageCellsCleared: number;
      bottomGarbageRowCleared: boolean;
      limitations: readonly string[];
    }
  | {
      status: "rejected";
      reason: string;
    };

const LIMITATIONS = [
  "Replays discrete geometric inputs only; gravity timing, lock delay and DAS/ARR are not simulated.",
  "Blockfish SD is a sonic-drop-to-landing action, not a one-cell soft drop; it is replayed as an instant non-locking drop.",
  "A blocked movement or rotation is treated as a no-op, matching ordinary game input handling, and is reported in blockedActions.",
  "HOLD is replayed for this first placement, but the current multi-piece downstack route search does not model future HOLD. Hold-using results are therefore not directly comparable to that search.",
  "Placement-opportunity matching uses the current untimed SRS reachability set, not proof of timed-control reachability.",
] as const;

const VALID_PIECES = new Set<Piece>(["I", "J", "L", "O", "S", "T", "Z"]);

function sameLanding(left: PieceState, right: PieceState): boolean {
  return left.type === right.type &&
    left.orientation === right.orientation &&
    left.x === right.x &&
    left.y === right.y;
}

function rejected(reason: string): BlockfishFirstPlacementReplay {
  return { status: "rejected", reason };
}

/**
 * Replay one Blockfish first-placement input sequence through UTetris's
 * canonical SRS and garbage-provenance engine. This validates a solver path;
 * it does not grade the move or claim that the solver's ranking is optimal.
 */
function replayBlockfishPlacement(
  input: BlockfishFirstPlacementReplayInput,
  includeOpportunityMatch: boolean,
): BlockfishFirstPlacementReplay {
  const {
    board,
    garbageMask,
    activePiece,
    previewPieces,
    holdPiece,
    holdUsedThisPiece = false,
    inputs,
  } = input;

  if (!(board instanceof Uint8Array) || board.length !== BOARD_WIDTH * BOARD_HEIGHT) {
    return rejected("invalid-board: expected a 10×40 Uint8Array");
  }
  if (!(garbageMask instanceof Uint8Array) || garbageMask.length !== board.length) {
    return rejected("invalid-garbage-mask: expected a 10×40 Uint8Array");
  }
  if (!VALID_PIECES.has(activePiece) ||
      (holdPiece !== null && !VALID_PIECES.has(holdPiece)) ||
      !Array.isArray(previewPieces) ||
      previewPieces.some((piece) => !VALID_PIECES.has(piece))) {
    return rejected("invalid-piece-state");
  }
  if (holdUsedThisPiece) return rejected("hold-already-used");
  if (!Array.isArray(inputs) || inputs.length === 0) return rejected("empty-input-path");
  if (inputs.some((action) => !["left", "right", "cw", "ccw", "hold", "sd", "hd"].includes(action))) {
    return rejected("unknown-input");
  }
  const hardDropIndexes = inputs.flatMap((action, index) => action === "hd" ? [index] : []);
  if (hardDropIndexes.length !== 1) return rejected("expected-exactly-one-hard-drop");
  if (hardDropIndexes[0] !== inputs.length - 1) return rejected("hard-drop-must-be-final-input");

  let initialValidation: ReturnType<typeof clearFullLinesWithGarbage>;
  try {
    initialValidation = clearFullLinesWithGarbage(board, garbageMask);
  } catch (error) {
    return rejected(`invalid-position: ${error instanceof Error ? error.message : String(error)}`);
  }
  if (initialValidation.linesCleared > 0) return rejected("position-contains-a-full-row");

  let pieceUsed = activePiece;
  let holdAfter = holdPiece;
  let queueAfterHold = [...previewPieces];
  let state = createSpawnState(pieceUsed);
  if (collides(board, state)) return rejected("active-piece-spawn-blocked");

  let usedHold = false;
  const blockedActions: Array<{ index: number; action: BlockfishInput }> = [];
  let landing: PieceState | null = null;

  for (let index = 0; index < inputs.length; index += 1) {
    const action = inputs[index];

    if (action === "hd") {
      landing = hardDrop(board, state);
      break;
    }

    if (action === "hold") {
      if (usedHold) return rejected("multiple-holds-in-one-placement");
      if (holdAfter === null) {
        if (queueAfterHold.length === 0) return rejected("hold-needs-a-preview-piece");
        pieceUsed = queueAfterHold.shift()!;
      } else {
        pieceUsed = holdAfter;
      }
      holdAfter = activePiece;
      state = createSpawnState(pieceUsed);
      if (collides(board, state)) return rejected("held-piece-spawn-blocked");
      usedHold = true;
      continue;
    }

    if (action === "sd") {
      state = hardDrop(board, state);
      continue;
    }

    if (action === "left" || action === "right") {
      const dx = action === "left" ? -1 : 1;
      const moved = movePiece(board, state, dx, 0);
      if (moved) state = moved;
      else blockedActions.push({ index, action });
      continue;
    }

    const direction = action === "cw" ? "cw" : "ccw";
    const rotated = rotatePiece(board, state, direction);
    if (rotated) state = rotated.state;
    else blockedActions.push({ index, action });
  }

  if (!landing) return rejected("hard-drop-did-not-produce-a-landing");

  let cleared: ReturnType<typeof clearFullLinesWithGarbage>;
  try {
    cleared = clearFullLinesWithGarbage(lockPiece(board, landing), garbageMask);
  } catch (error) {
    return rejected(`canonical-lock-failed: ${error instanceof Error ? error.message : String(error)}`);
  }

  let bottomGarbageCells = 0;
  const bottomOffset = (BOARD_HEIGHT - 1) * BOARD_WIDTH;
  for (let x = 0; x < BOARD_WIDTH; x += 1) {
    bottomGarbageCells += garbageMask[bottomOffset + x];
  }
  const bottomGarbageRowCleared =
    bottomGarbageCells > 0 && cleared.clearedRows.includes(BOARD_HEIGHT - 1);

  const opportunities = includeOpportunityMatch
    ? enumeratePlacementOpportunities(board, pieceUsed)
    : null;
  const matched = opportunities?.status === "available"
    ? opportunities.candidates.find((candidate) => sameLanding(candidate.landing, landing))
    : undefined;

  return {
    status: "reproduced",
    inputPath: [...inputs],
    firstPlacementUsesHold: usedHold,
    pieceUsed,
    holdAfter,
    nextActivePieceAfterLock: queueAfterHold[0] ?? null,
    previewPiecesAfterLock: queueAfterHold.slice(1),
    landing: { ...landing },
    landingCells: pieceCells(landing),
    canonicalInputPath: matched ? [...matched.inputPath] : null,
    matchedPlacementOpportunity: matched !== undefined,
    comparableToCurrentRouteSearch: includeOpportunityMatch && !usedHold && matched !== undefined,
    blockedActions,
    inputPathFullyApplied: blockedActions.length === 0,
    resultingBoard: cleared.board,
    resultingGarbageMask: cleared.garbageMask,
    linesCleared: cleared.linesCleared,
    garbageRowsCleared: cleared.garbageRowsCleared,
    garbageCellsCleared: cleared.garbageCellsCleared,
    bottomGarbageRowCleared,
    limitations: LIMITATIONS,
  };
}




/** Replay one Blockfish placement and compare its landing with UTetris's geometric opportunity set. */
export function replayBlockfishFirstPlacement(
  input: BlockfishFirstPlacementReplayInput,
): BlockfishFirstPlacementReplay {
  return replayBlockfishPlacement(input, true);
}

export type BlockfishPlacementSequenceReplayInput = Omit<
  BlockfishFirstPlacementReplayInput,
  "inputs"
> & {
  /** One discrete input path per Blockfish hard-drop/lock, in solver order. */
  placements: readonly (readonly BlockfishInput[])[];
  /** Exact Cheese 100L refill state. Omit only for a no-refill Blockfish-model replay. */
  refill?: {
    holes: readonly number[];
    rowsGenerated: number;
    rowsCleared: number;
    rowsTarget: number;
  };
};

type BlockfishPlacementSequenceReplayStep = {
  placementIndex: number;
  pieceUsed: Piece;
  usedHold: boolean;
  landing: PieceState;
  landingCells: Array<{ x: number; y: number }>;
  inputPathFullyApplied: boolean;
  blockedActions: Array<{ index: number; action: BlockfishInput }>;
  linesCleared: number;
  garbageRowsCleared: number;
  garbageCellsCleared: number;
  garbageRowsFed: number;
  resultingBoard: Board;
  resultingGarbageMask: Uint8Array;
};

type BlockfishPlacementSequenceReplayDetails = {
  placementsRequested: number;
  placementsReplayed: number;
  completedAllPlacements: boolean;
  replayedPrefixFullyApplied: boolean;
  allInputPathsFullyApplied: boolean;
  terminalStatus: "placements-complete" | "top-out" | "100l-complete" | "input-rejected" | "queue-exhausted";
  steps: BlockfishPlacementSequenceReplayStep[];
  finalBoard: Board;
  finalGarbageMask: Uint8Array;
  holdPiece: Piece | null;
  nextActivePiece: Piece | null;
  previewPieces: Piece[];
  refillState: {
    rowsGenerated: number;
    rowsCleared: number;
    rowsTarget: number;
  } | null;
  totalLinesCleared: number;
  totalGarbageRowsCleared: number;
  totalGarbageCellsCleared: number;
  totalGarbageRowsFed: number;
};

export type BlockfishPlacementSequenceReplay =
  | ({ status: "reproduced" } & BlockfishPlacementSequenceReplayDetails)
  | ({ status: "partial"; reason: string } & BlockfishPlacementSequenceReplayDetails)
  | {
      status: "rejected";
      reason: string;
    };

function hasHiddenRowOccupancy(board: Board): boolean {
  for (let index = 0; index < 20 * BOARD_WIDTH; index += 1) {
    if (board[index] === 1) return true;
  }
  return false;
}

/**
 * Replay a complete Blockfish suggestion (one input segment per hard drop)
 * through UTetris's canonical placement, line-clear and garbage-provenance
 * rules. With refill omitted this follows the no-refill solver model; with
 * exact refill metadata it also feeds the replay's real 100L hole sequence.
 *
 * This checks whether the supplied inputs can be replayed. It does not grade
 * the placements or establish that Blockfish's ranking is optimal.
 */
export function replayBlockfishPlacementSequence(
  input: BlockfishPlacementSequenceReplayInput,
): BlockfishPlacementSequenceReplay {
  const {
    board: initialBoard,
    garbageMask: initialGarbageMask,
    activePiece: initialActivePiece,
    previewPieces: initialPreviewPieces,
    holdPiece: initialHoldPiece,
    holdUsedThisPiece = false,
    placements,
    refill: initialRefill,
  } = input;

  if (!Array.isArray(placements) || placements.length === 0) {
    return { status: "rejected", reason: "empty-placement-sequence" };
  }
  if (placements.length > 5) {
    return { status: "rejected", reason: "placement-sequence-exceeds-five-piece-horizon" };
  }
  if (holdUsedThisPiece) {
    return { status: "rejected", reason: "hold-already-used" };
  }
  if (initialRefill) {
    const refill = initialRefill;
    if (!Array.isArray(refill.holes) ||
        !Number.isSafeInteger(refill.rowsTarget) ||
        refill.rowsTarget < 1 ||
        refill.rowsTarget > refill.holes.length ||
        !Number.isSafeInteger(refill.rowsGenerated) ||
        refill.rowsGenerated < 0 ||
        refill.rowsGenerated > refill.rowsTarget ||
        !Number.isSafeInteger(refill.rowsCleared) ||
        refill.rowsCleared < 0 ||
        refill.rowsCleared > refill.rowsTarget ||
        refill.rowsGenerated < refill.rowsCleared ||
        Array.from({ length: refill.holes.length }, (_, index) => refill.holes[index])
          .some((hole) => !Number.isInteger(hole) || hole! < 0 || hole! >= BOARD_WIDTH)) {
      return { status: "rejected", reason: "invalid-100l-refill-state" };
    }
  }

  let board = initialBoard;
  let garbageMask = initialGarbageMask;
  let activePiece: Piece | null = initialActivePiece;
  let previewPieces = [...initialPreviewPieces];
  let holdPiece = initialHoldPiece;
  let rowsGenerated = initialRefill?.rowsGenerated ?? 0;
  let rowsCleared = initialRefill?.rowsCleared ?? 0;
  let terminalStatus: BlockfishPlacementSequenceReplayDetails["terminalStatus"] = "placements-complete";
  const steps: BlockfishPlacementSequenceReplayStep[] = [];
  let totalLinesCleared = 0;
  let totalGarbageRowsCleared = 0;
  let totalGarbageCellsCleared = 0;
  let totalGarbageRowsFed = 0;

  const finish = (
    status: "reproduced" | "partial",
    reason?: string,
  ): BlockfishPlacementSequenceReplay => {
    const allPlacementsReplayed = steps.length === placements.length;
    const completedAllPlacements = allPlacementsReplayed &&
      terminalStatus !== "top-out" &&
      terminalStatus !== "input-rejected" &&
      terminalStatus !== "queue-exhausted";
    const details: BlockfishPlacementSequenceReplayDetails = {
      placementsRequested: placements.length,
      placementsReplayed: steps.length,
      completedAllPlacements,
      replayedPrefixFullyApplied: steps.length > 0 && steps.every((step) => step.inputPathFullyApplied),
      allInputPathsFullyApplied: allPlacementsReplayed &&
        steps.every((step) => step.inputPathFullyApplied),
      terminalStatus,
      steps,
      finalBoard: board.slice(),
      finalGarbageMask: garbageMask.slice(),
      holdPiece,
      nextActivePiece: activePiece,
      previewPieces,
      refillState: initialRefill ? { rowsGenerated, rowsCleared, rowsTarget: initialRefill.rowsTarget } : null,
      totalLinesCleared,
      totalGarbageRowsCleared,
      totalGarbageCellsCleared,
      totalGarbageRowsFed,
    };
    return status === "partial"
      ? { status, reason: reason ?? "incomplete-placement-sequence", ...details }
      : { status, ...details };
  };

  for (let index = 0; index < placements.length; index += 1) {
    if (activePiece === null) {
      terminalStatus = "queue-exhausted";
      const holdOnlyTail = holdPiece !== null && placements[index]?.[0] === "hold";
      return finish(
        "partial",
        holdOnlyTail
          ? "blockfish-hold-only-terminal-placement-not-spawnable-in-utetris"
          : "placement-sequence-exceeds-known-piece-queue",
      );
    }
    const replay = replayBlockfishPlacement({
      board,
      garbageMask,
      activePiece,
      previewPieces,
      holdPiece,
      holdUsedThisPiece: false,
      inputs: placements[index]!,
    }, false);
    if (replay.status !== "reproduced") {
      const reason = "placement-" + (index + 1) + "-" + replay.reason;
      if (index === 0) return { status: "rejected", reason };
      terminalStatus = "input-rejected";
      return finish("partial", reason);
    }

    board = replay.resultingBoard;
    garbageMask = replay.resultingGarbageMask;
    totalLinesCleared += replay.linesCleared;
    totalGarbageRowsCleared += replay.garbageRowsCleared;
    totalGarbageCellsCleared += replay.garbageCellsCleared;

    let garbageRowsFed = 0;
    const targetComplete = Boolean(initialRefill &&
      rowsCleared + replay.garbageRowsCleared >= initialRefill.rowsTarget);
    let topOut = !targetComplete && hasHiddenRowOccupancy(board);

    if (initialRefill && !targetComplete && !topOut && replay.garbageRowsCleared > 0) {
      const remainingToGenerate = initialRefill.rowsTarget - rowsGenerated;
      const rowsToFeed = Math.min(replay.garbageRowsCleared, remainingToGenerate);
      for (let row = 0; row < rowsToFeed; row += 1) {
        const hole = initialRefill.holes[rowsGenerated];
        if (hole === undefined) {
          terminalStatus = "input-rejected";
          return finish("partial", "100l-refill-hole-sequence-exhausted");
        }
        const fed = pushCheeseGarbageRow(board, garbageMask, hole);
        board = fed.board;
        garbageMask = fed.garbageMask;
        rowsGenerated += 1;
        garbageRowsFed += 1;
        if (hasHiddenRowOccupancy(board)) {
          topOut = true;
          break;
        }
      }
    }

    rowsCleared += replay.garbageRowsCleared;
    totalGarbageRowsFed += garbageRowsFed;
    steps.push({
      placementIndex: index + 1,
      pieceUsed: replay.pieceUsed,
      usedHold: replay.firstPlacementUsesHold,
      landing: replay.landing,
      landingCells: replay.landingCells,
      inputPathFullyApplied: replay.inputPathFullyApplied,
      blockedActions: replay.blockedActions,
      linesCleared: replay.linesCleared,
      garbageRowsCleared: replay.garbageRowsCleared,
      garbageCellsCleared: replay.garbageCellsCleared,
      garbageRowsFed,
      resultingBoard: board.slice(),
      resultingGarbageMask: garbageMask.slice(),
    });

    holdPiece = replay.holdAfter;
    if (targetComplete) {
      terminalStatus = "100l-complete";
      activePiece = null;
      break;
    }
    if (topOut) {
      terminalStatus = "top-out";
      activePiece = null;
      break;
    }

    activePiece = replay.nextActivePieceAfterLock;
    previewPieces = replay.previewPiecesAfterLock;
  }

  return finish("reproduced");
}
