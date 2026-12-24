import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  parsePracticeProgress,
  recordPracticeAttempt,
  serializePracticeProgress,
  summarisePracticeExercise,
  summariseComparablePracticeAttempts,
  summariseDownstackPracticeWindow,
  recommendPracticeRepeat,
} from "../src/practice-progress.ts";

describe("local practice progress", () => {
  it("records bounded, newest-first attempts separately by exercise", () => {
    let progress = parsePracticeProgress(null);
    progress = recordPracticeAttempt(progress, {
      exercise: "hold-swap", outcome: "passed", scenarioId: "hold-swap-foundation", scenarioVersion: 1, elapsedTicks: 12, finishedAt: 100,
    });
    progress = recordPracticeAttempt(progress, {
      exercise: "rotation-placement", outcome: "failed", scenarioId: "rotation-placement-foundation", scenarioVersion: 1, elapsedTicks: 80, finishedAt: 200,
    });
    progress = recordPracticeAttempt(progress, {
      exercise: "hold-swap", outcome: "abandoned", scenarioId: "hold-swap-foundation", scenarioVersion: 1, elapsedTicks: 4, finishedAt: 300,
    });

    assert.deepEqual(summarisePracticeExercise(progress, "hold-swap"), {
      attempts: 2, passes: 1, lastOutcome: "abandoned", lastPractisedAt: 300,
    });
    assert.deepEqual(summarisePracticeExercise(progress, "rotation-placement"), {
      attempts: 1, passes: 0, lastOutcome: "failed", lastPractisedAt: 200,
    });
  });

  it("round-trips valid records and ignores malformed records", () => {
    const progress = parsePracticeProgress(JSON.stringify({ attempts: [
      { exercise: "hold-swap", outcome: "passed", elapsedTicks: 12, finishedAt: 100 },
      { exercise: "unknown", outcome: "passed", elapsedTicks: 1, finishedAt: 2 },
      { exercise: "rotation-placement", outcome: "failed", elapsedTicks: -1, finishedAt: 2 },
      null,
    ] }));
    assert.equal(progress.attempts.length, 2);
    assert.equal(progress.attempts[1].elapsedTicks, 0);
    assert.equal(progress.attempts[0].scenarioId, "legacy-random");
    assert.equal(progress.attempts[0].scenarioVersion, 0);
    assert.deepEqual(parsePracticeProgress(serializePracticeProgress(progress)), progress);
  });

  it("caps history at twenty and rejects malformed JSON", () => {
    let progress = parsePracticeProgress(null);
    for (let index = 0; index < 25; index += 1) {
      progress = recordPracticeAttempt(progress, {
        exercise: "hold-swap", outcome: "passed", scenarioId: "hold-swap-foundation", scenarioVersion: 1, elapsedTicks: index, finishedAt: index,
      });
    }
    assert.equal(progress.attempts.length, 20);
    assert.equal(progress.attempts[0].elapsedTicks, 24);
    assert.deepEqual(parsePracticeProgress("{"), { attempts: [] });
  });
});


describe("comparable practice evidence", () => {
  it("compares completed attempts only within the exact scenario version", () => {
    let progress = parsePracticeProgress(null);
    const add = (outcome: "passed" | "failed" | "abandoned", elapsedTicks: number, scenarioVersion = 1) => {
      progress = recordPracticeAttempt(progress, {
        exercise: "hold-swap",
        outcome,
        scenarioId: "hold-swap-foundation",
        scenarioVersion,
        elapsedTicks,
        finishedAt: elapsedTicks + 100,
      });
    };
    add("passed", 12);
    add("failed", 30);
    add("abandoned", 5);
    add("passed", 8, 2);
    progress = recordPracticeAttempt(progress, {
      exercise: "rotation-placement",
      outcome: "failed",
      scenarioId: "rotation-placement-foundation",
      scenarioVersion: 1,
      elapsedTicks: 50,
      finishedAt: 200,
    });

    assert.equal(progress.attempts.length, 5, "future scenario versions remain stored for later compatible comparisons");
    assert.deepEqual(summariseComparablePracticeAttempts(
      progress, "hold-swap", "hold-swap-foundation", 1,
    ), {
      completedAttempts: 2,
      passes: 1,
      failures: 1,
      abandoned: 1,
      unverified: 0,
      passRatePercent: 50,
      averagePassTicks: 12,
      bestPassTicks: 12,
    });
  });

  it("keeps an unpractised scenario unassessed rather than reporting zero", () => {
    assert.deepEqual(summariseComparablePracticeAttempts(
      parsePracticeProgress(null), "hold-swap", "hold-swap-foundation", 1,
    ), {
      completedAttempts: 0,
      passes: 0,
      failures: 0,
      abandoned: 0,
      unverified: 0,
      passRatePercent: null,
      averagePassTicks: null,
      bestPassTicks: null,
    });
  });
});


describe("evidence-limited practice recommendations", () => {
  it("suggests repeating only after two failures in the three most recent comparable completed attempts", () => {
    let progress = parsePracticeProgress(null);
    const add = (outcome: "passed" | "failed" | "abandoned" | "unverified", finishedAt: number, version = 1) => {
      progress = recordPracticeAttempt(progress, {
        exercise: "hold-swap",
        outcome,
        scenarioId: "hold-swap-foundation",
        scenarioVersion: version,
        elapsedTicks: 10,
        finishedAt,
      });
    };
    add("failed", 100);
    add("abandoned", 95);
    add("unverified", 92);
    add("passed", 90);
    add("failed", 80);
    add("failed", 70);
    assert.deepEqual(recommendPracticeRepeat(progress, "hold-swap", "hold-swap-foundation", 1), {
      status: "repeat-exercise",
      completedAttempts: 3,
      passes: 1,
      failures: 2,
    });
  });

  it("does not prompt from fewer than three completed attempts or mix scenario versions", () => {
    let progress = parsePracticeProgress(null);
    for (const [outcome, version, finishedAt] of [
      ["failed", 1, 100],
      ["failed", 2, 90],
      ["abandoned", 1, 80],
    ] as const) {
      progress = recordPracticeAttempt(progress, {
        exercise: "hold-swap",
        outcome,
        scenarioId: "hold-swap-foundation",
        scenarioVersion: version,
        elapsedTicks: 10,
        finishedAt,
      });
    }
    assert.deepEqual(recommendPracticeRepeat(progress, "hold-swap", "hold-swap-foundation", 1), {
      status: "insufficient-evidence",
      completedAttempts: 1,
      passes: 0,
      failures: 1,
    });
  });

  it("does not suggest repeating when at most one of the latest three comparable attempts failed", () => {
    let progress = parsePracticeProgress(null);
    for (const [outcome, finishedAt] of [
      ["passed", 100],
      ["failed", 90],
      ["passed", 80],
    ] as const) {
      progress = recordPracticeAttempt(progress, {
        exercise: "rotation-placement",
        outcome,
        scenarioId: "rotation-placement-foundation",
        scenarioVersion: 1,
        elapsedTicks: 10,
        finishedAt,
      });
    }
    assert.deepEqual(recommendPracticeRepeat(progress, "rotation-placement", "rotation-placement-foundation", 1), {
      status: "no-repeat-suggested",
      completedAttempts: 3,
      passes: 2,
      failures: 1,
    });
  });
});


describe("replay-derived downstack practice evidence", () => {
  it("compares repeat attempts only for the exact replay position and witness window", () => {
    let progress = parsePracticeProgress(null);
    const positionA = JSON.stringify({
      version: 2, rulesetId: "utetris.sprint40", rulesetVersion: "0.1.0", randomiserVersion: "xoshiro128ss-fy-v1", seed: ["12345678", "9abcdef0", "0badc0de", "c001d00d"],
      board: [1], maxPlacements: 3,
    });
    const positionB = JSON.stringify({
      version: 2, rulesetId: "utetris.sprint40", rulesetVersion: "0.1.0", randomiserVersion: "xoshiro128ss-fy-v1", seed: ["22345678", "9abcdef0", "0badc0de", "c001d00d"],
      board: [2], maxPlacements: 3,
    });
    const add = (
      scenarioKey: string,
      outcome: "passed" | "failed" | "abandoned",
      finishedAt: number,
      placementsUsed: number,
    ) => {
      progress = recordPracticeAttempt(progress, {
        exercise: "downstack",
        outcome,
        scenarioId: "replay-downstack",
        scenarioVersion: 1,
        scenarioKey,
        elapsedTicks: finishedAt,
        finishedAt,
        placementsUsed,
        garbageRowsCleared: outcome === "passed" ? 1 : 0,
      });
    };
    add(positionA, "failed", 100, 2);
    add(positionA, "abandoned", 110, 0);
    add(positionA, "failed", 120, 3);
    add(positionA, "passed", 130, 1);
    add(positionB, "passed", 140, 1);

    assert.deepEqual(summariseComparablePracticeAttempts(
      progress, "downstack", "replay-downstack", 1, positionA,
    ), {
      completedAttempts: 3,
      passes: 1,
      failures: 2,
      abandoned: 1,
      unverified: 0,
      passRatePercent: (1 / 3) * 100,
      averagePassTicks: 130,
      bestPassTicks: 130,
      bestPassPlacements: 1,
    });
    assert.deepEqual(recommendPracticeRepeat(
      progress, "downstack", "replay-downstack", 1, positionA,
    ), {
      status: "repeat-exercise",
      completedAttempts: 3,
      passes: 1,
      failures: 2,
    });
    assert.deepEqual(recommendPracticeRepeat(
      progress, "downstack", "replay-downstack", 1, positionB,
    ), {
      status: "insufficient-evidence",
      completedAttempts: 1,
      passes: 1,
      failures: 0,
    });
    assert.deepEqual(
      summariseComparablePracticeAttempts(progress, "downstack", "replay-downstack", 1),
      {
        completedAttempts: 0,
        passes: 0,
        failures: 0,
        abandoned: 0,
        unverified: 0,
        passRatePercent: null,
        averagePassTicks: null,
        bestPassTicks: null,
        bestPassPlacements: null,
      },
      "downstack evidence must never be pooled across different board/queue positions",
    );
    assert.deepEqual(
      recommendPracticeRepeat(progress, "downstack", "replay-downstack", 1),
      {
        status: "insufficient-evidence",
        completedAttempts: 0,
        passes: 0,
        failures: 0,
      },
      "repeat recommendations also require one exact replay position",
    );
    assert.deepEqual(parsePracticeProgress(serializePracticeProgress(progress)), progress);
  });

  it("rejects downstack attempts without a bounded exact-position key and result fields", () => {
    const progress = parsePracticeProgress(JSON.stringify({ attempts: [
      {
        exercise: "downstack", outcome: "failed", scenarioId: "replay-downstack",
        scenarioVersion: 1, elapsedTicks: 10, finishedAt: 10,
        placementsUsed: 1, garbageRowsCleared: 0,
      },
      {
        exercise: "downstack", outcome: "failed", scenarioId: "replay-downstack",
        scenarioVersion: 1, scenarioKey: "position-a", elapsedTicks: 10,
        finishedAt: 10, placementsUsed: 4, garbageRowsCleared: 0,
      },
      {
        exercise: "downstack", outcome: "failed", scenarioId: "hold-swap-foundation",
        scenarioVersion: 1, scenarioKey: "position-a", elapsedTicks: 10,
        finishedAt: 10, placementsUsed: 1, garbageRowsCleared: 0,
      },
    ] }));
    assert.deepEqual(progress, { attempts: [] });
  });
});


describe("downstack evidence across varied replay positions", () => {
  it("preserves legacy v1 attempts without including them in cross-run evidence", () => {
    const legacyKey = JSON.stringify({
      version: 1,
      seed: ["12345678", "9abcdef0", "0badc0de", "c001d00d"],
      board: [1],
      maxPlacements: 3,
    });
    const progress = recordPracticeAttempt(parsePracticeProgress(null), {
      exercise: "downstack",
      outcome: "passed",
      scenarioId: "replay-downstack",
      scenarioVersion: 1,
      scenarioKey: legacyKey,
      elapsedTicks: 120,
      finishedAt: 120,
      placementsUsed: 1,
      garbageRowsCleared: 1,
    });
    assert.equal(progress.attempts.length, 1);
    assert.equal(summariseDownstackPracticeWindow(progress, 3).attempts, 0);
  });

  it("does not pool downstack evidence across ruleset or randomiser versions", () => {
    const otherVersionKey = JSON.stringify({
      version: 2,
      rulesetId: "utetris.sprint40",
      rulesetVersion: "9.9.9",
      randomiserVersion: "xoshiro128ss-fy-v1",
      seed: ["12345678", "9abcdef0", "0badc0de", "c001d00d"],
      board: [1],
      maxPlacements: 3,
    });
    const progress = recordPracticeAttempt(parsePracticeProgress(null), {
      exercise: "downstack",
      outcome: "passed",
      scenarioId: "replay-downstack",
      scenarioVersion: 1,
      scenarioKey: otherVersionKey,
      elapsedTicks: 120,
      finishedAt: 120,
      placementsUsed: 1,
      garbageRowsCleared: 1,
    });
    assert.equal(progress.attempts.length, 1);
    assert.equal(summariseDownstackPracticeWindow(progress, 3).attempts, 0);
  });

  const scenarioKey = (seed: string, boardMarker: number, maxPlacements: 1 | 2 | 3) => JSON.stringify({
    version: 2,
    rulesetId: "utetris.sprint40",
    rulesetVersion: "0.1.0",
    randomiserVersion: "xoshiro128ss-fy-v1",
    seed: [seed, "9abcdef0", "0badc0de", "c001d00d"],
    board: [boardMarker],
    maxPlacements,
  });

  it("summarises completed evidence across different seeds without mixing witness windows", () => {
    let progress = parsePracticeProgress(null);
    const add = (
      seed: string,
      boardMarker: number,
      witnessWindow: 1 | 2 | 3,
      outcome: "passed" | "failed" | "abandoned" | "unverified",
      finishedAt: number,
    ) => {
      progress = recordPracticeAttempt(progress, {
        exercise: "downstack",
        outcome,
        scenarioId: "replay-downstack",
        scenarioVersion: 1,
        scenarioKey: scenarioKey(seed, boardMarker, witnessWindow),
        elapsedTicks: 20,
        finishedAt,
        placementsUsed: outcome === "passed" ? 1 : 2,
        garbageRowsCleared: outcome === "passed" ? 1 : 0,
      });
    };

    add("12345678", 1, 1, "passed", 100);
    add("22345678", 2, 1, "failed", 110);
    add("12345678", 3, 1, "abandoned", 120);
    add("32345678", 4, 2, "passed", 130);
    add("32345678", 4, 2, "unverified", 140);

    assert.deepEqual(summariseDownstackPracticeWindow(progress, 1), {
      witnessWindow: 1,
      attempts: 3,
      completedAttempts: 2,
      passes: 1,
      failures: 1,
      abandoned: 1,
      unverified: 0,
      distinctSeeds: 2,
      distinctPositions: 2,
      passRatePercent: 50,
    });
    assert.deepEqual(summariseDownstackPracticeWindow(progress, 2), {
      witnessWindow: 2,
      attempts: 2,
      completedAttempts: 1,
      passes: 1,
      failures: 0,
      abandoned: 0,
      unverified: 1,
      distinctSeeds: 1,
      distinctPositions: 1,
      passRatePercent: 100,
    });
    assert.deepEqual(summariseDownstackPracticeWindow(progress, 3), {
      witnessWindow: 3,
      attempts: 0,
      completedAttempts: 0,
      passes: 0,
      failures: 0,
      abandoned: 0,
      unverified: 0,
      distinctSeeds: 0,
      distinctPositions: 0,
      passRatePercent: null,
    });
  });

  it("rejects a downstack position key without a versioned seed and witness window", () => {
    const progress = parsePracticeProgress(JSON.stringify({ attempts: [{
      exercise: "downstack",
      outcome: "failed",
      scenarioId: "replay-downstack",
      scenarioVersion: 1,
      scenarioKey: JSON.stringify({ version: 1, seed: ["not-a-seed"], maxPlacements: 4 }),
      elapsedTicks: 10,
      finishedAt: 10,
      placementsUsed: 1,
      garbageRowsCleared: 0,
    }] }));
    assert.deepEqual(progress, { attempts: [] });
  });
});

describe("unverified practice attempts", () => {
  it("keeps replay-verification errors out of completed-attempt summaries and repeat prompts", () => {
    let progress = parsePracticeProgress(null);
    for (const [outcome, finishedAt] of [
      ["unverified", 100],
      ["failed", 90],
      ["passed", 80],
      ["unverified", 70],
    ] as const) {
      progress = recordPracticeAttempt(progress, {
        exercise: "hold-swap",
        outcome,
        scenarioId: "hold-swap-foundation",
        scenarioVersion: 1,
        elapsedTicks: 10,
        finishedAt,
      });
    }
    assert.deepEqual(summariseComparablePracticeAttempts(progress, "hold-swap", "hold-swap-foundation", 1), {
      completedAttempts: 2,
      passes: 1,
      failures: 1,
      abandoned: 0,
      unverified: 2,
      passRatePercent: 50,
      averagePassTicks: 10,
      bestPassTicks: 10,
    });
    assert.deepEqual(recommendPracticeRepeat(progress, "hold-swap", "hold-swap-foundation", 1), {
      status: "insufficient-evidence",
      completedAttempts: 2,
      passes: 1,
      failures: 1,
    });
  });
});
