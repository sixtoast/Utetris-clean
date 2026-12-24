import assert from "node:assert/strict";
import test from "node:test";
import {
  parseDownstackPracticeProgress,
  recordDownstackPracticeAttempt,
  serializeDownstackPracticeProgress,
  summariseDownstackPracticeAttempts,
} from "../src/downstack-practice-progress.ts";

const keyA = JSON.stringify({ board: "A", queue: ["T", "I"], garbage: "holes-a", build: "sim-a", placements: 2 });
const keyB = JSON.stringify({ board: "B", queue: ["T", "I"], garbage: "holes-b", build: "sim-a", placements: 2 });

test("records bounded attempts and round-trips only valid local history", () => {
  let progress = parseDownstackPracticeProgress(null);
  for (let index = 0; index < 45; index += 1) {
    progress = recordDownstackPracticeAttempt(progress, {
      scenarioKey: keyA,
      outcome: "passed",
      elapsedTicks: index,
      piecesLocked: 1,
      garbageRowsCleared: 1,
      finishedAt: 100 + index,
    });
  }
  assert.equal(progress.attempts.length, 40);
  assert.equal(progress.attempts[0].elapsedTicks, 44);
  assert.deepEqual(parseDownstackPracticeProgress(serializeDownstackPracticeProgress(progress)), progress);

  const malformed = parseDownstackPracticeProgress(JSON.stringify({ attempts: [
    { scenarioKey: keyA, outcome: "passed", elapsedTicks: -1, piecesLocked: 1, garbageRowsCleared: 1, finishedAt: 1 },
    { scenarioKey: "", outcome: "failed" },
    { scenarioKey: "x".repeat(16_385), outcome: "failed" },
    null,
  ] }));
  assert.equal(malformed.attempts.length, 1);
  assert.equal(malformed.attempts[0].elapsedTicks, 0);
  assert.deepEqual(parseDownstackPracticeProgress("{"), { attempts: [] });
});

test("compares only the exact replay-derived position and placement window", () => {
  let progress = parseDownstackPracticeProgress(null);
  const add = (scenarioKey: string, outcome: "passed" | "failed" | "abandoned" | "unverified", finishedAt: number) => {
    progress = recordDownstackPracticeAttempt(progress, {
      scenarioKey, outcome, elapsedTicks: 50, piecesLocked: 1, garbageRowsCleared: outcome === "passed" ? 1 : 0, finishedAt,
    });
  };
  add(keyA, "failed", 100);
  add(keyB, "failed", 99);
  add(keyA, "abandoned", 98);
  add(keyA, "unverified", 97);
  add(keyA, "passed", 96);
  add(keyA, "failed", 95);
  add(keyA, "failed", 94);

  assert.deepEqual(summariseDownstackPracticeAttempts(progress, keyA), {
    totalAttempts: 6,
    completedAttempts: 3,
    passes: 1,
    failures: 2,
    abandoned: 1,
    unverified: 1,
    recentCompleted: 3,
    recentPasses: 1,
    recentFailures: 2,
    recommendation: "repeat-position",
  });
  assert.equal(summariseDownstackPracticeAttempts(progress, keyB).totalAttempts, 1);
});

test("does not recommend repeating with fewer than three completed attempts", () => {
  let progress = parseDownstackPracticeProgress(null);
  for (const outcome of ["failed", "abandoned", "unverified"] as const) {
    progress = recordDownstackPracticeAttempt(progress, {
      scenarioKey: keyA, outcome, elapsedTicks: 1, piecesLocked: 0, garbageRowsCleared: 0, finishedAt: 1,
    });
  }
  assert.equal(summariseDownstackPracticeAttempts(progress, keyA).recommendation, "insufficient-evidence");
});

test("does not recommend repeating when at most one of the latest three comparable attempts failed", () => {
  let progress = parseDownstackPracticeProgress(null);
  for (const [outcome, finishedAt] of [["passed", 3], ["failed", 2], ["passed", 1]] as const) {
    progress = recordDownstackPracticeAttempt(progress, {
      scenarioKey: keyA, outcome, elapsedTicks: 1, piecesLocked: 1,
      garbageRowsCleared: outcome === "passed" ? 1 : 0, finishedAt,
    });
  }
  assert.equal(summariseDownstackPracticeAttempts(progress, keyA).recommendation, "no-repeat-suggested");
});
