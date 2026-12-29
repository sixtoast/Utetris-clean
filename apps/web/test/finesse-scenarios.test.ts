import assert from "node:assert/strict";
import test from "node:test";

import { pieceCells } from "../../../packages/sim-core/src/pieces.ts";
import { advanceSimulationTickWithTransitions } from "../../../packages/sim-core/src/simulation.ts";
import {
  createFinesseChallenge,
  finesseCellKey,
  finesseCellsMatch,
} from "../src/finesse-scenarios.ts";

test("open-field finesse reference locks the exact four-cell target through the canonical simulation", () => {
  const challenge = createFinesseChallenge();
  let state = challenge.initialState;
  let lockedCells: ReturnType<typeof pieceCells> | null = null;

  for (let tick = 0; tick <= 2; tick += 1) {
    const events = challenge.referenceEvents.filter((event) => event.tick === tick);
    const transition = advanceSimulationTickWithTransitions(state, events);
    state = transition.state;
    if (transition.lockTransition) lockedCells = pieceCells(transition.lockTransition.piece);
  }

  assert.ok(lockedCells, "reference route should produce a confirmed lock");
  assert.equal(lockedCells.length, 4);
  assert.equal(finesseCellKey(lockedCells), finesseCellKey(challenge.targetCells));
  assert.equal(finesseCellsMatch(lockedCells, challenge.targetCells), true);
  assert.equal(challenge.targetPose.type, "T");
  assert.equal(challenge.targetPose.orientation, 1);
});

test("finesse target generation is deterministic and rejects a one-cell near miss", () => {
  const first = createFinesseChallenge();
  const second = createFinesseChallenge();

  assert.equal(first.version, "open-field-t-v1");
  assert.equal(finesseCellKey(first.targetCells), finesseCellKey(second.targetCells));
  assert.deepEqual(first.targetPose, second.targetPose);
  assert.equal(finesseCellsMatch(first.targetCells, first.targetCells.slice(1)), false);

  const nearMiss = first.targetCells.map((cell, index) =>
    index === 0 ? { x: cell.x + 1, y: cell.y } : cell,
  );
  assert.equal(finesseCellsMatch(nearMiss, first.targetCells), false);
});


test("mirrored open-field finesse reference teaches counter-clockwise rotation and leftward movement", () => {
  const challenge = createFinesseChallenge("open-field-t-mirror-v1");
  let state = challenge.initialState;
  let lockedCells: ReturnType<typeof pieceCells> | null = null;

  for (let tick = 0; tick <= 2; tick += 1) {
    const events = challenge.referenceEvents.filter((event) => event.tick === tick);
    const transition = advanceSimulationTickWithTransitions(state, events);
    state = transition.state;
    if (transition.lockTransition) lockedCells = pieceCells(transition.lockTransition.piece);
  }

  assert.ok(lockedCells, "mirrored reference route should produce a confirmed lock");
  assert.equal(lockedCells.length, 4);
  assert.equal(finesseCellsMatch(lockedCells, challenge.targetCells), true);
  assert.equal(challenge.version, "open-field-t-mirror-v1");
  assert.equal(challenge.targetPose.type, "T");
  assert.equal(challenge.targetPose.orientation, 3);
  assert.deepEqual(challenge.referenceActions, [
    "Rotate counter-clockwise",
    "Move left once",
    "Hard drop",
  ]);
});
