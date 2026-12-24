import assert from "node:assert/strict";
import test from "node:test";
import { MAX_REPLAY_FILE_BYTES, parseAndExecuteReplayText } from "../src/replay-import.ts";

const replay = {
  replay_schema_version: "utetris.replay@0.1",
  ruleset_id: "utetris.sprint40",
  ruleset_version: "0.1.0",
  randomiser_version: "xoshiro128ss-fy-v1",
  seed: ["12345678", "9abcdef0", "0badf00d", "c001d00d"],
  simulation_build_id: "web-replay-import-test",
  duration_ticks: 1,
  events: [],
};

const options = {
  simulationBuildId: "web-replay-import-test",
  maxDurationTicks: 100,
};

test("imports and executes a bounded partial replay JSON document", () => {
  const execution = parseAndExecuteReplayText(JSON.stringify(replay), options);
  assert.equal(execution.durationTicks, 1);
  assert.equal(execution.result, null);
  assert.equal(execution.state.status, "active");
  assert.equal(execution.finalBoard.length, 40);
  assert.equal(execution.finalBoard.every((row) => row.length === 10), true);
});

test("rejects malformed replay JSON before simulation", () => {
  assert.throws(
    () => parseAndExecuteReplayText("{not-json", options),
    /not valid JSON/,
  );
});

test("rejects empty and oversized replay documents", () => {
  assert.throws(() => parseAndExecuteReplayText("", options), /empty/);
  assert.equal(MAX_REPLAY_FILE_BYTES, 2 * 1024 * 1024);
  assert.throws(
    () => parseAndExecuteReplayText(" ".repeat(MAX_REPLAY_FILE_BYTES + 1), options),
    /2 MB import limit/,
  );
});

test("rejects a replay from a different simulation build", () => {
  assert.throws(
    () => parseAndExecuteReplayText(JSON.stringify(replay), {
      ...options,
      simulationBuildId: "another-build",
    }),
    /does not match the accepted build/,
  );
});

test("rejects a replay that exceeds the caller's tick budget", () => {
  assert.throws(
    () => parseAndExecuteReplayText(JSON.stringify(replay), {
      ...options,
      maxDurationTicks: 0,
    }),
    /Maximum replay duration/,
  );
});
