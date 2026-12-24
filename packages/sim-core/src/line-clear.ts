import { BOARD_HEIGHT, BOARD_WIDTH, lockPiece, type Board } from "./board.ts";
import { clearFullLinesWithGarbage, type GarbageAwareLineClearResult } from "./garbage-provenance.ts";
import type { PieceState } from "./pieces.ts";

export type LineClearResult = {
  board: Board;
  clearedRows: number[];
  linesCleared: number;
};

export type LockClearResolution = LineClearResult & {
  cumulativeLinesBefore: number;
  cumulativeLinesAfter: number;
  status: "continue" | "complete";
};

export type LockClearGarbageResolution = LockClearResolution & {
  garbageMask: Uint8Array;
  garbageRowsCleared: number;
  garbageCellsCleared: number;
};

/** Remove all full rows simultaneously and compact remaining rows towards the floor. */
export function clearFullLines(board: Board): LineClearResult {
  if (!(board instanceof Uint8Array) || board.length !== BOARD_WIDTH * BOARD_HEIGHT) {
    throw new TypeError("Board must be a 10×40 Uint8Array");
  }

  const clearedRows: number[] = [];
  const compacted = new Uint8Array(board.length);
  let writeRow = BOARD_HEIGHT - 1;

  for (let readRow = BOARD_HEIGHT - 1; readRow >= 0; readRow -= 1) {
    const start = readRow * BOARD_WIDTH;
    let full = true;
    for (let x = 0; x < BOARD_WIDTH; x += 1) {
      const cell = board[start + x];
      if (cell !== 0 && cell !== 1) {
        throw new RangeError("Board cells must be 0 or 1");
      }
      if (cell === 0) full = false;
    }

    if (full) {
      clearedRows.push(readRow);
      continue;
    }

    compacted.set(board.subarray(start, start + BOARD_WIDTH), writeRow * BOARD_WIDTH);
    writeRow -= 1;
  }

  while (writeRow >= 0) {
    compacted.fill(0, writeRow * BOARD_WIDTH, (writeRow + 1) * BOARD_WIDTH);
    writeRow -= 1;
  }

  return { board: compacted, clearedRows, linesCleared: clearedRows.length };
}

/** Lock one legal piece, clear all full rows, then evaluate the 40-line target. */
export function resolveLockAndClear(
  board: Board,
  piece: PieceState,
  cumulativeLinesBefore: number,
): LockClearResolution {
  if (!Number.isInteger(cumulativeLinesBefore) || cumulativeLinesBefore < 0) {
    throw new RangeError("Cumulative lines must be a non-negative integer");
  }

  const lockedBoard = lockPiece(board, piece);
  const cleared = clearFullLines(lockedBoard);
  const cumulativeLinesAfter = cumulativeLinesBefore + cleared.linesCleared;

  return {
    ...cleared,
    cumulativeLinesBefore,
    cumulativeLinesAfter,
    status: cumulativeLinesAfter >= 40 ? "complete" : "continue",
  };
}

/** Lock a piece and clear rows while keeping original-garbage provenance aligned. */
export function resolveLockAndClearWithGarbage(
  board: Board,
  garbageMask: Uint8Array,
  piece: PieceState,
  cumulativeLinesBefore: number,
): LockClearGarbageResolution {
  if (!Number.isInteger(cumulativeLinesBefore) || cumulativeLinesBefore < 0) {
    throw new RangeError("Cumulative lines must be a non-negative integer");
  }

  const lockedBoard = lockPiece(board, piece);
  const cleared: GarbageAwareLineClearResult = clearFullLinesWithGarbage(lockedBoard, garbageMask);
  const cumulativeLinesAfter = cumulativeLinesBefore + cleared.linesCleared;

  return {
    board: cleared.board,
    garbageMask: cleared.garbageMask,
    clearedRows: cleared.clearedRows,
    linesCleared: cleared.linesCleared,
    garbageRowsCleared: cleared.garbageRowsCleared,
    garbageCellsCleared: cleared.garbageCellsCleared,
    cumulativeLinesBefore,
    cumulativeLinesAfter,
    // Cheese completion is based on original garbage rows, not the Sprint 40-line target.
    status: "continue",
  };
}
