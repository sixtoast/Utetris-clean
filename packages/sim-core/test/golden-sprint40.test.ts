import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import {
  advanceSimulationTick,
  createSimulation,
  getSimulationResult,
  RANDOMISER_VERSION,
  RULESET_ID,
  RULESET_VERSION,
  type SimulationEvent,
} from "../src/simulation.ts";
import {
  executeReplay,
  REPLAY_SCHEMA_VERSION,
  type ReplayRecord,
  type ReplayExpectedResult,
} from "../src/replay.ts";
import type { SeedWordsHex } from "../src/randomiser.ts";

type GoldenPlacement = [piece: string, path: string, orientation: number, x: number, y: number, cleared: number, linesAfter: number];

type GoldenFixture = {
  schema_version: string;
  ruleset_id: string;
  ruleset_version: string;
  randomiser_version: string;
  simulation_build_id: string;
  seed_words_hex: [string, string, string, string];
  placements: GoldenPlacement[];
  expected_result: {
    status: "complete";
    elapsed_ticks: number;
    lines_cleared: number;
    pieces_locked: number;
    final_board: string[];
  };
  reference_model: {
    generator: string;
    implementation: string;
    placement_strategy: string;
    expected_result_is_production_generated: false;
  };
};

const fixture = JSON.parse(
  readFileSync(new URL("../../../docs/fixtures/sprint40-golden-reference-v0.1.json", import.meta.url), "utf8"),
) as GoldenFixture;

function buildEvents(golden: GoldenFixture): SimulationEvent[] {
  const events: SimulationEvent[] = [];
  let sequence = 0;
  for (const [tick, placement] of golden.placements.entries()) {
    for (const code of placement[1]) {
      if (code === "L" || code === "R") {
        const control = code === "L" ? "left" : "right";
        events.push({ tick, seq: sequence++, type: "key_down", control });
        events.push({ tick, seq: sequence++, type: "key_up", control });
      } else {
        events.push({
          tick,
          seq: sequence++,
          type: "press",
          action: code === "C" ? "rotate_clockwise" : "rotate_counter_clockwise",
        });
      }
    }
    events.push({ tick, seq: sequence++, type: "press", action: "hard_drop" });
  }
  return events;
}

const events = buildEvents(fixture);
const seed = fixture.seed_words_hex as SeedWordsHex;

test("independent reference trace completes Sprint 40 with the exact expected board", () => {
  assert.equal(fixture.schema_version, "utetris.sprint40-golden@0.1");
  assert.equal(fixture.ruleset_id, RULESET_ID);
  assert.equal(fixture.ruleset_version, RULESET_VERSION);
  assert.equal(fixture.randomiser_version, RANDOMISER_VERSION);
  assert.equal(fixture.reference_model.expected_result_is_production_generated, false);
  assert.equal(fixture.expected_result.status, "complete");
  assert.equal(fixture.expected_result.lines_cleared, 40);
  assert.equal(fixture.expected_result.pieces_locked, fixture.placements.length);
  assert.equal(fixture.expected_result.elapsed_ticks, fixture.placements.length);

  const expectedBoard = fixture.expected_result.final_board.map((row) => [...row].map(Number));
  const expectedResult: ReplayExpectedResult = {
    ...fixture.expected_result,
    final_board: expectedBoard,
  };
  const replay: ReplayRecord = {
    replay_schema_version: REPLAY_SCHEMA_VERSION,
    ruleset_id: RULESET_ID,
    ruleset_version: RULESET_VERSION,
    randomiser_version: RANDOMISER_VERSION,
    seed,
    simulation_build_id: fixture.simulation_build_id,
    duration_ticks: fixture.expected_result.elapsed_ticks,
    events,
    expected_result: expectedResult,
  };
  const execution = executeReplay(replay, {
    simulationBuildId: fixture.simulation_build_id,
    maxDurationTicks: 200,
  });

  assert.equal(execution.result?.status, "complete");
  assert.equal(execution.result?.elapsedTicks, fixture.expected_result.elapsed_ticks);
  assert.equal(execution.result?.linesCleared, 40);
  assert.equal(execution.result?.piecesLocked, fixture.expected_result.pieces_locked);
  assert.deepEqual(execution.finalBoard, expectedBoard);
});

test("every independently derived placement matches the engine's piece order and line count", () => {
  const byTick = new Map<number, SimulationEvent[]>();
  for (const event of events) {
    const batch = byTick.get(event.tick) ?? [];
    batch.push(event);
    byTick.set(event.tick, batch);
  }

  let state = createSimulation(seed);
  for (const [tick, placement] of fixture.placements.entries()) {
    assert.equal(state.status, "active");
    assert.equal(state.activePiece?.type, placement[0], `piece mismatch at placement ${tick + 1}`);
    state = advanceSimulationTick(state, byTick.get(tick) ?? []);
    assert.equal(state.linesCleared, placement[6], `line count mismatch after placement ${tick + 1}`);
  }

  const result = getSimulationResult(state);
  assert.ok(result);
  assert.equal(result.status, "complete");
  assert.equal(result.linesCleared, 40);
  assert.equal(result.piecesLocked, fixture.expected_result.pieces_locked);
  assert.deepEqual(
    Array.from({ length: 40 }, (_, row) => Array.from(state.board.slice(row * 10, row * 10 + 10))),
    fixture.expected_result.final_board.map((row) => [...row].map(Number)),
  );
});
