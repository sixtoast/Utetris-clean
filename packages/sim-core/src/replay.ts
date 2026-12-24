import { parseSeedWordsHex, type SeedWordsHex } from "./randomiser.ts";
import { CHEESE_GARBAGE_GENERATOR_VERSION, CHEESE_RACE_GARBAGE_GENERATOR_VERSION, CHEESE_RACE_GARBAGE_ROWS, MAX_CHEESE_GARBAGE_HEIGHT } from "./cheese-garbage.ts";
import {
  advanceSimulationTickWithTransitions,
  createSimulation,
  createPreparedSimulation,
  createCheeseSimulation,
  createCheeseRaceSimulation,
  getSimulationResult,
  RANDOMISER_VERSION,
  RULESET_ID,
  RULESET_VERSION,
  type RunFailureReason,
  type RunResult,
  type LockedPieceTransition,
  type SimulationEvent,
  type SimulationState,
  type PreparedSimulationSetup,
} from "./simulation.ts";

export const REPLAY_SCHEMA_VERSION = "utetris.replay@0.2";
export const LEGACY_REPLAY_SCHEMA_VERSION = "utetris.replay@0.1";
type SupportedReplaySchemaVersion = typeof REPLAY_SCHEMA_VERSION | typeof LEGACY_REPLAY_SCHEMA_VERSION;

/** Hard ceilings for untrusted replay collections and display-only metadata. */
export const MAX_REPLAY_EVENTS = 100_000;
export const MAX_REPLAY_METADATA_BYTES = 16 * 1024;
export const MAX_REPLAY_METADATA_DEPTH = 4;
export const MAX_REPLAY_METADATA_NODES = 512;

export type ReplayChallenge =
  | {
      mode: "cheese";
      garbage_height: number;
      garbage_generator_version: typeof CHEESE_GARBAGE_GENERATOR_VERSION;
    }
  | {
      mode: "cheese";
      garbage_height: number;
      garbage_rows_target: typeof CHEESE_RACE_GARBAGE_ROWS;
      garbage_generator_version: typeof CHEESE_RACE_GARBAGE_GENERATOR_VERSION;
    };

export type ReplayExpectedResult = {
  status: "complete" | "failed";
  elapsed_ticks: number;
  lines_cleared: number;
  pieces_locked: number;
  final_board: readonly (readonly number[])[];
  failure_reason?: RunFailureReason;
  garbage_rows_cleared?: number;
  garbage_cells_cleared?: number;
};

/** Portable, versioned starting position for a prepared training replay. */
export type ReplayInitialState = {
  version: 1;
  board: readonly (readonly number[])[];
  active_piece: { type: string; orientation: number; x: number; y: number };
  queue: { pending: readonly string[]; random_state: SeedWordsHex };
  held_piece: string | null;
};

export type ReplayRecord = {
  replay_schema_version: SupportedReplaySchemaVersion;
  ruleset_id: typeof RULESET_ID;
  ruleset_version: typeof RULESET_VERSION;
  randomiser_version: typeof RANDOMISER_VERSION;
  seed: SeedWordsHex;
  simulation_build_id: string;
  duration_ticks: number;
  events: readonly SimulationEvent[];
  expected_result?: ReplayExpectedResult | null;
  /** Explicit initial-state descriptor; absent for the unchanged Sprint replay path. */
  challenge?: ReplayChallenge;
  /** Versioned prepared board state used by training replays. */
  initial_state?: ReplayInitialState;
  metadata?: Record<string, unknown>;
};

export type ReplayExecutionOptions = {
  /** Exact immutable build identifier accepted by this executor. */
  simulationBuildId: string;
  /** Caller policy limit; prevents unbounded replay work. */
  maxDurationTicks: number;
};

export type ReplayExecution = {
  state: SimulationState;
  result: RunResult | null;
  finalBoard: number[][];
  durationTicks: number;
};

export type ReplayValidationCode =
  | "invalid_envelope"
  | "unsupported_schema"
  | "unsupported_ruleset"
  | "unsupported_randomiser"
  | "invalid_seed"
  | "build_mismatch"
  | "invalid_duration"
  | "duration_limit"
  | "invalid_events"
  | "invalid_expected_result"
  | "expected_result_mismatch"
  | "simulation_rejected";

export class ReplayValidationError extends Error {
  readonly code: ReplayValidationCode;

  constructor(code: ReplayValidationCode, message: string) {
    super(message);
    this.name = "ReplayValidationError";
    this.code = code;
  }
}

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function hasOwn(value: UnknownRecord, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(value, key);
}

function reject(code: ReplayValidationCode, message: string): never {
  throw new ReplayValidationError(code, message);
}

function assertExactKeys(
  value: UnknownRecord,
  required: readonly string[],
  optional: readonly string[],
  code: ReplayValidationCode,
  label: string,
): void {
  const allowed = new Set([...required, ...optional]);
  for (const key of required) {
    if (!hasOwn(value, key)) reject(code, `${label} is missing required field ${key}`);
  }
  for (const key of Object.keys(value)) {
    if (!allowed.has(key)) reject(code, `${label} contains unsupported field ${key}`);
  }
}

function validateOptions(options: ReplayExecutionOptions): void {
  if (!options || typeof options !== "object" || Array.isArray(options)) {
    reject("invalid_envelope", "Replay execution options are required");
  }
  if (typeof options.simulationBuildId !== "string" || options.simulationBuildId.trim().length === 0) {
    reject("invalid_envelope", "An accepted simulation build ID is required");
  }
  if (!Number.isSafeInteger(options.maxDurationTicks) || options.maxDurationTicks < 1) {
    reject("invalid_duration", "Maximum replay duration must be a positive safe integer");
  }
}

function validateSeed(value: unknown): SeedWordsHex {
  if (
    !Array.isArray(value) ||
    value.length !== 4 ||
    !value.every((word) => typeof word === "string" && /^[0-9a-f]{8}$/.test(word))
  ) {
    reject("invalid_seed", "Replay seed must contain four lowercase 8-digit hexadecimal words");
  }
  try {
    parseSeedWordsHex(value as string[]);
  } catch (error) {
    reject("invalid_seed", error instanceof Error ? error.message : "Replay seed is invalid");
  }
  return [...value] as unknown as SeedWordsHex;
}

function validateEvent(value: unknown, durationTicks: number): SimulationEvent {
  if (!isRecord(value)) reject("invalid_events", "Every replay event must be an object");
  if (!Number.isSafeInteger(value.tick) || (value.tick as number) < 0 || (value.tick as number) >= durationTicks) {
    reject("invalid_events", "Replay event tick is outside the recorded duration");
  }
  if (!Number.isSafeInteger(value.seq) || (value.seq as number) < 0) {
    reject("invalid_events", "Replay event sequence must be a non-negative safe integer");
  }

  if (value.type === "key_down" || value.type === "key_up") {
    assertExactKeys(value, ["tick", "seq", "type", "control"], [], "invalid_events", "Key event");
    if (value.control !== "left" && value.control !== "right" && value.control !== "soft_drop") {
      reject("invalid_events", "Replay key event has an unsupported control");
    }
    return {
      tick: value.tick as number,
      seq: value.seq as number,
      type: value.type,
      control: value.control,
    };
  }

  if (value.type === "press") {
    assertExactKeys(value, ["tick", "seq", "type", "action"], [], "invalid_events", "Press event");
    if (
      value.action !== "hard_drop" &&
      value.action !== "hold" &&
      value.action !== "rotate_clockwise" &&
      value.action !== "rotate_counter_clockwise"
    ) {
      reject("invalid_events", "Replay press event has an unsupported action");
    }
    return {
      tick: value.tick as number,
      seq: value.seq as number,
      type: "press",
      action: value.action,
    };
  }

  reject("invalid_events", "Replay event type is unsupported");
}

function validateEvents(value: unknown, durationTicks: number): SimulationEvent[] {
  if (!Array.isArray(value)) reject("invalid_events", "Replay events must be an array");
  if (value.length > MAX_REPLAY_EVENTS) {
    reject("invalid_events", `Replay contains more than the ${MAX_REPLAY_EVENTS} event limit`);
  }
  const events: SimulationEvent[] = [];
  let previousTick = -1;
  let previousSeq = -1;
  for (const rawEvent of value) {
    const event = validateEvent(rawEvent, durationTicks);
    if (event.tick < previousTick) {
      reject("invalid_events", "Replay events must be ordered by ascending tick");
    }
    if (event.seq <= previousSeq) {
      reject("invalid_events", "Replay sequence numbers must be globally strictly ascending");
    }
    previousTick = event.tick;
    previousSeq = event.seq;
    events.push(event);
  }
  return events;
}

function validateExpectedResult(
  value: unknown,
  durationTicks: number,
  challenge?: ReplayChallenge,
): ReplayExpectedResult | null {
  if (value === undefined || value === null) return null;
  if (!isRecord(value)) reject("invalid_expected_result", "Expected result must be an object or null");
  assertExactKeys(
    value,
    ["status", "elapsed_ticks", "lines_cleared", "pieces_locked", "final_board"],
    ["failure_reason", "garbage_rows_cleared", "garbage_cells_cleared"],
    "invalid_expected_result",
    "Expected result",
  );
  if (value.status !== "complete" && value.status !== "failed") {
    reject("invalid_expected_result", "Expected result status must be complete or failed");
  }
  for (const field of ["elapsed_ticks", "lines_cleared", "pieces_locked"] as const) {
    if (!Number.isSafeInteger(value[field]) || (value[field] as number) < 0) {
      reject("invalid_expected_result", `Expected result ${field} must be a non-negative safe integer`);
    }
  }
  if ((value.elapsed_ticks as number) < 1 || value.elapsed_ticks !== durationTicks) {
    reject("invalid_expected_result", "Expected result elapsed_ticks must equal the replay duration");
  }
  if (
    !Array.isArray(value.final_board) ||
    value.final_board.length !== 40 ||
    !value.final_board.every((row) =>
      Array.isArray(row) &&
      row.length === 10 &&
      row.every((cell) => cell === 0 || cell === 1)
    )
  ) {
    reject("invalid_expected_result", "Expected final_board must contain 40 rows of 10 binary cells");
  }

  for (const field of ["garbage_rows_cleared", "garbage_cells_cleared"] as const) {
    if (hasOwn(value, field) && (!Number.isSafeInteger(value[field]) || (value[field] as number) < 0)) {
      reject("invalid_expected_result", `Expected result ${field} must be a non-negative safe integer`);
    }
  }
  if (challenge && (!hasOwn(value, "garbage_rows_cleared") || !hasOwn(value, "garbage_cells_cleared"))) {
    reject("invalid_expected_result", "Cheese expected results must include original-garbage progress");
  }
  if (!challenge && (hasOwn(value, "garbage_rows_cleared") || hasOwn(value, "garbage_cells_cleared"))) {
    reject("invalid_expected_result", "Garbage progress is only valid for Cheese replays");
  }

  if (value.status === "failed") {
    if (
      value.failure_reason !== "spawn_collision" &&
      value.failure_reason !== "hold_spawn_collision" &&
      value.failure_reason !== "hidden_row_topout"
    ) {
      reject("invalid_expected_result", "Failed expected results require a recognised failure_reason");
    }
  } else if (hasOwn(value, "failure_reason")) {
    reject("invalid_expected_result", "Completed expected results must omit failure_reason");
  }

  return value as unknown as ReplayExpectedResult;
}

function validateInitialState(value: unknown): ReplayInitialState {
  if (!isRecord(value)) reject("invalid_envelope", "Replay initial_state must be an object");
  assertExactKeys(value, ["version", "board", "active_piece", "queue", "held_piece"], [], "invalid_envelope", "Replay initial_state");
  if (value.version !== 1) reject("unsupported_schema", "Prepared replay initial-state version is unsupported");
  if (!Array.isArray(value.board) || value.board.length !== 40 || !value.board.every((row) =>
    Array.isArray(row) && row.length === 10 && row.every((cell) => cell === 0 || cell === 1)
  )) reject("invalid_envelope", "Prepared replay board must contain 40 rows of 10 binary cells");
  if (!isRecord(value.active_piece)) reject("invalid_envelope", "Prepared replay active_piece must be an object");
  assertExactKeys(value.active_piece, ["type", "orientation", "x", "y"], [], "invalid_envelope", "Prepared active_piece");
  const validPieces = ["I", "O", "T", "S", "Z", "J", "L"];
  if (typeof value.active_piece.type !== "string" || !validPieces.includes(value.active_piece.type) ||
      !Number.isSafeInteger(value.active_piece.orientation) || (value.active_piece.orientation as number) < 0 || (value.active_piece.orientation as number) > 3 ||
      !Number.isSafeInteger(value.active_piece.x) || !Number.isSafeInteger(value.active_piece.y)) {
    reject("invalid_envelope", "Prepared replay active_piece is invalid");
  }
  if (!isRecord(value.queue)) reject("invalid_envelope", "Prepared replay queue must be an object");
  assertExactKeys(value.queue, ["pending", "random_state"], [], "invalid_envelope", "Prepared queue");
  if (!Array.isArray(value.queue.pending) || value.queue.pending.length < 5 || value.queue.pending.length > 11 ||
      !value.queue.pending.every((piece) => typeof piece === "string" && validPieces.includes(piece))) {
    reject("invalid_envelope", "Prepared replay queue must contain five to eleven valid pieces");
  }
  const randomState = validateSeed(value.queue.random_state);
  if (value.held_piece !== null && (typeof value.held_piece !== "string" || !validPieces.includes(value.held_piece))) {
    reject("invalid_envelope", "Prepared replay held_piece is invalid");
  }
  return {
    version: 1,
    board: value.board.map((row) => [...row as number[]]),
    active_piece: {
      type: value.active_piece.type,
      orientation: value.active_piece.orientation as number,
      x: value.active_piece.x as number,
      y: value.active_piece.y as number,
    },
    queue: { pending: [...value.queue.pending] as string[], random_state: randomState },
    held_piece: value.held_piece as string | null,
  };
}

function validateMetadata(value: unknown): UnknownRecord {
  if (!isRecord(value)) reject("invalid_envelope", "Replay metadata must be an object");

  const seen = new WeakSet<object>();
  const encoder = new TextEncoder();
  let nodes = 0;
  let encodedBytes = 2; // root object braces

  function addBytes(bytes: number): void {
    encodedBytes += bytes;
    if (encodedBytes > MAX_REPLAY_METADATA_BYTES) {
      reject("invalid_envelope", `Replay metadata exceeds the ${MAX_REPLAY_METADATA_BYTES}-byte limit`);
    }
  }

  function addString(item: string): void {
    // Avoid serialising an arbitrarily large string just to discover it is over budget.
    if (item.length > MAX_REPLAY_METADATA_BYTES ||
        encoder.encode(item).byteLength > MAX_REPLAY_METADATA_BYTES) {
      reject("invalid_envelope", `Replay metadata exceeds the ${MAX_REPLAY_METADATA_BYTES}-byte limit`);
    }
    addBytes(encoder.encode(JSON.stringify(item)).byteLength);
  }

  function visit(item: unknown, depth: number): void {
    nodes += 1;
    if (nodes > MAX_REPLAY_METADATA_NODES) {
      reject("invalid_envelope", "Replay metadata contains too many values");
    }
    if (depth > MAX_REPLAY_METADATA_DEPTH) {
      reject("invalid_envelope", "Replay metadata exceeds the maximum nesting depth");
    }
    if (item === null) {
      addBytes(4);
      return;
    }
    if (typeof item === "string") {
      addString(item);
      return;
    }
    if (typeof item === "boolean") {
      addBytes(item ? 5 : 4);
      return;
    }
    if (typeof item === "number" && Number.isFinite(item)) {
      addBytes(encoder.encode(JSON.stringify(item)).byteLength);
      return;
    }
    if (typeof item !== "object") {
      reject("invalid_envelope", "Replay metadata must contain only JSON-compatible values");
    }
    if (seen.has(item)) reject("invalid_envelope", "Replay metadata must not contain cycles");
    seen.add(item);

    if (Array.isArray(item)) {
      addBytes(2);
      item.forEach((child, index) => {
        if (index > 0) addBytes(1);
        visit(child, depth + 1);
      });
    } else {
      const prototype = Object.getPrototypeOf(item);
      if (prototype !== Object.prototype && prototype !== null) {
        reject("invalid_envelope", "Replay metadata objects must be plain objects");
      }
      addBytes(2);
      const entries = Object.entries(item as UnknownRecord);
      entries.forEach(([key, child], index) => {
        if (index > 0) addBytes(1);
        addString(key);
        addBytes(1);
        visit(child, depth + 1);
      });
    }
    seen.delete(item);
  }

  visit(value, 1);
  return value;
}

function validateReplay(
  input: unknown,
  options: ReplayExecutionOptions,
): ReplayRecord {
  validateOptions(options);
  if (!isRecord(input)) reject("invalid_envelope", "Replay envelope must be an object");
  if (input.replay_schema_version !== REPLAY_SCHEMA_VERSION && input.replay_schema_version !== LEGACY_REPLAY_SCHEMA_VERSION) {
    reject("unsupported_schema", "Replay schema version is not supported");
  }
  const supportsChallengeDescriptor = input.replay_schema_version === REPLAY_SCHEMA_VERSION;
  assertExactKeys(
    input,
    [
      "replay_schema_version",
      "ruleset_id",
      "ruleset_version",
      "randomiser_version",
      "seed",
      "simulation_build_id",
      "duration_ticks",
      "events",
    ],
    supportsChallengeDescriptor ? ["expected_result", "metadata", "challenge", "initial_state"] : ["expected_result", "metadata"],
    "invalid_envelope",
    "Replay envelope",
  );

  if (input.ruleset_id !== RULESET_ID || input.ruleset_version !== RULESET_VERSION) {
    reject("unsupported_ruleset", "Replay ruleset is not supported");
  }
  if (input.randomiser_version !== RANDOMISER_VERSION) {
    reject("unsupported_randomiser", "Replay randomiser version is not supported");
  }
  if (typeof input.simulation_build_id !== "string" || input.simulation_build_id !== options.simulationBuildId) {
    reject("build_mismatch", "Replay simulation_build_id does not match the accepted build");
  }
  if (!Number.isSafeInteger(input.duration_ticks) || (input.duration_ticks as number) < 1) {
    reject("invalid_duration", "Replay duration_ticks must be a positive safe integer");
  }
  const durationTicks = input.duration_ticks as number;
  if (durationTicks > options.maxDurationTicks) {
    reject("duration_limit", "Replay exceeds the caller's maximum duration policy");
  }
  const seed = validateSeed(input.seed);
  const events = validateEvents(input.events, durationTicks);
  let challenge: ReplayChallenge | undefined;
  if (hasOwn(input, "challenge")) {
    if (!isRecord(input.challenge)) reject("invalid_envelope", "Replay challenge must be an object");
    if (input.challenge.mode !== "cheese") reject("invalid_envelope", "Replay challenge mode is unsupported");
    if (!Number.isSafeInteger(input.challenge.garbage_height) || (input.challenge.garbage_height as number) < 1 || (input.challenge.garbage_height as number) > MAX_CHEESE_GARBAGE_HEIGHT) {
      reject("invalid_envelope", "Cheese garbage_height is outside the supported range");
    }
    if (input.challenge.garbage_generator_version === CHEESE_GARBAGE_GENERATOR_VERSION) {
      assertExactKeys(input.challenge, ["mode", "garbage_height", "garbage_generator_version"], [], "invalid_envelope", "Replay challenge");
      challenge = {
        mode: "cheese",
        garbage_height: input.challenge.garbage_height as number,
        garbage_generator_version: CHEESE_GARBAGE_GENERATOR_VERSION,
      };
    } else if (input.challenge.garbage_generator_version === CHEESE_RACE_GARBAGE_GENERATOR_VERSION) {
      assertExactKeys(input.challenge, ["mode", "garbage_height", "garbage_rows_target", "garbage_generator_version"], [], "invalid_envelope", "Replay challenge");
      if (input.challenge.garbage_rows_target !== CHEESE_RACE_GARBAGE_ROWS) {
        reject("invalid_envelope", "Cheese Race garbage_rows_target must be 100");
      }
      challenge = {
        mode: "cheese",
        garbage_height: input.challenge.garbage_height as number,
        garbage_rows_target: CHEESE_RACE_GARBAGE_ROWS,
        garbage_generator_version: CHEESE_RACE_GARBAGE_GENERATOR_VERSION,
      };
    } else {
      reject("unsupported_ruleset", "Cheese garbage generator version is not supported");
    }
  }
  const metadata = hasOwn(input, "metadata") ? validateMetadata(input.metadata) : undefined;
  const expectedResult = validateExpectedResult(input.expected_result, durationTicks, challenge);
  const initialState = hasOwn(input, "initial_state") ? validateInitialState(input.initial_state) : undefined;
  if (initialState && challenge) reject("invalid_envelope", "Prepared initial_state cannot be combined with a Cheese challenge");

  return {
    replay_schema_version: input.replay_schema_version as SupportedReplaySchemaVersion,
    ruleset_id: RULESET_ID,
    ruleset_version: RULESET_VERSION,
    randomiser_version: RANDOMISER_VERSION,
    seed,
    simulation_build_id: input.simulation_build_id as string,
    duration_ticks: durationTicks,
    events,
    expected_result: expectedResult,
    ...(challenge ? { challenge } : {}),
    ...(initialState ? { initial_state: initialState } : {}),
    ...(metadata ? { metadata } : {}),
  };
}

function createReplayInitialState(replay: ReplayRecord): SimulationState {
  if (replay.initial_state) {
    if (replay.challenge) reject("invalid_envelope", "Prepared initial_state cannot be combined with a Cheese challenge");
    const initial = replay.initial_state;
    const setup: PreparedSimulationSetup = {
      board: Uint8Array.from(initial.board.flat()),
      activePiece: {
        type: initial.active_piece.type as PreparedSimulationSetup["activePiece"]["type"],
        orientation: initial.active_piece.orientation as PreparedSimulationSetup["activePiece"]["orientation"],
        x: initial.active_piece.x,
        y: initial.active_piece.y,
      },
      queue: {
        pending: [...initial.queue.pending] as PreparedSimulationSetup["queue"]["pending"],
        randomState: initial.queue.random_state,
      },
      heldPiece: initial.held_piece as PreparedSimulationSetup["heldPiece"],
    };
    try {
      return createPreparedSimulation(replay.seed, setup);
    } catch (error) {
      reject("invalid_envelope", error instanceof Error ? error.message : "Prepared replay start is invalid");
    }
  }
  if (replay.challenge?.mode === "cheese") {
    let state: SimulationState;
    try {
      state = replay.challenge.garbage_generator_version === CHEESE_RACE_GARBAGE_GENERATOR_VERSION
        ? createCheeseRaceSimulation(replay.seed, replay.challenge.garbage_height)
        : createCheeseSimulation(replay.seed, replay.challenge.garbage_height);
    } catch (error) {
      reject("simulation_rejected", error instanceof Error ? error.message : "Cheese initial state could not be reconstructed");
    }
    if (state.garbageGeneratorVersion !== replay.challenge.garbage_generator_version) {
      reject("unsupported_ruleset", "Reconstructed Cheese garbage generator does not match the replay");
    }
    return state;
  }
  return createSimulation(replay.seed);
}

function boardToRows(board: SimulationState["board"]): number[][] {
  return Array.from({ length: 40 }, (_, row) =>
    Array.from(board.slice(row * 10, row * 10 + 10))
  );
}

function sameBoard(left: readonly (readonly number[])[], right: readonly (readonly number[])[]): boolean {
  return left.length === right.length &&
    left.every((row, y) =>
      row.length === right[y].length &&
      row.every((cell, x) => cell === right[y][x])
    );
}

/** Validate and execute a bounded v0.1 replay against one exact simulation build. */
export function executeReplay(
  input: unknown,
  options: ReplayExecutionOptions,
): ReplayExecution {
  const replay = validateReplay(input, options);
  let state = createReplayInitialState(replay);
  let eventIndex = 0;

  for (let tick = 0; tick < replay.duration_ticks; tick += 1) {
    if (state.status !== "active") {
      reject("simulation_rejected", "Replay duration continues after the run became terminal");
    }

    const tickEvents: SimulationEvent[] = [];
    while (eventIndex < replay.events.length && replay.events[eventIndex].tick === tick) {
      tickEvents.push(replay.events[eventIndex]);
      eventIndex += 1;
    }

    try {
      const transition = advanceSimulationTickWithTransitions(state, tickEvents);
      state = transition.state;
    } catch (error) {
      reject("simulation_rejected", error instanceof Error ? error.message : "Simulation rejected replay events");
    }

    if (state.status !== "active" && tick !== replay.duration_ticks - 1) {
      reject("simulation_rejected", "Replay duration continues after the run became terminal");
    }
  }

  if (eventIndex !== replay.events.length) {
    reject("invalid_events", "Replay contains events outside its processed duration");
  }

  const result = getSimulationResult(state);
  const finalBoard = boardToRows(state.board);
  assertReplayExpectedResult(replay, state);

  return { state, result, finalBoard, durationTicks: replay.duration_ticks };
}


function assertReplayExpectedResult(replay: ReplayRecord, state: SimulationState): boolean {
  if (!replay.expected_result) return false;
  const result = getSimulationResult(state);
  const finalBoard = boardToRows(state.board);
  const expected = replay.expected_result;
  if (!result) {
    reject("expected_result_mismatch", "Replay did not reach the terminal state required by expected_result");
  }
  if (
    result.status !== expected.status ||
    result.elapsedTicks !== expected.elapsed_ticks ||
    result.linesCleared !== expected.lines_cleared ||
    result.piecesLocked !== expected.pieces_locked ||
    result.failureReason !== (expected.failure_reason ?? null) ||
    (expected.garbage_rows_cleared !== undefined && result.garbageRowsCleared !== expected.garbage_rows_cleared) ||
    (expected.garbage_cells_cleared !== undefined && result.garbageCellsCleared !== expected.garbage_cells_cleared) ||
    !sameBoard(finalBoard, expected.final_board)
  ) {
    reject("expected_result_mismatch", "Recomputed replay result does not match expected_result");
  }
  return true;
}

export type ReplayPlaybackSnapshot = {
  /** Number of ticks already processed; zero is the initial spawn state. */
  processedTicks: number;
  durationTicks: number;
  isAtEnd: boolean;
  expectedResultVerified: boolean;
  state: SimulationState;
  result: RunResult | null;
  finalBoard: number[][];
  /** Lock event produced by the immediately preceding tick, if any. */
  lockTransition: LockedPieceTransition | null;
};

export type ReplayPlaybackSession = {
  snapshot(): ReplayPlaybackSnapshot;
  /** Advance exactly one canonical simulation tick, unless already at the end. */
  step(): ReplayPlaybackSnapshot;
  /** Rewind and deterministically re-execute to this processed-tick position. */
  seek(processedTicks: number): ReplayPlaybackSnapshot;
  reset(): ReplayPlaybackSnapshot;
};

/**
 * Create a bounded deterministic playback session. The source replay is validated
 * once, then each step advances the same canonical tick function used by execution.
 * Snapshots are detached copies, so renderers cannot mutate the playback session.
 */
export function createReplayPlayback(
  input: unknown,
  options: ReplayExecutionOptions,
): ReplayPlaybackSession {
  const replay = validateReplay(input, options);
  let state = createReplayInitialState(replay);
  let eventIndex = 0;
  let processedTicks = 0;
  let expectedResultVerified = false;
  let lastLockTransition: LockedPieceTransition | null = null;

  function advanceOneTick(): void {
    if (processedTicks >= replay.duration_ticks) return;
    if (state.status !== "active") {
      reject("simulation_rejected", "Replay duration continues after the run became terminal");
    }

    const tickEvents: SimulationEvent[] = [];
    while (eventIndex < replay.events.length && replay.events[eventIndex].tick === processedTicks) {
      tickEvents.push(replay.events[eventIndex]);
      eventIndex += 1;
    }

    try {
      const transition = advanceSimulationTickWithTransitions(state, tickEvents);
      state = transition.state;
      lastLockTransition = transition.lockTransition;
    } catch (error) {
      reject("simulation_rejected", error instanceof Error ? error.message : "Simulation rejected replay events");
    }

    processedTicks += 1;
    if (state.status !== "active" && processedTicks !== replay.duration_ticks) {
      reject("simulation_rejected", "Replay duration continues after the run became terminal");
    }
    if (processedTicks === replay.duration_ticks) {
      if (eventIndex !== replay.events.length) {
        reject("invalid_events", "Replay contains events outside its processed duration");
      }
      expectedResultVerified = assertReplayExpectedResult(replay, state);
    }
  }

  function advanceTo(target: number): void {
    while (processedTicks < target) advanceOneTick();
  }

  function snapshot(): ReplayPlaybackSnapshot {
    return {
      processedTicks,
      durationTicks: replay.duration_ticks,
      isAtEnd: processedTicks === replay.duration_ticks,
      expectedResultVerified,
      state: structuredClone(state),
      result: getSimulationResult(state),
      finalBoard: boardToRows(state.board),
      lockTransition: lastLockTransition ? structuredClone(lastLockTransition) : null,
    };
  }

  function reset(): ReplayPlaybackSnapshot {
    state = createReplayInitialState(replay);
    eventIndex = 0;
    processedTicks = 0;
    expectedResultVerified = false;
    lastLockTransition = null;
    return snapshot();
  }

  return {
    snapshot,
    step(): ReplayPlaybackSnapshot {
      advanceOneTick();
      return snapshot();
    },
    seek(target: number): ReplayPlaybackSnapshot {
      if (!Number.isSafeInteger(target) || target < 0 || target > replay.duration_ticks) {
        reject("invalid_duration", "Playback seek position must be within the replay duration");
      }
      reset();
      advanceTo(target);
      return snapshot();
    },
    reset,
  };
}
