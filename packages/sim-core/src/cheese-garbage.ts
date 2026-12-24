import { BOARD_HEIGHT, BOARD_WIDTH, createEmptyBoard, type Board } from "./board.ts";
import { parseSeedWordsHex, Xoshiro128StarStar, type SeedWordsHex } from "./randomiser.ts";

export const CHEESE_GARBAGE_GENERATOR_VERSION = "utetris.cheese-garbage-v1";
export const CHEESE_RACE_GARBAGE_GENERATOR_VERSION = "utetris.cheese-garbage-queue-v1";
export const CHEESE_RACE_GARBAGE_ROWS = 100;
export const DEFAULT_CHEESE_GARBAGE_HEIGHT = 10;
export const MAX_CHEESE_GARBAGE_HEIGHT = 20;

export type GeneratedGarbageField = {
  board: Board;
  garbageMask: Uint8Array;
  /** Hole column for each generated row, ordered from top to bottom. */
  holes: number[];
  height: number;
  generatorVersion: typeof CHEESE_GARBAGE_GENERATOR_VERSION;
};

const GARBAGE_STREAM_SALT = [
  0x9e3779b9,
  0x243f6a88,
  0xb7e15162,
  0xdeadbeef,
] as const;

/**
 * Derive a dedicated deterministic PRNG state for garbage generation.
 * The piece queue continues to use the original run seed and is not consumed
 * or advanced by this generator.
 */
function deriveGarbageSeed(seed: SeedWordsHex): SeedWordsHex {
  const words = parseSeedWordsHex(seed);
  const derived = Array.from(words, (word, index) => (word ^ GARBAGE_STREAM_SALT[index]) >>> 0);
  if (derived.every((word) => word === 0)) derived[0] = 1;

  return derived.map((word) => word.toString(16).padStart(8, "0")) as unknown as SeedWordsHex;
}

/**
 * Create a reproducible Cheese-style garbage field with one random hole per row.
 * Rows are placed at the bottom of the 40-row board. This is deliberately a
 * simple first generator: it does not alter the seven-bag queue or optimise
 * the board for a particular solution.
 */
export function createCheeseGarbageField(
  seed: SeedWordsHex,
  height = DEFAULT_CHEESE_GARBAGE_HEIGHT,
): GeneratedGarbageField {
  if (!Number.isInteger(height) || height < 1 || height > MAX_CHEESE_GARBAGE_HEIGHT) {
    throw new RangeError(`Garbage height must be an integer from 1 through ${MAX_CHEESE_GARBAGE_HEIGHT}`);
  }

  const random = new Xoshiro128StarStar(parseSeedWordsHex(deriveGarbageSeed(seed)));
  const board = createEmptyBoard();
  const garbageMask = new Uint8Array(board.length);
  const holes: number[] = [];
  const firstRow = BOARD_HEIGHT - height;

  for (let offset = 0; offset < height; offset += 1) {
    const row = firstRow + offset;
    const hole = random.bounded(BOARD_WIDTH);
    holes.push(hole);

    const start = row * BOARD_WIDTH;
    for (let column = 0; column < BOARD_WIDTH; column += 1) {
      if (column === hole) continue;
      board[start + column] = 1;
      garbageMask[start + column] = 1;
    }
  }

  return {
    board,
    garbageMask,
    holes,
    height,
    generatorVersion: CHEESE_GARBAGE_GENERATOR_VERSION,
  };
}

export type GeneratedCheeseRaceField = Omit<GeneratedGarbageField, "generatorVersion"> & {
  /** Complete deterministic hole sequence; only the first height rows are initially visible. */
  holes: number[];
  target: typeof CHEESE_RACE_GARBAGE_ROWS;
  generatorVersion: typeof CHEESE_RACE_GARBAGE_GENERATOR_VERSION;
};

/** Create a bounded initial Cheese stack plus the deterministic 100-row refill sequence. */
export function createCheeseRaceGarbageField(
  seed: SeedWordsHex,
  initialHeight = DEFAULT_CHEESE_GARBAGE_HEIGHT,
): GeneratedCheeseRaceField {
  if (!Number.isInteger(initialHeight) || initialHeight < 1 || initialHeight > MAX_CHEESE_GARBAGE_HEIGHT) {
    throw new RangeError('Initial Cheese Race height must be an integer from 1 through ' + MAX_CHEESE_GARBAGE_HEIGHT);
  }
  const random = new Xoshiro128StarStar(parseSeedWordsHex(deriveGarbageSeed(seed)));
  const holes = Array.from({ length: CHEESE_RACE_GARBAGE_ROWS }, () => random.bounded(BOARD_WIDTH));
  const board = createEmptyBoard();
  const garbageMask = new Uint8Array(board.length);
  const firstRow = BOARD_HEIGHT - initialHeight;
  for (let offset = 0; offset < initialHeight; offset += 1) {
    const row = firstRow + offset;
    const hole = holes[offset];
    const start = row * BOARD_WIDTH;
    for (let column = 0; column < BOARD_WIDTH; column += 1) {
      if (column === hole) continue;
      board[start + column] = 1;
      garbageMask[start + column] = 1;
    }
  }
  return {
    board, garbageMask, holes, height: initialHeight,
    target: CHEESE_RACE_GARBAGE_ROWS,
    generatorVersion: CHEESE_RACE_GARBAGE_GENERATOR_VERSION,
  };
}

/** Push one deterministic original-garbage row from the floor. */
export function pushCheeseGarbageRow(
  board: Board, garbageMask: Uint8Array, hole: number,
): { board: Board; garbageMask: Uint8Array } {
  if (!(board instanceof Uint8Array) || board.length !== BOARD_WIDTH * BOARD_HEIGHT) {
    throw new TypeError('Board must be a 10×40 Uint8Array');
  }
  if (!(garbageMask instanceof Uint8Array) || garbageMask.length !== board.length) {
    throw new TypeError('Garbage mask must be a 10×40 Uint8Array');
  }
  if (!Number.isInteger(hole) || hole < 0 || hole >= BOARD_WIDTH) {
    throw new RangeError('Garbage hole must be a board column');
  }
  for (let index = 0; index < board.length; index += 1) {
    if (board[index] !== 0 && board[index] !== 1) throw new RangeError('Board cells must be 0 or 1');
    if (garbageMask[index] !== 0 && garbageMask[index] !== 1) throw new RangeError('Garbage mask cells must be 0 or 1');
    if (garbageMask[index] === 1 && board[index] !== 1) {
      throw new RangeError('Garbage mask cannot mark an empty board cell');
    }
  }
  const nextBoard = board.slice();
  const nextMask = garbageMask.slice();
  nextBoard.copyWithin(0, BOARD_WIDTH);
  nextMask.copyWithin(0, BOARD_WIDTH);
  const bottom = (BOARD_HEIGHT - 1) * BOARD_WIDTH;
  nextBoard.fill(1, bottom, bottom + BOARD_WIDTH);
  nextMask.fill(1, bottom, bottom + BOARD_WIDTH);
  nextBoard[bottom + hole] = 0;
  nextMask[bottom + hole] = 0;
  return { board: nextBoard, garbageMask: nextMask };
}
