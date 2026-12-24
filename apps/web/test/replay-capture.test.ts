import assert from "node:assert/strict";
import test from "node:test";

import { advanceSimulationTick, createCheeseSimulation, createSimulation, getSimulationResult, type SimulationEvent } from "../../../packages/sim-core/src/simulation.ts";
import { executeReplay } from "../../../packages/sim-core/src/replay.ts";
import { buildPartialReplayRecord, buildReplayRecord } from "../src/replay-capture.ts";

const seed = ["12345678", "9abcdef0", "0badf00d", "c001d00d"] as const;
const buildId = "utetris-test-build";

test("captures, exports and re-executes a deterministic terminal replay", () => {
  let state = createSimulation(seed);
  const events: SimulationEvent[] = [];
  let sequence = 0;
  while (state.status === "active" && state.elapsedTicks < 100) {
    const event: SimulationEvent = {
      tick: state.nextTick,
      seq: sequence++,
      type: "press",
      action: "hard_drop",
    };
    events.push(event);
    state = advanceSimulationTick(state, [event]);
  }
  const result = getSimulationResult(state);
  assert.ok(result, "the scripted hard-drop run should reach a terminal state");

  const replay = buildReplayRecord({
    seed,
    simulationBuildId: buildId,
    events,
    result,
    finalBoard: state.board,
  });
  const execution = executeReplay(replay, {
    simulationBuildId: buildId,
    maxDurationTicks: 100,
  });

  assert.equal(replay.replay_schema_version, "utetris.replay@0.2");
  assert.equal(replay.duration_ticks, result.elapsedTicks);
  assert.deepEqual(execution.result, result);
  assert.deepEqual(execution.finalBoard, replay.expected_result?.final_board);
});


test("captures a Cheese challenge descriptor for deterministic replay reconstruction", () => {
  const challenge = {
    mode: "cheese" as const,
    garbage_height: 8,
    garbage_generator_version: "utetris.cheese-garbage-v1" as const,
  };
  const initial = createCheeseSimulation(seed, challenge.garbage_height);
  const replay = buildPartialReplayRecord({
    seed,
    simulationBuildId: buildId,
    events: [],
    durationTicks: 3,
    challenge,
  });
  const execution = executeReplay(replay, {
    simulationBuildId: buildId,
    maxDurationTicks: 100,
  });

  assert.deepEqual(replay.challenge, challenge);
  assert.deepEqual(execution.state.board, initial.board);
  assert.deepEqual(execution.state.garbageMask, initial.garbageMask);
  assert.deepEqual(execution.state.queue, initial.queue);
});

test("rejects malformed replay boards and failed results without a reason", () => {
  const result = {
    status: "failed" as const,
    elapsedTicks: 1,
    linesCleared: 0,
    piecesLocked: 0,
    failureReason: null,
  };
  assert.throws(() => buildReplayRecord({
    seed,
    simulationBuildId: buildId,
    events: [],
    result,
    finalBoard: new Uint8Array(399),
  }), /400 cells/);
  assert.throws(() => buildReplayRecord({
    seed,
    simulationBuildId: buildId,
    events: [],
    result,
    finalBoard: new Uint8Array(400),
  }), /failure reason/);
});
