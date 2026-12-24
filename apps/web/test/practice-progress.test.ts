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
    assert.equal(summariseDownstackPracticeWindow(progress, {
      ...direct10, randomiserVersion: "xoshiro128**-v2",
    }).attempts, 1);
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


describe("cross-run downstack evidence", () => {
  const makeScenarioKey = (
    seedWord: string,
    boardMarker: number,
    witnessWindow: 1 | 2 | 3,
    garbageRowsTarget: 10 | 18 | 100 = 10,
    rulesetId = "CHEESE",
    rulesetVersion = "v1",
    randomiserVersion = "xoshiro128**-v1",
  ) => {
    const board = Array<number>(400).fill(0);
    board[boardMarker] = 1;
    const garbageMask = Array<number>(400).fill(0);
    garbageMask[390] = 1;
    return JSON.stringify({
      version: 2,
      rulesetId,
      rulesetVersion,
      randomiserVersion,
      seed: [seedWord, "9abcdef0", "0badc0de", "c001d00d"],
      board,
      garbageMask,
      garbageRowsTarget,
      garbageRowsCleared: 0,
      garbageCellsCleared: 0,
      garbageGeneratorVersion: garbageRowsTarget === 100 ? "cheese-race-v1" : "cheese-garbage-v1",
      garbageHoles: garbageRowsTarget === 100 ? Array<number>(10).fill(4) : null,
      garbageRowsGenerated: garbageRowsTarget === 100 ? 10 : null,
      activePiece: { type: "T", orientation: 0, x: 3, y: 20 },
      queue: {
        pending: ["I", "O", "T", "S", "Z"],
        randomState: ["12345678", "9abcdef0", "0badc0de", "c001d00d"],
      },
      heldPiece: null,
      maxPlacements: witnessWindow,
    });
  };

  it("summarises distinct seeds and positions only within a compatible Cheese target and witness window", () => {
    let progress = parsePracticeProgress(null);
    const add = (
      seed: string,
      marker: number,
      witnessWindow: 1 | 2 | 3,
      outcome: "passed" | "failed" | "abandoned" | "unverified",
      finishedAt: number,
      target: 10 | 18 | 100 = 10,
      rulesetId = "CHEESE",
      rulesetVersion = "v1",
      randomiserVersion = "xoshiro128**-v1",
    ) => {
      progress = recordPracticeAttempt(progress, {
        exercise: "downstack",
        outcome,
        scenarioId: "replay-downstack",
        scenarioVersion: 1,
        scenarioKey: makeScenarioKey(seed, marker, witnessWindow, target, rulesetId, rulesetVersion, randomiserVersion),
        elapsedTicks: 20,
        finishedAt,
        placementsUsed: outcome === "passed" ? 1 : 2,
        garbageRowsCleared: outcome === "passed" ? 1 : 0,
      });
    };

    add("12345678", 1, 1, "passed", 100);
    add("22345678", 2, 1, "failed", 110);
    add("12345678", 3, 1, "failed", 120);
    add("32345678", 4, 1, "abandoned", 130);
    add("42345678", 5, 1, "unverified", 140);
    add("52345678", 6, 2, "passed", 150);
    add("62345678", 7, 1, "passed", 160, 18);
    add("72345678", 8, 1, "passed", 170, 10, "OTHER-CHEESE");
    add("82345678", 9, 1, "passed", 180, 10, "CHEESE", "v2");
    add("92345678", 10, 1, "passed", 190, 10, "CHEESE", "v1", "xoshiro128**-v2");

    const direct10 = {
      witnessWindow: 1 as const,
      garbageRowsTarget: 10 as const,
      rulesetId: "CHEESE",
      rulesetVersion: "v1",
      randomiserVersion: "xoshiro128**-v1",
      garbageGeneratorVersion: "cheese-garbage-v1",
    };
    assert.deepEqual(summariseDownstackPracticeWindow(progress, direct10), {
      witnessWindow: 1,
      garbageRowsTarget: 10,
      attempts: 5,
      completedAttempts: 3,
      passes: 1,
      failures: 2,
      abandoned: 1,
      unverified: 1,
      distinctSeeds: 2,
      distinctPositions: 3,
      passRatePercent: (1 / 3) * 100,
    });
    assert.deepEqual(summariseDownstackPracticeWindow(progress, {
      ...direct10, witnessWindow: 2,
    }), {
      witnessWindow: 2,
      garbageRowsTarget: 10,
      attempts: 1,
      completedAttempts: 1,
      passes: 1,
      failures: 0,
      abandoned: 0,
      unverified: 0,
      distinctSeeds: 1,
      distinctPositions: 1,
      passRatePercent: 100,
    });
    assert.equal(summariseDownstackPracticeWindow(progress, {
      ...direct10, garbageRowsTarget: 18,
    }).passes, 1);
    assert.equal(summariseDownstackPracticeWindow(progress, {
      ...direct10, garbageRowsTarget: 100, garbageGeneratorVersion: "cheese-race-v1",
    }).attempts, 0);
    assert.equal(summariseDownstackPracticeWindow(progress, {
      ...direct10, rulesetId: "OTHER-CHEESE",
    }).attempts, 1);
    assert.equal(summariseDownstackPracticeWindow(progress, {
      ...direct10, rulesetVersion: "v2",
    }).attempts, 1);
    assert.equal(summariseDownstackPracticeWindow(progress, {
      ...direct10, randomiserVersion: "xoshiro128**-v2",
    }).attempts, 1);
    assert.deepEqual(parsePracticeProgress(serializePracticeProgress(progress)), progress);
  });

  it("rejects malformed versioned replay identities", () => {
    const valid = JSON.parse(makeScenarioKey("12345678", 1, 1)) as Record<string, unknown>;
    const malformed = { ...valid, rulesetId: "" };
    const invalid = parsePracticeProgress(JSON.stringify({ attempts: [{
      exercise: "downstack", outcome: "failed", scenarioId: "replay-downstack",
      scenarioVersion: 1, scenarioKey: JSON.stringify(malformed), elapsedTicks: 10,
      finishedAt: 10, placementsUsed: 1, garbageRowsCleared: 0,
    }] }));
    assert.equal(invalid.attempts.length, 1);
    const summary = summariseDownstackPracticeWindow(invalid, {
      witnessWindow: 1,
      garbageRowsTarget: 10,
      rulesetId: "CHEESE",
      rulesetVersion: "v1",
      randomiserVersion: "xoshiro128**-v1",
      garbageGeneratorVersion: "cheese-garbage-v1",
    });
    assert.equal(summary.attempts, 0);
    assert.equal(summary.completedAttempts, 0);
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
