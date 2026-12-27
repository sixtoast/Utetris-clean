import assert from "node:assert/strict";
import test from "node:test";
import { createReplayPlayback, REPLAY_SCHEMA_VERSION, type ReplayRecord } from "../src/replay.ts";
import { RANDOMISER_VERSION, RULESET_ID, RULESET_VERSION } from "../src/simulation.ts";
import { inspectReplayPlacementOpportunities } from "../src/replay-placement-opportunity.ts";

const seed = ["12345678", "9abcdef0", "0badf00d", "c001d00d"] as const;
const options = { simulationBuildId: "placement-opportunity-test", maxDurationTicks: 10 };

function replay(events: ReplayRecord["events"]): ReplayRecord {
  return {
    replay_schema_version: REPLAY_SCHEMA_VERSION,
    ruleset_id: RULESET_ID,
    ruleset_version: RULESET_VERSION,
    randomiser_version: RANDOMISER_VERSION,
    seed,
    simulation_build_id: options.simulationBuildId,
    duration_ticks: 3,
    events,
    expected_result: null,
  };
}

test("matches a normal hard-drop placement and records next-piece continuation context", () => {
  const record = replay([{ tick: 0, seq: 0, type: "press", action: "hard_drop" }]);
  const results = inspectReplayPlacementOpportunities(record, createReplayPlayback(record, options));
  assert.equal(results.length, 1);
  assert.equal(results[0].status, "matched");
  assert.ok(results[0].candidateCount > 0);
  assert.ok(results[0].continuation);
  assert.ok(results[0].continuation.observedPlacementCount !== null);
  assert.ok(results[0].continuation.observedPlacementCount > 0);
  assert.ok(results[0].continuation.minimumCount <= results[0].continuation.maximumCount);
  assert.deepEqual(
    results[0].continuation.observedPlacement && {
      x: results[0].continuation.observedPlacement.x,
      y: results[0].continuation.observedPlacement.y,
      orientation: results[0].continuation.observedPlacement.orientation,
    },
    { x: results[0].lockedPiece.x, y: results[0].lockedPiece.y, orientation: results[0].lockedPiece.orientation },
  );
  assert.equal(results[0].continuation.observedPlacement?.landingCount, results[0].continuation.observedPlacementCount);
  assert.equal(results[0].continuation.minimumAlternative.landingCount, results[0].continuation.minimumCount);
  assert.equal(results[0].continuation.maximumAlternative.landingCount, results[0].continuation.maximumCount);
  assert.equal(results[0].continuation.observedPlacement?.resultingBoard.length, 400);
  assert.ok(Number.isSafeInteger(results[0].continuation.observedPlacement?.linesCleared));
  assert.ok(Number.isSafeInteger(results[0].continuation.maximumAlternative.linesCleared));
  assert.equal(results[0].continuation.minimumAlternative.resultingBoard.length, 400);
  assert.equal(results[0].continuation.maximumAlternative.resultingBoard.length, 400);
  assert.ok(results[0].continuation.observedPlacement?.resultingBoard.every((cell) => cell === 0 || cell === 1));
});

test("does not compare a held replacement piece against the previous active piece's start pose", () => {
  const record = replay([
    { tick: 0, seq: 0, type: "press", action: "hold" },
    { tick: 0, seq: 1, type: "press", action: "rotate_clockwise" },
    { tick: 0, seq: 2, type: "press", action: "hard_drop" },
  ]);
  const results = inspectReplayPlacementOpportunities(record, createReplayPlayback(record, options));
  assert.equal(results.length, 1);
  assert.equal(results[0].status, "held-piece-not-assessed");
  assert.equal(results[0].candidateCount, 0);
  assert.equal(results[0].continuation, null);
});


test("bounds continuation analysis to a sample spread across the replay", () => {
  const record = replay([
    { tick: 0, seq: 0, type: "press", action: "hard_drop" },
    { tick: 1, seq: 1, type: "press", action: "hard_drop" },
    { tick: 2, seq: 2, type: "press", action: "hard_drop" },
  ]);
  const results = inspectReplayPlacementOpportunities(record, createReplayPlayback(record, options), 2);
  assert.equal(results.length, 2);
  assert.deepEqual(results.map((result) => result.tick), [0, 2]);
});

test("rejects an unsafe continuation sample size", () => {
  const record = replay([{ tick: 0, seq: 0, type: "press", action: "hard_drop" }]);
  assert.throws(
    () => inspectReplayPlacementOpportunities(record, createReplayPlayback(record, options), 33),
    /sample size/,
  );
});
