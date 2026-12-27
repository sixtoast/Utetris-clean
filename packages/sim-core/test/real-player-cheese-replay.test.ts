import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { executeReplay, type ReplayRecord } from "../src/replay.ts";

const replay = JSON.parse(readFileSync(
  new URL("../../../utetris-cheese-failed-2026-12-27T01-03-00-026Z.json", import.meta.url),
  "utf8",
)) as ReplayRecord;

const replayOptions = {
  simulationBuildId: replay.simulation_build_id,
  maxDurationTicks: 300_000,
};

test("replays the owner's 10L Cheese run through the canonical simulation and matches its recorded result", () => {
  assert.ok(replay.expected_result, "the real-player replay must include its recorded expected result");

  const execution = executeReplay(replay, replayOptions);
  assert.ok(execution.result, "the replay must reach its recorded terminal result");
  assert.equal(execution.result.status, "failed");
  assert.equal(execution.result.failureReason, "hidden_row_topout");
  assert.equal(execution.result.elapsedTicks, replay.duration_ticks);
  assert.equal(execution.result.linesCleared, replay.expected_result.lines_cleared);
  assert.equal(execution.result.piecesLocked, replay.expected_result.pieces_locked);
  assert.equal(execution.result.garbageRowsCleared, replay.expected_result.garbage_rows_cleared);
  assert.equal(execution.result.garbageCellsCleared, replay.expected_result.garbage_cells_cleared);
  assert.deepEqual(execution.finalBoard, replay.expected_result.final_board);

  console.log("REAL_PLAYER_10L_REPLAY_VERIFIED " + JSON.stringify({
    durationTicks: execution.result.elapsedTicks,
    linesCleared: execution.result.linesCleared,
    piecesLocked: execution.result.piecesLocked,
    garbageRowsCleared: execution.result.garbageRowsCleared,
    garbageCellsCleared: execution.result.garbageCellsCleared,
    failureReason: execution.result.failureReason,
  }));
});
