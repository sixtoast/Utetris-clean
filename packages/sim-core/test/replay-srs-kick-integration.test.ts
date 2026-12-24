import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { executeReplay, REPLAY_SCHEMA_VERSION, type ReplayRecord } from "../src/replay.ts";
import type { SimulationEvent } from "../src/simulation.ts";
import { rotatePiece } from "../src/rotation.ts";

const buildId = "utetris-sim-test-build";
const options = { simulationBuildId: buildId, maxDurationTicks: 221 };

type Fixture = {
  ruleset_id: string;
  ruleset_version: string;
  randomiser_version: string;
  seed_words_hex: readonly [string, string, string, string];
  cases: Array<{
    case_id: string;
    duration_ticks: number;
    events: SimulationEvent[];
    expected: {
      piece: string;
      rotation_tick: number;
      pre_rotation_piece_state: { type: string; orientation: number; x: number; y: number };
      kick_index: number;
      post_rotation_tick_piece_state: { type: string; orientation: number; x: number; y: number };
      locked_cells: Array<[number, number]>;
      start_board_cells: Array<[number, number]>;
    };
  }>;
};

const fixture = JSON.parse(readFileSync(
  new URL("../../../docs/fixtures/replay-placement-paths-sprint40-v0.1.json", import.meta.url),
  "utf8",
)) as Fixture;

test("canonical replay executes the stack-obstructed Z SRS kick and confirms its locked placement", () => {
  const scenario = fixture.cases.find((item) =>
    item.case_id === "z-piece-stack-obstructed-kick-index-two-then-hard-drop"
  );
  assert.ok(scenario, "expected the hand-derived stack-obstructed Z rotation case");

  const replay: ReplayRecord = {
    replay_schema_version: REPLAY_SCHEMA_VERSION,
    ruleset_id: fixture.ruleset_id as ReplayRecord["ruleset_id"],
    ruleset_version: fixture.ruleset_version as ReplayRecord["ruleset_version"],
    randomiser_version: fixture.randomiser_version as ReplayRecord["randomiser_version"],
    seed: fixture.seed_words_hex,
    simulation_build_id: buildId,
    duration_ticks: scenario.duration_ticks,
    events: scenario.events,
    expected_result: null,
  };

  // Inspect the exact state before the rotation, then verify the selected SRS candidate.
  const beforeRotation = executeReplay({
    ...replay,
    duration_ticks: scenario.expected.rotation_tick,
    events: scenario.events.filter((event) => event.tick < scenario.expected.rotation_tick),
  }, options);
  assert.deepEqual(
    {
      type: beforeRotation.state.activePiece.type,
      orientation: beforeRotation.state.activePiece.orientation,
      x: beforeRotation.state.activePiece.x,
      y: beforeRotation.state.activePiece.y,
    },
    scenario.expected.pre_rotation_piece_state,
  );
  const rotation = rotatePiece(
    beforeRotation.state.board,
    beforeRotation.state.activePiece,
    "cw",
  );
  assert.ok(rotation);
  assert.equal(rotation.kickIndex, scenario.expected.kick_index);

  // Stop immediately after the rotation tick to inspect the canonical replay result.
  const atRotation = executeReplay({
    ...replay,
    duration_ticks: scenario.expected.rotation_tick + 1,
    events: scenario.events.filter((event) => event.tick <= scenario.expected.rotation_tick),
  }, options);
  assert.deepEqual(
    {
      type: atRotation.state.activePiece.type,
      orientation: atRotation.state.activePiece.orientation,
      x: atRotation.state.activePiece.x,
      y: atRotation.state.activePiece.y,
    },
    scenario.expected.post_rotation_tick_piece_state,
  );

  // Execute through hard drop and independently specified lock cells.
  const completedPlacement = executeReplay(replay, options);
  for (const [x, y] of scenario.expected.start_board_cells) {
    assert.equal(completedPlacement.finalBoard[y][x], 1, `expected prior stack cell at ${x},${y}`);
  }
  for (const [x, y] of scenario.expected.locked_cells) {
    assert.equal(completedPlacement.finalBoard[y][x], 1, `expected Z lock cell at ${x},${y}`);
  }
  assert.equal(completedPlacement.state.piecesLocked, 3);
  assert.equal(completedPlacement.state.elapsedTicks, scenario.duration_ticks);
});
