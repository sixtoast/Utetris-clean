import {
  REPLAY_SCHEMA_VERSION,
  type ReplayExpectedResult,
  type ReplayRecord,
  type ReplayChallenge,
} from "../../../packages/sim-core/src/replay.ts";
import {
  RANDOMISER_VERSION,
  RULESET_ID,
  RULESET_VERSION,
  type RunResult,
  type SimulationEvent,
} from "../../../packages/sim-core/src/simulation.ts";
import type { SeedWordsHex } from "../../../packages/sim-core/src/randomiser.ts";

/** Build a replay for a non-terminal training attempt. It proves the recorded
 * input stream can be re-executed, but deliberately makes no claim about a
 * terminal run result. */
export function buildPartialReplayRecord(input: {
  seed: SeedWordsHex;
  simulationBuildId: string;
  events: readonly SimulationEvent[];
  durationTicks: number;
  challenge?: ReplayChallenge;
}): ReplayRecord {
  if (input.simulationBuildId.trim().length === 0) {
    throw new RangeError("Replay simulation build ID must not be empty");
  }
  if (!Number.isSafeInteger(input.durationTicks) || input.durationTicks < 1) {
    throw new RangeError("Partial replay duration must be a positive safe integer");
  }
  return {
    replay_schema_version: REPLAY_SCHEMA_VERSION,
    ruleset_id: RULESET_ID,
    ruleset_version: RULESET_VERSION,
    randomiser_version: RANDOMISER_VERSION,
    seed: [...input.seed] as unknown as SeedWordsHex,
    simulation_build_id: input.simulationBuildId,
    duration_ticks: input.durationTicks,
    events: input.events.map((event) => ({ ...event })),
    expected_result: null,
    ...(input.challenge ? { challenge: { ...input.challenge } } : {}),
  };
}

export function buildReplayRecord(input: {
  seed: SeedWordsHex;
  simulationBuildId: string;
  events: readonly SimulationEvent[];
  result: RunResult;
  finalBoard: ArrayLike<number>;
  challenge?: ReplayChallenge;
}): ReplayRecord {
  if (input.simulationBuildId.trim().length === 0) {
    throw new RangeError("Replay simulation build ID must not be empty");
  }
  if (!Number.isSafeInteger(input.result.elapsedTicks) || input.result.elapsedTicks < 1) {
    throw new RangeError("Replay result duration must be a positive safe integer");
  }
  if (input.finalBoard.length !== 400) {
    throw new RangeError("Replay final board must contain exactly 400 cells");
  }
  const finalBoard = Array.from({ length: 40 }, (_, row) =>
    Array.from({ length: 10 }, (_, column) => input.finalBoard[row * 10 + column])
  );
  if (!finalBoard.every((row) => row.every((cell) => cell === 0 || cell === 1))) {
    throw new RangeError("Replay final board cells must be binary");
  }
  if (input.result.status === "failed" && !input.result.failureReason) {
    throw new RangeError("Failed replay results require a failure reason");
  }
  if (input.result.status === "complete" && input.result.failureReason !== null) {
    throw new RangeError("Completed replay results must not contain a failure reason");
  }

  if (input.challenge && (input.result.garbageRowsCleared === undefined || input.result.garbageCellsCleared === undefined)) {
    throw new RangeError("Cheese replay results require original-garbage row and cell totals");
  }

  const expectedResult: ReplayExpectedResult = {
    status: input.result.status,
    elapsed_ticks: input.result.elapsedTicks,
    lines_cleared: input.result.linesCleared,
    pieces_locked: input.result.piecesLocked,
    final_board: finalBoard,
    ...(input.result.status === "failed" && input.result.failureReason
      ? { failure_reason: input.result.failureReason }
      : {}),
    ...(input.challenge ? {
      garbage_rows_cleared: input.result.garbageRowsCleared!,
      garbage_cells_cleared: input.result.garbageCellsCleared!,
    } : {}),
  };

  return {
    replay_schema_version: REPLAY_SCHEMA_VERSION,
    ruleset_id: RULESET_ID,
    ruleset_version: RULESET_VERSION,
    randomiser_version: RANDOMISER_VERSION,
    seed: [...input.seed] as unknown as SeedWordsHex,
    simulation_build_id: input.simulationBuildId,
    duration_ticks: input.result.elapsedTicks,
    events: input.events.map((event) => ({ ...event })),
    expected_result: expectedResult,
    ...(input.challenge ? { challenge: { ...input.challenge } } : {}),
  };
}
