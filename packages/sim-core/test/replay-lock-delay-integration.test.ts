import assert from "node:assert/strict";
import test from "node:test";

import { executeReplay, REPLAY_SCHEMA_VERSION, type ReplayRecord } from "../src/replay.ts";
import type { SimulationEvent } from "../src/simulation.ts";

const buildId = "utetris-sim-test-build";
const options = { simulationBuildId: buildId, maxDurationTicks: 600 };
const seed = ["12345678", "9abcdef0", "0badf00d", "c001d00d"] as const;

function replay(durationTicks: number, events: SimulationEvent[]): ReplayRecord {
  return {
    replay_schema_version: REPLAY_SCHEMA_VERSION,
    ruleset_id: "utetris.sprint40",
    ruleset_version: "0.1.0",
    randomiser_version: "xoshiro128ss-fy-v1",
    seed,
    simulation_build_id: buildId,
    duration_ticks: durationTicks,
    events,
    expected_result: null,
  };
}

const softDropToFloor: SimulationEvent[] = [
  { tick: 0, seq: 0, type: "key_down", control: "soft_drop" },
];

test("canonical replay locks exactly 120 ticks after first floor contact", () => {
  // Seed A starts with I. Soft drop advances it from spawn y=17 to floor y=38
  // on tick 252; the contact tick starts the lock timer at zero.
  const atContact = executeReplay(replay(253, softDropToFloor), options);
  assert.deepEqual(
    { type: atContact.state.activePiece.type, x: atContact.state.activePiece.x, y: atContact.state.activePiece.y },
    { type: "I", x: 3, y: 38 },
  );
  assert.equal(atContact.state.lockDelay.grounded, true);
  assert.equal(atContact.state.lockDelay.elapsedGroundedTicks, 0);

  const oneTickBeforeExpiry = executeReplay(replay(372, softDropToFloor), options);
  assert.equal(oneTickBeforeExpiry.state.piecesLocked, 0);
  assert.equal(oneTickBeforeExpiry.state.lockDelay.elapsedGroundedTicks, 119);
  assert.equal(oneTickBeforeExpiry.state.status, "active");

  const atExpiry = executeReplay(replay(373, softDropToFloor), options);
  assert.equal(atExpiry.state.piecesLocked, 1);
  assert.deepEqual(
    atExpiry.finalBoard.flatMap((row, y) =>
      row.flatMap((value, x) => value === 1 ? [[x, y]] : [])
    ),
    [[3, 39], [4, 39], [5, 39], [6, 39]],
  );
  assert.equal(atExpiry.state.elapsedTicks, 373);
});

test("canonical replay allows fifteen grounded resets and the sixteenth action cannot defer lock", () => {
  const events = [...softDropToFloor];
  let seq = 1;

  // Each key-down moves immediately; the following key-up clears the held
  // direction. Alternating directions keeps the floor-supported I in bounds.
  for (let reset = 0; reset < 15; reset += 1) {
    const tick = 372 + reset * 2;
    const direction = reset % 2 === 0 ? "right" : "left";
    events.push({ tick, seq: seq++, type: "key_down", control: direction });
    events.push({ tick: tick + 1, seq: seq++, type: "key_up", control: direction });
  }

  // The fifteenth reset is on tick 400. After 119 subsequent grounded ticks,
  // a successful grounded SRS rotation is attempted on tick 520 and must not reset.
  const beforeSixteenthAction = executeReplay(replay(520, events), options);
  assert.equal(beforeSixteenthAction.state.activePiece.type, "I");
  assert.equal(beforeSixteenthAction.state.activePiece.x, 4);
  assert.equal(beforeSixteenthAction.state.lockDelay.grounded, true);
  assert.equal(beforeSixteenthAction.state.lockDelay.elapsedGroundedTicks, 119);
  assert.equal(beforeSixteenthAction.state.lockDelay.resetsUsed, 15);
  assert.equal(beforeSixteenthAction.state.piecesLocked, 0);

  events.push({ tick: 520, seq: seq++, type: "press", action: "rotate_clockwise" });
  const afterSixteenthAction = executeReplay(replay(521, events), options);
  assert.equal(afterSixteenthAction.state.piecesLocked, 1);
  assert.deepEqual(
    afterSixteenthAction.finalBoard.flatMap((row, y) =>
      row.flatMap((value, x) => value === 1 ? [[x, y]] : [])
    ),
    [[7, 36], [7, 37], [7, 38], [7, 39]],
  );
  assert.equal(afterSixteenthAction.state.elapsedTicks, 521);
});


test("canonical replay suspends lock timing off a ledge and starts a fresh interval on re-ground", () => {
  // Seed A's first bag is I,O,... . The I is hard-dropped to create a
  // four-cell ledge. The O lands on it, moves right until it loses support,
  // remains airborne for 17 processed ticks, then soft-drops onto the floor.
  const events: SimulationEvent[] = [
    { tick: 0, seq: 0, type: "press", action: "hard_drop" },
    { tick: 1, seq: 1, type: "key_down", control: "soft_drop" },
    { tick: 230, seq: 2, type: "key_up", control: "soft_drop" },
    { tick: 230, seq: 3, type: "key_down", control: "right" },
    { tick: 231, seq: 4, type: "key_up", control: "right" },
    { tick: 232, seq: 5, type: "key_down", control: "right" },
    { tick: 233, seq: 6, type: "key_up", control: "right" },
    { tick: 234, seq: 7, type: "key_down", control: "right" },
    { tick: 235, seq: 8, type: "key_up", control: "right" },
    { tick: 251, seq: 9, type: "key_down", control: "soft_drop" },
    { tick: 264, seq: 10, type: "key_up", control: "soft_drop" },
  ];

  const atDuration = (durationTicks: number) =>
    replay(durationTicks, events.filter((event) => event.tick < durationTicks));

  const airborne = executeReplay(atDuration(251), options);
  assert.deepEqual(
    { type: airborne.state.activePiece.type, x: airborne.state.activePiece.x, y: airborne.state.activePiece.y },
    { type: "O", x: 7, y: 37 },
  );
  assert.equal(airborne.state.lockDelay.grounded, false);
  assert.equal(airborne.state.lockDelay.elapsedGroundedTicks, null);
  assert.equal(airborne.state.lockDelay.resetsUsed, 2);

  const firstRegroundTick = executeReplay(atDuration(264), options);
  assert.deepEqual(
    { type: firstRegroundTick.state.activePiece.type, x: firstRegroundTick.state.activePiece.x, y: firstRegroundTick.state.activePiece.y },
    { type: "O", x: 7, y: 38 },
  );
  assert.equal(firstRegroundTick.state.lockDelay.grounded, true);
  assert.equal(firstRegroundTick.state.lockDelay.elapsedGroundedTicks, 0);
  assert.equal(firstRegroundTick.state.lockDelay.resetsUsed, 2);

  const oneTickBeforeExpiry = executeReplay(atDuration(383), options);
  assert.equal(oneTickBeforeExpiry.state.piecesLocked, 1);
  assert.equal(oneTickBeforeExpiry.state.lockDelay.elapsedGroundedTicks, 119);
  assert.equal(oneTickBeforeExpiry.state.status, "active");

  const atExpiry = executeReplay(atDuration(384), options);
  assert.equal(atExpiry.state.piecesLocked, 2);
  assert.equal(atExpiry.state.status, "active");
  assert.deepEqual(
    atExpiry.finalBoard.flatMap((row, y) =>
      row.flatMap((value, x) => value === 1 ? [[x, y]] : [])
    ),
    [
      [7, 38], [8, 38],
      [3, 39], [4, 39], [5, 39], [6, 39], [7, 39], [8, 39],
    ],
  );
});


test("canonical replay resets grounded lock timing after an I-piece floor-kick rotation", () => {
  // Seed A's I reaches the floor on tick 252 after 21 soft-drop steps.
  // Releasing soft drop before rotating isolates the grounded SRS action:
  // the 0>R floor kick moves the vertical I to origin (4,36), still grounded.
  const events: SimulationEvent[] = [
    ...softDropToFloor,
    { tick: 277, seq: 1, type: "key_up", control: "soft_drop" },
    { tick: 277, seq: 2, type: "press", action: "rotate_clockwise" },
  ];

  const atFloorContact = executeReplay(replay(277, softDropToFloor), options);
  assert.deepEqual(
    {
      type: atFloorContact.state.activePiece.type,
      orientation: atFloorContact.state.activePiece.orientation,
      x: atFloorContact.state.activePiece.x,
      y: atFloorContact.state.activePiece.y,
    },
    { type: "I", orientation: 0, x: 3, y: 38 },
  );
  assert.equal(atFloorContact.state.lockDelay.grounded, true);
  assert.equal(atFloorContact.state.lockDelay.elapsedGroundedTicks, 24);
  assert.equal(atFloorContact.state.lockDelay.resetsUsed, 0);

  const afterRotation = executeReplay(replay(278, events), options);
  assert.deepEqual(
    {
      type: afterRotation.state.activePiece.type,
      orientation: afterRotation.state.activePiece.orientation,
      x: afterRotation.state.activePiece.x,
      y: afterRotation.state.activePiece.y,
    },
    { type: "I", orientation: 1, x: 4, y: 36 },
  );
  assert.equal(afterRotation.state.lockDelay.grounded, true);
  assert.equal(afterRotation.state.lockDelay.elapsedGroundedTicks, 0);
  assert.equal(afterRotation.state.lockDelay.resetsUsed, 1);

  const oneTickBeforeExpiry = executeReplay(replay(397, events), options);
  assert.equal(oneTickBeforeExpiry.state.status, "active");
  assert.equal(oneTickBeforeExpiry.state.piecesLocked, 0);
  assert.equal(oneTickBeforeExpiry.state.lockDelay.elapsedGroundedTicks, 119);
  assert.equal(oneTickBeforeExpiry.state.lockDelay.resetsUsed, 1);

  const atExpiry = executeReplay(replay(398, events), options);
  assert.equal(atExpiry.state.piecesLocked, 1);
  assert.equal(atExpiry.state.elapsedTicks, 398);
  assert.deepEqual(
    atExpiry.finalBoard.flatMap((row, y) =>
      row.flatMap((value, x) => value === 1 ? [[x, y]] : [])
    ),
    [[6, 36], [6, 37], [6, 38], [6, 39]],
  );
});


test("canonical replay locks at expiry when a grounded movement attempt is blocked", () => {
  // Move the horizontal I to the left wall while it is falling. It reaches
  // the floor on tick 252, then a left movement at elapsed tick 119 fails.
  const events: SimulationEvent[] = [
    { tick: 0, seq: 0, type: "key_down", control: "soft_drop" },
    { tick: 0, seq: 1, type: "key_down", control: "left" },
    { tick: 1, seq: 2, type: "key_up", control: "left" },
    { tick: 2, seq: 3, type: "key_down", control: "left" },
    { tick: 3, seq: 4, type: "key_up", control: "left" },
    { tick: 4, seq: 5, type: "key_down", control: "left" },
    { tick: 5, seq: 6, type: "key_up", control: "left" },
    { tick: 372, seq: 7, type: "key_down", control: "left" },
  ];

  const beforeBlockedAttempt = executeReplay(replay(372, events.slice(0, 7)), options);
  assert.deepEqual(
    { type: beforeBlockedAttempt.state.activePiece.type, x: beforeBlockedAttempt.state.activePiece.x, y: beforeBlockedAttempt.state.activePiece.y },
    { type: "I", x: 0, y: 38 },
  );
  assert.equal(beforeBlockedAttempt.state.lockDelay.grounded, true);
  assert.equal(beforeBlockedAttempt.state.lockDelay.elapsedGroundedTicks, 119);
  assert.equal(beforeBlockedAttempt.state.lockDelay.resetsUsed, 0);
  assert.equal(beforeBlockedAttempt.state.piecesLocked, 0);

  const afterBlockedAttempt = executeReplay(replay(373, events), options);
  assert.equal(afterBlockedAttempt.state.piecesLocked, 1);
  assert.equal(afterBlockedAttempt.state.status, "active");
  assert.equal(afterBlockedAttempt.state.elapsedTicks, 373);
  assert.deepEqual(
    afterBlockedAttempt.finalBoard.flatMap((row, y) =>
      row.flatMap((value, x) => value === 1 ? [[x, y]] : [])
    ),
    [[0, 39], [1, 39], [2, 39], [3, 39]],
  );
});
