import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  parsePracticeProgress,
  recordPracticeAttempt,
  serializePracticeProgress,
  summarisePracticeExercise,
  summariseComparablePracticeAttempts,
  recommendPracticeRepeat,
  type PracticeScenarioId,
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



  it("compares replay-derived downstack attempts only for the exact same board and queue identity", () => {
    const positionA = "replay-downstack-position:0123456789abcdef";
    const positionB = "replay-downstack-position:fedcba9876543210";
    let progress = parsePracticeProgress(null);
    const addAttempt = (scenarioId: string, outcome: "passed" | "failed", finishedAt: number) => {
      progress = recordPracticeAttempt(progress, {
        exercise: "replay-downstack",
        outcome,
        scenarioId: scenarioId as PracticeScenarioId,
        scenarioVersion: 1,
        elapsedTicks: 100,
        finishedAt,
      });
    };
    addAttempt(positionA, "failed", 100);
    addAttempt(positionB, "failed", 95);
    addAttempt(positionA, "failed", 90);
    addAttempt(positionA, "passed", 85);

    assert.deepEqual(summariseComparablePracticeAttempts(
      progress, "replay-downstack", positionA, 1,
    ), {
      completedAttempts: 3,
      passes: 1,
      failures: 2,
      abandoned: 0,
      unverified: 0,
      passRatePercent: 100 / 3,
      averagePassTicks: 100,
      bestPassTicks: 100,
    });
    assert.equal(
      recommendPracticeRepeat(progress, "replay-downstack", positionA, 1).status,
      "repeat-exercise",
    );
    assert.equal(
      recommendPracticeRepeat(progress, "replay-downstack", positionB, 1).status,
      "insufficient-evidence",
    );
    assert.equal(summarisePracticeExercise(progress, "replay-downstack").attempts, 4);
  });

  it("rejects malformed replay-downstack position identities and unsupported versions", () => {
    const validBase = {
      exercise: "replay-downstack",
      outcome: "passed",
      elapsedTicks: 10,
      finishedAt: 100,
    };
    const progress = parsePracticeProgress(JSON.stringify({ attempts: [
      { ...validBase, scenarioId: "replay-downstack-position:0123456789abcdef", scenarioVersion: 1 },
      { ...validBase, scenarioId: "replay-downstack-position:xyz", scenarioVersion: 1 },
      { ...validBase, scenarioId: "replay-downstack-position:0123456789abcdef", scenarioVersion: 2 },
    ] }));
    assert.equal(progress.attempts.length, 1);
    assert.equal(progress.attempts[0].exercise, "replay-downstack");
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
