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
export function replayBlockfishFirstPlacement(
  input: BlockfishFirstPlacementReplayInput,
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

  const opportunities = enumeratePlacementOpportunities(board, pieceUsed);
  const matched = opportunities.status === "available"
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
    comparableToCurrentRouteSearch: !usedHold && matched !== undefined,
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
