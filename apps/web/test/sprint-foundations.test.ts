import assert from "node:assert/strict";
import test from "node:test";

import {
  DEFAULT_SPRINT_FOUNDATIONS_PROGRESS,
  parseSprintFoundationsProgress,
  recordVerifiedSprint,
  serializeSprintFoundationsProgress,
} from "../src/sprint-foundations.ts";

test("defaults safely when the local lesson baseline is absent or malformed", () => {
  assert.deepEqual(parseSprintFoundationsProgress(null), DEFAULT_SPRINT_FOUNDATIONS_PROGRESS);
  assert.deepEqual(parseSprintFoundationsProgress("not-json"), DEFAULT_SPRINT_FOUNDATIONS_PROGRESS);
  assert.deepEqual(parseSprintFoundationsProgress("null"), DEFAULT_SPRINT_FOUNDATIONS_PROGRESS);
});

test("the first verified 40-line clear establishes a fixed baseline", () => {
  const result = recordVerifiedSprint(DEFAULT_SPRINT_FOUNDATIONS_PROGRESS, {
    status: "complete",
    elapsedTicks: 24_000,
    linesCleared: 40,
    piecesLocked: 65,
  }, 1_800_000_000_000);

  assert.equal(result.comparison, "baseline");
  assert.equal(result.differenceTicks, null);
  assert.deepEqual(result.progress, {
    baseline: { elapsedTicks: 24_000, piecesLocked: 65, recordedAt: 1_800_000_000_000 },
    completedAttempts: 1,
  });
});

test("later verified clears compare time to the original baseline without replacing it", () => {
  const baseline = recordVerifiedSprint(DEFAULT_SPRINT_FOUNDATIONS_PROGRESS, {
    status: "complete", elapsedTicks: 24_000, linesCleared: 40, piecesLocked: 65,
  }, 100).progress;

  const faster = recordVerifiedSprint(baseline, {
    status: "complete", elapsedTicks: 21_600, linesCleared: 40, piecesLocked: 68,
  }, 200);
  assert.equal(faster.comparison, "faster");
  assert.equal(faster.differenceTicks, 2_400);
  assert.deepEqual(faster.progress.baseline, baseline.baseline);
  assert.equal(faster.progress.completedAttempts, 2);

  const slower = recordVerifiedSprint(faster.progress, {
    status: "complete", elapsedTicks: 25_000, linesCleared: 40, piecesLocked: 62,
  }, 300);
  assert.equal(slower.comparison, "slower");
  assert.equal(slower.differenceTicks, -1_000);
  assert.deepEqual(slower.progress.baseline, baseline.baseline);

  const matched = recordVerifiedSprint(slower.progress, {
    status: "complete", elapsedTicks: 24_000, linesCleared: 40, piecesLocked: 65,
  }, 400);
  assert.equal(matched.comparison, "matched");
  assert.equal(matched.differenceTicks, 0);
});

test("failed and partial runs cannot establish or replace a baseline", () => {
  const failed = recordVerifiedSprint(DEFAULT_SPRINT_FOUNDATIONS_PROGRESS, {
    status: "failed", elapsedTicks: 12_000, linesCleared: 19, piecesLocked: 30,
  }, 100);
  assert.equal(failed.comparison, "not-a-clear");
  assert.deepEqual(failed.progress, DEFAULT_SPRINT_FOUNDATIONS_PROGRESS);

  const baseline = recordVerifiedSprint(DEFAULT_SPRINT_FOUNDATIONS_PROGRESS, {
    status: "complete", elapsedTicks: 24_000, linesCleared: 40, piecesLocked: 65,
  }, 100).progress;
  const partial = recordVerifiedSprint(baseline, {
    status: "complete", elapsedTicks: 20_000, linesCleared: 39, piecesLocked: 60,
  }, 200);
  assert.equal(partial.comparison, "not-a-clear");
  assert.deepEqual(partial.progress, baseline);
});

test("round-trips a baseline and rejects malformed stored baseline data", () => {
  const baseline = recordVerifiedSprint(DEFAULT_SPRINT_FOUNDATIONS_PROGRESS, {
    status: "complete", elapsedTicks: 24_000, linesCleared: 40, piecesLocked: 65,
  }, 100).progress;
  assert.deepEqual(parseSprintFoundationsProgress(serializeSprintFoundationsProgress(baseline)), baseline);
  assert.deepEqual(parseSprintFoundationsProgress(JSON.stringify({
    baseline: { elapsedTicks: -1, piecesLocked: 65, recordedAt: 100 },
    completedAttempts: 9,
  })), DEFAULT_SPRINT_FOUNDATIONS_PROGRESS);
});
