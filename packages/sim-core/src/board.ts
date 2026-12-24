import { pieceCells, type PieceState } from "./pieces.ts";

export const BOARD_WIDTH = 10;
export const BOARD_HEIGHT = 40;
export const VISIBLE_HEIGHT = 20;
export const HIDDEN_HEIGHT = 20;
export type Board = Uint8Array;

export function createEmptyBoard(): Board {
  return new Uint8Array(BOARD_WIDTH * BOARD_HEIGHT);
}

function assertBoard(board: Board): void {
  if (!(board instanceof Uint8Array) || board.length !== BOARD_WIDTH * BOARD_HEIGHT) {
    throw new TypeError("Board must be a 10×40 Uint8Array");
  }
  for (const cell of board) {
    if (cell !== 0 && cell !== 1) throw new RangeError("Board cells must be 0 or 1");
  }
}

export function collides(board: Board, state: PieceState): boolean {
  assertBoard(board);
  for (const cell of pieceCells(state)) {
    if (cell.x < 0 || cell.x >= BOARD_WIDTH || cell.y < 0 || cell.y >= BOARD_HEIGHT) {
      return true;
    }
    if (board[cell.y * BOARD_WIDTH + cell.x] === 1) return true;
  }
  return false;
}

export function movePiece(
  board: Board,
  state: PieceState,
  dx: number,
  dy: number,
): PieceState | null {
  if (!Number.isInteger(dx) || !Number.isInteger(dy)) {
    throw new TypeError("Piece movement deltas must be integers");
  }
  const candidate = { ...state, x: state.x + dx, y: state.y + dy };
  return collides(board, candidate) ? null : candidate;
}

export function hardDrop(board: Board, state: PieceState): PieceState {
  assertBoard(board);
  if (collides(board, state)) throw new RangeError("Cannot hard-drop a colliding active piece");
  let landed = state;
  while (true) {
    const next = { ...landed, y: landed.y + 1 };
    if (collides(board, next)) return landed;
    landed = next;
  }
}

export function lockPiece(board: Board, state: PieceState): Board {
  assertBoard(board);
  if (collides(board, state)) throw new RangeError("Cannot lock a colliding active piece");
  const locked = board.slice();
  for (const cell of pieceCells(state)) {
    locked[cell.y * BOARD_WIDTH + cell.x] = 1;
  }
  return locked;
}
