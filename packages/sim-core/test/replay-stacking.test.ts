import assert from "node:assert/strict";
import test from "node:test";
import { createReplayPlayback, REPLAY_SCHEMA_VERSION, type ReplayRecord } from "../src/replay.ts";
import { createSimulation, RANDOMISER_VERSION, RULESET_ID, RULESET_VERSION } from "../src/simulation.ts";
import { inspectReplayStacking, measureStackingBoard } from "../src/replay-stacking.ts";

const seed = ["12345678", "9abcdef0", "0badf00d", "c001d00d"] as const;
const options = { simulationBuildId: "stacking-observation-test", maxDurationTicks: 10 };

function makeReplay(events: ReplayRecord["events"], durationTicks = 3): ReplayRecord {
  return {
    replay_schema_version: REPLAY_SCHEMA_VERSION,
    ruleset_id: RULESET_ID,
    ruleset_version: RULESET_VERSION,
    randomiser_version: RANDOMISER_VERSION,
    seed,
    simulation_build_id: options.simulationBuildId,
    duration_ticks: durationTicks,
    events,
    expected_result: null,
  };
}

test("measures column heights, aggregate height, holes and bumpiness from a board", () => {
  const board = new Uint8Array(400);
  board[36 * 10] = 1;
  board[38 * 10] = 1;
  board[39 * 10 + 1] = 1;

  assert.deepEqual(measureStackingBoard(board), {
    columnHeights: [4, 1, 0, 0, 0, 0, 0, 0, 0, 0],
    aggregateHeight: 5,
    maxHeight: 4,
    holes: 2,
    bumpiness: 4,
  });
});

test("empty board has zero geometry metrics", () => {
  assert.deepEqual(measureStackingBoard(new Uint8Array(400)), {
    columnHeights: Array(10).fill(0),
    aggregateHeight: 0,
    maxHeight: 0,
    holes: 0,
    bumpiness: 0,
  });
});

test("rejects malformed boards and invalid cell values", () => {
  assert.throws(() => measureStackingBoard(new Uint8Array(399)), /10×40/);
  const board = new Uint8Array(400);
  board[0] = 2;
  assert.throws(() => measureStackingBoard(board), /0 or 1/);
});

test("records tick-start board, preview, hold and same-tick inputs for a confirmed lock", () => {
  const events = [{ tick: 0, seq: 0, type: "press", action: "hard_drop" }] as const;
  const replay = makeReplay(events);
  const initial = createSimulation(seed);
  const inspection = inspectReplayStacking(replay, createReplayPlayback(replay, options));

  assert.equal(inspection.observations.length, 1);
  const observation = inspection.observations[0];
  assert.equal(observation.tick, 0);
  assert.equal(observation.linesCleared, 0);
  assert.equal(observation.geometryComparable, true);
  assert.deepEqual(observation.lockedPiece, { type: "I", orientation: 0, x: 3, y: 38 });
  assert.equal(observation.before.aggregateHeight, 0);
  assert.ok(observation.after.aggregateHeight > 0);
  assert.deepEqual(observation.tickStartContext, {
    piece: initial.activePiece.type,
    orientation: initial.activePiece.orientation,
    x: initial.activePiece.x,
    y: initial.activePiece.y,
    previewPieces: initial.queue.pending.slice(0, 5),
    heldPiece: null,
    events: [...events],
  });
  assert.equal(inspection.finalSnapshot.state.piecesLocked, 1);
});

test("does not fabricate placement observations for an unlocked replay", () => {
  const replay = makeReplay([], 3);
  const playback = createReplayPlayback(replay, options);
  assert.deepEqual(inspectReplayStacking(replay, playback).observations, []);
});


test("records the actual post-input lock pose rather than the tick-start pose", () => {
  const events = [
    { tick: 0, seq: 0, type: "press", action: "hold" },
    { tick: 0, seq: 1, type: "press", action: "rotate_clockwise" },
    { tick: 0, seq: 2, type: "press", action: "hard_drop" },
  ] as const;
  const replay = makeReplay(events);
  const inspection = inspectReplayStacking(replay, createReplayPlayback(replay, options));
  assert.equal(inspection.observations.length, 1);
  assert.equal(inspection.observations[0].tickStartContext.piece, "I");
  assert.deepEqual(inspection.observations[0].lockedPiece, {
    type: "O", orientation: 0, x: 4, y: 38,
  });
});
