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

export const FINESSE_CHALLENGE_VERSION = "open-field-t-spinless-t-v1";
export const FINESSE_CHALLENGE_SEED: SeedWordsHex = [
  "00000001",
  "00000002",
  "00000003",
  "00000004",
];

export type FinesseCell = { x: number; y: number };

export type FinesseChallenge = {
  version: typeof FINESSE_CHALLENGE_VERSION;
  initialState: SimulationState;
  targetPose: PieceState;
  targetCells: FinesseCell[];
  referenceEvents: readonly SimulationEvent[];
  referenceActions: readonly string[];
};

const REFERENCE_EVENTS: readonly SimulationEvent[] = [
  { tick: 0, seq: 0, type: "press", action: "rotate_clockwise" },
  { tick: 0, seq: 1, type: "key_down", control: "right" },
  { tick: 1, seq: 0, type: "key_up", control: "right" },
  { tick: 2, seq: 0, type: "press", action: "hard_drop" },
];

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
 * Build the lesson target by executing its documented reference inputs through
 * the canonical engine. This is a verified example route, not an optimality claim.
 */
export function createFinesseChallenge(): FinesseChallenge {
  const queueSource = createSimulation(FINESSE_CHALLENGE_SEED);
  const initialState = createPreparedSimulation(FINESSE_CHALLENGE_SEED, {
    board: createEmptyBoard(),
    activePiece: { ...createSpawnState("T"), y: 20 },
    queue: queueSource.queue,
  });

  let state = initialState;
  let targetPose: PieceState | null = null;
  for (let tick = 0; tick <= 2; tick += 1) {
    const events = REFERENCE_EVENTS.filter((event) => event.tick === tick);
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
    version: FINESSE_CHALLENGE_VERSION,
    initialState,
    targetPose,
    targetCells,
    referenceEvents: REFERENCE_EVENTS,
    referenceActions: ["Rotate clockwise", "Move right", "Hard drop"],
  };
}
