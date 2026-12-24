import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import test from "node:test";
import {
  createReplayPlayback,
  REPLAY_SCHEMA_VERSION,
  type ReplayRecord,
  type ReplayPlaybackSession,
  type ReplayPlaybackSnapshot,
} from "../src/replay.ts";
import {
  RANDOMISER_VERSION,
  RULESET_ID,
  RULESET_VERSION,
  createSimulation,
} from "../src/simulation.ts";
import { hardDrop } from "../src/board.ts";
import { pieceCells } from "../src/pieces.ts";
import { drawNextPiece } from "../src/queue.ts";
import { inspectReplayPiecePlacements, inspectReplayHoldSwaps, inspectReplayRotations, inspectReplayRotationPlacements, inspectReplayLineClears, inspectReplayMultiLineClears, inspectReplaySoftDrops, inspectReplayHardDrops, inspectReplayHorizontalRepeats, inspectReplayCleanStackPlacements } from "../src/replay-drills.ts";

const seed = ["12345678", "9abcdef0", "0badf00d", "c001d00d"] as const;
const options = { simulationBuildId: "hold-drill-test", maxDurationTicks: 3 };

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

test("reports a successful hold swap from replayed state, not merely the input count", () => {
  const replay = makeReplay([
    { tick: 0, seq: 0, type: "press", action: "hold" },
    { tick: 1, seq: 1, type: "press", action: "hold" },
    { tick: 2, seq: 2, type: "press", action: "hard_drop" },
  ]);
  const playback = createReplayPlayback(replay, options);
  const initialPiece = createSimulation(seed).activePiece.type;
  const inspection = inspectReplayHoldSwaps(replay, playback);
  const afterFirstTick = playback.seek(1);

  assert.equal(inspection.successfulSwaps.length, 1);
  assert.equal(inspection.successfulSwaps[0].tick, 0);
  assert.equal(inspection.successfulSwaps[0].fromPiece, initialPiece);
  assert.equal(inspection.successfulSwaps[0].storedPiece, initialPiece);
  assert.equal(inspection.successfulSwaps[0].toPiece, afterFirstTick.state.activePiece.type);
  assert.equal(inspection.finalSnapshot.processedTicks, replay.duration_ticks);
});

test("does not report a hold swap when the replay contains no hold input", () => {
  const replay = makeReplay([
    { tick: 0, seq: 0, type: "press", action: "hard_drop" },
  ]);
  const playback = createReplayPlayback(replay, options);
  assert.deepEqual(inspectReplayHoldSwaps(replay, playback).successfulSwaps, []);
});

test("does not count a repeated hold while the same piece has already used hold", () => {
  const replay = makeReplay([
    { tick: 0, seq: 0, type: "press", action: "hold" },
    { tick: 1, seq: 1, type: "press", action: "hold" },
  ]);
  const playback = createReplayPlayback(replay, options);
  assert.equal(inspectReplayHoldSwaps(replay, playback).successfulSwaps.length, 1);
});


test("reports clockwise and counter-clockwise rotations only when orientation changes", () => {
  const replay = makeReplay([
    { tick: 0, seq: 0, type: "press", action: "rotate_clockwise" },
    { tick: 1, seq: 1, type: "press", action: "rotate_counter_clockwise" },
  ]);
  const playback = createReplayPlayback(replay, options);
  const inspection = inspectReplayRotations(replay, playback);
  assert.deepEqual(
    inspection.successfulRotations.map(({ tick, direction, fromOrientation, toOrientation }) => ({
      tick, direction, fromOrientation, toOrientation,
    })),
    [
      { tick: 0, direction: "clockwise", fromOrientation: 0, toOrientation: 1 },
      { tick: 1, direction: "counter-clockwise", fromOrientation: 1, toOrientation: 0 },
    ],
  );
  assert.equal(inspection.finalSnapshot.processedTicks, replay.duration_ticks);
});

test("does not report a rotation when no rotation input is present", () => {
  const replay = makeReplay([{ tick: 0, seq: 0, type: "press", action: "hard_drop" }]);
  const playback = createReplayPlayback(replay, options);
  assert.deepEqual(inspectReplayRotations(replay, playback).successfulRotations, []);
});

test("does not report an O-piece rotation whose orientation does not change", () => {
  const replay = makeReplay([
    { tick: 0, seq: 0, type: "press", action: "hard_drop" },
    { tick: 1, seq: 1, type: "press", action: "rotate_clockwise" },
  ]);
  const playback = createReplayPlayback(replay, options);
  const inspection = inspectReplayRotations(replay, playback);
  assert.equal(inspection.finalSnapshot.state.activePiece.type, "O");
  assert.deepEqual(inspection.successfulRotations, []);
});

test("does not infer a result from multiple rotation inputs in one tick", () => {
  const replay = makeReplay([
    { tick: 0, seq: 0, type: "press", action: "rotate_clockwise" },
    { tick: 0, seq: 1, type: "press", action: "rotate_counter_clockwise" },
  ]);
  const playback = createReplayPlayback(replay, options);
  assert.deepEqual(inspectReplayRotations(replay, playback).successfulRotations, []);
});


test("confirms a rotated piece was subsequently locked", () => {
  const replay = makeReplay([
    { tick: 0, seq: 0, type: "press", action: "rotate_clockwise" },
    { tick: 1, seq: 1, type: "press", action: "hard_drop" },
  ]);
  const playback = createReplayPlayback(replay, options);
  const inspection = inspectReplayRotationPlacements(replay, playback);
  assert.equal(inspection.successfulPlacements.length, 1);
  assert.equal(inspection.successfulPlacements[0].rotation.tick, 0);
  assert.equal(inspection.successfulPlacements[0].lockTick, 1);
  assert.equal(inspection.successfulPlacements[0].rotation.piece, createSimulation(seed).activePiece.type);
  assert.equal(inspection.finalSnapshot.state.piecesLocked, 1);
});

test("does not pass the rotation-placement drill when the rotated piece is not locked", () => {
  const replay = makeReplay([
    { tick: 0, seq: 0, type: "press", action: "rotate_clockwise" },
  ]);
  const playback = createReplayPlayback(replay, options);
  assert.deepEqual(inspectReplayRotationPlacements(replay, playback).successfulPlacements, []);
});

test("does not attribute a later lock to a rotated piece after HOLD replaces it", () => {
  const replay = makeReplay([
    { tick: 0, seq: 0, type: "press", action: "rotate_clockwise" },
    { tick: 1, seq: 1, type: "press", action: "hold" },
    { tick: 2, seq: 2, type: "press", action: "hard_drop" },
  ]);
  const playback = createReplayPlayback(replay, options);
  assert.deepEqual(inspectReplayRotationPlacements(replay, playback).successfulPlacements, []);
});


test("reports line clears only when replay state records both a lock and increased line total", () => {
  const fixture = JSON.parse(readFileSync(new URL("../../../docs/fixtures/replay-40line-sprint40-v0.1.json", import.meta.url), "utf8")) as {
    ruleset_id: string; ruleset_version: string; randomiser_version: string; seed_words_hex: string[];
    duration_ticks: number; canonical_actions_by_tick: string[];
  };
  const events: ReplayRecord["events"] = [];
  let seq = 0;
  for (let tick = 0; tick < fixture.canonical_actions_by_tick.length; tick += 1) {
    for (const action of fixture.canonical_actions_by_tick[tick]) {
      if (action === "L" || action === "R") {
        const control = action === "L" ? "left" : "right";
        events.push({ tick, seq: seq++, type: "key_down", control });
        events.push({ tick, seq: seq++, type: "key_up", control });
      } else if (action === "C" || action === "A") {
        events.push({ tick, seq: seq++, type: "press", action: action === "C" ? "rotate_clockwise" : "rotate_counter_clockwise" });
      }
    }
    events.push({ tick, seq: seq++, type: "press", action: "hard_drop" });
  }
  const replay: ReplayRecord = {
    replay_schema_version: REPLAY_SCHEMA_VERSION,
    ruleset_id: RULESET_ID,
    ruleset_version: RULESET_VERSION,
    randomiser_version: RANDOMISER_VERSION,
    seed: fixture.seed_words_hex as unknown as ReplayRecord["seed"],
    simulation_build_id: options.simulationBuildId,
    duration_ticks: fixture.duration_ticks,
    events,
    expected_result: null,
  };
  const inspection = inspectReplayLineClears(replay, createReplayPlayback(replay, { ...options, maxDurationTicks: fixture.duration_ticks }));
  assert.ok(inspection.successfulClears.length > 0);
  assert.ok(inspection.successfulClears.every((clear) => clear.linesAdded > 0));
  assert.equal(inspection.finalSnapshot.state.linesCleared, 40);
});

test("does not report a line clear when a piece locks without increasing the line total", () => {
  const replay = makeReplay([{ tick: 0, seq: 0, type: "press", action: "hard_drop" }]);
  const inspection = inspectReplayLineClears(replay, createReplayPlayback(replay, options));
  assert.deepEqual(inspection.successfulClears, []);
});


test("reports multi-line clears only when one lock removes at least two rows", () => {
  const fixture = JSON.parse(readFileSync(new URL("../../../docs/fixtures/replay-40line-sprint40-v0.1.json", import.meta.url), "utf8")) as {
    ruleset_id: string; ruleset_version: string; randomiser_version: string; seed_words_hex: string[];
    duration_ticks: number; canonical_actions_by_tick: string[];
  };
  const events: ReplayRecord["events"] = [];
  let seq = 0;
  for (let tick = 0; tick < fixture.canonical_actions_by_tick.length; tick += 1) {
    for (const action of fixture.canonical_actions_by_tick[tick]) {
      if (action === "L" || action === "R") {
        const control = action === "L" ? "left" : "right";
        events.push({ tick, seq: seq++, type: "key_down", control });
        events.push({ tick, seq: seq++, type: "key_up", control });
      } else if (action === "C" || action === "A") {
        events.push({ tick, seq: seq++, type: "press", action: action === "C" ? "rotate_clockwise" : "rotate_counter_clockwise" });
      }
    }
    events.push({ tick, seq: seq++, type: "press", action: "hard_drop" });
  }
  const replay: ReplayRecord = {
    replay_schema_version: REPLAY_SCHEMA_VERSION,
    ruleset_id: RULESET_ID,
    ruleset_version: RULESET_VERSION,
    randomiser_version: RANDOMISER_VERSION,
    seed: fixture.seed_words_hex as unknown as ReplayRecord["seed"],
    simulation_build_id: options.simulationBuildId,
    duration_ticks: fixture.duration_ticks,
    events,
    expected_result: null,
  };
  const inspection = inspectReplayMultiLineClears(replay, createReplayPlayback(replay, { ...options, maxDurationTicks: fixture.duration_ticks }));
  assert.ok(inspection.successfulClears.length > 0, "golden fixture should demonstrate at least one multi-line clear");
  assert.ok(inspection.successfulClears.every((clear) => clear.linesAdded >= 2));
  assert.equal(inspection.finalSnapshot.state.linesCleared, 40);
});

test("does not report a multi-line clear for a lock with no cleared rows", () => {
  const replay = makeReplay([{ tick: 0, seq: 0, type: "press", action: "hard_drop" }]);
  const inspection = inspectReplayMultiLineClears(replay, createReplayPlayback(replay, options));
  assert.deepEqual(inspection.successfulClears, []);
});


test("reports a hard drop only when replay state confirms a lock on the same tick", () => {
  const replay = makeReplay([{ tick: 0, seq: 0, type: "press", action: "hard_drop" }]);
  const inspection = inspectReplayHardDrops(replay, createReplayPlayback(replay, options));
  assert.deepEqual(inspection.successfulDrops, [{ tick: 0, piece: createSimulation(seed).activePiece.type }]);
  assert.equal(inspection.finalSnapshot.state.piecesLocked, 1);
});

test("does not report a hard drop when the replay has no hard-drop input", () => {
  const replay = makeReplay([]);
  const inspection = inspectReplayHardDrops(replay, createReplayPlayback(replay, options));
  assert.deepEqual(inspection.successfulDrops, []);
  assert.equal(inspection.finalSnapshot.state.piecesLocked, 0);
});


test("reports soft-drop movement only after the held input produces a real descent", () => {
  const replay = makeReplay([
    { tick: 0, seq: 0, type: "key_down", control: "soft_drop" },
  ], 13);
  const inspection = inspectReplaySoftDrops(replay, createReplayPlayback(replay, { ...options, maxDurationTicks: 13 }));
  assert.deepEqual(inspection.successfulSteps, [{
    tick: 12,
    piece: createSimulation(seed).activePiece.type,
    fromY: createSimulation(seed).activePiece.y,
    toY: createSimulation(seed).activePiece.y + 1,
  }]);
  assert.equal(inspection.finalSnapshot.state.dropTiming.softDropHeld, true);
});

test("does not pass soft drop for a key press before its first scheduled movement", () => {
  const replay = makeReplay([
    { tick: 0, seq: 0, type: "key_down", control: "soft_drop" },
  ], 12);
  const inspection = inspectReplaySoftDrops(replay, createReplayPlayback(replay, { ...options, maxDurationTicks: 12 }));
  assert.deepEqual(inspection.successfulSteps, []);
});

test("does not count descent after soft drop is released before its deadline", () => {
  const replay = makeReplay([
    { tick: 0, seq: 0, type: "key_down", control: "soft_drop" },
    { tick: 11, seq: 1, type: "key_up", control: "soft_drop" },
  ], 13);
  const inspection = inspectReplaySoftDrops(replay, createReplayPlayback(replay, { ...options, maxDurationTicks: 13 }));
  assert.deepEqual(inspection.successfulSteps, []);
});


test("reports a DAS/ARR repeat only when the scheduled tick moves the active piece", () => {
  const replay = makeReplay([
    { tick: 0, seq: 0, type: "key_down", control: "right" },
    { tick: 41, seq: 1, type: "key_up", control: "right" },
  ], 42);
  const inspection = inspectReplayHorizontalRepeats(
    replay,
    createReplayPlayback(replay, { ...options, maxDurationTicks: 42 }),
  );
  assert.deepEqual(inspection.successfulRepeats, [{
    tick: 40,
    direction: "right",
    fromX: createSimulation(seed).activePiece.x + 1,
    toX: createSimulation(seed).activePiece.x + 2,
  }]);
});

test("does not report a horizontal repeat when the key is released before the DAS deadline", () => {
  const replay = makeReplay([
    { tick: 0, seq: 0, type: "key_down", control: "right" },
    { tick: 39, seq: 1, type: "key_up", control: "right" },
  ], 42);
  const inspection = inspectReplayHorizontalRepeats(
    replay,
    createReplayPlayback(replay, { ...options, maxDurationTicks: 42 }),
  );
  assert.deepEqual(inspection.successfulRepeats, []);
});

test("does not treat an immediate key-down movement as a DAS/ARR repeat", () => {
  const replay = makeReplay([
    { tick: 0, seq: 0, type: "key_down", control: "right" },
  ], 2);
  const inspection = inspectReplayHorizontalRepeats(
    replay,
    createReplayPlayback(replay, { ...options, maxDurationTicks: 2 }),
  );
  assert.deepEqual(inspection.successfulRepeats, []);
});


test("reports a clean placement only when a lock does not add holes", () => {
  const replay = makeReplay([{ tick: 0, seq: 0, type: "press", action: "hard_drop" }], 1);
  const inspection = inspectReplayCleanStackPlacements(replay, createReplayPlayback(replay, options));
  assert.deepEqual(inspection.successfulPlacements, [{
    tick: 0,
    piece: createSimulation(seed).activePiece.type,
    holesBefore: 0,
    holesAfter: 0,
    aggregateHeightBefore: 0,
    aggregateHeightAfter: inspection.eligiblePlacements[0].aggregateHeightAfter,
    maxHeightBefore: 0,
    maxHeightAfter: inspection.eligiblePlacements[0].maxHeightAfter,
    bumpinessBefore: 0,
    bumpinessAfter: inspection.eligiblePlacements[0].bumpinessAfter,
  }]);
  assert.deepEqual(inspection.eligiblePlacements, inspection.successfulPlacements);
  assert.equal(inspection.excludedLineClearPlacements, 0);
  assert.equal(inspection.finalSnapshot.state.piecesLocked, 1);
});

test("does not report a clean placement when a lock creates a hole", () => {
  const replay = makeReplay([], 1);
  const beforeState = createSimulation(seed);
  const afterState = {
    ...beforeState,
    board: beforeState.board.slice(),
    piecesLocked: 1,
  };
  // An occupied cell above empty cells creates holes in this column.
  afterState.board[10 * 10] = 1;
  const beforeSnapshot = { state: beforeState } as unknown as ReplayPlaybackSnapshot;
  const afterSnapshot = { state: afterState } as unknown as ReplayPlaybackSnapshot;
  let stepped = false;
  const playback = {
    reset: () => beforeSnapshot,
    step: () => {
      stepped = true;
      return afterSnapshot;
    },
  } as unknown as ReplayPlaybackSession;

  const inspection = inspectReplayCleanStackPlacements(replay, playback);
  assert.equal(stepped, true);
  assert.deepEqual(inspection.successfulPlacements, []);
  assert.equal(inspection.eligiblePlacements.length, 1);
  assert.ok(inspection.eligiblePlacements[0].holesAfter > inspection.eligiblePlacements[0].holesBefore);
  assert.equal(inspection.eligiblePlacements[0].aggregateHeightBefore, 0);
  assert.equal(inspection.eligiblePlacements[0].aggregateHeightAfter, 30);
  assert.equal(inspection.eligiblePlacements[0].maxHeightAfter, 30);
  assert.equal(inspection.eligiblePlacements[0].bumpinessAfter, 30);
});

test("does not count a line-clearing lock as a clean-stack placement", () => {
  const replay = makeReplay([], 1);
  const beforeState = createSimulation(seed);
  const afterState = {
    ...beforeState,
    board: beforeState.board.slice(),
    piecesLocked: 1,
    linesCleared: 1,
  };
  const beforeSnapshot = { state: beforeState } as unknown as ReplayPlaybackSnapshot;
  const afterSnapshot = { state: afterState } as unknown as ReplayPlaybackSnapshot;
  const playback = {
    reset: () => beforeSnapshot,
    step: () => afterSnapshot,
  } as unknown as ReplayPlaybackSession;

  const inspection = inspectReplayCleanStackPlacements(replay, playback);
  assert.deepEqual(inspection.successfulPlacements, []);
  assert.deepEqual(inspection.eligiblePlacements, []);
  assert.equal(inspection.excludedLineClearPlacements, 1);
});


test("segments a confirmed non-line-clearing lock and exposes its exact four new cells", () => {
  const replay = makeReplay([{ tick: 0, seq: 0, type: "press", action: "hard_drop" }], 1);
  const initial = createSimulation(seed);
  const expectedCells = pieceCells(hardDrop(initial.board, initial.activePiece))
    .sort((a, b) => a.y - b.y || a.x - b.x);
  const inspection = inspectReplayPiecePlacements(replay, createReplayPlayback(replay, options));

  assert.equal(inspection.segments.length, 1);
  assert.equal(inspection.segments[0].startTick, 0);
  assert.equal(inspection.segments[0].endTick, 0);
  assert.equal(inspection.segments[0].startKind, "initial_spawn");
  assert.equal(inspection.segments[0].outcome, "locked");
  assert.equal(inspection.segments[0].lockTick, 0);
  assert.equal(inspection.segments[0].piece, initial.activePiece.type);
  assert.deepEqual(inspection.segments[0].startPiece, initial.activePiece);
  assert.deepEqual(inspection.segments[0].lockedCells, expectedCells);
  assert.equal(inspection.segments[0].unavailableReason, null);
  assert.deepEqual(inspection.segments[0].events, replay.events);
});

test("starts a new placement segment at a successful hold replacement", () => {
  const replay = makeReplay([
    { tick: 0, seq: 0, type: "key_down", control: "right" },
    { tick: 0, seq: 1, type: "press", action: "hold" },
    { tick: 1, seq: 2, type: "press", action: "hard_drop" },
  ], 2);
  const inspection = inspectReplayPiecePlacements(replay, createReplayPlayback(replay, options));

  assert.equal(inspection.segments.length, 2);
  assert.equal(inspection.segments[0].outcome, "held");
  assert.equal(inspection.segments[0].startKind, "initial_spawn");
  assert.equal(inspection.segments[0].endTick, 0);
  assert.equal(inspection.segments[1].outcome, "locked");
  assert.equal(inspection.segments[1].startKind, "hold_replacement");
  assert.equal(inspection.segments[1].startTick, 0);
  assert.equal(inspection.segments[1].startEventSeq, 1);
  assert.equal(inspection.segments[1].lockTick, 1);
  assert.equal(inspection.segments[1].piece, inspection.segments[1].startPiece.type);
  assert.deepEqual(inspection.segments[0].events, [replay.events[0]]);
  assert.deepEqual(inspection.segments[1].events, [replay.events[1], replay.events[2]]);
});

test("leaves an unfinished piece explicitly unresolved when no lock occurs", () => {
  const replay = makeReplay([], 2);
  const inspection = inspectReplayPiecePlacements(replay, createReplayPlayback(replay, options));

  assert.equal(inspection.segments.length, 1);
  assert.equal(inspection.segments[0].outcome, "unresolved");
  assert.equal(inspection.segments[0].lockTick, null);
  assert.equal(inspection.segments[0].lockedCells, null);
  assert.equal(inspection.segments[0].endTick, 1);
});

test("attributes a same-tick hold-and-lock to the replacement piece without exposing ambiguous geometry", () => {
  const replay = makeReplay([
    { tick: 0, seq: 0, type: "press", action: "hold" },
    { tick: 0, seq: 1, type: "press", action: "hard_drop" },
  ], 1);
  const initialState = createSimulation(seed);
  const initialPiece = initialState.activePiece.type;
  const replacementPiece = initialState.heldPiece ?? drawNextPiece(initialState.queue).piece;
  const inspection = inspectReplayPiecePlacements(replay, createReplayPlayback(replay, options));

  assert.equal(inspection.segments.length, 2);
  assert.equal(inspection.segments[0].outcome, "held");
  assert.equal(inspection.segments[0].piece, initialPiece);
  assert.equal(inspection.segments[0].startKind, "initial_spawn");
  assert.deepEqual(inspection.segments[0].events, []);
  assert.equal(inspection.segments[1].outcome, "locked");
  assert.equal(inspection.segments[1].startKind, "hold_replacement");
  assert.equal(inspection.segments[1].startEventSeq, 0);
  assert.equal(inspection.segments[1].piece, inspection.segments[1].startPiece.type);
  assert.equal(inspection.segments[1].piece, replacementPiece);
  assert.deepEqual(inspection.segments[1].events, replay.events);
  assert.equal(inspection.segments[1].unavailableReason, "same_tick_hold_and_lock");
  assert.equal(inspection.segments[1].lockedCells, null);
});


test("matches the independently reviewable basic placement evidence fixture", () => {
  const fixture = JSON.parse(readFileSync(new URL("../../../docs/fixtures/replay-piece-placement-basic-v0.1.json", import.meta.url), "utf8")) as {
    seed_words_hex: string[];
    duration_ticks: number;
    events: ReplayRecord["events"];
    expected: {
      segment_count: number;
      start_tick: number;
      end_tick: number;
      start_kind: "initial_spawn" | "hold_replacement";
      outcome: "locked" | "held" | "unresolved";
      lock_tick: number;
      locked_cell_count: number;
      unavailable_reason: string | null;
    };
  };
  const replay = makeReplay(fixture.events, fixture.duration_ticks);
  const seededReplay = { ...replay, seed: fixture.seed_words_hex as unknown as ReplayRecord["seed"] };
  const inspection = inspectReplayPiecePlacements(
    seededReplay,
    createReplayPlayback(seededReplay, { ...options, maxDurationTicks: fixture.duration_ticks }),
  );
  const segment = inspection.segments[0];

  assert.equal(inspection.segments.length, fixture.expected.segment_count);
  assert.equal(segment.startTick, fixture.expected.start_tick);
  assert.equal(segment.endTick, fixture.expected.end_tick);
  assert.equal(segment.startKind, fixture.expected.start_kind);
  assert.equal(segment.outcome, fixture.expected.outcome);
  assert.equal(segment.lockTick, fixture.expected.lock_tick);
  assert.equal(segment.lockedCells?.length, fixture.expected.locked_cell_count);
  assert.equal(segment.unavailableReason, fixture.expected.unavailable_reason);
});


test("matches independently derived replay placement paths for rotation and the DAS boundary", () => {
  const fixture = JSON.parse(readFileSync(
    new URL("../../../docs/fixtures/replay-placement-paths-sprint40-v0.1.json", import.meta.url),
    "utf8",
  )) as {
    seed_words_hex: string[];
    cases: Array<{
      case_id: string;
      duration_ticks: number;
      events: ReplayRecord["events"];
      expected: {
        piece: string;
        start_kind: "initial_spawn" | "hold_replacement";
        start_tick: number;
        lock_tick: number;
        start_piece: { type: string; orientation: number; x: number; y: number };
        locked_cells: Array<[number, number]>;
        rotation_tick?: number;
        unavailable_reason: string | null;
      };
    }>;
  };

  // Multi-piece kick paths have dedicated tests below; this generic test covers
  // the single-piece rotation and DAS/ARR boundary fixtures only.
  const singlePieceScenarios = fixture.cases.filter(
    ({ expected }) => expected.rotation_tick === undefined && expected.start_kind === "initial_spawn",
  );
  for (const scenario of singlePieceScenarios) {
    const baseReplay = makeReplay(scenario.events, scenario.duration_ticks);
    const replay = {
      ...baseReplay,
      seed: fixture.seed_words_hex as unknown as ReplayRecord["seed"],
    };
    const inspection = inspectReplayPiecePlacements(
      replay,
      createReplayPlayback(replay, {
        ...options,
        maxDurationTicks: scenario.duration_ticks,
      }),
    );

    assert.equal(inspection.segments.length, 1, scenario.case_id);
    const [segment] = inspection.segments;
    assert.equal(segment.piece, scenario.expected.piece, scenario.case_id);
    assert.equal(segment.startKind, scenario.expected.start_kind, scenario.case_id);
    assert.equal(segment.startTick, scenario.expected.start_tick, scenario.case_id);
    assert.equal(segment.lockTick, scenario.expected.lock_tick, scenario.case_id);
    assert.deepEqual(segment.startPiece, scenario.expected.start_piece, scenario.case_id);
    assert.deepEqual(
      segment.lockedCells?.map(({ x, y }) => [x, y]),
      scenario.expected.locked_cells,
      scenario.case_id,
    );
    assert.equal(segment.unavailableReason, scenario.expected.unavailable_reason, scenario.case_id);
    assert.deepEqual(segment.events, scenario.events, scenario.case_id);
  }
});


test("matches the independently derived I-piece floor-kick replay placement", () => {
  const fixture = JSON.parse(readFileSync(
    new URL("../../../docs/fixtures/replay-placement-paths-sprint40-v0.1.json", import.meta.url),
    "utf8",
  )) as {
    seed_words_hex: string[];
    cases: Array<{
      case_id: string;
      duration_ticks: number;
      events: ReplayRecord["events"];
      expected: {
        piece: string;
        start_kind: "initial_spawn" | "hold_replacement";
        start_tick: number;
        lock_tick: number;
        start_piece: { type: string; orientation: number; x: number; y: number };
        rotation_tick?: number;
        post_rotation_tick_piece_state?: { type: string; orientation: number; x: number; y: number };
        locked_cells: Array<[number, number]>;
        unavailable_reason: string | null;
      };
    }>;
  };
  const scenario = fixture.cases.find(
    ({ case_id }) => case_id === "i-piece-floor-kick-index-four-then-hard-drop",
  );
  assert.ok(scenario, "floor-kick replay fixture must exist");

  const replay = {
    ...makeReplay(scenario.events, scenario.duration_ticks),
    seed: fixture.seed_words_hex as unknown as ReplayRecord["seed"],
  };
  const playbackOptions = {
    ...options,
    maxDurationTicks: scenario.duration_ticks,
  };
  const playback = createReplayPlayback(replay, playbackOptions);
  let snapshot = playback.reset();
  for (let tick = 0; tick <= (scenario.expected.rotation_tick ?? -1); tick += 1) {
    snapshot = playback.step();
  }

  assert.deepEqual(
    snapshot.state.activePiece,
    scenario.expected.post_rotation_tick_piece_state,
    "the independently derived fourth floor-kick candidate followed by the same-tick soft-drop step",
  );

  const inspection = inspectReplayPiecePlacements(
    replay,
    createReplayPlayback(replay, playbackOptions),
  );
  assert.equal(inspection.segments.length, 1);
  const [segment] = inspection.segments;
  assert.equal(segment.piece, scenario.expected.piece);
  assert.equal(segment.startKind, scenario.expected.start_kind);
  assert.equal(segment.startTick, scenario.expected.start_tick);
  assert.equal(segment.lockTick, scenario.expected.lock_tick);
  assert.deepEqual(segment.startPiece, scenario.expected.start_piece);
  assert.deepEqual(
    segment.lockedCells?.map(({ x, y }) => [x, y]),
    scenario.expected.locked_cells,
  );
  assert.equal(segment.unavailableReason, scenario.expected.unavailable_reason);
  assert.deepEqual(segment.events, scenario.events);
});



test("matches the independently derived Z-piece stack-obstructed kick replay placement", () => {
  const fixture = JSON.parse(readFileSync(
    new URL("../../../docs/fixtures/replay-placement-paths-sprint40-v0.1.json", import.meta.url),
    "utf8",
  )) as {
    seed_words_hex: string[];
    cases: Array<{
      case_id: string;
      duration_ticks: number;
      events: ReplayRecord["events"];
      expected: {
        piece: string;
        start_kind: "initial_spawn" | "hold_replacement";
        start_tick: number;
        lock_tick: number;
        start_piece: { type: string; orientation: number; x: number; y: number };
        rotation_tick: number;
        pre_rotation_piece_state: { type: string; orientation: number; x: number; y: number };
        kick_index: number;
        post_rotation_tick_piece_state: { type: string; orientation: number; x: number; y: number };
        start_board_cells: Array<[number, number]>;
        locked_cells: Array<[number, number]>;
        unavailable_reason: string | null;
      };
    }>;
  };
  const scenario = fixture.cases.find(
    ({ case_id }) => case_id === "z-piece-stack-obstructed-kick-index-two-then-hard-drop",
  );
  assert.ok(scenario, "stack-obstructed replay fixture must exist");

  const replay = {
    ...makeReplay(scenario.events, scenario.duration_ticks),
    seed: fixture.seed_words_hex as unknown as ReplayRecord["seed"],
  };
  const playbackOptions = {
    ...options,
    maxDurationTicks: scenario.duration_ticks,
  };

  const playback = createReplayPlayback(replay, playbackOptions);
  let snapshot = playback.reset();
  for (let tick = 0; tick < scenario.expected.rotation_tick; tick += 1) {
    snapshot = playback.step();
  }
  assert.deepEqual(
    snapshot.state.activePiece,
    scenario.expected.pre_rotation_piece_state,
    "the Z piece must reach the independently derived stack-adjacent pre-rotation state",
  );
  snapshot = playback.step();

  const occupiedAtRotation = Array.from(snapshot.state.board).flatMap((value, index) =>
    value === 1 ? [[index % 10, Math.floor(index / 10)]] : [],
  );
  assert.deepEqual(occupiedAtRotation, scenario.expected.start_board_cells);

  const occupiedSet = new Set(occupiedAtRotation.map(([x, y]) => `${x},${y}`));
  // Hand-derived Z 0>R candidates: candidates 0 and 1 hit distinct stack
  // blockers; candidate 2 is clear and is the first legal candidate.
  assert.ok(occupiedSet.has("4,37"), "candidate 0 is blocked at (4,37)");
  assert.ok(occupiedSet.has("3,37"), "candidate 1 is blocked at (3,37)");
  for (const [x, y] of [[4,34],[3,35],[4,35],[3,36]]) {
    assert.ok(!occupiedSet.has(`${x},${y}`), "candidate 2 must be clear");
  }
  assert.deepEqual(
    snapshot.state.activePiece,
    scenario.expected.post_rotation_tick_piece_state,
    "the stack must force kick candidate 2 at the recorded rotation tick",
  );

  const inspection = inspectReplayPiecePlacements(
    replay,
    createReplayPlayback(replay, playbackOptions),
  );
  assert.equal(inspection.segments.length, 3);
  const [iSegment, oSegment, zSegment] = inspection.segments;
  assert.deepEqual(iSegment.lockedCells?.map(({x,y}) => [x,y]), [
    [3,39],[4,39],[5,39],[6,39],
  ]);
  assert.deepEqual(oSegment.lockedCells?.map(({x,y}) => [x,y]), [
    [3,37],[4,37],[3,38],[4,38],
  ]);
  assert.equal(zSegment.piece, scenario.expected.piece);
  assert.equal(zSegment.startKind, scenario.expected.start_kind);
  assert.equal(zSegment.startTick, scenario.expected.start_tick);
  assert.equal(zSegment.lockTick, scenario.expected.lock_tick);
  assert.deepEqual(zSegment.startPiece, scenario.expected.start_piece);
  assert.deepEqual(zSegment.startBoard, Array.from(snapshot.state.board));
  assert.deepEqual(
    zSegment.lockedCells?.map(({x,y}) => [x,y]),
    scenario.expected.locked_cells,
  );
  assert.equal(zSegment.unavailableReason, scenario.expected.unavailable_reason);
  assert.deepEqual(zSegment.events, scenario.events.filter(({tick}) => tick >= 3));
});

test("matches the independently derived HOLD-replacement replay placement", () => {
  const fixture = JSON.parse(readFileSync(
    new URL("../../../docs/fixtures/replay-placement-paths-sprint40-v0.1.json", import.meta.url),
    "utf8",
  )) as {
    seed_words_hex: string[];
    cases: Array<{
      case_id: string;
      duration_ticks: number;
      events: ReplayRecord["events"];
      expected: {
        piece: string;
        start_kind: "initial_spawn" | "hold_replacement";
        start_tick: number;
        start_event_seq: number;
        stored_piece: string;
        lock_tick: number;
        start_piece: { type: string; orientation: number; x: number; y: number };
        start_board_cells: Array<[number, number]>;
        locked_cells: Array<[number, number]>;
        unavailable_reason: string | null;
      };
    }>;
  };
  const scenario = fixture.cases.find(
    ({ case_id }) => case_id === "i-piece-empty-hold-to-o-piece-hard-drop",
  );
  assert.ok(scenario, "HOLD-replacement replay fixture must exist");

  const replay = {
    ...makeReplay(scenario.events, scenario.duration_ticks),
    seed: fixture.seed_words_hex as unknown as ReplayRecord["seed"],
  };
  const playback = createReplayPlayback(replay, {
    ...options,
    maxDurationTicks: scenario.duration_ticks,
  });
  const inspection = inspectReplayPiecePlacements(replay, playback);

  assert.equal(inspection.segments.length, 2);
  assert.equal(inspection.finalSnapshot.state.heldPiece, scenario.expected.stored_piece);
  const [heldSegment, placement] = inspection.segments;
  assert.equal(heldSegment.piece, "I");
  assert.equal(heldSegment.startKind, "initial_spawn");
  assert.equal(heldSegment.outcome, "held");
  assert.equal(heldSegment.startTick, 0);
  assert.equal(heldSegment.endTick, 0);
  assert.deepEqual(heldSegment.events, []);

  assert.equal(placement.piece, scenario.expected.piece);
  assert.equal(placement.startKind, scenario.expected.start_kind);
  assert.equal(placement.startTick, scenario.expected.start_tick);
  assert.equal(placement.startEventSeq, scenario.expected.start_event_seq);
  assert.deepEqual(placement.startPiece, scenario.expected.start_piece);
  assert.deepEqual(
    Array.from(placement.startBoard)
      .flatMap((cell, index) => cell === 1 ? [[index % 10, Math.floor(index / 10)] as [number, number]] : []),
    scenario.expected.start_board_cells,
  );
  assert.equal(placement.outcome, "locked");
  assert.equal(placement.lockTick, scenario.expected.lock_tick);
  assert.deepEqual(
    placement.lockedCells?.map(({ x, y }) => [x, y]),
    scenario.expected.locked_cells,
  );
  assert.equal(placement.unavailableReason, scenario.expected.unavailable_reason);
  assert.deepEqual(placement.events, scenario.events);
});


test("matches the independently derived occupied-HOLD swap replay placement", () => {
  const fixture = JSON.parse(readFileSync(
    new URL("../../../docs/fixtures/replay-placement-paths-sprint40-v0.1.json", import.meta.url),
    "utf8",
  )) as {
    seed_words_hex: string[];
    cases: Array<{
      case_id: string;
      duration_ticks: number;
      events: ReplayRecord["events"];
      expected: {
        segment_pieces: string[];
        segment_outcomes: string[];
        final_held_piece: string;
        first_locked_cells: Array<[number, number]>;
        replacement_start_board_cells: Array<[number, number]>;
        replacement_locked_cells: Array<[number, number]>;
      };
    }>;
  };
  const scenario = fixture.cases.find(
    ({ case_id }) => case_id === "i-o-z-occupied-hold-swap-replay",
  );
  assert.ok(scenario, "occupied-HOLD replay fixture must exist");

  const replay = {
    ...makeReplay(scenario.events, scenario.duration_ticks),
    seed: fixture.seed_words_hex as unknown as ReplayRecord["seed"],
  };
  const playbackOptions = {
    ...options,
    maxDurationTicks: scenario.duration_ticks,
  };
  const inspection = inspectReplayPiecePlacements(
    replay,
    createReplayPlayback(replay, playbackOptions),
  );

  assert.equal(inspection.segments.length, 4);
  assert.deepEqual(
    inspection.segments.map(({ piece }) => piece),
    scenario.expected.segment_pieces,
  );
  assert.deepEqual(
    inspection.segments.map(({ outcome }) => outcome),
    scenario.expected.segment_outcomes,
  );
  assert.equal(inspection.finalSnapshot.state.heldPiece, scenario.expected.final_held_piece);

  const [initialI, firstO, swappedOutZ, swappedInI] = inspection.segments;
  assert.equal(initialI.startKind, "initial_spawn");
  assert.equal(initialI.endTick, 0);
  assert.deepEqual(initialI.events, []);

  assert.equal(firstO.startKind, "hold_replacement");
  assert.equal(firstO.startTick, 0);
  assert.equal(firstO.startEventSeq, 0);
  assert.equal(firstO.lockTick, 1);
  assert.deepEqual(
    firstO.lockedCells?.map(({ x, y }) => [x, y]),
    scenario.expected.first_locked_cells,
  );

  assert.equal(swappedOutZ.startKind, "initial_spawn");
  assert.equal(swappedOutZ.startTick, 2);
  assert.equal(swappedOutZ.endTick, 2);
  assert.deepEqual(swappedOutZ.events, []);

  assert.equal(swappedInI.startKind, "hold_replacement");
  assert.equal(swappedInI.startTick, 2);
  assert.equal(swappedInI.startEventSeq, 2);
  assert.deepEqual(swappedInI.startPiece, {
    type: "I",
    orientation: 0,
    x: 3,
    y: 17,
  });
  assert.deepEqual(
    Array.from(swappedInI.startBoard).flatMap((cell, index) =>
      cell === 1 ? [[index % 10, Math.floor(index / 10)] as [number, number]] : [],
    ),
    scenario.expected.replacement_start_board_cells,
  );
  assert.equal(swappedInI.lockTick, 3);
  assert.deepEqual(
    swappedInI.lockedCells?.map(({ x, y }) => [x, y]),
    scenario.expected.replacement_locked_cells,
  );
  assert.deepEqual(
    swappedInI.events,
    scenario.events.filter(({ tick, seq }) => tick > 2 || (tick === 2 && seq >= 2)),
  );
});


test("preserves ARR timing across an occupied-HOLD swap and confirms the replacement placement", () => {
  const fixture = JSON.parse(readFileSync(
    new URL("../../../docs/fixtures/replay-placement-paths-sprint40-v0.1.json", import.meta.url),
    "utf8",
  )) as {
    seed_words_hex: string[];
    cases: Array<{
      case_id: string;
      duration_ticks: number;
      events: ReplayRecord["events"];
      expected: {
        segment_pieces: string[];
        segment_outcomes: string[];
        final_held_piece: string;
        first_locked_cells: Array<[number, number]>;
        replacement_start_board_cells: Array<[number, number]>;
        replacement_start_piece: { type: string; orientation: number; x: number; y: number };
        replacement_after_arr_piece: { type: string; orientation: number; x: number; y: number };
        replacement_locked_cells: Array<[number, number]>;
      };
    }>;
  };
  const scenario = fixture.cases.find(
    ({ case_id }) => case_id === "i-o-z-occupied-hold-arr-continuity-replay",
  );
  assert.ok(scenario, "occupied-HOLD ARR continuity fixture must exist");

  const replay = {
    ...makeReplay(scenario.events, scenario.duration_ticks),
    seed: fixture.seed_words_hex as unknown as ReplayRecord["seed"],
  };
  const playbackOptions = {
    ...options,
    maxDurationTicks: scenario.duration_ticks,
  };
  const playback = createReplayPlayback(replay, playbackOptions);
  let snapshot = playback.reset();
  for (let tick = 0; tick <= 48; tick += 1) snapshot = playback.step();

  assert.deepEqual(
    snapshot.state.activePiece,
    scenario.expected.replacement_after_arr_piece,
    "the tick-48 ARR repeat must move the restored I piece from x=3 to x=2",
  );
  assert.equal(snapshot.state.horizontal.nextRepeatTick, 56);

  const inspection = inspectReplayPiecePlacements(
    replay,
    createReplayPlayback(replay, playbackOptions),
  );
  assert.equal(inspection.segments.length, 4);
  assert.deepEqual(
    inspection.segments.map(({ piece }) => piece),
    scenario.expected.segment_pieces,
  );
  assert.deepEqual(
    inspection.segments.map(({ outcome }) => outcome),
    scenario.expected.segment_outcomes,
  );
  assert.equal(inspection.finalSnapshot.state.heldPiece, scenario.expected.final_held_piece);

  const [initialI, firstO, swappedOutZ, swappedInI] = inspection.segments;
  assert.equal(initialI.startKind, "initial_spawn");
  assert.equal(initialI.startTick, 0);
  assert.equal(initialI.endTick, 44);
  assert.deepEqual(initialI.events, scenario.events.filter(({ tick }) => tick < 44));

  assert.equal(firstO.startKind, "hold_replacement");
  assert.equal(firstO.startTick, 44);
  assert.equal(firstO.startEventSeq, 1);
  assert.equal(firstO.lockTick, 45);
  assert.deepEqual(
    firstO.lockedCells?.map(({ x, y }) => [x, y]),
    scenario.expected.first_locked_cells,
  );

  assert.equal(swappedOutZ.startTick, 46);
  assert.equal(swappedOutZ.endTick, 46);
  assert.equal(swappedOutZ.outcome, "held");

  assert.equal(swappedInI.startKind, "hold_replacement");
  assert.equal(swappedInI.startTick, 46);
  assert.equal(swappedInI.startEventSeq, 3);
  assert.deepEqual(swappedInI.startPiece, scenario.expected.replacement_start_piece);
  assert.deepEqual(
    Array.from(swappedInI.startBoard).flatMap((cell, index) =>
      cell === 1 ? [[index % 10, Math.floor(index / 10)] as [number, number]] : [],
    ),
    scenario.expected.replacement_start_board_cells,
  );
  assert.equal(swappedInI.lockTick, 49);
  assert.deepEqual(
    swappedInI.lockedCells?.map(({ x, y }) => [x, y]),
    scenario.expected.replacement_locked_cells,
  );
});


test("combines soft drop, blocked fallback DAS and grounded lock timing across occupied HOLD", () => {
  const fixture = JSON.parse(readFileSync(
    new URL("../../../docs/fixtures/replay-placement-paths-sprint40-v0.1.json", import.meta.url),
    "utf8",
  )) as {
    seed_words_hex: string[];
    cases: Array<{
      case_id: string;
      duration_ticks: number;
      events: ReplayRecord["events"];
      expected: {
        segment_pieces: string[];
        segment_outcomes: string[];
        final_held_piece: string;
        first_locked_cells: Array<[number, number]>;
        replacement_start_board_cells: Array<[number, number]>;
        replacement_start_piece: { type: string; orientation: number; x: number; y: number };
        replacement_after_fallback_piece: { type: string; orientation: number; x: number; y: number };
        soft_drop_floor_piece: { type: string; orientation: number; x: number; y: number };
        soft_drop_next_tick_after_floor: number;
        fallback_next_horizontal_repeat_tick: number;
        soft_drop_next_tick_after_fallback: number;
        lock_delay_at_floor: { grounded: boolean; elapsed_grounded_ticks: number | null; resets_used: number };
        lock_delay_after_fallback: { grounded: boolean; elapsed_grounded_ticks: number; resets_used: number };
        replacement_locked_cells: Array<[number, number]>;
      };
    }>;
  };
  const scenario = fixture.cases.find(
    ({ case_id }) => case_id === "i-o-z-occupied-hold-opposite-direction-fallback-replay",
  );
  assert.ok(scenario, "combined soft-drop/fallback fixture must exist");

  const replay = {
    ...makeReplay(scenario.events, scenario.duration_ticks),
    seed: fixture.seed_words_hex as unknown as ReplayRecord["seed"],
  };
  const playbackOptions = {
    ...options,
    maxDurationTicks: scenario.duration_ticks,
  };
  const playback = createReplayPlayback(replay, playbackOptions);
  let snapshot = playback.reset();
  for (let tick = 0; tick <= 286; tick += 1) snapshot = playback.step();

  assert.deepEqual(snapshot.state.activePiece, scenario.expected.soft_drop_floor_piece);
  assert.equal(snapshot.state.dropTiming.softDropHeld, true);
  assert.equal(snapshot.state.dropTiming.softDropNextTick, scenario.expected.soft_drop_next_tick_after_floor);
  assert.equal(snapshot.state.horizontal.leftHeld, true);
  assert.equal(snapshot.state.horizontal.rightHeld, false);
  assert.equal(snapshot.state.horizontal.activeDirection, "left");
  assert.equal(snapshot.state.horizontal.nextRepeatTick, scenario.expected.fallback_next_horizontal_repeat_tick);
  assert.deepEqual({
    grounded: snapshot.state.lockDelay.grounded,
    elapsed_grounded_ticks: snapshot.state.lockDelay.elapsedGroundedTicks,
    resets_used: snapshot.state.lockDelay.resetsUsed,
  }, scenario.expected.lock_delay_at_floor);

  for (let tick = 287; tick <= 326; tick += 1) snapshot = playback.step();
  assert.deepEqual(snapshot.state.activePiece, scenario.expected.replacement_after_fallback_piece);
  assert.equal(snapshot.state.horizontal.nextRepeatTick, 334);
  assert.equal(snapshot.state.dropTiming.softDropHeld, true);
  assert.equal(snapshot.state.dropTiming.softDropNextTick, scenario.expected.soft_drop_next_tick_after_fallback);
  assert.deepEqual({
    grounded: snapshot.state.lockDelay.grounded,
    elapsed_grounded_ticks: snapshot.state.lockDelay.elapsedGroundedTicks,
    resets_used: snapshot.state.lockDelay.resetsUsed,
  }, scenario.expected.lock_delay_after_fallback,
  "the wall- and stack-blocked fallback repeat must not consume a lock-delay reset");

  const inspection = inspectReplayPiecePlacements(
    replay,
    createReplayPlayback(replay, playbackOptions),
  );
  assert.equal(inspection.segments.length, 4);
  assert.deepEqual(
    inspection.segments.map(({ piece }) => piece),
    scenario.expected.segment_pieces,
  );
  assert.deepEqual(
    inspection.segments.map(({ outcome }) => outcome),
    scenario.expected.segment_outcomes,
  );
  assert.equal(inspection.finalSnapshot.state.heldPiece, scenario.expected.final_held_piece);

  const [initialI, firstO, swappedOutZ, swappedInI] = inspection.segments;
  assert.equal(initialI.startTick, 0);
  assert.equal(initialI.endTick, 44);
  assert.deepEqual(initialI.events, scenario.events.filter(({ tick }) => tick < 44));

  assert.equal(firstO.startTick, 44);
  assert.equal(firstO.startEventSeq, 3);
  assert.equal(firstO.lockTick, 45);
  assert.deepEqual(
    firstO.lockedCells?.map(({ x, y }) => [x, y]),
    scenario.expected.first_locked_cells,
  );

  assert.equal(swappedOutZ.startTick, 46);
  assert.equal(swappedOutZ.endTick, 46);
  assert.equal(swappedOutZ.outcome, "held");

  assert.equal(swappedInI.startKind, "hold_replacement");
  assert.equal(swappedInI.startTick, 46);
  assert.equal(swappedInI.startEventSeq, 5);
  assert.deepEqual(swappedInI.startPiece, scenario.expected.replacement_start_piece);
  assert.deepEqual(
    Array.from(swappedInI.startBoard).flatMap((cell, index) =>
      cell === 1 ? [[index % 10, Math.floor(index / 10)] as [number, number]] : [],
    ),
    scenario.expected.replacement_start_board_cells,
  );
  assert.deepEqual(
    swappedInI.events,
    scenario.events.filter(({ tick, seq }) => tick > 46 || (tick === 46 && seq >= 5)),
  );
  assert.equal(swappedInI.lockTick, 327);
  assert.deepEqual(
    swappedInI.lockedCells?.map(({ x, y }) => [x, y]),
    scenario.expected.replacement_locked_cells,
  );
});


test("replay integrates fifteen grounded movement resets and rejects the sixteenth reset", () => {
  const fixture = JSON.parse(readFileSync(
    new URL("../../../docs/fixtures/replay-placement-paths-sprint40-v0.1.json", import.meta.url),
    "utf8",
  )) as {
    seed_words_hex: string[];
    cases: Array<{
      case_id: string;
      duration_ticks: number;
      events: ReplayRecord["events"];
      expected: {
        start_piece: { type: string; orientation: number; x: number; y: number };
        grounded_piece: { type: string; orientation: number; x: number; y: number };
        first_reset_piece: { type: string; orientation: number; x: number; y: number };
        first_reset_count: number;
        fifteenth_reset_piece: { type: string; orientation: number; x: number; y: number };
        fifteenth_reset_count: number;
        fifteenth_reset_elapsed_ticks: number;
        sixteenth_move_piece: { type: string; orientation: number; x: number; y: number };
        sixteenth_move_reset_count: number;
        sixteenth_move_elapsed_ticks: number;
        lock_tick: number;
        locked_cells: Array<[number, number]>;
      };
    }>;
  };
  const scenario = fixture.cases.find(
    ({ case_id }) => case_id === "i-piece-grounded-horizontal-reset-cap-replay",
  );
  assert.ok(scenario, "grounded reset-cap replay fixture must exist");

  const replay = {
    ...makeReplay(scenario.events, scenario.duration_ticks),
    seed: fixture.seed_words_hex as unknown as ReplayRecord["seed"],
  };
  const playbackOptions = { ...options, maxDurationTicks: scenario.duration_ticks };
  const playback = createReplayPlayback(replay, playbackOptions);
  let snapshot = playback.reset();

  for (let tick = 0; tick <= 252; tick += 1) snapshot = playback.step();
  assert.deepEqual(snapshot.state.activePiece, scenario.expected.grounded_piece);
  assert.deepEqual({
    grounded: snapshot.state.lockDelay.grounded,
    elapsedGroundedTicks: snapshot.state.lockDelay.elapsedGroundedTicks,
    resetsUsed: snapshot.state.lockDelay.resetsUsed,
  }, { grounded: true, elapsedGroundedTicks: 0, resetsUsed: 0 });

  snapshot = playback.step();
  assert.deepEqual(snapshot.state.activePiece, scenario.expected.first_reset_piece);
  assert.equal(snapshot.state.lockDelay.resetsUsed, scenario.expected.first_reset_count);
  assert.equal(snapshot.state.lockDelay.elapsedGroundedTicks, 0);

  for (let tick = 254; tick <= 267; tick += 1) snapshot = playback.step();
  assert.deepEqual(snapshot.state.activePiece, scenario.expected.fifteenth_reset_piece);
  assert.equal(snapshot.state.lockDelay.resetsUsed, scenario.expected.fifteenth_reset_count);
  assert.equal(snapshot.state.lockDelay.elapsedGroundedTicks, scenario.expected.fifteenth_reset_elapsed_ticks);

  snapshot = playback.step();
  assert.deepEqual(snapshot.state.activePiece, scenario.expected.sixteenth_move_piece);
  assert.equal(snapshot.state.lockDelay.resetsUsed, scenario.expected.sixteenth_move_reset_count);
  assert.equal(snapshot.state.lockDelay.elapsedGroundedTicks, scenario.expected.sixteenth_move_elapsed_ticks);

  snapshot = playback.step();
  assert.equal(snapshot.processedTicks, scenario.expected.lock_tick + 1);
  assert.equal(snapshot.state.piecesLocked, 1);

  const inspection = inspectReplayPiecePlacements(
    replay,
    createReplayPlayback(replay, playbackOptions),
  );
  assert.equal(inspection.segments.length, 1);
  assert.equal(inspection.segments[0].lockTick, scenario.expected.lock_tick);
  assert.deepEqual(
    inspection.segments[0].lockedCells?.map(({ x, y }) => [x, y]),
    scenario.expected.locked_cells,
  );
});
