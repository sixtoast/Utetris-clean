import { collides, createEmptyBoard, hardDrop, movePiece, type Board } from "./board.ts";
import {
  advanceHorizontalRepeat,
  applyHorizontalKeyEvent,
  createHorizontalRepeatState,
  type HorizontalDirection,
  type HorizontalRepeatState,
} from "./horizontal-repeat.ts";
import {
  advanceDropPhase,
  applySoftDropKeyEvent,
  createDropTimingState,
  type DropTimingState,
} from "./drop-timing.ts";
import { advanceLockPhase, applyLockAwareAction, createLockDelayState, type LockDelayState } from "./lock-delay.ts";
import { resolveLockAndClear, resolveLockAndClearWithGarbage } from "./line-clear.ts";
import { createSpawnState, type PieceState } from "./pieces.ts";
import { rotatePiece, type RotationDirection } from "./rotation.ts";
import {
  createPieceQueue,
  drawNextPiece,
  restorePieceQueue,
  type PieceQueueState,
} from "./queue.ts";
import { createCheeseGarbageField, createCheeseRaceGarbageField, pushCheeseGarbageRow, DEFAULT_CHEESE_GARBAGE_HEIGHT } from "./cheese-garbage.ts";
import { PIECES, type Piece, type SeedWordsHex } from "./randomiser.ts";

export const RULESET_ID = "utetris.sprint40";
export const RULESET_VERSION = "0.1.0";
export const RANDOMISER_VERSION = "xoshiro128ss-fy-v1";
export const TICK_RATE = 240;

export type RunStatus = "active" | "complete" | "failed";
export type RunFailureReason = "spawn_collision" | "hold_spawn_collision" | "hidden_row_topout";

export type SimulationState = {
  rulesetId: typeof RULESET_ID;
  rulesetVersion: typeof RULESET_VERSION;
  randomiserVersion: typeof RANDOMISER_VERSION;
  seed: SeedWordsHex;
  nextTick: number;
  elapsedTicks: number;
  status: RunStatus;
  failureReason: RunFailureReason | null;
  board: Board;
  /** Present only in Cheese runs; tracks which occupied cells came from original garbage, including refilled rows. */
  garbageMask?: Uint8Array;
  garbageRowsTarget?: number;
  garbageRowsCleared?: number;
  garbageCellsCleared?: number;
  garbageGeneratorVersion?: string;
  /** Full deterministic 100L hole sequence; present only for queued Cheese Race. */
  garbageHoles?: number[];
  /** Number of original garbage rows generated so far, including the initial field. */
  garbageRowsGenerated?: number;
  activePiece: PieceState;
  queue: PieceQueueState;
  heldPiece: Piece | null;
  holdUsedThisPiece: boolean;
  linesCleared: number;
  piecesLocked: number;
  dropTiming: DropTimingState;
  lockDelay: LockDelayState;
  horizontal: HorizontalRepeatState;
};

export type SimulationEvent =
  | { tick: number; seq: number; type: "key_down" | "key_up"; control: "left" | "right" | "soft_drop" }
  | { tick: number; seq: number; type: "press"; action: "hard_drop" | "hold" | "rotate_clockwise" | "rotate_counter_clockwise" };

/** Exact canonical piece pose captured immediately before the lock is applied. */
export type LockedPieceTransition = {
  tick: number;
  piece: PieceState;
  linesCleared: number;
};

export type SimulationTickTransition = {
  state: SimulationState;
  lockTransition: LockedPieceTransition | null;
};

export type RunResult = {
  status: "complete" | "failed";
  elapsedTicks: number;
  linesCleared: number;
  piecesLocked: number;
  failureReason: RunFailureReason | null;
  garbageRowsCleared?: number;
  garbageCellsCleared?: number;
};

function copyState(state: SimulationState): SimulationState {
  return {
    ...state,
    seed: [...state.seed] as unknown as SeedWordsHex,
    board: state.board.slice(),
    ...(state.garbageMask ? { garbageMask: state.garbageMask.slice() } : {}),
    ...(state.garbageHoles ? { garbageHoles: [...state.garbageHoles] } : {}),
    activePiece: { ...state.activePiece },
    queue: { pending: [...state.queue.pending], randomState: [...state.queue.randomState] as unknown as SeedWordsHex },
    dropTiming: { ...state.dropTiming },
    lockDelay: { ...state.lockDelay },
    horizontal: { ...state.horizontal },
  };
}

function assertTick(tick: number): void {
  if (!Number.isSafeInteger(tick) || tick < 0) throw new RangeError("Tick must be a non-negative safe integer");
}

function validateEvents(state: SimulationState, tick: number, events: readonly SimulationEvent[]): void {
  if (!Array.isArray(events)) throw new TypeError("Tick events must be an array");
  let previousSeq = -1;
  for (const event of events) {
    if (!event || typeof event !== "object") throw new TypeError("Every simulation event must be an object");
    if (event.tick !== tick) throw new RangeError("Every event must target the current simulation tick");
    if (!Number.isSafeInteger(event.seq) || event.seq < 0 || event.seq <= previousSeq) {
      throw new RangeError("Event sequence numbers must be non-negative and strictly ascending");
    }
    previousSeq = event.seq;
    if (event.type === "key_down" || event.type === "key_up") {
      if (!["left", "right", "soft_drop"].includes(event.control)) throw new TypeError("Unknown control");
    } else if (event.type === "press") {
      if (!["hard_drop", "hold", "rotate_clockwise", "rotate_counter_clockwise"].includes(event.action)) {
        throw new TypeError("Unknown simulation action");
      }
    } else {
      throw new TypeError("Unknown simulation event type");
    }
  }
}

function moveHorizontally(state: SimulationState, direction: HorizontalDirection): void {
  const before = state.activePiece;
  const after = movePiece(state.board, before, direction === "left" ? -1 : 1, 0);
  state.lockDelay = applyLockAwareAction(state.board, before, after, state.lockDelay);
  if (after) state.activePiece = after;
}

function rotate(state: SimulationState, direction: RotationDirection): void {
  const before = state.activePiece;
  const result = rotatePiece(state.board, before, direction);
  const after = result?.state ?? null;
  state.lockDelay = applyLockAwareAction(state.board, before, after, state.lockDelay);
  if (after) state.activePiece = after;
}

function applyHoldToRun(state: SimulationState, tick: number): boolean {
  if (state.holdUsedThisPiece) return false;

  let nextQueue = state.queue;
  let nextType: Piece;
  if (state.heldPiece === null) {
    const draw = drawNextPiece(state.queue);
    nextType = draw.piece;
    nextQueue = draw.queue;
  } else {
    nextType = state.heldPiece;
  }

  const replacement = createSpawnState(nextType);
  const topOut = collides(state.board, replacement);
  const oldType = state.activePiece.type;

  state.activePiece = replacement;
  state.heldPiece = oldType;
  state.holdUsedThisPiece = true;
  state.queue = nextQueue;
  state.dropTiming = {
    normalGravityElapsedTicks: 0,
    softDropHeld: state.dropTiming.softDropHeld,
    softDropNextTick: state.dropTiming.softDropHeld ? tick + 12 : null,
  };
  state.lockDelay = createLockDelayState();

  if (topOut) {
    state.status = "failed";
    state.failureReason = "hold_spawn_collision";
    return true;
  }
  return false;
}

function isHiddenRowOccupied(board: Board): boolean {
  for (let index = 0; index < 20 * 10; index += 1) {
    if (board[index] === 1) return true;
  }
  return false;
}

function finishTick(state: SimulationState, tick: number): SimulationState {
  state.elapsedTicks = tick + 1;
  state.nextTick = tick + 1;
  return state;
}

function resolvePieceLock(state: SimulationState, tick: number): LockedPieceTransition {
  const lockedPiece = { ...state.activePiece };
  const linesBefore = state.linesCleared;
  if (state.garbageMask) {
    const resolution = resolveLockAndClearWithGarbage(
      state.board,
      state.garbageMask,
      lockedPiece,
      state.linesCleared,
    );
    state.board = resolution.board;
    state.garbageMask = resolution.garbageMask;
    state.linesCleared = resolution.cumulativeLinesAfter;
    state.garbageRowsCleared = (state.garbageRowsCleared ?? 0) + resolution.garbageRowsCleared;
    state.garbageCellsCleared = (state.garbageCellsCleared ?? 0) + resolution.garbageCellsCleared;
    state.piecesLocked += 1;

    if ((state.garbageRowsCleared ?? 0) >= (state.garbageRowsTarget ?? Number.POSITIVE_INFINITY)) {
      state.status = "complete";
      state.failureReason = null;
      return { tick, piece: lockedPiece, linesCleared: state.linesCleared - linesBefore };
    }
    // 100L keeps the playfield bounded by feeding one new original-garbage row
    // for each original garbage row removed. Player-only clears do not refill.
    if (state.garbageHoles && state.garbageRowsGenerated !== undefined && state.garbageMask) {
      if (isHiddenRowOccupied(state.board)) {
        state.status = "failed";
        state.failureReason = "hidden_row_topout";
        return { tick, piece: lockedPiece, linesCleared: state.linesCleared - linesBefore };
      }
      const rowsToFeed = Math.min(
        resolution.garbageRowsCleared,
        (state.garbageRowsTarget ?? 0) - state.garbageRowsGenerated,
      );
      for (let index = 0; index < rowsToFeed; index += 1) {
        const hole = state.garbageHoles[state.garbageRowsGenerated];
        if (hole === undefined) throw new Error("Cheese Race garbage sequence is incomplete");
        const nextField = pushCheeseGarbageRow(state.board, state.garbageMask, hole);
        state.board = nextField.board;
        state.garbageMask = nextField.garbageMask;
        state.garbageRowsGenerated += 1;
        if (isHiddenRowOccupied(state.board)) {
          state.status = "failed";
          state.failureReason = "hidden_row_topout";
          return { tick, piece: lockedPiece, linesCleared: state.linesCleared - linesBefore };
        }
      }
    }
  } else {
    const resolution = resolveLockAndClear(state.board, lockedPiece, state.linesCleared);
    state.board = resolution.board;
    state.linesCleared = resolution.cumulativeLinesAfter;
    state.piecesLocked += 1;

    // Sprint completion has precedence over hidden-row top-out for the same lock.
    if (resolution.status === "complete") {
      state.status = "complete";
      state.failureReason = null;
      return { tick, piece: lockedPiece, linesCleared: state.linesCleared - linesBefore };
    }
  }

  if (isHiddenRowOccupied(state.board)) {
    state.status = "failed";
    state.failureReason = "hidden_row_topout";
    return { tick, piece: lockedPiece, linesCleared: state.linesCleared - linesBefore };
  }

  const draw = drawNextPiece(state.queue);
  state.queue = draw.queue;
  const nextPiece = createSpawnState(draw.piece);
  if (collides(state.board, nextPiece)) {
    state.activePiece = nextPiece;
    state.status = "failed";
    state.failureReason = "spawn_collision";
    return { tick, piece: lockedPiece, linesCleared: state.linesCleared - linesBefore };
  }

  state.activePiece = nextPiece;
  state.holdUsedThisPiece = false;
  state.dropTiming = {
    normalGravityElapsedTicks: 0,
    softDropHeld: state.dropTiming.softDropHeld,
    softDropNextTick: state.dropTiming.softDropHeld ? tick + 13 : null,
  };
  state.lockDelay = createLockDelayState();
  return { tick, piece: lockedPiece, linesCleared: state.linesCleared - linesBefore };
}

/** Create a deterministic Sprint run. The seed is the only platform-random input. */
export function createSimulation(seed: SeedWordsHex): SimulationState {
  const queue = createPieceQueue(seed);
  const draw = drawNextPiece(queue);
  const activePiece = createSpawnState(draw.piece);
  const board = createEmptyBoard();
  if (collides(board, activePiece)) throw new RangeError("Seeded initial piece has an invalid spawn");

  return {
    rulesetId: RULESET_ID,
    rulesetVersion: RULESET_VERSION,
    randomiserVersion: RANDOMISER_VERSION,
    seed: [...seed] as unknown as SeedWordsHex,
    nextTick: 0,
    elapsedTicks: 0,
    status: "active",
    failureReason: null,
    board,
    activePiece,
    queue: draw.queue,
    heldPiece: null,
    holdUsedThisPiece: false,
    linesCleared: 0,
    piecesLocked: 0,
    dropTiming: createDropTimingState(),
    lockDelay: createLockDelayState(),
    horizontal: createHorizontalRepeatState(),
  };
}

/** Create a deterministic Cheese practice run using an independent garbage RNG stream. */
export function createCheeseSimulation(
  seed: SeedWordsHex,
  garbageHeight = DEFAULT_CHEESE_GARBAGE_HEIGHT,
): SimulationState {
  const state = createSimulation(seed);
  const field = createCheeseGarbageField(seed, garbageHeight);
  if (collides(field.board, state.activePiece)) {
    throw new RangeError("Seeded initial piece has an invalid Cheese spawn");
  }
  return {
    ...state,
    board: field.board,
    garbageMask: field.garbageMask,
    garbageRowsTarget: field.height,
    garbageRowsCleared: 0,
    garbageCellsCleared: 0,
    garbageGeneratorVersion: field.generatorVersion,
  };
}

/** Create a deterministic, bounded-board 100-line Cheese Race. */
export function createCheeseRaceSimulation(
  seed: SeedWordsHex,
  initialHeight = DEFAULT_CHEESE_GARBAGE_HEIGHT,
): SimulationState {
  const state = createSimulation(seed);
  const field = createCheeseRaceGarbageField(seed, initialHeight);
  if (collides(field.board, state.activePiece)) {
    throw new RangeError("Seeded initial piece has an invalid Cheese Race spawn");
  }
  return {
    ...state,
    board: field.board,
    garbageMask: field.garbageMask,
    garbageRowsTarget: field.target,
    garbageRowsCleared: 0,
    garbageCellsCleared: 0,
    garbageGeneratorVersion: field.generatorVersion,
    garbageHoles: field.holes,
    garbageRowsGenerated: field.height,
  };
}
/** A validated deterministic starting position for a prepared training scenario. */
export type PreparedSimulationSetup = {
  board: Board;
  activePiece: PieceState;
  queue: PieceQueueState;
  heldPiece?: Piece | null;
};

/**
 * Initialise a normal simulation from a prepared board while retaining the
 * canonical tick engine. Sprint callers should continue using createSimulation.
 */
export function createPreparedSimulation(
  seed: SeedWordsHex,
  setup: PreparedSimulationSetup,
): SimulationState {
  if (!setup || typeof setup !== "object") {
    throw new TypeError("Prepared simulation setup is required");
  }
  if (!(setup.board instanceof Uint8Array) || setup.board.length !== 400) {
    throw new TypeError("Prepared board must be a 10×40 Uint8Array");
  }
  for (const cell of setup.board) {
    if (cell !== 0 && cell !== 1) throw new RangeError("Prepared board cells must be binary");
  }
  const piece = setup.activePiece;
  if (
    !piece || typeof piece !== "object" ||
    !(PIECES as readonly string[]).includes(piece.type) ||
    !Number.isSafeInteger(piece.orientation) || piece.orientation < 0 || piece.orientation > 3 ||
    !Number.isSafeInteger(piece.x) || !Number.isSafeInteger(piece.y)
  ) {
    throw new TypeError("Prepared active piece is invalid");
  }
  const heldPiece = setup.heldPiece ?? null;
  if (heldPiece !== null && !(PIECES as readonly string[]).includes(heldPiece)) {
    throw new TypeError("Prepared held piece is invalid");
  }
  if (!setup.queue || !Array.isArray(setup.queue.pending) || setup.queue.pending.length < 5 || setup.queue.pending.length > 11) {
    throw new RangeError("Prepared queue must contain between five and eleven upcoming pieces");
  }
  const queue = restorePieceQueue(setup.queue);
  const state = createSimulation(seed);
  const board = setup.board.slice();
  const activePiece = { ...piece };
  if (collides(board, activePiece)) {
    throw new RangeError("Prepared active piece collides with the starting board");
  }
  return { ...state, board, activePiece, queue, heldPiece, holdUsedThisPiece: false };
}

/**
 * Process exactly one zero-based simulation tick in ADR-0005 order.
 * Input state is logical and deterministic; platform key-repeat is never used.
 */
export function advanceSimulationTickWithTransitions(
  previous: SimulationState,
  events: readonly SimulationEvent[] = [],
): SimulationTickTransition {
  if (previous.status !== "active") return { state: previous, lockTransition: null };
  const tick = previous.nextTick;
  assertTick(tick);
  if (previous.elapsedTicks !== tick) {
    throw new RangeError("Elapsed tick count must match the next tick index");
  }
  validateEvents(previous, tick, events);

  const state = copyState(previous);
  let hardDropCutoff = false;

  // Phase 1: external events, in strict sequence order.
  for (let eventIndex = 0; eventIndex < events.length; eventIndex += 1) {
    const event = events[eventIndex];
    if (state.status !== "active") {
      throw new RangeError("Events after terminal state are invalid");
    }

    if (event.type === "key_up") {
      if (event.control === "soft_drop") {
        state.dropTiming = applySoftDropKeyEvent(state.dropTiming, tick, "key_up");
      } else {
        state.horizontal = applyHorizontalKeyEvent(
          state.horizontal, tick, event.control, "key_up",
        ).state;
      }
      continue;
    }

    if (hardDropCutoff) continue;

    if (event.type === "key_down") {
      if (event.control === "soft_drop") {
        state.dropTiming = applySoftDropKeyEvent(state.dropTiming, tick, "key_down");
      } else {
        const result = applyHorizontalKeyEvent(
          state.horizontal, tick, event.control, "key_down",
        );
        state.horizontal = result.state;
        if (result.immediateMoveDirection) moveHorizontally(state, result.immediateMoveDirection);
      }
      continue;
    }

    switch (event.action) {
      case "hard_drop":
        state.activePiece = hardDrop(state.board, state.activePiece);
        hardDropCutoff = true;
        break;
      case "hold":
        applyHoldToRun(state, tick);
        break;
      case "rotate_clockwise":
        rotate(state, "cw");
        break;
      case "rotate_counter_clockwise":
        rotate(state, "ccw");
        break;
    }
  }

  if (state.status !== "active") return { state: finishTick(state, tick), lockTransition: null };

  // Phase 2: due DAS/ARR. A hard-drop cutoff consumes, but cannot move, a repeat.
  const horizontalPhase = advanceHorizontalRepeat(state.horizontal, tick, {
    suppressMovement: hardDropCutoff,
  });
  state.horizontal = horizontalPhase.state;
  if (horizontalPhase.moveDirection) moveHorizontally(state, horizontalPhase.moveDirection);

  // Phase 3: vertical movement. Hard drop suppresses all other movement this tick.
  if (!hardDropCutoff) {
    const drop = advanceDropPhase(state.board, state.activePiece, tick, state.dropTiming);
    state.activePiece = drop.piece;
    state.dropTiming = drop.timing;
  }

  // Phase 4: exactly one grounded lock-delay advance.
  state.lockDelay = advanceLockPhase(state.board, state.activePiece, state.lockDelay);

  // Phase 5: hard drop or lock-delay expiry; then clear, top-out and spawn.
  let lockTransition: LockedPieceTransition | null = null;
  if (hardDropCutoff || state.lockDelay.status === "locked") {
    lockTransition = resolvePieceLock(state, tick);
  }

  return { state: finishTick(state, tick), lockTransition };
}

/** Advance one tick while preserving the established state-only API. */
export function advanceSimulationTick(
  previous: SimulationState,
  events: readonly SimulationEvent[] = [],
): SimulationState {
  return advanceSimulationTickWithTransitions(previous, events).state;
}

/** Return a detached terminal result; active runs have no result yet. */
export function getSimulationResult(state: SimulationState): RunResult | null {
  if (state.status === "active") return null;
  return {
    status: state.status,
    elapsedTicks: state.elapsedTicks,
    linesCleared: state.linesCleared,
    piecesLocked: state.piecesLocked,
    failureReason: state.failureReason,
    ...(state.garbageMask ? {
      garbageRowsCleared: state.garbageRowsCleared ?? 0,
      garbageCellsCleared: state.garbageCellsCleared ?? 0,
    } : {}),
  };
}
