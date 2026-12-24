import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";

import { advanceSimulationTick, createCheeseSimulation, createCheeseRaceSimulation, createSimulation, getSimulationResult, type SimulationEvent } from "../src/simulation.ts";
import {
  createReplayPlayback,
  executeReplay,
  REPLAY_SCHEMA_VERSION,
  LEGACY_REPLAY_SCHEMA_VERSION,
  ReplayValidationError,
  MAX_REPLAY_EVENTS,
  MAX_REPLAY_METADATA_BYTES,
  type ReplayRecord,
} from "../src/replay.ts";
import { getPreviewPieces } from "../src/queue.ts";

const seed = ["12345678", "9abcdef0", "0badf00d", "c001d00d"] as const;
const buildId = "utetris-sim-test-build";
const options = { simulationBuildId: buildId, maxDurationTicks: 100 };

function makeReplay(overrides: Partial<ReplayRecord> = {}): ReplayRecord {
  return {
    replay_schema_version: REPLAY_SCHEMA_VERSION,
    ruleset_id: "utetris.sprint40",
    ruleset_version: "0.1.0",
    randomiser_version: "xoshiro128ss-fy-v1",
    seed,
    simulation_build_id: buildId,
    duration_ticks: 1,
    events: [{ tick: 0, seq: 0, type: "press", action: "hard_drop" }],
    expected_result: null,
    ...overrides,
  };
}

function expectReplayError(
  callback: () => unknown,
  code: ReplayValidationError["code"],
): void {
  assert.throws(callback, (error: unknown) =>
    error instanceof ReplayValidationError && error.code === code
  );
}



test("continues to execute legacy Sprint replay schema v0.1", () => {
  const legacy = makeReplay({
    replay_schema_version: LEGACY_REPLAY_SCHEMA_VERSION,
  });
  const execution = executeReplay(legacy, options);
  assert.equal(execution.state.elapsedTicks, 1);
  assert.equal(execution.state.garbageMask, undefined);
});

test("legacy replay schema rejects the newer Cheese challenge descriptor", () => {
  expectReplayError(
    () => executeReplay(makeReplay({
      replay_schema_version: LEGACY_REPLAY_SCHEMA_VERSION,
      challenge: {
        mode: "cheese",
        garbage_height: 10,
        garbage_generator_version: "utetris.cheese-garbage-v1",
      },
    }), options),
    "invalid_envelope",
  );
});

test("Cheese replay execution and playback reconstruct the exact initial garbage field", () => {
  const challenge = {
    mode: "cheese" as const,
    garbage_height: 7,
    garbage_generator_version: "utetris.cheese-garbage-v1" as const,
  };
  const replay = makeReplay({
    duration_ticks: 5,
    events: [],
    challenge,
    expected_result: null,
  });
  const expectedInitial = createCheeseSimulation(seed, challenge.garbage_height);

  const execution = executeReplay(replay, options);
  assert.deepEqual(execution.state.board, expectedInitial.board);
  assert.deepEqual(execution.state.garbageMask, expectedInitial.garbageMask);
  assert.equal(execution.state.garbageRowsTarget, 7);
  assert.equal(execution.state.garbageRowsCleared, 0);
  assert.deepEqual(execution.state.queue, expectedInitial.queue);

  const playback = createReplayPlayback(replay, options);
  assert.deepEqual(playback.snapshot().state.board, expectedInitial.board);
  assert.deepEqual(playback.snapshot().state.garbageMask, expectedInitial.garbageMask);
  assert.deepEqual(playback.seek(3).state.board, expectedInitial.board);
  assert.deepEqual(playback.reset().state.garbageMask, expectedInitial.garbageMask);
});

test("100L Cheese replay execution and playback reconstruct the deterministic refill sequence", () => {
  const challenge = {
    mode: "cheese" as const,
    garbage_height: 10,
    garbage_rows_target: 100 as const,
    garbage_generator_version: "utetris.cheese-garbage-queue-v1" as const,
  };
  const replay = makeReplay({ duration_ticks: 5, events: [], challenge, expected_result: null });
  const expectedInitial = createCheeseRaceSimulation(seed, 10);
  const execution = executeReplay(replay, options);
  assert.deepEqual(execution.state.board, expectedInitial.board);
  assert.deepEqual(execution.state.garbageMask, expectedInitial.garbageMask);
  assert.deepEqual(execution.state.garbageHoles, expectedInitial.garbageHoles);
  assert.equal(execution.state.garbageRowsTarget, 100);
  assert.equal(execution.state.garbageRowsGenerated, 10);
  const playback = createReplayPlayback(replay, options);
  assert.deepEqual(playback.snapshot().state.garbageHoles, expectedInitial.garbageHoles);
  assert.deepEqual(playback.seek(3).state.board, expectedInitial.board);
  assert.deepEqual(playback.reset().state.board, expectedInitial.board);
});

test("100L replay deterministically replays a multi-line clear and queued garbage refill", () => {
  // Independently selected fixture: first piece is I and the first four garbage holes are column 5.
  const raceSeed = ["490d3440", "349a9ece", "e76b30be", "417a9f3b"] as const;
  const challenge = {
    mode: "cheese" as const,
    garbage_height: 4,
    garbage_rows_target: 100 as const,
    garbage_generator_version: "utetris.cheese-garbage-queue-v1" as const,
  };
  const replay = makeReplay({
    seed: raceSeed,
    duration_ticks: 1,
    events: [
      { tick: 0, seq: 0, type: "press", action: "rotate_clockwise" },
      { tick: 0, seq: 1, type: "press", action: "hard_drop" },
    ],
    challenge,
    expected_result: null,
  });
  const initial = createCheeseRaceSimulation(raceSeed, 4);
  assert.equal(initial.activePiece.type, "I");
  assert.deepEqual(initial.garbageHoles?.slice(0, 4), [5, 5, 5, 5]);
  const execution = executeReplay(replay, options);
  assert.equal(execution.state.status, "active");
  assert.equal(execution.state.garbageRowsCleared, 4);
  assert.equal(execution.state.garbageRowsGenerated, 8);
  assert.equal(execution.state.piecesLocked, 1);
  assert.equal(execution.state.board.reduce((sum, cell) => sum + cell, 0), 36);
  assert.equal(execution.state.garbageMask?.reduce((sum, cell) => sum + cell, 0), 36);
  const playback = createReplayPlayback(replay, options);
  const final = playback.seek(1);
  assert.deepEqual(final.state, execution.state);
  assert.deepEqual(final.finalBoard, execution.finalBoard);
  assert.equal(playback.seek(0).state.garbageRowsGenerated, 4);
});

test("100L Cheese replay rejects a mismatched target or extra legacy challenge fields", () => {
  const challenge = {
    mode: "cheese" as const,
    garbage_height: 10,
    garbage_rows_target: 100 as const,
    garbage_generator_version: "utetris.cheese-garbage-queue-v1" as const,
  };
  expectReplayError(() => executeReplay(makeReplay({
    challenge: { ...challenge, garbage_rows_target: 99 as 100 },
  }), options), "invalid_envelope");
  expectReplayError(() => executeReplay(makeReplay({
    challenge: { ...challenge, unexpected: true } as unknown as ReplayRecord["challenge"],
  }), options), "invalid_envelope");
});

test("rejects unsupported or invalid Cheese replay challenge descriptors", () => {
  const challenge = {
    mode: "cheese" as const,
    garbage_height: 10,
    garbage_generator_version: "utetris.cheese-garbage-v1" as const,
  };
  expectReplayError(
    () => executeReplay(makeReplay({
      challenge: { ...challenge, garbage_height: 21 },
    }), options),
    "invalid_envelope",
  );
  expectReplayError(
    () => executeReplay(makeReplay({
      challenge: { ...challenge, garbage_generator_version: "future-generator" as typeof challenge.garbage_generator_version },
    }), options),
    "unsupported_ruleset",
  );
});

test("executes a bounded partial replay and returns the canonical board", () => {
  const execution = executeReplay(makeReplay(), options);
  assert.equal(execution.durationTicks, 1);
  assert.equal(execution.state.elapsedTicks, 1);
  assert.equal(execution.result, null);
  assert.deepEqual(execution.finalBoard[39], [0, 0, 0, 1, 1, 1, 1, 0, 0, 0]);
});

test("replaying the same seed and event stream is deterministic", () => {
  const replay = makeReplay();
  const first = executeReplay(replay, options);
  const second = executeReplay(replay, options);
  assert.deepEqual(first.finalBoard, second.finalBoard);
  assert.deepEqual(first.state.queue, second.state.queue);
  assert.deepEqual(first.state.activePiece, second.state.activePiece);
});

test("supports a bounded partial capture with no input events", () => {
  const execution = executeReplay(makeReplay({ events: [], duration_ticks: 20 }), options);
  assert.equal(execution.state.elapsedTicks, 20);
  assert.equal(execution.result, null);
});

test("rejects an unsupported replay schema", () => {
  expectReplayError(
    () => executeReplay(makeReplay({ replay_schema_version: "utetris.replay@9" as ReplayRecord["replay_schema_version"] }), options),
    "unsupported_schema",
  );
});

test("rejects a simulation build identifier mismatch", () => {
  expectReplayError(
    () => executeReplay(makeReplay({ simulation_build_id: "another-build" }), options),
    "build_mismatch",
  );
});

test("rejects a replay exceeding the caller duration policy", () => {
  expectReplayError(
    () => executeReplay(makeReplay({ duration_ticks: 101, events: [] }), options),
    "duration_limit",
  );
});

test("rejects malformed and all-zero seeds", () => {
  expectReplayError(
    () => executeReplay(makeReplay({ seed: ["00000000", "00000000", "00000000", "00000000"] as unknown as ReplayRecord["seed"] }), options),
    "invalid_seed",
  );
});

test("rejects events not ordered by ascending tick", () => {
  expectReplayError(
    () => executeReplay(makeReplay({
      duration_ticks: 2,
      events: [
        { tick: 1, seq: 0, type: "press", action: "hard_drop" },
        { tick: 0, seq: 1, type: "press", action: "hold" },
      ],
    }), options),
    "invalid_events",
  );
});

test("rejects duplicate or decreasing global sequence numbers", () => {
  expectReplayError(
    () => executeReplay(makeReplay({
      events: [
        { tick: 0, seq: 2, type: "press", action: "hard_drop" },
        { tick: 0, seq: 2, type: "press", action: "hold" },
      ],
    }), options),
    "invalid_events",
  );
});

test("rejects events outside duration and unsupported controls", () => {
  expectReplayError(
    () => executeReplay(makeReplay({
      events: [{ tick: 1, seq: 0, type: "press", action: "hard_drop" }],
    }), options),
    "invalid_events",
  );
  expectReplayError(
    () => executeReplay(makeReplay({
      events: [{ tick: 0, seq: 0, type: "key_down", control: "rotate" as "left" }],
    }), options),
    "invalid_events",
  );
});

test("rejects malformed expected results and terminal expectations for partial runs", () => {
  expectReplayError(
    () => executeReplay(makeReplay({
      expected_result: {
        status: "complete",
        elapsed_ticks: 1,
        lines_cleared: 40,
        pieces_locked: 10,
        final_board: [[0, 0]],
      },
    }), options),
    "invalid_expected_result",
  );
  expectReplayError(
    () => executeReplay(makeReplay({
      expected_result: {
        status: "complete",
        elapsed_ticks: 1,
        lines_cleared: 40,
        pieces_locked: 10,
        final_board: Array.from({ length: 40 }, () => Array(10).fill(0)),
      },
    }), options),
    "expected_result_mismatch",
  );
});

test("rejects metadata that is not an object", () => {
  expectReplayError(
    () => executeReplay(makeReplay({ metadata: ["not", "an", "object"] as unknown as ReplayRecord["metadata"] }), options),
    "invalid_envelope",
  );
});

test("round-trips a terminal replay result and final board through the executor", () => {
  let reference = createSimulation(seed);
  const events: SimulationEvent[] = [];

  for (let tick = 0; tick < 100 && reference.status === "active"; tick += 1) {
    const event: SimulationEvent = { tick, seq: tick, type: "press", action: "hard_drop" };
    events.push(event);
    reference = advanceSimulationTick(reference, [event]);
  }
  if (reference.status === "active") {
    throw new Error("Deterministic hard-drop stack did not reach a terminal state within 100 ticks");
  }

  const finalBoard = Array.from({ length: 40 }, (_, row) =>
    Array.from(reference.board.slice(row * 10, row * 10 + 10))
  );
  const result = getSimulationResult(reference);
  assert.ok(result);
  const expectedResult = {
    status: result.status,
    elapsed_ticks: result.elapsedTicks,
    lines_cleared: result.linesCleared,
    pieces_locked: result.piecesLocked,
    final_board: finalBoard,
    ...(result.failureReason ? { failure_reason: result.failureReason } : {}),
  };

  const replay = makeReplay({
    duration_ticks: reference.elapsedTicks,
    events,
    expected_result: expectedResult,
  });
  const execution = executeReplay(replay, { ...options, maxDurationTicks: 100 });

  assert.deepEqual(execution.result, result);
  assert.deepEqual(execution.finalBoard, finalBoard);
});

test("executes the independently hand-derived horizontal DAS and hard-drop checkpoint", () => {
  const fixture = JSON.parse(readFileSync(
    new URL("../../../docs/fixtures/replay-horizontal-das-sprint40-v0.1.json", import.meta.url),
    "utf8",
  )) as {
    ruleset_id: string;
    ruleset_version: string;
    cases: Array<{
      seed_words_hex: readonly [string, string, string, string];
      canonical_events: SimulationEvent[];
      expected_checkpoint: {
        elapsed_ticks: number;
        run_status: string;
        lines_cleared: number;
        pieces_locked: number;
        final_board_rows_top_to_bottom: string[];
        active_piece: { type: string; orientation: string; origin: [number, number] };
        next_queue: string[];
        hold_slot: string | null;
        hold_used: boolean;
        active_gravity_accumulator: number;
      };
    }>;
  };

  const trace = fixture.cases.find((candidate) =>
    candidate.expected_checkpoint.elapsed_ticks === 42
  );
  assert.ok(trace, "expected the hand-authored 42-tick checkpoint");
  const expected = trace.expected_checkpoint;

  const execution = executeReplay({
    replay_schema_version: REPLAY_SCHEMA_VERSION,
    ruleset_id: fixture.ruleset_id,
    ruleset_version: fixture.ruleset_version,
    randomiser_version: "xoshiro128ss-fy-v1",
    seed: trace.seed_words_hex,
    simulation_build_id: buildId,
    duration_ticks: expected.elapsed_ticks,
    events: trace.canonical_events,
    expected_result: null,
  }, options);

  assert.equal(execution.state.status, expected.run_status);
  assert.equal(execution.state.elapsedTicks, expected.elapsed_ticks);
  assert.equal(execution.state.linesCleared, expected.lines_cleared);
  assert.equal(execution.state.piecesLocked, expected.pieces_locked);
  assert.deepEqual(
    execution.finalBoard.map((row) => row.join("")),
    expected.final_board_rows_top_to_bottom,
  );
  assert.deepEqual(
    [execution.state.activePiece.type, String(execution.state.activePiece.orientation), execution.state.activePiece.x, execution.state.activePiece.y],
    [expected.active_piece.type, expected.active_piece.orientation, ...expected.active_piece.origin],
  );
  assert.deepEqual(getPreviewPieces(execution.state.queue), expected.next_queue);
  assert.equal(execution.state.heldPiece, expected.hold_slot);
  assert.equal(execution.state.holdUsedThisPiece, expected.hold_used);
  assert.equal(execution.state.dropTiming.normalGravityElapsedTicks, expected.active_gravity_accumulator);
});


test("executes the independently derived hidden-row top-out terminal replay", () => {
  const fixture = JSON.parse(readFileSync(
    new URL("../../../docs/fixtures/replay-topout-sprint40-v0.1.json", import.meta.url),
    "utf8",
  )) as {
    ruleset_id: string;
    ruleset_version: string;
    randomiser_version: string;
    case: {
      seed_words_hex: readonly [string, string, string, string];
      duration_ticks: number;
      canonical_events: SimulationEvent[];
      expected_result: {
        status: "failed";
        elapsed_ticks: number;
        lines_cleared: number;
        pieces_locked: number;
        failure_reason: string;
        final_board_rows_top_to_bottom: string[];
      };
    };
  };

  const expected = fixture.case.expected_result;
  const expectedBoard = expected.final_board_rows_top_to_bottom.map((row) =>
    Array.from(row, (cell) => Number(cell))
  );
  const replay = {
    replay_schema_version: REPLAY_SCHEMA_VERSION,
    ruleset_id: fixture.ruleset_id,
    ruleset_version: fixture.ruleset_version,
    randomiser_version: fixture.randomiser_version,
    seed: fixture.case.seed_words_hex,
    simulation_build_id: buildId,
    duration_ticks: fixture.case.duration_ticks,
    events: fixture.case.canonical_events,
    expected_result: {
      status: expected.status,
      elapsed_ticks: expected.elapsed_ticks,
      lines_cleared: expected.lines_cleared,
      pieces_locked: expected.pieces_locked,
      failure_reason: expected.failure_reason,
      final_board: expectedBoard,
    },
  };

  const execution = executeReplay(replay, options);

  assert.deepEqual(execution.result, {
    status: "failed",
    elapsedTicks: 11,
    linesCleared: 0,
    piecesLocked: 11,
    failureReason: "hidden_row_topout",
  });
  assert.deepEqual(
    execution.finalBoard.map((row) => row.join("")),
    expected.final_board_rows_top_to_bottom,
  );
  assert.equal(execution.state.activePiece.type, "J");
  assert.deepEqual(
    [execution.state.activePiece.x, execution.state.activePiece.y],
    [3, 19],
  );
});


test("executes the independently hand-derived first-piece replay checkpoint", () => {
  const fixture = JSON.parse(readFileSync(
    new URL("../../../docs/fixtures/replay-traces-sprint40-v0.1.json", import.meta.url),
    "utf8",
  )) as {
    ruleset_id: string;
    ruleset_version: string;
    cases: Array<{
      seed_words_hex: readonly [string, string, string, string];
      canonical_events: SimulationEvent[];
      expected_checkpoint: {
        after_processed_tick: number;
        elapsed_ticks: number;
        run_status: string;
        lines_cleared: number;
        pieces_locked: number;
        final_board_rows_top_to_bottom: string[];
        active_piece: { type: string; orientation: string; origin: [number, number] };
        next_queue: string[];
        hold_slot: string | null;
        hold_used: boolean;
        active_gravity_accumulator: number;
        active_lock_elapsed_ticks: number | null;
      };
    }>;
  };

  const trace = fixture.cases[0];
  const expected = trace.expected_checkpoint;
  const execution = executeReplay({
    replay_schema_version: REPLAY_SCHEMA_VERSION,
    ruleset_id: fixture.ruleset_id,
    ruleset_version: fixture.ruleset_version,
    randomiser_version: "xoshiro128ss-fy-v1",
    seed: trace.seed_words_hex,
    simulation_build_id: buildId,
    duration_ticks: expected.elapsed_ticks,
    events: trace.canonical_events,
    expected_result: null,
  }, options);

  assert.equal(execution.state.elapsedTicks, expected.elapsed_ticks);
  assert.equal(execution.state.nextTick, expected.elapsed_ticks);
  assert.equal(execution.state.status, expected.run_status);
  assert.equal(execution.state.linesCleared, expected.lines_cleared);
  assert.equal(execution.state.piecesLocked, expected.pieces_locked);
  assert.deepEqual(
    execution.finalBoard.map((row) => row.join("")),
    expected.final_board_rows_top_to_bottom,
  );
  assert.deepEqual(
    [execution.state.activePiece.type, String(execution.state.activePiece.orientation), execution.state.activePiece.x, execution.state.activePiece.y],
    [expected.active_piece.type, expected.active_piece.orientation, ...expected.active_piece.origin],
  );
  assert.deepEqual(getPreviewPieces(execution.state.queue), expected.next_queue);
  assert.equal(execution.state.heldPiece, expected.hold_slot);
  assert.equal(execution.state.holdUsedThisPiece, expected.hold_used);
  assert.equal(execution.state.dropTiming.normalGravityElapsedTicks, expected.active_gravity_accumulator);
  assert.equal(execution.state.lockDelay.elapsedGroundedTicks, expected.active_lock_elapsed_ticks);
});


test("executes the independently derived complete 40-line Sprint golden replay", () => {
  const fixture = JSON.parse(readFileSync(
    new URL("../../../docs/fixtures/replay-40line-sprint40-v0.1.json", import.meta.url),
    "utf8",
  )) as {
    ruleset_id: string;
    ruleset_version: string;
    randomiser_version: string;
    seed_words_hex: readonly [string, string, string, string];
    duration_ticks: number;
    canonical_actions_by_tick: string[];
    derivation: { total_canonical_events: number };
    expected_result: {
      status: "complete";
      elapsed_ticks: number;
      lines_cleared: number;
      pieces_locked: number;
      final_board: number[][];
    };
  };

  // Compact trace codec: L/R are key_down + key_up; C/A are CW/CCW;
  // each tick ends with hard_drop. Sequence numbers are global and monotonic.
  const events: SimulationEvent[] = [];
  let sequence = 0;
  for (const [tick, actions] of fixture.canonical_actions_by_tick.entries()) {
    for (const action of actions) {
      if (action === "L" || action === "R") {
        const control = action === "L" ? "left" : "right";
        events.push({ tick, seq: sequence++, type: "key_down", control });
        events.push({ tick, seq: sequence++, type: "key_up", control });
      } else if (action === "C" || action === "A") {
        events.push({
          tick,
          seq: sequence++,
          type: "press",
          action: action === "C" ? "rotate_clockwise" : "rotate_counter_clockwise",
        });
      } else {
        throw new Error("Unknown compact golden replay action: " + action);
      }
    }
    events.push({ tick, seq: sequence++, type: "press", action: "hard_drop" });
  }

  assert.equal(fixture.canonical_actions_by_tick.length, 100);
  assert.equal(events.length, fixture.derivation.total_canonical_events);
  assert.equal(events.length, 634);
  assert.equal(events.at(-1)?.tick, 99);

  const execution = executeReplay({
    replay_schema_version: REPLAY_SCHEMA_VERSION,
    ruleset_id: fixture.ruleset_id as ReplayRecord["ruleset_id"],
    ruleset_version: fixture.ruleset_version as ReplayRecord["ruleset_version"],
    randomiser_version: fixture.randomiser_version as ReplayRecord["randomiser_version"],
    seed: fixture.seed_words_hex,
    simulation_build_id: buildId,
    duration_ticks: fixture.duration_ticks,
    events,
    expected_result: fixture.expected_result,
  }, { ...options, maxDurationTicks: 100 });

  assert.deepEqual(execution.result, {
    status: "complete",
    elapsedTicks: 100,
    linesCleared: 40,
    piecesLocked: 100,
    failureReason: null,
  });
  assert.deepEqual(execution.finalBoard, fixture.expected_result.final_board);
  assert.equal(execution.state.status, "complete");
  assert.equal(execution.state.elapsedTicks, 100);
});


test("playback session advances one tick, returns detached snapshots and resets", () => {
  const playback = createReplayPlayback(makeReplay(), options);
  const initial = playback.snapshot();
  assert.equal(initial.processedTicks, 0);
  assert.equal(initial.isAtEnd, false);
  assert.equal(initial.state.elapsedTicks, 0);

  const first = playback.step();
  assert.equal(first.processedTicks, 1);
  assert.equal(first.state.elapsedTicks, 1);
  assert.equal(first.isAtEnd, true);
  assert.equal(first.expectedResultVerified, false);

  const detached = playback.snapshot();
  (detached.state.board as number[])[390] = 1;
  assert.notEqual(playback.snapshot().state.board[390], 1);

  const reset = playback.reset();
  assert.equal(reset.processedTicks, 0);
  assert.equal(reset.state.elapsedTicks, 0);
});

test("playback seek deterministically reaches and verifies the independent 40-line golden result", () => {
  const fixture = JSON.parse(readFileSync(
    new URL("../../../docs/fixtures/replay-40line-sprint40-v0.1.json", import.meta.url),
    "utf8",
  )) as {
    ruleset_id: string;
    ruleset_version: string;
    randomiser_version: string;
    seed_words_hex: readonly [string, string, string, string];
    duration_ticks: number;
    canonical_actions_by_tick: string[];
    expected_result: ReplayRecord["expected_result"];
  };

  const events: SimulationEvent[] = [];
  let sequence = 0;
  for (const [tick, actions] of fixture.canonical_actions_by_tick.entries()) {
    for (const action of actions) {
      if (action === "L" || action === "R") {
        const control = action === "L" ? "left" : "right";
        events.push({ tick, seq: sequence++, type: "key_down", control });
        events.push({ tick, seq: sequence++, type: "key_up", control });
      } else if (action === "C" || action === "A") {
        events.push({
          tick,
          seq: sequence++,
          type: "press",
          action: action === "C" ? "rotate_clockwise" : "rotate_counter_clockwise",
        });
      } else {
        throw new Error("Unknown golden replay action: " + action);
      }
    }
    events.push({ tick, seq: sequence++, type: "press", action: "hard_drop" });
  }

  const replay = makeReplay({
    ruleset_id: fixture.ruleset_id as ReplayRecord["ruleset_id"],
    ruleset_version: fixture.ruleset_version as ReplayRecord["ruleset_version"],
    randomiser_version: fixture.randomiser_version as ReplayRecord["randomiser_version"],
    seed: fixture.seed_words_hex,
    duration_ticks: fixture.duration_ticks,
    events,
    expected_result: fixture.expected_result,
  });
  const playback = createReplayPlayback(replay, {
    simulationBuildId: buildId,
    maxDurationTicks: fixture.duration_ticks,
  });

  assert.equal(playback.step().processedTicks, 1);
  const final = playback.seek(fixture.duration_ticks);
  assert.equal(final.processedTicks, 100);
  assert.equal(final.isAtEnd, true);
  assert.equal(final.expectedResultVerified, true);
  assert.equal(final.result?.status, "complete");
  assert.equal(final.result?.linesCleared, 40);
  assert.equal(final.result?.piecesLocked, 100);
  assert.equal(final.finalBoard.flat().every((cell) => cell === 0), true);
  assert.equal(playback.seek(0).processedTicks, 0);
  expectReplayError(() => playback.seek(101), "invalid_duration");
});


test("playback seek is cursor-independent and matches canonical execution at every target", () => {
  const replay = makeReplay({
    duration_ticks: 6,
    events: [
      { tick: 0, seq: 0, type: "press", action: "rotate_clockwise" },
      { tick: 1, seq: 1, type: "key_down", control: "left" },
      { tick: 4, seq: 2, type: "key_up", control: "left" },
      { tick: 5, seq: 3, type: "press", action: "hard_drop" },
    ],
  });
  const playback = createReplayPlayback(replay, options);

  for (const target of [3, 1, 5, 0, 6, 2, 6]) {
    const snapshot = playback.seek(target);
    assert.equal(snapshot.processedTicks, target);
    assert.equal(snapshot.isAtEnd, target === replay.duration_ticks);

    if (target === 0) {
      assert.deepEqual(snapshot.state, createSimulation(seed));
      assert.deepEqual(snapshot.finalBoard, Array.from({ length: 40 }, (_, row) =>
        Array.from(createSimulation(seed).board.slice(row * 10, row * 10 + 10))
      ));
      continue;
    }

    const expected = executeReplay({
      ...replay,
      duration_ticks: target,
      events: replay.events.filter((event) => event.tick < target),
    }, options);
    assert.deepEqual(snapshot.state, expected.state);
    assert.deepEqual(snapshot.result, expected.result);
    assert.deepEqual(snapshot.finalBoard, expected.finalBoard);
  }
});

test("playback rejects invalid seeks without changing its cursor and remains stable at end", () => {
  const replay = makeReplay({ duration_ticks: 3, events: [] });
  const playback = createReplayPlayback(replay, options);
  const beforeInvalidSeek = playback.seek(2);

  expectReplayError(() => playback.seek(-1), "invalid_duration");
  expectReplayError(() => playback.seek(4), "invalid_duration");
  assert.deepEqual(playback.snapshot(), beforeInvalidSeek);

  const end = playback.seek(3);
  assert.equal(end.isAtEnd, true);
  assert.deepEqual(playback.step(), end);
  assert.deepEqual(playback.step(), end);
});

test("playback snapshots detach both board rows and simulation state", () => {
  const playback = createReplayPlayback(makeReplay({ duration_ticks: 2, events: [] }), options);
  const snapshot = playback.snapshot();
  snapshot.finalBoard[39][0] = 1;
  (snapshot.state.board as number[])[390] = 1;

  const fresh = playback.snapshot();
  assert.equal(fresh.finalBoard[39][0], 0);
  assert.notEqual(fresh.state.board[390], 1);
});


test("rejects replay event collections above the hard processing limit", () => {
  const events = new Array(MAX_REPLAY_EVENTS + 1) as unknown as ReplayRecord["events"];
  expectReplayError(
    () => executeReplay(makeReplay({ events }), options),
    "invalid_events",
  );
});

test("accepts bounded JSON-compatible display metadata", () => {
  const metadata = { client: "web", buildLabel: "local", flags: [true, null, 3] };
  const execution = executeReplay(makeReplay({ metadata }), options);
  assert.equal(execution.state.status, "active");
});

test("rejects metadata exceeding the nesting-depth limit", () => {
  const metadata = { a: { b: { c: { d: { e: "too deep" } } } } };
  expectReplayError(
    () => executeReplay(makeReplay({ metadata }), options),
    "invalid_envelope",
  );
});

test("rejects metadata exceeding the UTF-8 byte limit", () => {
  const metadata = { note: "x".repeat(MAX_REPLAY_METADATA_BYTES) };
  expectReplayError(
    () => executeReplay(makeReplay({ metadata }), options),
    "invalid_envelope",
  );
});

test("rejects cyclic and non-JSON metadata values", () => {
  const cyclic: Record<string, unknown> = {};
  cyclic.self = cyclic;
  expectReplayError(
    () => executeReplay(makeReplay({ metadata: cyclic }), options),
    "invalid_envelope",
  );
  expectReplayError(
    () => executeReplay(makeReplay({ metadata: { value: Number.POSITIVE_INFINITY } }), options),
    "invalid_envelope",
  );
});


test("rejects metadata with more than the permitted value count", () => {
  const metadata = { values: Array.from({ length: 512 }, () => true) };
  expectReplayError(
    () => executeReplay(makeReplay({ metadata }), options),
    "invalid_envelope",
  );
});


test("executes, seeks and resets a versioned prepared training replay", () => {
  const seeded = createSimulation(seed);
  const board = new Uint8Array(400);
  board[390] = 1;
  const initial_state = {
    version: 1 as const,
    board: Array.from({ length: 40 }, (_, row) => Array.from(board.slice(row * 10, row * 10 + 10))),
    active_piece: { type: "T", orientation: 1, x: 3, y: 18 },
    queue: {
      pending: [...seeded.queue.pending],
      random_state: [...seeded.queue.randomState] as ReplayRecord["seed"],
    },
    held_piece: "I",
  };
  const replay = makeReplay({ duration_ticks: 2, events: [], initial_state });
  const execution = executeReplay(replay, options);
  assert.deepEqual(execution.state.board, board);
  assert.deepEqual(execution.state.activePiece, initial_state.active_piece);
  assert.deepEqual(execution.state.queue, seeded.queue);
  assert.equal(execution.state.heldPiece, "I");

  const playback = createReplayPlayback(replay, options);
  assert.deepEqual(playback.snapshot().state.board, board);
  assert.equal(playback.snapshot().state.heldPiece, "I");
  assert.equal(playback.seek(1).processedTicks, 1);
  const reset = playback.reset();
  assert.deepEqual(reset.state.board, board);
  assert.deepEqual(reset.state.queue, seeded.queue);
  assert.equal(reset.state.heldPiece, "I");
});

test("rejects malformed, unsupported and colliding prepared replay starts", () => {
  const seeded = createSimulation(seed);
  const initial_state = {
    version: 1 as const,
    board: Array.from({ length: 40 }, () => new Array(10).fill(0)),
    active_piece: { type: "T", orientation: 0, x: 3, y: 18 },
    queue: {
      pending: [...seeded.queue.pending],
      random_state: [...seeded.queue.randomState] as ReplayRecord["seed"],
    },
    held_piece: null,
  };
  expectReplayError(
    () => executeReplay(makeReplay({
      initial_state: { ...initial_state, board: [[0]] } as unknown as ReplayRecord["initial_state"],
    }), options),
    "invalid_envelope",
  );
  expectReplayError(
    () => executeReplay(makeReplay({
      initial_state: { ...initial_state, version: 2 } as unknown as ReplayRecord["initial_state"],
    }), options),
    "unsupported_schema",
  );
  expectReplayError(
    () => executeReplay(makeReplay({
      initial_state: {
        ...initial_state,
        active_piece: { type: "O", orientation: 0, x: 4, y: 39 },
      },
    }), options),
    "invalid_envelope",
  );
});

test("legacy replay schema rejects prepared initial states", () => {
  const seeded = createSimulation(seed);
  const initial_state = {
    version: 1 as const,
    board: Array.from({ length: 40 }, () => new Array(10).fill(0)),
    active_piece: { type: "T", orientation: 0, x: 3, y: 18 },
    queue: {
      pending: [...seeded.queue.pending],
      random_state: [...seeded.queue.randomState] as ReplayRecord["seed"],
    },
    held_piece: null,
  };
  expectReplayError(
    () => executeReplay(makeReplay({
      replay_schema_version: LEGACY_REPLAY_SCHEMA_VERSION,
      initial_state,
    }), options),
    "invalid_envelope",
  );
});
