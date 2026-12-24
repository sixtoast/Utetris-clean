import assert from "node:assert/strict";
import test from "node:test";
import {
  describeReplayPlacement,
  sampleReplayMoveReview,
  type ReplayMoveReviewSource,
} from "../src/replay-review.ts";

function observation(overrides: Partial<ReplayMoveReviewSource> = {}): ReplayMoveReviewSource {
  return {
    tick: 12,
    linesCleared: 0,
    lockedPiece: { type: "T", orientation: 0, x: 3, y: 20 },
    holesDelta: 1,
    maxHeightDelta: 0,
    aggregateHeightDelta: 2,
    bumpinessDelta: 1,
    geometryComparable: true,
    ...overrides,
  };
}

test("describes measured hole increases without calling the move a mistake", () => {
  const insight = describeReplayPlacement(observation());
  assert.equal(insight.label, "HOLES INCREASED");
  assert.match(insight.explanation, /factual cue, not a mistake verdict/);
  assert.equal(insight.holesText, "+1");
});

test("does not attribute board geometry changes to a line-clearing placement", () => {
  const insight = describeReplayPlacement(observation({
    linesCleared: 2,
    holesDelta: -3,
    maxHeightDelta: -4,
    geometryComparable: false,
  }));
  assert.equal(insight.label, "LINE CLEAR");
  assert.equal(insight.holesText, "Not compared after row compaction");
  assert.equal(insight.heightText, "Not compared after row compaction");
});

test("reports hole reduction and stack height changes as separate observations", () => {
  assert.equal(describeReplayPlacement(observation({ holesDelta: -2 })).label, "HOLES REDUCED");
  assert.equal(describeReplayPlacement(observation({ holesDelta: 0, maxHeightDelta: 2 })).label, "STACK HEIGHT ROSE");
  assert.equal(describeReplayPlacement(observation({ holesDelta: 0, maxHeightDelta: 0 })).label, "NO LINE CLEAR");
});

test("samples review placements across the whole run and preserves original move numbers", () => {
  const observations = Array.from({ length: 401 }, (_, index) =>
    observation({ tick: index * 3, holesDelta: 0, maxHeightDelta: 0 }),
  );
  const sampled = sampleReplayMoveReview(observations, 200);
  assert.equal(sampled.length, 200);
  assert.equal(sampled[0]?.moveNumber, 1);
  assert.equal(sampled.at(-1)?.moveNumber, 401);
  assert.equal(sampled[0]?.tick, 0);
  assert.equal(sampled.at(-1)?.tick, 1200);
  assert.throws(() => sampleReplayMoveReview(observations, 501), /from 1 to 500/);
});
