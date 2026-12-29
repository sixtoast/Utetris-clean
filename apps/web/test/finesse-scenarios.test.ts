import assert from "node:assert/strict";
import test from "node:test";

import { pieceCells } from "../../../packages/sim-core/src/pieces.ts";
import { advanceSimulationTickWithTransitions } from "../../../packages/sim-core/src/simulation.ts";
import {
  createFinesseChallenge,
  FINESSE_CHALLENGE_VERSIONS,
  finesseCellKey,
  finesseCellsMatch,
} from "../src/finesse-scenarios.ts";

function executeReference(version: (typeof FINESSE_CHALLENGE_VERSIONS)[number]) {
  const challenge = createFinesseChallenge(version);
  let state = challenge.initialState;
  let lockedCells: ReturnType<typeof pieceCells> | null = null;

  for (let tick = 0; tick <= 2; tick += 1) {
    const events = challenge.referenceEvents.filter((event) => event.tick === tick);
    const transition = advanceSimulationTickWithTransitions(state, events);
    state = transition.state;
    if (transition.lockTransition) lockedCells = pieceCells(transition.lockTransition.piece);
  }

  assert.ok(lockedCells, `${version} reference route should produce a confirmed lock`);
  assert.equal(lockedCells.length, 4);
  assert.equal(finesseCellsMatch(lockedCells, challenge.targetCells), true);
  return challenge;
}

test("all seven tetrominoes have deterministic open-field reference placements", () => {
  const pieces = new Set<string>();
  for (const version of FINESSE_CHALLENGE_VERSIONS) {
    const first = executeReference(version);
    const second = createFinesseChallenge(version);
    assert.equal(finesseCellKey(first.targetCells), finesseCellKey(second.targetCells));
    assert.deepEqual(first.targetPose, second.targetPose);
    pieces.add(first.targetPose.type);
  }
  assert.deepEqual([...pieces].sort(), ["I", "J", "L", "O", "S", "T", "Z"]);
});

test("finesse target matching rejects missing cells and one-cell near misses", () => {
  const challenge = createFinesseChallenge();
  assert.equal(finesseCellsMatch(challenge.targetCells, challenge.targetCells.slice(1)), false);
  const nearMiss = challenge.targetCells.map((cell, index) =>
    index === 0 ? { x: cell.x + 1, y: cell.y } : cell,
  );
  assert.equal(finesseCellsMatch(nearMiss, challenge.targetCells), false);
});

test("T-piece mirror teaches the opposite rotation and movement directions", () => {
  const challenge = createFinesseChallenge("open-field-t-mirror-v1");
  assert.equal(challenge.targetPose.type, "T");
  assert.equal(challenge.targetPose.orientation, 3);
  assert.deepEqual(challenge.referenceActions, [
    "Rotate counter-clockwise",
    "Move left once",
    "Hard drop",
  ]);
});

test("O-piece lesson deliberately avoids a redundant rotation input", () => {
  const challenge = executeReference("open-field-o-v1");
  assert.equal(challenge.targetPose.type, "O");
  assert.equal(challenge.targetPose.orientation, 0);
  assert.deepEqual(challenge.referenceActions, ["Move right once", "Hard drop"]);
});
