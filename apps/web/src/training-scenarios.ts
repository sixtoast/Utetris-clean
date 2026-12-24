import { createEmptyBoard } from "../../../packages/sim-core/src/board.ts";
import { createSimulation, createPreparedSimulation, type SimulationEvent, type SimulationState } from "../../../packages/sim-core/src/simulation.ts";
import type { SeedWordsHex } from "../../../packages/sim-core/src/randomiser.ts";

export type TrainingObjectiveStatus = "in-progress" | "passed" | "failed";

export type TrainingObjectiveResult = {
  status: TrainingObjectiveStatus;
  linesCleared: number;
  targetLines: number;
  message: string;
  progress: number;
  target: number;
  unit: "lines" | "original garbage rows";
};

type PreparedTrainingScenarioBase = {
  version: 1;
  title: string;
  objective: string;
  hintSteps: readonly string[];
  seed: SeedWordsHex;
  initialState: SimulationState;
  solutionEvents: readonly SimulationEvent[];
  /** Number of piece locks allowed before an incomplete objective fails. */
  maxPlacements: number;
};

export type CompleteTheLineScenario = PreparedTrainingScenarioBase & {
  id: "complete-the-line";
  targetLines: 1;
};

export type FourLineWellScenario = PreparedTrainingScenarioBase & {
  id: "four-line-well";
  targetLines: 4;
};

export type ReplayDownstackScenario = PreparedTrainingScenarioBase & {
  id: "replay-downstack";
  targetGarbageRows: 1;
  initialGarbageRowsCleared: number;
  sourceTick: number;
  practiceScenarioId: `replay-downstack-position:${string}`;
};

export type PreparedTrainingScenario =
  | CompleteTheLineScenario
  | FourLineWellScenario
  | ReplayDownstackScenario;

const SCENARIO_SEED = [
  "6a09e667",
  "bb67ae85",
  "3c6ef372",
  "a54ff53a",
] as unknown as SeedWordsHex;

/**
 * First deterministic board-state lesson. The bottom row has six locked cells
 * and a four-cell gap; an active horizontal I piece is one row above that gap.
 */
export function createCompleteTheLineScenario(
  seed: SeedWordsHex = SCENARIO_SEED,
): CompleteTheLineScenario {
  const queueSource = createSimulation(seed);
  const board = createEmptyBoard();
  for (let x = 0; x < 6; x += 1) board[39 * 10 + x] = 1;

  const initialState = createPreparedSimulation(seed, {
    board,
    activePiece: { type: "I", orientation: 0, x: 6, y: 37 },
    queue: queueSource.queue,
  });

  return {
    id: "complete-the-line",
    version: 1,
    targetLines: 1,
    maxPlacements: 1,
    title: "Complete the line",
    objective: "Clear the bottom row with the I piece.",
    hintSteps: [
      "Look at the four empty cells in the bottom row.",
      "The I piece is already aligned with that gap.",
      "Hard-drop the piece to lock it into the gap and clear the row.",
    ],
    seed: [...seed] as unknown as SeedWordsHex,
    initialState,
    solutionEvents: [{ tick: 0, seq: 0, type: "press", action: "hard_drop" }],
  };
}

/**
 * A four-line well lesson. Four rows are filled except for column six.
 * The vertical I starts above the stack, one column left of the well. The
 * player must move right before dropping; dropping without moving locks above
 * the stack and does not clear a line.
 */
export function createFourLineWellScenario(
  seed: SeedWordsHex = SCENARIO_SEED,
): FourLineWellScenario {
  const queueSource = createSimulation(seed);
  const board = createEmptyBoard();
  for (let row = 36; row < 40; row += 1) {
    for (let column = 0; column < 10; column += 1) {
      if (column !== 5) board[row * 10 + column] = 1;
    }
  }

  const initialState = createPreparedSimulation(seed, {
    board,
    activePiece: { type: "I", orientation: 1, x: 2, y: 32 },
    queue: queueSource.queue,
  });

  return {
    id: "four-line-well",
    version: 1,
    targetLines: 4,
    maxPlacements: 1,
    title: "Clear the four-line well",
    objective: "Move the vertical I into the open column, then clear four lines.",
    hintSteps: [
      "The stack has a one-cell-wide opening running through the middle.",
      "The vertical I is currently one column left of that opening. Move it right once.",
      "Then hard-drop. The I piece will fill the four missing cells and clear all four rows.",
    ],
    seed: [...seed] as unknown as SeedWordsHex,
    initialState,
    solutionEvents: [
      { tick: 0, seq: 0, type: "key_down", control: "right" },
      { tick: 0, seq: 1, type: "key_up", control: "right" },
      { tick: 0, seq: 2, type: "press", action: "hard_drop" },
    ],
  };
}

function hashReplayPosition(value: string, offset: number): number {
  let hash = offset >>> 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = Math.imul(hash ^ value.charCodeAt(index), 0x01000193) >>> 0;
  }
  return hash >>> 0;
}

/**
 * Identifies one exact practice position. Different boards or queues never
 * share repeat recommendations; the short hash is only a local grouping key,
 * not a security or integrity mechanism.
 */
function replayDownstackPracticeScenarioId(source: SimulationState): `replay-downstack-position:${string}` {
  const identity = JSON.stringify({
    seed: source.seed,
    board: Array.from(source.board),
    garbageMask: Array.from(source.garbageMask ?? []),
    activePiece: source.activePiece,
    queue: {
      pending: source.queue.pending,
      randomState: source.queue.randomState,
    },
    heldPiece: source.heldPiece,
    garbageRowsTarget: source.garbageRowsTarget,
    garbageRowsCleared: source.garbageRowsCleared,
    garbageCellsCleared: source.garbageCellsCleared,
    garbageGeneratorVersion: source.garbageGeneratorVersion,
    garbageHoles: source.garbageHoles,
    garbageRowsGenerated: source.garbageRowsGenerated,
  });
  const first = hashReplayPosition(identity, 0x811c9dc5);
  const second = hashReplayPosition(identity.split("").reverse().join(""), 0x9e3779b9);
  return `replay-downstack-position:${first.toString(16).padStart(8, "0")}${second.toString(16).padStart(8, "0")}`;
}

/**
 * Build a bounded downstack challenge from a real Cheese replay position.
 * The exact board, garbage provenance and upcoming queue are preserved, while
 * run-local clocks and lock counters restart for a clean practice attempt.
 */
export function createReplayDownstackScenario(
  source: SimulationState,
  sourceTick: number,
  maxPlacements: 1 | 2 | 3,
): ReplayDownstackScenario {
  if (
    source.status !== "active" ||
    !source.garbageMask ||
    !Number.isSafeInteger(sourceTick) || sourceTick < 0 ||
    !Number.isSafeInteger(maxPlacements) || maxPlacements < 1 || maxPlacements > 3 ||
    typeof source.garbageRowsCleared !== "number" || !Number.isSafeInteger(source.garbageRowsCleared) ||
    typeof source.garbageRowsTarget !== "number" || !Number.isSafeInteger(source.garbageRowsTarget)
  ) {
    throw new TypeError("A valid active Cheese replay position is required");
  }
  const prepared = createPreparedSimulation(source.seed, {
    board: source.board,
    activePiece: source.activePiece,
    queue: source.queue,
    heldPiece: source.heldPiece,
  });
  const initialState: SimulationState = {
    ...prepared,
    garbageMask: source.garbageMask.slice(),
    garbageRowsTarget: source.garbageRowsTarget,
    garbageRowsCleared: source.garbageRowsCleared,
    ...(source.garbageCellsCleared !== undefined ? { garbageCellsCleared: source.garbageCellsCleared } : {}),
    ...(source.garbageGeneratorVersion !== undefined ? { garbageGeneratorVersion: source.garbageGeneratorVersion } : {}),
    ...(source.garbageHoles !== undefined ? { garbageHoles: [...source.garbageHoles] } : {}),
    ...(source.garbageRowsGenerated !== undefined ? { garbageRowsGenerated: source.garbageRowsGenerated } : {}),
  };
  const hints = maxPlacements === 1
    ? [
        "This board and queue come from your own Cheese replay.",
        "The current piece has a reachable geometric landing that clears original garbage. Find the opening and fit the piece without covering it.",
        "Use the visible garbage gaps and the current piece's reachable landings. The challenge ends after this placement.",
      ]
    : maxPlacements === 2
      ? [
          "This board and queue come from your own Cheese replay.",
          "The current piece has no immediate clear in the analysis, but a two-piece setup exists with the actual next piece.",
          "Preserve access to the original garbage while placing the current piece; then use the next piece to clear a row.",
        ]
      : [
          "This board and queue come from your own Cheese replay.",
          "No immediate clear or two-piece setup was found. A bounded three-piece recovery witness exists for this actual sequence.",
          "Watch how each placement changes the remaining garbage openings. Try to keep a route available for the later piece.",
        ];
  return {
    id: "replay-downstack",
    version: 1,
    title: "Replay downstack practice",
    objective: `Clear at least one original garbage row within ${maxPlacements} piece placement(s).`,
    hintSteps: hints,
    seed: [...source.seed] as unknown as SeedWordsHex,
    initialState,
    solutionEvents: [],
    maxPlacements,
    targetGarbageRows: 1,
    initialGarbageRowsCleared: source.garbageRowsCleared,
    sourceTick,
    practiceScenarioId: replayDownstackPracticeScenarioId(source),
  };
}

/**
 * Evaluate the measurable lesson objective. Prepared line-clear lessons fail
 * after their allowed placement; replay-derived downstack drills may use their
 * full one-, two- or three-piece witness window.
 */
export function evaluateTrainingScenarioObjective(
  scenario: PreparedTrainingScenario,
  initialLinesCleared: number,
  state: SimulationState,
): TrainingObjectiveResult {
  if (scenario.id === "replay-downstack") {
    const garbageRowsCleared = Math.max(
      0,
      (state.garbageRowsCleared ?? scenario.initialGarbageRowsCleared) -
        scenario.initialGarbageRowsCleared,
    );
    const target = scenario.targetGarbageRows;
    const placementsUsed = Math.max(0, state.piecesLocked - scenario.initialState.piecesLocked);
    const status = garbageRowsCleared >= target
      ? "passed"
      : state.status !== "active" || placementsUsed >= scenario.maxPlacements
        ? "failed"
        : "in-progress";
    return {
      status,
      linesCleared: 0,
      targetLines: 0,
      progress: garbageRowsCleared,
      target,
      unit: "original garbage rows",
      message: status === "passed"
        ? `Success: ${target} original garbage row(s) cleared.`
        : status === "failed"
          ? "The attempt ended before an original garbage row was cleared."
          : `Not complete yet. ${target - garbageRowsCleared} original garbage row(s) remain.`,
    };
  }

  const linesCleared = Math.max(0, state.linesCleared - initialLinesCleared);
  if (linesCleared >= scenario.targetLines) {
    return {
      status: "passed",
      linesCleared,
      targetLines: scenario.targetLines,
      progress: linesCleared,
      target: scenario.targetLines,
      unit: "lines",
      message: `Success: ${scenario.targetLines} line(s) cleared.`,
    };
  }

  const placementsUsed = Math.max(0, state.piecesLocked - scenario.initialState.piecesLocked);
  if (state.status !== "active" || placementsUsed >= scenario.maxPlacements) {
    return {
      status: "failed",
      linesCleared,
      targetLines: scenario.targetLines,
      progress: linesCleared,
      target: scenario.targetLines,
      unit: "lines",
      message: "The attempt ended before the lesson objective was completed.",
    };
  }

  return {
    status: "in-progress",
    linesCleared,
    targetLines: scenario.targetLines,
    progress: linesCleared,
    target: scenario.targetLines,
    unit: "lines",
    message: `Not complete yet. ${scenario.targetLines - linesCleared} line(s) remain.`,
  };
}

/** Backwards-compatible helper for the original one-line lesson. */
export function evaluateCompleteTheLineObjective(
  initialLinesCleared: number,
  state: SimulationState,
): TrainingObjectiveResult {
  return evaluateTrainingScenarioObjective(
    createCompleteTheLineScenario(),
    initialLinesCleared,
    state,
  );
}
