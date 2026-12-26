import test from "node:test";
import assert from "node:assert/strict";

import { fingerprintBenchmarkPosition, validateBenchmarkPosition } from "./blockfish-benchmark.mjs";
import { compareBlockfishResult } from "./blockfish-compare.mjs";

function positionFixture() {
  const row = "GGGG.GGGGG";
  const rows = Array.from({ length: 40 }, (_, index) => index === 0 ? row : "..........");
  return {
    schemaVersion: 1,
    positionId: "fixture-route-witness",
    mode: "cheese-race",
    target: 100,
    ruleset: "guideline-srs",
    holdUsedThisPiece: false,
    activePiece: "I",
    previewPieces: ["T", "O", "S", "Z"],
    holdPiece: null,
    boardRowsBottomUp: rows,
    garbageMaskRowsBottomUp: [...rows],
    utetrisRefill: {
      holes: Array(100).fill(4),
      rowsGenerated: 1,
      rowsCleared: 0,
      rowsTarget: 100,
    },
  };
}

test("compares a Blockfish first placement with an exact UTetris refill-aware route witness", () => {
  const position = positionFixture();
  const validated = validateBenchmarkPosition(position);
  const result = {
    positionFingerprint: fingerprintBenchmarkPosition(validated),
    position: {
      positionId: position.positionId,
      activePiece: position.activePiece,
      previewPieces: position.previewPieces,
      holdPiece: position.holdPiece,
      utetrisRefill: position.utetrisRefill,
    },
    engine: { name: "Blockfish", version: "fixture" },
    stats: { reportedNodes: 100, reportedIterations: 5, timeTakenMillis: 1 },
    frontierLimitReached: false,
    config: { suggestionLimit: 1 },
    suggestions: [{
      rating: "1",
      firstPlacementInputs: ["ccw", "hd"],
      firstPlacementUsesHold: false,
    }],
  };

  const report = compareBlockfishResult(position, result, {
    maxNodes: 96,
    maxCandidatesPerNode: 128,
    maxRoutes: 32,
  });

  assert.equal(report.utetrisRouteSearch.status, "found");
  assert.ok(report.utetrisRouteSearch.retainedRoutes > 0);
  assert.equal(report.topNoHoldSuggestion.status, "reproduced");
  assert.equal(
    report.topNoHoldSuggestion.utetrisRouteMatch.status,
    "matched-bounded-route-witness",
  );
  assert.equal(report.summary.noHoldRouteWitnessMatches, 1);
});
