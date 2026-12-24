import { BOARD_HEIGHT, BOARD_WIDTH, type Board } from "./board.ts";

export type GarbageAwareLineClearResult = {
  board: Board;
  garbageMask: Uint8Array;
  clearedRows: number[];
  linesCleared: number;
  /** Cleared rows that contained at least one original garbage cell. */
  garbageRowsCleared: number;
  /** Original garbage cells removed by the cleared rows. */
  garbageCellsCleared: number;
};

function assertBoardAndMask(board: Board, garbageMask: Uint8Array): void {
  const expectedLength = BOARD_WIDTH * BOARD_HEIGHT;
  if (!(board instanceof Uint8Array) || board.length !== expectedLength) {
    throw new TypeError("Board must be a 10×40 Uint8Array");
  }
  if (!(garbageMask instanceof Uint8Array) || garbageMask.length !== expectedLength) {
    throw new TypeError("Garbage mask must be a 10×40 Uint8Array");
  }

  for (let index = 0; index < expectedLength; index += 1) {
    const cell = board[index];
    const garbage = garbageMask[index];
    if (cell !== 0 && cell !== 1) throw new RangeError("Board cells must be 0 or 1");
    if (garbage !== 0 && garbage !== 1) throw new RangeError("Garbage mask cells must be 0 or 1");
    if (garbage === 1 && cell !== 1) {
      throw new RangeError("Garbage mask cannot mark an empty board cell");
    }
  }
}

/**
 * Clear full rows while compacting original-garbage provenance alongside the board.
 *
 * A row counts as a garbage row only when at least one cell in that row was
 * marked as original garbage before the clear. Player-built line clears do not
 * count as garbage progress. Both outputs are detached arrays.
 */
export function clearFullLinesWithGarbage(
  board: Board,
  garbageMask: Uint8Array,
): GarbageAwareLineClearResult {
  assertBoardAndMask(board, garbageMask);

  const clearedRows: number[] = [];
  const compactedBoard = new Uint8Array(board.length);
  const compactedGarbageMask = new Uint8Array(garbageMask.length);
  let writeRow = BOARD_HEIGHT - 1;
  let garbageRowsCleared = 0;
  let garbageCellsCleared = 0;

  for (let readRow = BOARD_HEIGHT - 1; readRow >= 0; readRow -= 1) {
    const start = readRow * BOARD_WIDTH;
    let full = true;
    let rowGarbageCells = 0;

    for (let x = 0; x < BOARD_WIDTH; x += 1) {
      if (board[start + x] === 0) full = false;
      rowGarbageCells += garbageMask[start + x];
    }

    if (full) {
      clearedRows.push(readRow);
      if (rowGarbageCells > 0) {
        garbageRowsCleared += 1;
        garbageCellsCleared += rowGarbageCells;
      }
      continue;
    }

    const destination = writeRow * BOARD_WIDTH;
    compactedBoard.set(board.subarray(start, start + BOARD_WIDTH), destination);
    compactedGarbageMask.set(
      garbageMask.subarray(start, start + BOARD_WIDTH),
      destination,
    );
    writeRow -= 1;
  }

  return {
    board: compactedBoard,
    garbageMask: compactedGarbageMask,
    clearedRows,
    linesCleared: clearedRows.length,
    garbageRowsCleared,
    garbageCellsCleared,
  };
}
