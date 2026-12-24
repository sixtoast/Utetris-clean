import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import {
  DEFAULT_SPRINT_FOUNDATIONS_PROGRESS,
  parseSprintFoundationsProgress,
  serializeSprintFoundationsProgress,
} from "../src/sprint-foundations.ts";
import { verifySprintFoundationsReplay } from "../src/sprint-foundations-verification.ts";
import type { ReplayRecord } from "../../../packages/sim-core/src/replay.ts";
import type { SimulationEvent } from "../../../packages/sim-core/src/simulation.ts";
import type { SeedWordsHex } from "../../../packages/sim-core/src/randomiser.ts";

function goldenReplay(): ReplayRecord {
  const fixture = JSON.parse(readFileSync(
    new URL("../../../docs/fixtures/replay-40line-sprint40-v0.1.json", import.meta.url),
    "utf8",
  )) as {
    ruleset_id: ReplayRecord["ruleset_id"];
    ruleset_version: ReplayRecord["ruleset_version"];
    randomiser_version: ReplayRecord["randomiser_version"];
    seed_words_hex: SeedWordsHex;
    duration_ticks: number;
    canonical_actions_by_tick: string[];
    expected_result: NonNullable<ReplayRecord["expected_result"]>;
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
        throw new Error("Unknown compact golden replay action: " + action);
      }
    }
    events.push({ tick, seq: sequence++, type: "press", action: "hard_drop" });
  }

  return {
    replay_schema_version: "utetris.replay@0.1",
    ruleset_id: fixture.ruleset_id,
    ruleset_version: fixture.ruleset_version,
    randomiser_version: fixture.randomiser_version,
    seed: fixture.seed_words_hex,
    simulation_build_id: "sprint-foundations-verification-test",
    duration_ticks: fixture.duration_ticks,
    events,
    expected_result: fixture.expected_result,
  };
}

const options = {
  simulationBuildId: "sprint-foundations-verification-test",
  maxDurationTicks: 100,
};

test("verified complete golden Sprint replay establishes the lesson baseline", () => {
  const replay = goldenReplay();
  const result = verifySprintFoundationsReplay(
    DEFAULT_SPRINT_FOUNDATIONS_PROGRESS,
    replay,
    options,
    1_800_000_000_000,
  );

  assert.equal(result.verifiedFinal.result?.status, "complete");
  assert.equal(result.verifiedFinal.result?.linesCleared, 40);
  assert.equal(result.verifiedFinal.result?.elapsedTicks, 100);
  assert.equal(result.analytics.linesCleared, 40);
  assert.equal(result.analytics.piecesLocked, 100);
  assert.equal(result.record.comparison, "baseline");
  assert.deepEqual(result.record.progress, {
    baseline: {
      elapsedTicks: 100,
      piecesLocked: 100,
      recordedAt: 1_800_000_000_000,
    },
    completedAttempts: 1,
  });

  const restored = parseSprintFoundationsProgress(
    serializeSprintFoundationsProgress(result.record.progress),
  );
  assert.deepEqual(restored, result.record.progress);
});

test("a replay whose independently expected result does not match cannot create a baseline", () => {
  const replay = goldenReplay();
  replay.expected_result = {
    ...replay.expected_result!,
    lines_cleared: 39,
  };

  assert.throws(
    () => verifySprintFoundationsReplay(
      DEFAULT_SPRINT_FOUNDATIONS_PROGRESS,
      replay,
      options,
      1_800_000_000_000,
    ),
    /does not match expected_result/,
  );
  assert.deepEqual(
    DEFAULT_SPRINT_FOUNDATIONS_PROGRESS,
    { baseline: null, completedAttempts: 0 },
  );
});

test("a replay that has not reached a terminal result cannot create a baseline", () => {
  const replay: ReplayRecord = {
    replay_schema_version: "utetris.replay@0.1",
    ruleset_id: "utetris.sprint40",
    ruleset_version: "0.1.0",
    randomiser_version: "xoshiro128ss-fy-v1",
    seed: ["12345678", "9abcdef0", "0badc0de", "c001d00d"],
    simulation_build_id: options.simulationBuildId,
    duration_ticks: 1,
    events: [],
    expected_result: null,
  };

  assert.throws(
    () => verifySprintFoundationsReplay(
      DEFAULT_SPRINT_FOUNDATIONS_PROGRESS,
      replay,
      options,
      1_800_000_000_000,
    ),
    /did not reach a verified terminal result/,
  );
});
