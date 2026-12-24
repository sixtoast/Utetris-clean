import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { executeReplay, REPLAY_SCHEMA_VERSION, type ReplayRecord } from "../src/replay.ts";
import type { SimulationEvent } from "../src/simulation.ts";

const buildId = "utetris-sim-test-build";
const options = { simulationBuildId: buildId, maxDurationTicks: 262 };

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
      grounded_piece: { type: string; orientation: number; x: number; y: number };
      fallback_tick: number;
      fallback_piece: { type: string; orientation: number; x: number; y: number };
      lock_delay_after_fallback: { grounded: boolean; elapsed_grounded_ticks: number; resets_used: number };
      locked_cells: Array<[number, number]>;
    };
  }>;
};

const fixture = JSON.parse(readFileSync(
  new URL("../../../docs/fixtures/replay-placement-paths-sprint40-v0.1.json", import.meta.url),
  "utf8",
)) as Fixture;

function replayFor(scenario: Fixture["cases"][number], durationTicks: number): ReplayRecord {
  return {
    replay_schema_version: REPLAY_SCHEMA_VERSION,
    ruleset_id: fixture.ruleset_id as ReplayRecord["ruleset_id"],
    ruleset_version: fixture.ruleset_version as ReplayRecord["ruleset_version"],
    randomiser_version: fixture.randomiser_version as ReplayRecord["randomiser_version"],
    seed: fixture.seed_words_hex,
    simulation_build_id: buildId,
    duration_ticks: durationTicks,
    events: scenario.events.filter((event) => event.tick < durationTicks),
    expected_result: null,
  };
}

test("canonical replay combines soft drop, direction fallback and a grounded lock reset", () => {
  const scenario = fixture.cases.find((item) =>
    item.case_id === "i-piece-soft-drop-grounded-fallback-reset-replay"
  );
  assert.ok(scenario, "expected the hand-derived soft-drop/fallback/reset case");

  const grounded = executeReplay(replayFor(scenario, 253), options);
  assert.deepEqual(
    { ...grounded.state.activePiece },
    scenario.expected.grounded_piece,
  );
  assert.equal(grounded.state.lockDelay.grounded, true);
  assert.equal(grounded.state.lockDelay.elapsedGroundedTicks, 0);

  const afterFallback = executeReplay(replayFor(scenario, scenario.expected.fallback_tick + 1), options);
  assert.deepEqual(
    { ...afterFallback.state.activePiece },
    scenario.expected.fallback_piece,
  );
  assert.equal(afterFallback.state.lockDelay.grounded, true);
  assert.equal(afterFallback.state.lockDelay.elapsedGroundedTicks,
    scenario.expected.lock_delay_after_fallback.elapsed_grounded_ticks);
  assert.equal(afterFallback.state.lockDelay.resetsUsed,
    scenario.expected.lock_delay_after_fallback.resets_used);

  const completed = executeReplay(replayFor(scenario, scenario.duration_ticks), options);
  for (const [x, y] of scenario.expected.locked_cells) {
    assert.equal(completed.finalBoard[y][x], 1, `expected I lock cell at ${x},${y}`);
  }
  assert.equal(completed.state.piecesLocked, 1);
  assert.equal(completed.state.elapsedTicks, scenario.duration_ticks);
});


test("canonical replay preserves ordered same-tick horizontal release and re-press", () => {
  const events: SimulationEvent[] = [
    { tick: 0, seq: 1, type: "key_down", control: "right" },
    { tick: 12, seq: 2, type: "key_up", control: "right" },
    { tick: 12, seq: 3, type: "key_down", control: "right" },
  ];
  const scenario = { events } as Fixture["cases"][number];

  const afterRepress = executeReplay(replayFor(scenario, 13), options);
  assert.equal(afterRepress.state.activePiece.x, 5);
  assert.equal(afterRepress.state.horizontal.rightHeld, true);
  assert.equal(afterRepress.state.horizontal.nextRepeatTick, 52);

  const beforeRepeat = executeReplay(replayFor(scenario, 52), options);
  assert.equal(beforeRepeat.state.activePiece.x, 5);

  const atRepeat = executeReplay(replayFor(scenario, 53), options);
  assert.equal(atRepeat.state.activePiece.x, 6);
  assert.equal(atRepeat.state.horizontal.nextRepeatTick, 60);
});


test("canonical replay distinguishes same-tick opposite-direction event ordering", () => {
  const releaseThenRepress: SimulationEvent[] = [
    { tick: 0, seq: 1, type: "key_down", control: "right" },
    { tick: 5, seq: 2, type: "key_down", control: "left" },
    { tick: 10, seq: 3, type: "key_up", control: "left" },
    { tick: 10, seq: 4, type: "key_down", control: "left" },
  ];
  const repressThenRelease: SimulationEvent[] = [
    { tick: 0, seq: 1, type: "key_down", control: "right" },
    { tick: 5, seq: 2, type: "key_down", control: "left" },
    { tick: 10, seq: 3, type: "key_down", control: "left" },
    { tick: 10, seq: 4, type: "key_up", control: "left" },
  ];

  const releaseFirst = executeReplay(
    replayFor({ events: releaseThenRepress } as Fixture["cases"][number], 11),
    options,
  );
  const repressFirst = executeReplay(
    replayFor({ events: repressThenRelease } as Fixture["cases"][number], 11),
    options,
  );

  assert.equal(releaseFirst.state.activePiece.x, 2);
  assert.equal(releaseFirst.state.horizontal.activeDirection, "left");
  assert.equal(releaseFirst.state.horizontal.leftHeld, true);
  assert.equal(releaseFirst.state.horizontal.rightHeld, true);
  assert.equal(releaseFirst.state.horizontal.nextRepeatTick, 50);

  assert.equal(repressFirst.state.activePiece.x, 3);
  assert.equal(repressFirst.state.horizontal.activeDirection, "right");
  assert.equal(repressFirst.state.horizontal.leftHeld, false);
  assert.equal(repressFirst.state.horizontal.rightHeld, true);
  assert.equal(repressFirst.state.horizontal.nextRepeatTick, 50);

  const releaseFirstAtRepeat = executeReplay(
    replayFor({ events: releaseThenRepress } as Fixture["cases"][number], 51),
    options,
  );
  const repressFirstAtRepeat = executeReplay(
    replayFor({ events: repressThenRelease } as Fixture["cases"][number], 51),
    options,
  );
  assert.equal(releaseFirstAtRepeat.state.activePiece.x, 1);
  assert.equal(repressFirstAtRepeat.state.activePiece.x, 4);
});



test("canonical replay preserves same-tick soft-drop event ordering", () => {
  const keyDownThenUp: SimulationEvent[] = [
    { tick: 0, seq: 1, type: "key_down", control: "soft_drop" },
    { tick: 0, seq: 2, type: "key_up", control: "soft_drop" },
  ];
  const keyUpThenDown: SimulationEvent[] = [
    { tick: 0, seq: 1, type: "key_up", control: "soft_drop" },
    { tick: 0, seq: 2, type: "key_down", control: "soft_drop" },
  ];

  const released = executeReplay(
    replayFor({ events: keyDownThenUp } as Fixture["cases"][number], 13),
    options,
  );
  assert.equal(released.state.activePiece.y, 17);
  assert.equal(released.state.dropTiming.softDropHeld, false);
  assert.equal(released.state.dropTiming.softDropNextTick, null);
  assert.equal(released.state.dropTiming.normalGravityElapsedTicks, 13);

  const heldBeforeFirstStep = executeReplay(
    replayFor({ events: keyUpThenDown } as Fixture["cases"][number], 12),
    options,
  );
  assert.equal(heldBeforeFirstStep.state.activePiece.y, 17);
  assert.equal(heldBeforeFirstStep.state.dropTiming.softDropHeld, true);
  assert.equal(heldBeforeFirstStep.state.dropTiming.softDropNextTick, 12);

  const afterFirstStep = executeReplay(
    replayFor({ events: keyUpThenDown } as Fixture["cases"][number], 13),
    options,
  );
  assert.equal(afterFirstStep.state.activePiece.y, 18);
  assert.equal(afterFirstStep.state.dropTiming.softDropHeld, true);
  assert.equal(afterFirstStep.state.dropTiming.softDropNextTick, 24);
});


test("canonical replay preserves same-tick HOLD and hard-drop ordering", () => {
  const holdThenDrop: SimulationEvent[] = [
    { tick: 0, seq: 0, type: "press", action: "hold" },
    { tick: 0, seq: 1, type: "press", action: "hard_drop" },
  ];
  const dropThenHold: SimulationEvent[] = [
    { tick: 0, seq: 0, type: "press", action: "hard_drop" },
    { tick: 0, seq: 1, type: "press", action: "hold" },
  ];

  const heldPieceDropped = executeReplay(
    replayFor({ events: holdThenDrop } as Fixture["cases"][number], 1),
    options,
  );
  assert.deepEqual(
    heldPieceDropped.finalBoard.flatMap((row, y) =>
      row.flatMap((value, x) => value === 1 ? [[x, y]] : [])
    ),
    [[4, 38], [5, 38], [4, 39], [5, 39]],
  );
  assert.equal(heldPieceDropped.state.heldPiece, "I");
  assert.equal(heldPieceDropped.state.piecesLocked, 1);
  assert.equal(heldPieceDropped.state.activePiece.type, "Z");

  const originalPieceDropped = executeReplay(
    replayFor({ events: dropThenHold } as Fixture["cases"][number], 1),
    options,
  );
  assert.deepEqual(
    originalPieceDropped.finalBoard.flatMap((row, y) =>
      row.flatMap((value, x) => value === 1 ? [[x, y]] : [])
    ),
    [[3, 39], [4, 39], [5, 39], [6, 39]],
  );
  assert.equal(originalPieceDropped.state.heldPiece, null);
  assert.equal(originalPieceDropped.state.piecesLocked, 1);
  assert.equal(originalPieceDropped.state.activePiece.type, "O");
});


test("canonical replay preserves same-tick rotation and hard-drop ordering", () => {
  const rotateThenDrop: SimulationEvent[] = [
    { tick: 0, seq: 0, type: "press", action: "rotate_clockwise" },
    { tick: 0, seq: 1, type: "press", action: "hard_drop" },
  ];
  const dropThenRotate: SimulationEvent[] = [
    { tick: 0, seq: 0, type: "press", action: "hard_drop" },
    { tick: 0, seq: 1, type: "press", action: "rotate_clockwise" },
  ];

  const rotatedPieceDropped = executeReplay(
    replayFor({ events: rotateThenDrop } as Fixture["cases"][number], 1),
    options,
  );
  assert.deepEqual(
    rotatedPieceDropped.finalBoard.flatMap((row, y) =>
      row.flatMap((value, x) => value === 1 ? [[x, y]] : [])
    ),
    [[5, 36], [5, 37], [5, 38], [5, 39]],
  );
  assert.equal(rotatedPieceDropped.state.piecesLocked, 1);
  assert.equal(rotatedPieceDropped.state.activePiece.type, "O");

  const originalPieceDropped = executeReplay(
    replayFor({ events: dropThenRotate } as Fixture["cases"][number], 1),
    options,
  );
  assert.deepEqual(
    originalPieceDropped.finalBoard.flatMap((row, y) =>
      row.flatMap((value, x) => value === 1 ? [[x, y]] : [])
    ),
    [[3, 39], [4, 39], [5, 39], [6, 39]],
  );
  assert.equal(originalPieceDropped.state.piecesLocked, 1);
  assert.equal(originalPieceDropped.state.activePiece.type, "O");
});

test("canonical replay resolves simultaneous opposite-direction presses by event order", () => {
  const rightThenLeft: SimulationEvent[] = [
    { tick: 0, seq: 1, type: "key_down", control: "right" },
    { tick: 0, seq: 2, type: "key_down", control: "left" },
  ];
  const leftThenRight: SimulationEvent[] = [
    { tick: 0, seq: 1, type: "key_down", control: "left" },
    { tick: 0, seq: 2, type: "key_down", control: "right" },
  ];

  const rightLast = executeReplay(
    replayFor({ events: rightThenLeft } as Fixture["cases"][number], 1),
    options,
  );
  const leftLast = executeReplay(
    replayFor({ events: leftThenRight } as Fixture["cases"][number], 1),
    options,
  );

  // Each fresh key-down moves immediately; the last pressed direction wins.
  assert.equal(rightLast.state.activePiece.x, 3);
  assert.equal(rightLast.state.horizontal.activeDirection, "left");
  assert.equal(rightLast.state.horizontal.leftHeld, true);
  assert.equal(rightLast.state.horizontal.rightHeld, true);
  assert.equal(rightLast.state.horizontal.nextRepeatTick, 40);

  assert.equal(leftLast.state.activePiece.x, 3);
  assert.equal(leftLast.state.horizontal.activeDirection, "right");
  assert.equal(leftLast.state.horizontal.leftHeld, true);
  assert.equal(leftLast.state.horizontal.rightHeld, true);
  assert.equal(leftLast.state.horizontal.nextRepeatTick, 40);

  const rightLastRepeat = executeReplay(
    replayFor({ events: rightThenLeft } as Fixture["cases"][number], 41),
    options,
  );
  const leftLastRepeat = executeReplay(
    replayFor({ events: leftThenRight } as Fixture["cases"][number], 41),
    options,
  );
  assert.equal(rightLastRepeat.state.activePiece.x, 2);
  assert.equal(leftLastRepeat.state.activePiece.x, 4);
});
