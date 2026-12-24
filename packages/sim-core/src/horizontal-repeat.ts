export const HORIZONTAL_DAS_TICKS = 40;
export const HORIZONTAL_ARR_TICKS = 8;

export type HorizontalDirection = "left" | "right";
export type HorizontalKeyEvent = "key_down" | "key_up";

export type HorizontalRepeatState = {
  leftHeld: boolean;
  rightHeld: boolean;
  activeDirection: HorizontalDirection | null;
  nextRepeatTick: number | null;
};

export type HorizontalKeyEventResult = {
  state: HorizontalRepeatState;
  immediateMoveDirection: HorizontalDirection | null;
};

export type HorizontalRepeatPhaseResult = {
  state: HorizontalRepeatState;
  moveDirection: HorizontalDirection | null;
  repeatConsumed: boolean;
};

export function createHorizontalRepeatState(): HorizontalRepeatState {
  return {
    leftHeld: false,
    rightHeld: false,
    activeDirection: null,
    nextRepeatTick: null,
  };
}

function assertTick(tick: number): void {
  if (!Number.isInteger(tick) || tick < 0) {
    throw new RangeError("Tick must be a non-negative integer");
  }
}

function assertHorizontalRepeatState(state: HorizontalRepeatState): void {
  if (typeof state.leftHeld !== "boolean" || typeof state.rightHeld !== "boolean") {
    throw new TypeError("Horizontal held controls must be booleans");
  }

  const anyHeld = state.leftHeld || state.rightHeld;
  if (state.activeDirection === null) {
    if (anyHeld || state.nextRepeatTick !== null) {
      throw new RangeError("An active horizontal direction and deadline are required while a direction is held");
    }
    return;
  }

  const activeHeld = state.activeDirection === "left"
    ? state.leftHeld
    : state.activeDirection === "right"
      ? state.rightHeld
      : false;

  if (!activeHeld) {
    throw new RangeError("The active horizontal direction must be held");
  }
  if (!Number.isInteger(state.nextRepeatTick) || (state.nextRepeatTick as number) < 0) {
    throw new RangeError("An active horizontal direction requires a non-negative repeat deadline");
  }
}

/**
 * Apply one logical left/right key transition during external-event phase 1.
 * A fresh key-down moves immediately and starts a new 40-tick DAS interval.
 * Releasing the active direction falls back to the other held direction with
 * a fresh DAS interval, but never causes an immediate movement.
 */
export function applyHorizontalKeyEvent(
  state: HorizontalRepeatState,
  tick: number,
  direction: HorizontalDirection,
  event: HorizontalKeyEvent,
): HorizontalKeyEventResult {
  assertHorizontalRepeatState(state);
  assertTick(tick);
  if (direction !== "left" && direction !== "right") {
    throw new TypeError("Horizontal direction must be left or right");
  }
  if (event !== "key_down" && event !== "key_up") {
    throw new TypeError("Horizontal key event must be key_down or key_up");
  }

  if (state.activeDirection !== null && tick > (state.nextRepeatTick as number)) {
    throw new RangeError("A horizontal repeat deadline was skipped; process every due scheduler phase before later key events");
  }

  const wasHeld = direction === "left" ? state.leftHeld : state.rightHeld;

  if (event === "key_down") {
    if (wasHeld) {
      return { state, immediateMoveDirection: null };
    }

    const nextState: HorizontalRepeatState = {
      leftHeld: direction === "left" ? true : state.leftHeld,
      rightHeld: direction === "right" ? true : state.rightHeld,
      activeDirection: direction,
      nextRepeatTick: tick + HORIZONTAL_DAS_TICKS,
    };
    return { state: nextState, immediateMoveDirection: direction };
  }

  if (!wasHeld) {
    return { state, immediateMoveDirection: null };
  }

  const leftHeld = direction === "left" ? false : state.leftHeld;
  const rightHeld = direction === "right" ? false : state.rightHeld;

  if (state.activeDirection !== direction) {
    return {
      state: { ...state, leftHeld, rightHeld },
      immediateMoveDirection: null,
    };
  }

  const fallbackDirection: HorizontalDirection | null = direction === "left"
    ? (rightHeld ? "right" : null)
    : (leftHeld ? "left" : null);

  return {
    state: {
      leftHeld,
      rightHeld,
      activeDirection: fallbackDirection,
      nextRepeatTick: fallbackDirection === null
        ? null
        : tick + HORIZONTAL_DAS_TICKS,
    },
    immediateMoveDirection: null,
  };
}

/**
 * Advance the horizontal scheduler once in phase 2.
 *
 * A due repeat is consumed even when movement is suppressed by a hard-drop
 * cutoff. This keeps the scheduler on its deterministic ARR cadence without
 * moving the landed piece. Key-up events still run in phase 1 before this call.
 */
export function advanceHorizontalRepeat(
  state: HorizontalRepeatState,
  tick: number,
  options: { suppressMovement?: boolean } = {},
): HorizontalRepeatPhaseResult {
  assertHorizontalRepeatState(state);
  assertTick(tick);

  if (state.activeDirection === null) {
    return { state, moveDirection: null, repeatConsumed: false };
  }

  const deadline = state.nextRepeatTick as number;
  if (deadline < tick) {
    throw new RangeError("A horizontal repeat deadline was skipped; every simulation tick must be processed");
  }
  if (deadline > tick) {
    return { state, moveDirection: null, repeatConsumed: false };
  }

  return {
    state: {
      ...state,
      nextRepeatTick: tick + HORIZONTAL_ARR_TICKS,
    },
    moveDirection: options.suppressMovement ? null : state.activeDirection,
    repeatConsumed: true,
  };
}
