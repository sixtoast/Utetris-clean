import { createEmptyBoard } from "../../../packages/sim-core/src/board.ts";
import {
  advanceSimulationTickWithTransitions,
  createPreparedSimulation,
  createSimulation,
  type SimulationEvent,
  type SimulationState,
} from "../../../packages/sim-core/src/simulation.ts";
import { createSpawnState, pieceCells, type PieceState } from "../../../packages/sim-core/src/pieces.ts";
import type { SeedWordsHex } from "../../../packages/sim-core/src/randomiser.ts";

export const FINESSE_CHALLENGE_VERSION = "open-field-t-v1";
export const FINESSE_MIRROR_CHALLENGE_VERSION = "open-field-t-mirror-v1";
export const FINESSE_CHALLENGE_VERSIONS = [
  FINESSE_CHALLENGE_VERSION,
  FINESSE_MIRROR_CHALLENGE_VERSION,
] as const;
export type FinesseChallengeVersion = (typeof FINESSE_CHALLENGE_VERSIONS)[number];

export const FINESSE_CHALLENGE_SEED: SeedWordsHex = [
  "00000001",
  "00000002",
  "00000003",
  "00000004",
];

export type FinesseCell = { x: number; y: number };

export type FinesseChallenge = {
  version: FinesseChallengeVersion;
  lessonLabel: string;
  title: string;
  description: string;
  readyMessage: string;
  initialState: SimulationState;
  targetPose: PieceState;
  targetCells: FinesseCell[];
  referenceEvents: readonly SimulationEvent[];
  referenceActions: readonly string[];
};

type FinesseScenarioDefinition = {
  pieceType: "T";
  lessonLabel: string;
  title: string;
  description: string;
  readyMessage: string;
  referenceEvents: readonly SimulationEvent[];
  referenceActions: readonly string[];
};

const SCENARIOS: Record<FinesseChallengeVersion, FinesseScenarioDefinition> = {
  [FINESSE_CHALLENGE_VERSION]: {
    pieceType: "T",
    lessonLabel: "LESSON 01 · OPEN FIELD",
    title: "Rotate, shift, place",
    description: "Place the T piece on the outlined target. Follow the reference route, then hard drop. The target is verified from the exact four locked cells, not from the number of buttons pressed.",
    readyMessage: "Ready. Rotate clockwise, move right once, then hard drop.",
    referenceEvents: [
      { tick: 0, seq: 0, type: "press", action: "rotate_clockwise" },
      { tick: 0, seq: 1, type: "key_down", control: "right" },
      { tick: 1, seq: 0, type: "key_up", control: "right" },
      { tick: 2, seq: 0, type: "press", action: "hard_drop" },
    ],
    referenceActions: ["Rotate clockwise", "Move right once", "Hard drop"],
  },
  [FINESSE_MIRROR_CHALLENGE_VERSION]: {
    pieceType: "T",
    lessonLabel: "LESSON 02 · MIRRORED OPEN FIELD",
    title: "Mirror the movement",
    description: "Match the outlined T-piece target on the opposite side. This mirrored placement practises counter-clockwise rotation and leftward movement.",
    readyMessage: "Ready. Rotate counter-clockwise, move left once, then hard drop.",
    referenceEvents: [
      { tick: 0, seq: 0, type: "press", action: "rotate_counter_clockwise" },
      { tick: 0, seq: 1, type: "key_down", control: "left" },
      { tick: 1, seq: 0, type: "key_up", control: "left" },
      { tick: 2, seq: 0, type: "press", action: "hard_drop" },
    ],
    referenceActions: ["Rotate counter-clockwise", "Move left once", "Hard drop"],
  },
};

export function finesseCellKey(cells: readonly FinesseCell[]): string {
  return cells
    .map(({ x, y }) => ({ x, y }))
    .sort((a, b) => a.y - b.y || a.x - b.x)
    .map(({ x, y }) => `${x},${y}`)
    .join("|");
}

export function finesseCellsMatch(
  actual: readonly FinesseCell[],
  target: readonly FinesseCell[],
): boolean {
  return actual.length === 4 &&
    target.length === 4 &&
    finesseCellKey(actual) === finesseCellKey(target);
}

/**
 * Build a lesson target by executing its documented reference inputs through
 * the canonical engine. These are verified example routes, not optimality claims.
 */
export function createFinesseChallenge(
  version: FinesseChallengeVersion = FINESSE_CHALLENGE_VERSION,
): FinesseChallenge {
  const scenario = SCENARIOS[version];
  const queueSource = createSimulation(FINESSE_CHALLENGE_SEED);
  const initialState = createPreparedSimulation(FINESSE_CHALLENGE_SEED, {
    board: createEmptyBoard(),
    activePiece: { ...createSpawnState(scenario.pieceType), y: 20 },
    queue: queueSource.queue,
  });

  let state = initialState;
  let targetPose: PieceState | null = null;
  for (let tick = 0; tick <= 2; tick += 1) {
    const events = scenario.referenceEvents.filter((event) => event.tick === tick);
    const transition = advanceSimulationTickWithTransitions(state, events);
    state = transition.state;
    if (transition.lockTransition) targetPose = { ...transition.lockTransition.piece };
  }

  if (!targetPose) {
    throw new Error("The canonical engine did not produce the finesse reference lock");
  }
  const targetCells = pieceCells(targetPose);
  if (targetCells.length !== 4) {
    throw new Error("The finesse reference placement must contain exactly four cells");
  }

  return {
    version,
    lessonLabel: scenario.lessonLabel,
    title: scenario.title,
    description: scenario.description,
    readyMessage: scenario.readyMessage,
    initialState,
    targetPose,
    targetCells,
    referenceEvents: scenario.referenceEvents,
    referenceActions: scenario.referenceActions,
  };
}
