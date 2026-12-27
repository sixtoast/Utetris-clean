import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import {
  createReplayPlayback,
  executeReplay,
  type ReplayRecord,
} from "../src/replay.ts";
import { inspectReplayDownstackOpportunities } from "../src/replay-downstack.ts";

const replay = JSON.parse(readFileSync(
  new URL("../../../utetris-cheese-failed-2026-12-27T01-03-00-026Z.json", import.meta.url),
  "utf8",
)) as ReplayRecord;

const replayOptions = {
  simulationBuildId: replay.simulation_build_id,
  maxDurationTicks: 300_000,
};

test("replays the owner's 10L Cheese run through the canonical simulation and reports grounded downstack samples", () => {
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

  const observations = inspectReplayDownstackOpportunities(
    replay,
    createReplayPlayback(replay, replayOptions),
    8,
  );
  assert.equal(observations.length, 8, "the replay should provide the requested eight-position downstack sample");

  const diagnostic = observations.map((observation, index) => ({
    sample: index + 1,
    tick: observation.tick,
    lockedPiece: observation.lockedPiece.type,
    garbageRowsRemaining: observation.garbageRowsRemaining,
    nextPiece: observation.nextPiece?.piece ?? null,
    nextPieceGarbageClears: observation.nextPiece?.placementsClearingGarbage ?? null,
    nextPieceCandidateLandings: observation.nextPiece?.candidatePlacements ?? null,
    blockedOpeningColumns: [...new Set(observation.openingChanges.flatMap(change => change.blockedColumns))]
      .sort((a, b) => a - b)
      .map(column => column + 1),
    twoPieceSetupRoutes: observation.twoPieceSetup?.setupRoutes ?? null,
    threePieceRecoveryFound: Boolean(observation.threePieceRecovery?.example),
    multiPieceRouteLength: observation.multiPieceRoute?.status === "found"
      ? observation.multiPieceRoute.route?.length ?? null
      : null,
    actualNextPieceClearOptions: observation.placementImpact?.actualNextPieceClearOptions ?? null,
    sampledAlternativesWithMoreOptions: observation.placementImpact?.alternativeLandingsWithMoreOptions ?? null,
    practicePlacements: observation.practicePlacements,
  }));
  console.log("REAL_PLAYER_10L_DOWNSTACK_SAMPLE " + JSON.stringify(diagnostic));
});
