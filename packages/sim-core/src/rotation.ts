import { collides, type Board } from "./board.ts";
import type { Orientation, PieceState } from "./pieces.ts";

export type RotationDirection = "cw" | "ccw";
export type RotationResult = {
  state: PieceState;
  kickIndex: number | null;
};

type KickOffset = readonly [dx: number, dyUp: number];
type Transition = "0>R" | "R>0" | "R>2" | "2>R" | "2>L" | "L>2" | "L>0" | "0>L";

const TRANSITIONS: Readonly<Record<Orientation, Readonly<Record<RotationDirection, Transition>>>> = {
  0: { cw: "0>R", ccw: "0>L" },
  1: { cw: "R>2", ccw: "R>0" },
  2: { cw: "2>L", ccw: "2>R" },
  3: { cw: "L>0", ccw: "L>2" },
};

const JLSTZ_KICKS: Readonly<Record<Transition, readonly KickOffset[]>> = {
  "0>R": [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
  "R>0": [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]],
  "R>2": [[0, 0], [1, 0], [1, -1], [0, 2], [1, 2]],
  "2>R": [[0, 0], [-1, 0], [-1, 1], [0, -2], [-1, -2]],
  "2>L": [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]],
  "L>2": [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
  "L>0": [[0, 0], [-1, 0], [-1, -1], [0, 2], [-1, 2]],
  "0>L": [[0, 0], [1, 0], [1, 1], [0, -2], [1, -2]],
};

const I_KICKS: Readonly<Record<Transition, readonly KickOffset[]>> = {
  "0>R": [[0, 0], [-2, 0], [1, 0], [-2, -1], [1, 2]],
  "R>0": [[0, 0], [2, 0], [-1, 0], [2, 1], [-1, -2]],
  "R>2": [[0, 0], [-1, 0], [2, 0], [-1, 2], [2, -1]],
  "2>R": [[0, 0], [1, 0], [-2, 0], [1, -2], [-2, 1]],
  "2>L": [[0, 0], [2, 0], [-1, 0], [2, 1], [-1, -2]],
  "L>2": [[0, 0], [-2, 0], [1, 0], [-2, -1], [1, 2]],
  "L>0": [[0, 0], [1, 0], [-2, 0], [1, -2], [-2, 1]],
  "0>L": [[0, 0], [-1, 0], [2, 0], [-1, 2], [2, -1]],
};

export const SRS_KICK_TABLES = {
  JLSTZ: JLSTZ_KICKS,
  I: I_KICKS,
} as const;

export function rotationDirectionForTransition(transition: Transition): RotationDirection {
  return transition === "0>R" || transition === "R>2" || transition === "2>L" || transition === "L>0"
    ? "cw"
    : "ccw";
}

export function rotatePiece(
  board: Board,
  state: PieceState,
  direction: RotationDirection,
): RotationResult | null {
  if (collides(board, state)) {
    throw new RangeError("Cannot rotate a colliding active piece");
  }

  if (state.type === "O") {
    return { state, kickIndex: null };
  }

  const transition = TRANSITIONS[state.orientation][direction];
  const nextOrientation = ((state.orientation + (direction === "cw" ? 1 : 3)) % 4) as Orientation;
  const family = state.type === "I" ? I_KICKS : JLSTZ_KICKS;

  for (let kickIndex = 0; kickIndex < family[transition].length; kickIndex += 1) {
    const [dx, dyUp] = family[transition][kickIndex];
    const candidate = {
      ...state,
      orientation: nextOrientation,
      x: state.x + dx,
      y: state.y - dyUp,
    };
    if (!collides(board, candidate)) {
      return { state: candidate, kickIndex };
    }
  }

  return null;
}
