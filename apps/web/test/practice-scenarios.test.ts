import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createSimulation } from "../../../packages/sim-core/src/simulation.ts";
import { getPracticeScenario } from "../src/practice-scenarios.ts";

describe("repeatable practice scenarios", () => {
  it("recreates the same starting simulation for each versioned exercise", () => {
    for (const exercise of ["hold-swap", "rotation-placement"] as const) {
      const scenario = getPracticeScenario(exercise);
      assert.equal(scenario.version, 1);
      assert.equal(scenario.exercise, exercise);
      assert.deepEqual(createSimulation(scenario.seed), createSimulation(scenario.seed));
      assert.equal(createSimulation(scenario.seed).activePiece.type, exercise === "hold-swap" ? "J" : "L");
    }
  });

  it("keeps exercise scenario identities and seeds distinct", () => {
    const hold = getPracticeScenario("hold-swap");
    const rotation = getPracticeScenario("rotation-placement");
    assert.notEqual(hold.id, rotation.id);
    assert.deepEqual(hold.seed, ["12345678", "9abcdef0", "0badc0de", "c001d00d"]);
    assert.deepEqual(rotation.seed, ["0badc0de", "c001d00d", "12345678", "9abcdef0"]);
  });
});
