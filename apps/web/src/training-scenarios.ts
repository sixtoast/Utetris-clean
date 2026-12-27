import { createEmptyBoard } from "../../../packages/sim-core/src/board.ts";
import { createSimulation, createPreparedSimulation, type SimulationEvent, type SimulationState } from "../../../packages/sim-core/src/simulation.ts";
import { PIECES, type Piece, type SeedWordsHex } from "../../../packages/sim-core/src/randomiser.ts";

export type TrainingObjectiveStatus = "in-progress" | "passed" | "failed";

export type TrainingObjectiveResult = {
  status: TrainingObjectiveStatus;
  linesCleared: number;
  targetLines: number;
  message: string;
  progress: number;
  target: number;
  unit: "lines" | "original garbage rows" | "placements";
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

export type ReplayPlacementScenario = PreparedTrainingScenarioBase & {
  id: "replay-placement";
  targetPlacements: 1;
  sourceTick: number;
  expectedPlacement: { type: Piece; orientation: number; x: number; y: number };
  comparison: "recorded" | "sampled-alternative";
  expectedBoard: Uint8Array;
  expectedLinesCleared: number;
};

export type ReplayDownstackScenario = PreparedTrainingScenarioBase & {
  id: "replay-downstack";
  targetGarbageRows: 1;
  initialGarbageRowsCleared: number;
  sourceTick: number;
  /** Canonical identity for comparing attempts at this exact replay position. */
  scenarioKey: string;
};

export type PreparedTrainingScenario =
  | CompleteTheLineScenario
  | FourLineWellScenario
  | ReplayDownstackScenario
  | ReplayPlacementScenario;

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

/**
 * Prepare a one-placement retry from the exact state immediately before a
 * selected replay lock. The expected landing is reference evidence only;
 * matching it is not a claim that the original placement was optimal.
 */
export function createReplayPlacementScenario(
  source: SimulationState,
  sourceTick: number,
  expectedPlacement: ReplayPlacementScenario["expectedPlacement"],
  expectedBoard: Uint8Array,
  expectedLinesCleared: number,
  comparison: ReplayPlacementScenario["comparison"] = "recorded",
): ReplayPlacementScenario {
  if (
    source.status !== "active" ||
    !Number.isSafeInteger(sourceTick) || sourceTick < 0 ||
    !expectedPlacement || typeof expectedPlacement !== "object" ||
    !(PIECES as readonly string[]).includes(expectedPlacement.type) ||
    !Number.isSafeInteger(expectedPlacement.orientation) || expectedPlacement.orientation < 0 || expectedPlacement.orientation > 3 ||
    !Number.isSafeInteger(expectedPlacement.x) || !Number.isSafeInteger(expectedPlacement.y) ||
    !(expectedBoard instanceof Uint8Array) || expectedBoard.length !== 400 ||
    !expectedBoard.every((cell) => cell === 0 || cell === 1) ||
    !Number.isSafeInteger(expectedLinesCleared) || expectedLinesCleared < 0 || expectedLinesCleared > 4 ||
    (comparison !== "recorded" && comparison !== "sampled-alternative")
  ) {
    throw new TypeError("A valid replay placement and its resulting board are required");
  }

  const prepared = createPreparedSimulation(source.seed, {
    board: source.board,
    activePiece: source.activePiece,
    queue: source.queue,
    heldPiece: source.heldPiece,
  });
  const initialState: SimulationState = {
    ...prepared,
    holdUsedThisPiece: source.holdUsedThisPiece,
    ...(source.garbageMask ? { garbageMask: source.garbageMask.slice() } : {}),
    ...(source.garbageRowsTarget !== undefined ? { garbageRowsTarget: source.garbageRowsTarget } : {}),
    ...(source.garbageRowsCleared !== undefined ? { garbageRowsCleared: source.garbageRowsCleared } : {}),
    ...(source.garbageCellsCleared !== undefined ? { garbageCellsCleared: source.garbageCellsCleared } : {}),
    ...(source.garbageGeneratorVersion !== undefined ? { garbageGeneratorVersion: source.garbageGeneratorVersion } : {}),
    ...(source.garbageHoles ? { garbageHoles: [...source.garbageHoles] } : {}),
    ...(source.garbageRowsGenerated !== undefined ? { garbageRowsGenerated: source.garbageRowsGenerated } : {}),
  };

  const comparisonLabel = comparison === "sampled-alternative" ? "sampled alternative" : "recorded landing";
  return {
    id: "replay-placement",
    version: 1,
    title: comparison === "sampled-alternative" ? "Try a sampled alternative" : "Replay placement retry",
    objective: comparison === "sampled-alternative"
      ? "Try this sampled alternative from the exact position in your replay."
      : "Try the same piece placement from the exact position in your replay.",
    hintSteps: [
      (comparison === "sampled-alternative" ? "A sampled alternative landing for the " : "The original replay locked a ") + expectedPlacement.type +
        " piece. Study how its shape can fit the current stack before committing.",
      "The " + comparisonLabel + " uses orientation " + expectedPlacement.orientation +
        " at column " + (expectedPlacement.x + 1) +
        ". Your retry starts at orientation " + source.activePiece.orientation +
        "; rotate and position the piece to match the target shape.",
      (comparison === "sampled-alternative" ? "Sampled alternative: " : "Recorded landing: ") + expectedPlacement.type + ", orientation " +
        expectedPlacement.orientation + ", column " + (expectedPlacement.x + 1) +
        ", row " + (expectedPlacement.y + 1) + ". It cleared " +
        expectedLinesCleared + (expectedLinesCleared === 1 ? " line." : " lines.") +
        " This is a comparison, not a claim that the landing is globally best or timed-input reachable.",
    ],
    seed: [...source.seed] as unknown as SeedWordsHex,
    initialState: { ...initialState, holdUsedThisPiece: source.holdUsedThisPiece },
    solutionEvents: [],
    maxPlacements: 1,
    targetPlacements: 1,
    sourceTick,
    expectedPlacement: { ...expectedPlacement },
    comparison,
    expectedBoard: expectedBoard.slice(),
    expectedLinesCleared,
  };
}

/**
 * Stable identity for an exact replay-derived downstack challenge.
 * The replay tick is deliberately excluded: identical board/queue states with
 * the same witness window are comparable even if reached at different ticks.
 */
export function getReplayDownstackScenarioKey(
  source: SimulationState,
  maxPlacements: 1 | 2 | 3,
): string {
  return JSON.stringify({
    version: 2,
    rulesetId: source.rulesetId,
    rulesetVersion: source.rulesetVersion,
    randomiserVersion: source.randomiserVersion,
    seed: [...source.seed],
    board: Array.from(source.board),
    garbageMask: source.garbageMask ? Array.from(source.garbageMask) : null,
    activePiece: {
      type: source.activePiece.type,
      orientation: source.activePiece.orientation,
      x: source.activePiece.x,
      y: source.activePiece.y,
    },
    queue: {
      pending: [...source.queue.pending],
      randomState: [...source.queue.randomState],
    },
    heldPiece: source.heldPiece ?? null,
    holdUsedThisPiece: source.holdUsedThisPiece,
    garbageRowsTarget: source.garbageRowsTarget ?? null,
    garbageRowsCleared: source.garbageRowsCleared ?? null,
    garbageCellsCleared: source.garbageCellsCleared ?? null,
    garbageGeneratorVersion: source.garbageGeneratorVersion ?? null,
    garbageHoles: source.garbageHoles ? [...source.garbageHoles] : null,
    garbageRowsGenerated: source.garbageRowsGenerated ?? null,
    maxPlacements,
  });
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
    holdUsedThisPiece: source.holdUsedThisPiece,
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
    scenarioKey: getReplayDownstackScenarioKey(source, maxPlacements),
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
  if (scenario.id === "replay-placement") {
    const placementsUsed = Math.max(0, state.piecesLocked - scenario.initialState.piecesLocked);
    const status = placementsUsed >= scenario.targetPlacements
      ? "passed"
      : state.status !== "active"
        ? "failed"
        : "in-progress";
    return {
      status,
      linesCleared: 0,
      targetLines: 0,
      progress: placementsUsed,
      target: scenario.targetPlacements,
      unit: "placements",
      message: status === "passed"
        ? "The retry placement was locked and is ready for comparison."
        : status === "failed"
          ? "The retry ended before a piece placement was confirmed."
          : "Lock one piece to finish this replay retry.",
    };
  }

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
        ? state.status === "failed"
          ? `Objective achieved: ${target} original garbage row(s) cleared, but the same lock also topped out. This is a clear-objective pass, not a surviving run.`
          : `Success: ${target} original garbage row(s) cleared.`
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
