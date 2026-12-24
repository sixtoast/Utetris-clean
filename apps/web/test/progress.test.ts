import assert from "node:assert/strict";
import test from "node:test";

import {
  DEFAULT_LOCAL_PROGRESS,
  parseLocalProgress,
  recordLocalRun,
  serializeLocalProgress,
  startLocalRun,
  summariseRecentRuns,
} from "../src/progress.ts";

test("defaults safely when local progress is absent or malformed", () => {
  assert.deepEqual(parseLocalProgress(null), DEFAULT_LOCAL_PROGRESS);
  assert.deepEqual(parseLocalProgress("not-json"), DEFAULT_LOCAL_PROGRESS);
  assert.deepEqual(parseLocalProgress("null"), DEFAULT_LOCAL_PROGRESS);
});

test("tracks starts, completions, lines, pieces and recent results", () => {
  const started = startLocalRun(parseLocalProgress(null));
  const complete = recordLocalRun(started, {
    status: "complete",
    elapsedTicks: 24_000,
    linesCleared: 40,
    piecesLocked: 65,
  }, 1_800_000_000_000);

  assert.equal(complete.runsStarted, 1);
  assert.equal(complete.runsCompleted, 1);
  assert.equal(complete.totalLinesCleared, 40);
  assert.equal(complete.totalPiecesPlaced, 65);
  assert.deepEqual(complete.recentRuns[0], {
    status: "complete",
    elapsedTicks: 24_000,
    linesCleared: 40,
    piecesLocked: 65,
    finishedAt: 1_800_000_000_000,
  });
});

test("failed runs count towards starts and totals but not completions", () => {
  const started = startLocalRun(parseLocalProgress(null));
  const failed = recordLocalRun(started, {
    status: "failed",
    elapsedTicks: 12_000,
    linesCleared: 17,
    piecesLocked: 28,
  }, 1_800_000_000_100);

  assert.equal(failed.runsStarted, 1);
  assert.equal(failed.runsCompleted, 0);
  assert.equal(failed.totalLinesCleared, 17);
  assert.equal(failed.totalPiecesPlaced, 28);
  assert.equal(failed.recentRuns[0].status, "failed");
});

test("keeps only ten recent runs and validates restored history", () => {
  let progress = parseLocalProgress(null);
  for (let i = 0; i < 12; i += 1) {
    progress = startLocalRun(progress);
    progress = recordLocalRun(progress, {
      status: i % 2 === 0 ? "complete" : "failed",
      elapsedTicks: 1000 + i,
      linesCleared: i % 2 === 0 ? 40 : i,
      piecesLocked: i + 1,
    }, 1_800_000_000_000 + i);
  }
  assert.equal(progress.recentRuns.length, 10);
  assert.equal(progress.recentRuns[0].finishedAt, 1_800_000_000_011);

  const restored = parseLocalProgress(serializeLocalProgress(progress));
  assert.deepEqual(restored, progress);
  assert.equal(restored.runsStarted, 12);
  assert.equal(restored.runsCompleted, 6);
});

test("drops malformed run records and clamps inconsistent counters", () => {
  const restored = parseLocalProgress(JSON.stringify({
    runsStarted: 2,
    runsCompleted: 9,
    totalLinesCleared: -4,
    totalPiecesPlaced: 7,
    recentRuns: [
      { status: "complete", elapsedTicks: 100, linesCleared: 40, piecesLocked: 4, finishedAt: 1 },
      { status: "unknown", elapsedTicks: 100, linesCleared: 1, piecesLocked: 1, finishedAt: 1 },
      { status: "failed", elapsedTicks: 100, linesCleared: 99, piecesLocked: 1, finishedAt: 1 },
    ],
  }));
  assert.equal(restored.runsCompleted, 2);
  assert.equal(restored.totalLinesCleared, 0);
  assert.equal(restored.totalPiecesPlaced, 7);
  assert.equal(restored.recentRuns.length, 1);
});


test("summarises the recent run window without mixing failed-run times into clear averages", () => {
  const summary = summariseRecentRuns([
    { status: "complete", elapsedTicks: 2400, linesCleared: 40, piecesLocked: 70, finishedAt: 3 },
    { status: "failed", elapsedTicks: 900, linesCleared: 12, piecesLocked: 20, finishedAt: 2 },
    { status: "complete", elapsedTicks: 3600, linesCleared: 40, piecesLocked: 65, finishedAt: 1 },
  ]);

  assert.deepEqual(summary, {
    sampleSize: 3,
    clears: 2,
    failures: 1,
    clearRatePercent: (2 / 3) * 100,
    averageClearTicks: 3000,
    bestClearTicks: 2400,
  });
});

test("reports unavailable clear-time metrics for empty or all-failed recent history", () => {
  assert.deepEqual(summariseRecentRuns([]), {
    sampleSize: 0,
    clears: 0,
    failures: 0,
    clearRatePercent: null,
    averageClearTicks: null,
    bestClearTicks: null,
  });
  assert.equal(summariseRecentRuns([
    { status: "failed", elapsedTicks: 1200, linesCleared: 8, piecesLocked: 14, finishedAt: 1 },
  ]).averageClearTicks, null);
});
