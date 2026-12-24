import { createEmptyBoard } from "../../../packages/sim-core/src/board.ts";
import { createSimulation, createPreparedSimulation, type SimulationEvent, type SimulationState } from "../../../packages/sim-core/src/simulation.ts";
import type { SeedWordsHex } from "../../../packages/sim-core/src/randomiser.ts";

export type TrainingObjectiveStatus = "in-progress" | "passed" | "failed";

export type TrainingObjectiveResult = {
  status: TrainingObjectiveStatus;
  linesCleared: number;
  targetLines: number;
  message: string;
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

export type PreparedTrainingScenario = CompleteTheLineScenario | FourLineWellScenario;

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
      "The stack has a one-cell-wide opening running down its right side.",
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
 * Evaluate the measurable line-clear objective. A prepared one-placement
 * lesson fails as soon as its allowed placement is locked without success;
 * it must not remain "in progress" merely because the next piece spawned.
 */
export function evaluateTrainingScenarioObjective(
  scenario: PreparedTrainingScenario,
  initialLinesCleared: number,
  state: SimulationState,
): TrainingObjectiveResult {
  const linesCleared = Math.max(0, state.linesCleared - initialLinesCleared);
  if (linesCleared >= scenario.targetLines) {
    return {
      status: "passed",
      linesCleared,
      targetLines: scenario.targetLines,
      message: `Success: ${scenario.targetLines} line(s) cleared.`,
    };
  }

  const placementsUsed = Math.max(0, state.piecesLocked - scenario.initialState.piecesLocked);
  if (state.status !== "active" || placementsUsed >= scenario.maxPlacements) {
    return {
      status: "failed",
      linesCleared,
      targetLines: scenario.targetLines,
      message: "The attempt ended before the lesson objective was completed.",
    };
  }

  return {
    status: "in-progress",
    linesCleared,
    targetLines: scenario.targetLines,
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
