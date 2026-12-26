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
    add("position-a", "failed", 100, 2);
    add("position-a", "abandoned", 110, 0);
    add("position-a", "failed", 120, 3);
    add("position-a", "passed", 130, 1);
    add("position-b", "passed", 140, 1);

    assert.deepEqual(summariseComparablePracticeAttempts(
      progress, "downstack", "replay-downstack", 1, "position-a",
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
      progress, "downstack", "replay-downstack", 1, "position-a",
    ), {
      status: "repeat-exercise",
      completedAttempts: 3,
      passes: 1,
      failures: 2,
    });
    assert.deepEqual(recommendPracticeRepeat(
      progress, "downstack", "replay-downstack", 1, "position-b",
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
  const context = {
    rulesetId: "utetris.sprint40",
    rulesetVersion: "0.1.0",
    randomiserVersion: "xoshiro128ss-fy-v1",
    garbageGeneratorVersion: "utetris.cheese-garbage-v1",
    garbageRowsTarget: 10,
  };
  const scenarioKey = (
    seed: string,
    boardMarker: number,
    maxPlacements: 1 | 2 | 3,
    garbageGeneratorVersion = context.garbageGeneratorVersion,
    rulesetVersion = context.rulesetVersion,
    randomiserVersion = context.randomiserVersion,
    garbageRowsTarget = context.garbageRowsTarget,
  ) => {
    const board = Array.from({ length: 400 }, () => 0);
    board[0] = boardMarker;
    const garbageMask = Array.from({ length: 400 }, () => 0);
    garbageMask[0] = 1;
    return JSON.stringify({
      version: 2,
      rulesetId: context.rulesetId,
      rulesetVersion,
      randomiserVersion,
      seed: [seed, "9abcdef0", "0badc0de", "c001d00d"],
      board,
      garbageMask,
      activePiece: { type: "T", orientation: 0, x: 3, y: 0 },
      queue: { pending: ["I", "O", "S", "Z", "J"], randomState: ["12345678", "9abcdef0", "0badc0de", "c001d00d"] },
      heldPiece: null,
      garbageRowsTarget,
      garbageRowsCleared: 0,
      garbageCellsCleared: 0,
      garbageGeneratorVersion,
      garbageHoles: null,
      garbageRowsGenerated: garbageRowsTarget,
      maxPlacements,
    });
  };

  it("accepts only the queue needed for a witness window and treats an absent hold as empty", () => {
    const identity = JSON.parse(scenarioKey("12345678", 1, 3)) as Record<string, unknown>;
    const queue = identity.queue as { pending: string[] };
    queue.pending = ["I", "O"];
    delete identity.heldPiece;
    const progress = recordPracticeAttempt(parsePracticeProgress(null), {
      exercise: "downstack",
      outcome: "abandoned",
      scenarioId: "replay-downstack",
      scenarioVersion: 1,
      scenarioKey: JSON.stringify(identity),
      elapsedTicks: 10,
      finishedAt: 10,
      placementsUsed: 0,
      garbageRowsCleared: 0,
    });
    const summary = summariseDownstackPracticeWindow(progress, 3, context);
    assert.equal(summary.attempts, 1);
    assert.equal(summary.abandoned, 1);
  });

  it("retains legacy exact-position attempts without pooling them into versioned cross-run evidence", () => {
    const legacyKey = JSON.stringify({
      version: 1,
      seed: ["12345678", "9abcdef0", "0badc0de", "c001d00d"],
      board: Array.from({ length: 400 }, () => 0),
      maxPlacements: 1,
    });
    const progress = parsePracticeProgress(JSON.stringify({ attempts: [{
      exercise: "downstack",
      outcome: "passed",
      scenarioId: "replay-downstack",
      scenarioVersion: 1,
      scenarioKey: legacyKey,
      elapsedTicks: 120,
      finishedAt: 120,
      placementsUsed: 1,
      garbageRowsCleared: 1,
    }] }));
    assert.equal(progress.attempts.length, 1);
    assert.equal(
      summariseComparablePracticeAttempts(progress, "downstack", "replay-downstack", 1, legacyKey).completedAttempts,
      1,
    );
    assert.equal(summariseDownstackPracticeWindow(progress, 1, context).attempts, 0);
  });

  it("summarises completed attempts across seeds without mixing witness windows or mechanics versions", () => {
    let progress = parsePracticeProgress(null);
    const add = (
      key: string,
      outcome: "passed" | "failed" | "abandoned" | "unverified",
      finishedAt: number,
    ) => {
      progress = recordPracticeAttempt(progress, {
        exercise: "downstack",
        outcome,
        scenarioId: "replay-downstack",
        scenarioVersion: 1,
        scenarioKey: key,
        elapsedTicks: 20,
        finishedAt,
        placementsUsed: outcome === "passed" ? 1 : 2,
        garbageRowsCleared: outcome === "passed" ? 1 : 0,
      });
    };

    add(scenarioKey("12345678", 1, 1), "passed", 100);
    add(scenarioKey("22345678", 2, 1), "failed", 110);
    add(scenarioKey("12345678", 3, 1), "abandoned", 120);
    add(scenarioKey("32345678", 4, 1), "unverified", 130);
    add(scenarioKey("42345678", 5, 2), "passed", 140);
    add(scenarioKey("52345678", 6, 1, "utetris.cheese-garbage-queue-v1"), "passed", 150);
    add(scenarioKey("62345678", 7, 1, context.garbageGeneratorVersion, "0.2.0"), "passed", 160);
    add(scenarioKey("72345678", 8, 1, context.garbageGeneratorVersion, context.rulesetVersion, "xoshiro128ss-fy-v2"), "passed", 170);
    add(scenarioKey("82345678", 9, 1, context.garbageGeneratorVersion, context.rulesetVersion, context.randomiserVersion, 18), "passed", 180);
    add(scenarioKey("92345678", 10, 1, "utetris.cheese-garbage-queue-v1", context.rulesetVersion, context.randomiserVersion, 100), "passed", 190);

    assert.deepEqual(summariseDownstackPracticeWindow(progress, 1, context), {
      witnessWindow: 1,
      attempts: 4,
      completedAttempts: 2,
      passes: 1,
      failures: 1,
      abandoned: 1,
      unverified: 1,
      distinctSeeds: 2,
      distinctPositions: 2,
      passRatePercent: 50,
      positionFirstCompletedAttempts: 2,
      positionFirstPasses: 1,
      positionFirstFailures: 1,
      positionFirstPassRatePercent: 50,
    });
    assert.deepEqual(summariseDownstackPracticeWindow(progress, 2, context), {
      witnessWindow: 2,
      attempts: 1,
      completedAttempts: 1,
      passes: 1,
      failures: 0,
      abandoned: 0,
      unverified: 0,
      distinctSeeds: 1,
      distinctPositions: 1,
      passRatePercent: 100,
      positionFirstCompletedAttempts: 1,
      positionFirstPasses: 1,
      positionFirstFailures: 0,
      positionFirstPassRatePercent: 100,
    });
    assert.equal(
      summariseDownstackPracticeWindow(progress, 1, {
        ...context,
        garbageRowsTarget: 18,
      }).passes,
      1,
      "18L is kept separate from 10L despite sharing the standard generator",
    );
    assert.equal(
      summariseDownstackPracticeWindow(progress, 1, {
        ...context,
        garbageGeneratorVersion: "utetris.cheese-garbage-queue-v1",
        garbageRowsTarget: 100,
      }).distinctSeeds,
      1,
      "100L queued garbage is kept separate from standard Cheese",
    );
  });

  it("reports the earliest retained completed outcome per position separately from retry-weighted results", () => {
    let progress = parsePracticeProgress(null);
    const firstPosition = scenarioKey("12345678", 1, 1);
    const secondPosition = scenarioKey("22345678", 2, 1);
    const add = (key: string, outcome: "passed" | "failed" | "abandoned" | "unverified", finishedAt: number) => {
      progress = recordPracticeAttempt(progress, {
        exercise: "downstack",
        outcome,
        scenarioId: "replay-downstack",
        scenarioVersion: 1,
        scenarioKey: key,
        elapsedTicks: 20,
        finishedAt,
        placementsUsed: outcome === "passed" ? 1 : 2,
        garbageRowsCleared: outcome === "passed" ? 1 : 0,
      });
    };

    // Simulate a device-clock adjustment: insertion order, not timestamps,
    // still identifies the earliest retained completed outcome.
    add(firstPosition, "failed", 300);
    add(firstPosition, "passed", 200);
    add(secondPosition, "passed", 400);
    add(secondPosition, "abandoned", 500);

    const summary = summariseDownstackPracticeWindow(progress, 1, context);
    assert.equal(summary.completedAttempts, 3);
    assert.equal(summary.passes, 2);
    assert.equal(summary.failures, 1);
    assert.equal(summary.passRatePercent, (2 / 3) * 100);
    assert.equal(summary.distinctPositions, 2);
    assert.equal(summary.positionFirstCompletedAttempts, 2);
    assert.equal(summary.positionFirstPasses, 1);
    assert.equal(summary.positionFirstFailures, 1);
    assert.equal(summary.positionFirstPassRatePercent, 50);
  });

  it("ignores malformed or obsolete challenge identities in cross-run summaries", () => {
    const wrongBoard = JSON.parse(scenarioKey("12345678", 1, 1));
    wrongBoard.board = Array.from({ length: 200 }, () => 0);
    const progress = parsePracticeProgress(JSON.stringify({ attempts: [
      {
        exercise: "downstack",
        outcome: "passed",
        scenarioId: "replay-downstack",
        scenarioVersion: 1,
        scenarioKey: JSON.stringify({ version: 1, seed: ["not-a-seed"], maxPlacements: 4 }),
        elapsedTicks: 10,
        finishedAt: 10,
        placementsUsed: 1,
        garbageRowsCleared: 1,
      },
      {
        exercise: "downstack",
        outcome: "passed",
        scenarioId: "replay-downstack",
        scenarioVersion: 1,
        scenarioKey: JSON.stringify(wrongBoard),
        elapsedTicks: 10,
        finishedAt: 20,
        placementsUsed: 1,
        garbageRowsCleared: 1,
      },
    ] }));
    assert.equal(summariseDownstackPracticeWindow(progress, 1, context).attempts, 0);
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
