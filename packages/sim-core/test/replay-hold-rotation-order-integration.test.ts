import assert from "node:assert/strict";
import test from "node:test";

import { executeReplay, REPLAY_SCHEMA_VERSION, type ReplayRecord } from "../src/replay.ts";
import type { SimulationEvent } from "../src/simulation.ts";

// This seed's independently checked first bag is L,T,O,Z,J,I,S.
const seed = [
  "00000040",
  "9abcdef0",
  "0badf00d",
  "c001d00d",
] as const;
const buildId = "utetris-sim-test-build";
const options = { simulationBuildId: buildId, maxDurationTicks: 2 };

function replayFor(events: SimulationEvent[]): ReplayRecord {
  return {
    replay_schema_version: REPLAY_SCHEMA_VERSION,
    ruleset_id: "utetris.sprint40",
    ruleset_version: "0.1.0",
    randomiser_version: "xoshiro128ss-fy-v1",
    seed,
    simulation_build_id: buildId,
    duration_ticks: 1,
    events,
    expected_result: null,
  };
}

test("canonical replay preserves same-tick HOLD and rotation ordering", () => {
  const holdThenRotate: SimulationEvent[] = [
    { tick: 0, seq: 0, type: "press", action: "hold" },
    { tick: 0, seq: 1, type: "press", action: "rotate_clockwise" },
  ];
  const rotateThenHold: SimulationEvent[] = [
    { tick: 0, seq: 0, type: "press", action: "rotate_clockwise" },
    { tick: 0, seq: 1, type: "press", action: "hold" },
  ];

  const replacementRotated = executeReplay(replayFor(holdThenRotate), options);
  assert.equal(replacementRotated.state.status, "active");
  assert.equal(replacementRotated.state.activePiece.type, "T");
  assert.equal(replacementRotated.state.activePiece.orientation, 1);
  assert.equal(replacementRotated.state.heldPiece, "L");
  assert.equal(replacementRotated.state.holdUsedThisPiece, true);
  assert.equal(replacementRotated.state.elapsedTicks, 1);

  const outgoingRotatedFirst = executeReplay(replayFor(rotateThenHold), options);
  assert.equal(outgoingRotatedFirst.state.status, "active");
  assert.equal(outgoingRotatedFirst.state.activePiece.type, "T");
  assert.equal(outgoingRotatedFirst.state.activePiece.orientation, 0);
  assert.equal(outgoingRotatedFirst.state.heldPiece, "L");
  assert.equal(outgoingRotatedFirst.state.holdUsedThisPiece, true);
  assert.equal(outgoingRotatedFirst.state.elapsedTicks, 1);

  assert.deepEqual(
    replacementRotated.state.queue.pending,
    outgoingRotatedFirst.state.queue.pending,
  );
});
