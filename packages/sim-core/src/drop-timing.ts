import { movePiece, type Board } from "./board.ts";
import type { PieceState } from "./pieces.ts";

export const NORMAL_GRAVITY_INTERVAL_TICKS = 240;
export const SOFT_DROP_INTERVAL_TICKS = 12;

export type DropTimingState = {
  normalGravityElapsedTicks: number;
  softDropHeld: boolean;
  softDropNextTick: number | null;
};

export type SoftDropKeyEvent = "key_down" | "key_up";

export type DropPhaseResult = {
  piece: PieceState;
  timing: DropTimingState;
  attempted: "soft_drop" | "gravity" | null;
  moved: boolean;
};

export function createDropTimingState(
  normalGravityElapsedTicks = 0,
): DropTimingState {
  if (
    !Number.isInteger(normalGravityElapsedTicks) ||
    normalGravityElapsedTicks < 0 ||
    normalGravityElapsedTicks >= NORMAL_GRAVITY_INTERVAL_TICKS
  ) {
    throw new RangeError("Normal gravity accumulator must be from 0 through 239 ticks");
  }
  return {
    normalGravityElapsedTicks,
    softDropHeld: false,
    softDropNextTick: null,
  };
}

function assertTimingState(state: DropTimingState): void {
  if (
    !Number.isInteger(state.normalGravityElapsedTicks) ||
    state.normalGravityElapsedTicks < 0 ||
    state.normalGravityElapsedTicks >= NORMAL_GRAVITY_INTERVAL_TICKS
  ) {
    throw new RangeError("Normal gravity accumulator must be from 0 through 239 ticks");
  }
  if (state.softDropHeld !== (state.softDropNextTick !== null)) {
    throw new RangeError("Held soft drop must have exactly one scheduled next-step tick");
  }
  if (
    state.softDropNextTick !== null &&
    (!Number.isInteger(state.softDropNextTick) || state.softDropNextTick < 0)
  ) {
    throw new RangeError("Soft-drop next-step tick must be a non-negative integer");
  }
}

/** Apply a soft-drop key transition during the external-input phase of a tick. */
export function applySoftDropKeyEvent(
  state: DropTimingState,
  tick: number,
  event: SoftDropKeyEvent,
): DropTimingState {
  assertTimingState(state);
  if (!Number.isInteger(tick) || tick < 0) {
    throw new RangeError("Tick must be a non-negative integer");
  }

  if (event === "key_down") {
    if (state.softDropHeld) return state;
    return {
      ...state,
      softDropHeld: true,
      softDropNextTick: tick + SOFT_DROP_INTERVAL_TICKS,
    };
  }

  if (!state.softDropHeld) return state;
  return {
    ...state,
    softDropHeld: false,
    softDropNextTick: null,
  };
}

/**
 * Advance the gravity/soft-drop phase once for the current zero-based tick.
 * Call after external key events. This function deliberately does not mutate
 * lock-delay state; a blocked drop therefore cannot consume a lock reset.
 */
export function advanceDropPhase(
  board: Board,
  piece: PieceState,
  tick: number,
  state: DropTimingState,
): DropPhaseResult {
  assertTimingState(state);
  if (!Number.isInteger(tick) || tick < 0) {
    throw new RangeError("Tick must be a non-negative integer");
  }

  if (state.softDropHeld) {
    const dueTick = state.softDropNextTick as number;
    if (dueTick < tick) {
      throw new RangeError("A soft-drop deadline was skipped; every simulation tick must be processed");
    }
    if (dueTick !== tick) {
      return { piece, timing: state, attempted: null, moved: false };
    }

    const movedPiece = movePiece(board, piece, 0, 1);
    return {
      piece: movedPiece ?? piece,
      timing: {
        ...state,
        softDropNextTick: tick + SOFT_DROP_INTERVAL_TICKS,
      },
      attempted: "soft_drop",
      moved: movedPiece !== null,
    };
  }

  const elapsed = state.normalGravityElapsedTicks + 1;
  if (elapsed < NORMAL_GRAVITY_INTERVAL_TICKS) {
    return {
      piece,
      timing: { ...state, normalGravityElapsedTicks: elapsed },
      attempted: null,
      moved: false,
    };
  }

  const movedPiece = movePiece(board, piece, 0, 1);
  return {
    piece: movedPiece ?? piece,
    timing: {
      ...state,
      // Retain a due gravity step while grounded; retry next tick so leaving
      // support does not silently discard an already elapsed gravity interval.
      normalGravityElapsedTicks: movedPiece === null
        ? NORMAL_GRAVITY_INTERVAL_TICKS - 1
        : 0,
    },
    attempted: "gravity",
    moved: movedPiece !== null,
  };
}
