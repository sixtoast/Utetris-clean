import { collides, movePiece, type Board } from "./board.ts";
import type { PieceState } from "./pieces.ts";

export const LOCK_DELAY_TICKS = 120;
export const MAX_LOCK_RESETS = 15;

export type LockDelayState = {
  grounded: boolean;
  elapsedGroundedTicks: number | null;
  resetsUsed: number;
  skipIncrementOnNextAdvance: boolean;
  status: "active" | "locked";
};

export function createLockDelayState(
  initial: Partial<Pick<LockDelayState, "grounded" | "elapsedGroundedTicks" | "resetsUsed">> = {},
): LockDelayState {
  const state: LockDelayState = {
    grounded: initial.grounded ?? false,
    elapsedGroundedTicks: initial.elapsedGroundedTicks ?? null,
    resetsUsed: initial.resetsUsed ?? 0,
    skipIncrementOnNextAdvance: false,
    status: "active",
  };
  assertLockState(state);
  return state;
}

function assertLockState(state: LockDelayState): void {
  if (!Number.isInteger(state.resetsUsed) || state.resetsUsed < 0 || state.resetsUsed > MAX_LOCK_RESETS) {
    throw new RangeError("Lock reset count must be from 0 through 15");
  }
  if (state.grounded !== (state.elapsedGroundedTicks !== null)) {
    throw new RangeError("Grounded state must have exactly one active lock timer");
  }
  if (
    state.elapsedGroundedTicks !== null &&
    (!Number.isInteger(state.elapsedGroundedTicks) ||
      state.elapsedGroundedTicks < 0 ||
      state.elapsedGroundedTicks > LOCK_DELAY_TICKS)
  ) {
    throw new RangeError("Elapsed grounded ticks must be from 0 through 120");
  }
}

function isGrounded(board: Board, piece: PieceState): boolean {
  return movePiece(board, piece, 0, 1) === null;
}

/**
 * Apply the lock-reset consequence of a successful movement or rotation.
 * Pass null for a failed action; failed actions never reset the timer.
 */
export function applyLockAwareAction(
  board: Board,
  before: PieceState,
  after: PieceState | null,
  state: LockDelayState,
): LockDelayState {
  assertLockState(state);
  if (state.status === "locked") {
    throw new RangeError("Cannot apply an action after the piece has locked");
  }
  if (collides(board, before)) {
    throw new RangeError("Pre-action piece must be legal");
  }
  if (after === null) return state;
  if (after.type !== before.type) {
    throw new RangeError("Lock-reset accounting only accepts movement or rotation of the same piece");
  }
  if (
    after.orientation === before.orientation &&
    after.x === before.x &&
    after.y === before.y
  ) {
    return state;
  }
  if (collides(board, after)) {
    throw new RangeError("Successful action result must be legal");
  }

  const beganGrounded = isGrounded(board, before);
  const endsGrounded = isGrounded(board, after);

  if (beganGrounded && endsGrounded && state.resetsUsed < MAX_LOCK_RESETS) {
    return {
      ...state,
      grounded: true,
      elapsedGroundedTicks: 0,
      resetsUsed: state.resetsUsed + 1,
      skipIncrementOnNextAdvance: true,
    };
  }

  if (beganGrounded && !endsGrounded) {
    return {
      ...state,
      grounded: false,
      elapsedGroundedTicks: null,
      skipIncrementOnNextAdvance: false,
    };
  }

  return state;
}

/** Advance grounded-time accounting once after movement and gravity phases. */
export function advanceLockPhase(
  board: Board,
  piece: PieceState,
  state: LockDelayState,
): LockDelayState {
  assertLockState(state);
  if (state.status === "locked") return state;
  if (collides(board, piece)) {
    throw new RangeError("Active piece must be legal during lock-delay accounting");
  }

  const groundedNow = isGrounded(board, piece);
  if (state.skipIncrementOnNextAdvance) {
    return {
      ...state,
      grounded: groundedNow,
      elapsedGroundedTicks: groundedNow ? 0 : null,
      skipIncrementOnNextAdvance: false,
    };
  }

  if (!groundedNow) {
    return {
      ...state,
      grounded: false,
      elapsedGroundedTicks: null,
    };
  }

  if (!state.grounded || state.elapsedGroundedTicks === null) {
    return {
      ...state,
      grounded: true,
      elapsedGroundedTicks: 0,
    };
  }

  const elapsedGroundedTicks = state.elapsedGroundedTicks + 1;
  if (elapsedGroundedTicks >= LOCK_DELAY_TICKS) {
    return {
      ...state,
      grounded: true,
      elapsedGroundedTicks: LOCK_DELAY_TICKS,
      status: "locked",
    };
  }

  return {
    ...state,
    grounded: true,
    elapsedGroundedTicks,
  };
}
