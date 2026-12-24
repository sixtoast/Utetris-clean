import assert from "node:assert/strict";
import test from "node:test";
import { createReplayPlayback, REPLAY_SCHEMA_VERSION, type ReplayRecord } from "../src/replay.ts";
import { deriveReplayAnalytics } from "../src/replay-analytics.ts";
import { RANDOMISER_VERSION, RULESET_ID, RULESET_VERSION, type SimulationEvent } from "../src/simulation.ts";

const seed = ["12345678", "9abcdef0", "0badf00d", "c001d00d"] as const;
const buildId = "analytics-test-build";

function replay(events: SimulationEvent[], durationTicks = 4): ReplayRecord {
  return {
    replay_schema_version: REPLAY_SCHEMA_VERSION,
    ruleset_id: RULESET_ID,
    ruleset_version: RULESET_VERSION,
    randomiser_version: RANDOMISER_VERSION,
    seed,
    simulation_build_id: buildId,
    duration_ticks: durationTicks,
    events,
  };
}

test("derives transparent input counts and duration from a validated partial replay", () => {
  const record = replay([
    { tick: 0, seq: 0, type: "key_down", control: "left" },
    { tick: 0, seq: 1, type: "key_up", control: "left" },
    { tick: 1, seq: 2, type: "key_down", control: "soft_drop" },
    { tick: 1, seq: 3, type: "press", action: "rotate_clockwise" },
    { tick: 2, seq: 4, type: "press", action: "rotate_counter_clockwise" },
    { tick: 2, seq: 5, type: "press", action: "hard_drop" },
    { tick: 3, seq: 6, type: "press", action: "hold" },
    { tick: 3, seq: 7, type: "key_up", control: "soft_drop" },
  ]);
  const playback = createReplayPlayback(record, { simulationBuildId: buildId, maxDurationTicks: 4 });
  const end = playback.seek(4);
  const analytics = deriveReplayAnalytics(record, end);

  assert.equal(analytics.durationTicks, 4);
  assert.equal(analytics.durationSeconds, 4 / 240);
  assert.equal(analytics.status, "active");
  assert.equal(analytics.linesCleared, 0);
  assert.equal(analytics.piecesLocked, 1);
  assert.equal(analytics.linesPerPiece, 0);
  assert.deepEqual(analytics.inputs, {
    leftPresses: 1,
    rightPresses: 0,
    softDropPresses: 1,
    rotationPresses: 2,
    hardDropPresses: 1,
    holdPresses: 1,
    keyDownEvents: 2,
    keyUpEvents: 2,
    totalActionInputs: 6,
  });
});

test("reports simulation progress and rejects a snapshot that is not at replay end", () => {
  const record = replay([], 2);
  const playback = createReplayPlayback(record, { simulationBuildId: buildId, maxDurationTicks: 2 });
  const end = playback.seek(2);
  const state = { ...end.state, linesCleared: 3, piecesLocked: 5 };
  const analytics = deriveReplayAnalytics(record, { ...end, state });

  assert.equal(analytics.linesCleared, 3);
  assert.equal(analytics.piecesLocked, 5);
  assert.equal(analytics.linesPerPiece, 0.6);
  assert.throws(
    () => deriveReplayAnalytics(record, { ...end, state: { ...state, elapsedTicks: 1 } }),
    /playback snapshot at the recorded end tick/,
  );
});
