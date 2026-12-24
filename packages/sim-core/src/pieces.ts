import type { Piece } from "./randomiser.ts";

export type Orientation = 0 | 1 | 2 | 3;
export type PieceState = {
  type: Piece;
  orientation: Orientation;
  x: number;
  y: number;
};

export const PIECE_MASKS: Readonly<Record<Piece, readonly (readonly string[])[]>> = {
  I: [
    ["0000", "1111", "0000", "0000"],
    ["0010", "0010", "0010", "0010"],
    ["0000", "0000", "1111", "0000"],
    ["0100", "0100", "0100", "0100"],
  ],
  J: [
    ["100", "111", "000"],
    ["011", "010", "010"],
    ["000", "111", "001"],
    ["010", "010", "110"],
  ],
  L: [
    ["001", "111", "000"],
    ["010", "010", "011"],
    ["000", "111", "100"],
    ["110", "010", "010"],
  ],
  O: [
    ["11", "11"],
    ["11", "11"],
    ["11", "11"],
    ["11", "11"],
  ],
  S: [
    ["011", "110", "000"],
    ["010", "011", "001"],
    ["000", "011", "110"],
    ["100", "110", "010"],
  ],
  T: [
    ["010", "111", "000"],
    ["010", "011", "010"],
    ["000", "111", "010"],
    ["010", "110", "010"],
  ],
  Z: [
    ["110", "011", "000"],
    ["001", "011", "010"],
    ["000", "110", "011"],
    ["010", "110", "100"],
  ],
};

export const SPAWN_ORIGINS: Readonly<Record<Piece, readonly [number, number]>> = {
  I: [3, 17],
  J: [3, 18],
  L: [3, 18],
  O: [4, 18],
  S: [3, 18],
  T: [3, 18],
  Z: [3, 18],
};

export function createSpawnState(type: Piece): PieceState {
  const [x, y] = SPAWN_ORIGINS[type];
  return { type, orientation: 0, x, y };
}

export function pieceCells(state: PieceState): Array<{ x: number; y: number }> {
  const mask = PIECE_MASKS[state.type][state.orientation];
  const cells: Array<{ x: number; y: number }> = [];
  for (let row = 0; row < mask.length; row += 1) {
    for (let column = 0; column < mask[row].length; column += 1) {
      if (mask[row][column] === "1") {
        cells.push({ x: state.x + column, y: state.y + row });
      }
    }
  }
  return cells;
}
