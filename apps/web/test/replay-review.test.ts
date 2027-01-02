import assert from "node:assert/strict";
import test from "node:test";
import {
  buildReplayRunReview,
  describeReplayPlacement,
  describeDownstackRecoveryRoute,
  describeDownstackRouteStage,
  findAdjacentReplayKeyMoment,
  findReplayMoveNumber,
  matchesObservedDownstackContinuation,
  identifyReplayKeyMoments,
  sampleReplayMoveReview,
  type ReplayDownstackKeyMomentEvidence,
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


test("explains temporary upstack only when measured peak height exceeds the final height", () => {
  const insight = describeDownstackRecoveryRoute({
    pieces: ["O", "O", "O", "O"],
    placementsToFirstGarbageClear: 4,
    peakMaxHeightIncrease: 1,
    finalMaxHeightDelta: 0,
  });
  assert.equal(insight.title, "A temporary upstack creates this recovery route");
  assert.match(insight.explanation, /temporarily raises the tallest stack by up to 1 cell/);
  assert.match(insight.explanation, /clears original garbage after 4 placements/);
  assert.match(insight.explanation, /returns to its starting height/);
  assert.doesNotMatch(insight.explanation, /ends 1 cell/);
  assert.match(insight.nextStep, /follow-up works/);
});


test("explains removal of a covered opening before switching to another garbage hole", () => {
  const insight = describeDownstackRecoveryRoute({
    pieces: ["I", "T", "T"],
    placementsToFirstGarbageClear: 2,
    peakMaxHeightIncrease: 0,
    finalMaxHeightDelta: 0,
    coveredOpening: {
      holeColumn: 4,
      coverBlocks: 1,
      coverRemovedAtPlacement: 1,
      garbageRowClearedAtPlacement: 2,
    },
    subsequentGarbageClear: { holeColumn: 8, placement: 3 },
  });
  assert.equal(insight.title, "Clear the cover, then switch to another garbage opening");
  assert.match(insight.explanation, /hole in column 5/);
  assert.match(insight.explanation, /Placement 1 clears the row containing that cover/);
  assert.match(insight.explanation, /placement 2 then clears that original garbage row/);
  assert.match(insight.explanation, /different original hole in column 9/);
  assert.match(insight.explanation, /clears it on placement 3/);
});

test("does not claim a different garbage opening when the follow-up uses the same hole", () => {
  const insight = describeDownstackRecoveryRoute({
    pieces: ["T", "T", "T"],
    placementsToFirstGarbageClear: 2,
    peakMaxHeightIncrease: 0,
    finalMaxHeightDelta: 0,
    coveredOpening: {
      holeColumn: 4,
      coverBlocks: 1,
      coverRemovedAtPlacement: 1,
      garbageRowClearedAtPlacement: 2,
    },
    subsequentGarbageClear: { holeColumn: 4, placement: 3 },
  });
  assert.equal(insight.title, "Clear the cover to reach its original garbage opening");
  assert.doesNotMatch(insight.explanation, /different original hole/);
  assert.match(insight.nextStep, /Do not assume the route switches/);
});

test("does not describe an earlier clear as a later hole switch", () => {
  const insight = describeDownstackRecoveryRoute({
    pieces: ["T", "T", "T"],
    placementsToFirstGarbageClear: 2,
    peakMaxHeightIncrease: 0,
    finalMaxHeightDelta: 0,
    coveredOpening: {
      holeColumn: 4,
      coverBlocks: 1,
      coverRemovedAtPlacement: 1,
      garbageRowClearedAtPlacement: 2,
    },
    subsequentGarbageClear: { holeColumn: 8, placement: 1 },
  });
  assert.equal(insight.title, "Clear the cover to reach its original garbage opening");
  assert.doesNotMatch(insight.explanation, /different original hole/);
});

test("describes each route stage by original garbage progress, not just line clears", () => {
  assert.equal(
    describeDownstackRouteStage({
      piece: "T",
      linesCleared: 1,
      garbageRowsCleared: 0,
      remainingGarbageRows: 2,
    }),
    "The T clears 1 line, but none of the original garbage rows. 2 original garbage rows remain.",
  );
  assert.equal(
    describeDownstackRouteStage({
      piece: "T",
      linesCleared: 1,
      garbageRowsCleared: 1,
      remainingGarbageRows: 1,
    }),
    "The T clears 1 original garbage row across 1 line. 1 original garbage row remains.",
  );
  assert.equal(
    describeDownstackRouteStage({
      piece: "I",
      linesCleared: 0,
      garbageRowsCleared: 0,
      remainingGarbageRows: 1,
    }),
    "The I locks without clearing a line. 1 original garbage row remains.",
  );
});

test("does not call a route temporary upstack when its peak is not above its final height", () => {
  const insight = describeDownstackRecoveryRoute({
    pieces: ["T", "I"],
    placementsToFirstGarbageClear: 2,
    peakMaxHeightIncrease: 1,
    finalMaxHeightDelta: 1,
  });
  assert.equal(insight.title, "A multi-piece recovery route exists");
  assert.doesNotMatch(insight.explanation, /temporarily raises/);
});

test("maps simulation ticks to one-based confirmed-placement numbers", () => {
  const placements = [
    { tick: 17, moveNumber: 1 },
    { tick: 46, moveNumber: 2 },
    { tick: 93, moveNumber: 3 },
  ];
  assert.equal(findReplayMoveNumber(placements, 17), 1);
  assert.equal(findReplayMoveNumber(placements, 46), 2);
  assert.equal(findReplayMoveNumber(placements, 93), 3);
  assert.equal(findReplayMoveNumber(placements, 18), null);
});

test("describes measured hole increases without calling the move a mistake", () => {
  const insight = describeReplayPlacement(observation());
  assert.equal(insight.label, "MORE TRAPPED GAPS");
  assert.match(insight.explanation, /not automatically a mistake/);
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
  assert.equal(describeReplayPlacement(observation({ holesDelta: -2 })).label, "FEWER TRAPPED GAPS");
  assert.equal(describeReplayPlacement(observation({ holesDelta: 0, maxHeightDelta: 2 })).label, "STACK GOT TALLER");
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

test("retains exact downstack evidence ticks in the bounded move list for long replays", () => {
  const observations = Array.from({ length: 401 }, (_, index) =>
    observation({ tick: index * 3, holesDelta: 0, maxHeightDelta: 0 }),
  );
  const sampled = sampleReplayMoveReview(observations, 200, [12, 300, 900]);
  assert.equal(sampled.length, 200);
  assert.deepEqual(
    sampled.filter(entry => [12, 300, 900].includes(entry.tick)).map(entry => entry.tick),
    [12, 300, 900],
  );
  assert.equal(sampled[0]?.moveNumber, 1);
  assert.equal(sampled.at(-1)?.moveNumber, 401);

});


test("checks key moments across every replay placement even when the visible move list is bounded", () => {
  const observations = Array.from({ length: 401 }, (_, index) =>
    observation({
      tick: index * 3,
      holesDelta: index === 400 ? 2 : 0,
      maxHeightDelta: 0,
    }),
  );
  const review = buildReplayRunReview(observations);
  assert.equal(review.placements.length, 401);
  assert.equal(review.placements[0]?.moveNumber, 1);
  assert.equal(review.placements.at(-1)?.moveNumber, 401);
  assert.deepEqual(
    review.keyMoments.map(moment => [moment.tick, moment.moveNumber, moment.kind]),
    [[1200, 401, "hole-change"]],
  );
});


test("includes every placement in long replays without a hidden review-list ceiling", () => {
  const observations = Array.from({ length: 701 }, (_, index) =>
    observation({ tick: index * 3, holesDelta: index % 5 === 0 ? 1 : 0 }),
  );
  const review = buildReplayRunReview(observations);
  assert.equal(review.placements.length, 701);
  assert.equal(review.placements[0]?.moveNumber, 1);
  assert.equal(review.placements.at(-1)?.moveNumber, 701);
  assert.deepEqual(
    review.placements.map(entry => entry.tick),
    observations.map(entry => entry.tick),
  );
});
test("identifies key moments only from explicit replay evidence", () => {
  const moments = identifyReplayKeyMoments([
    observation({ tick: 3, linesCleared: 1, geometryComparable: false }),
    observation({ tick: 9, holesDelta: 2, maxHeightDelta: 3 }),
    observation({ tick: 15, holesDelta: -1, maxHeightDelta: -2 }),
    observation({ tick: 21, holesDelta: 0, maxHeightDelta: 2 }),
    observation({ tick: 27, holesDelta: 0, maxHeightDelta: 0 }),
    observation({ tick: 33, linesCleared: 2, geometryComparable: false, holesDelta: -4 }),
    observation({ tick: 39, geometryComparable: false, holesDelta: 1, maxHeightDelta: 1 }),
  ]);
  assert.deepEqual(moments.map(moment => [moment.tick, moment.kind, moment.label]), [
    [3, "line-clear", "1-LINE CLEAR"],
    [9, "hole-change", "MORE TRAPPED GAPS"],
    [15, "hole-change", "FEWER TRAPPED GAPS"],
    [21, "height-change", "STACK GOT TALLER"],
    [33, "line-clear", "2-LINE CLEAR"],
  ]);
  assert.match(moments[1]?.detail ?? "", /2 more empty spaces trapped below blocks/);
  const sampledMoment = identifyReplayKeyMoments([{ ...observation({ tick: 45, holesDelta: 1 }), moveNumber: 19 }]);
  assert.equal(sampledMoment[0]?.moveNumber, 19);
});

function downstackEvidence(
  overrides: Partial<ReplayDownstackKeyMomentEvidence> = {},
): ReplayDownstackKeyMomentEvidence {
  return {
    tick: 12,
    nextPiece: null,
    twoPieceSetup: null,
    threePieceRecovery: null,
    openingChanges: [],
    ...overrides,
  };
}

test("prioritises a reproducible immediate original-garbage clear at its exact replay move", () => {
  const moments = identifyReplayKeyMoments(
    [{ ...observation({ tick: 12 }), moveNumber: 24 }],
    [downstackEvidence({
      nextPiece: { piece: "I", placementsClearingGarbage: 3, example: { garbageRowsCleared: 2 } },
    })],
  );
  assert.deepEqual(moments.map(moment => [moment.tick, moment.moveNumber, moment.kind, moment.label]), [
    [12, 24, "direct-garbage-clear", "DIRECT GARBAGE CLEAR"],
  ]);
  assert.match(moments[0]?.detail ?? "", /3 possible placements/);
  assert.match(moments[0]?.detail ?? "", /clears 2 row/);
});

test("identifies two-piece and three-piece recovery witnesses without inventing a best route", () => {
  const moments = identifyReplayKeyMoments(
    [observation({ tick: 12 }), observation({ tick: 30 })],
    [
      downstackEvidence({
        tick: 12,
        twoPieceSetup: {
          firstPiece: "T", secondPiece: "I", setupRoutes: 2,
          example: { garbageRowsClearedBySecond: 1 },
        },
      }),
      downstackEvidence({
        tick: 30,
        threePieceRecovery: {
          firstPiece: "S", secondPiece: "Z", thirdPiece: "I",
          example: { garbageRowsClearedByThird: 2 },
        },
      }),
    ],
  );
  assert.deepEqual(moments.map(moment => moment.kind), ["two-piece-setup", "three-piece-recovery"]);
  assert.match(moments[0]?.detail ?? "", /T → I/);
  assert.match(moments[1]?.detail ?? "", /S → Z → I/);
});

test("surfaces a bounded four-piece recovery witness as a replay key moment", () => {
  const route = {
    status: "found" as const,
    pieces: ["T", "I", "S", "Z"] as const,
    route: [{ piece: "T" }, { piece: "I" }, { piece: "S" }, { piece: "Z" }],
    nodesExpanded: 80,
    candidatesExamined: 240,
    searchComplete: false,
  };
  const moments = identifyReplayKeyMoments(
    [{ ...observation({ tick: 12 }), moveNumber: 24 }],
    [downstackEvidence({ multiPieceRoute: route })],
  );
  assert.equal(moments.length, 1);
  assert.equal(moments[0]?.kind, "multi-piece-recovery");
  assert.equal(moments[0]?.moveNumber, 24);
  assert.equal(moments[0]?.label, "4-PIECE RECOVERY ROUTE");
  assert.match(moments[0]?.detail ?? "", /T → I → S → Z/);
  assert.match(moments[0]?.detail ?? "", /candidate-sampling, node-budget or route-count limits/);
});

test("marks fully blocked versus narrowed original-garbage openings and ignores unsampled ticks", () => {
  const moments = identifyReplayKeyMoments(
    [observation({ tick: 12 }), observation({ tick: 30 })],
    [
      downstackEvidence({
        tick: 12,
        openingChanges: [{ blockedColumns: [4], remainingColumns: [] }],
      }),
      downstackEvidence({
        tick: 30,
        openingChanges: [{ blockedColumns: [5], remainingColumns: [2] }],
      }),
      downstackEvidence({
        tick: 99,
        nextPiece: { piece: "I", placementsClearingGarbage: 1, example: { garbageRowsCleared: 1 } },
      }),
    ],
  );
  assert.deepEqual(moments.map(moment => [moment.tick, moment.kind]), [
    [12, "garbage-opening-blocked"],
    [30, "garbage-opening-narrowed"],
  ]);
  assert.match(moments[0]?.detail ?? "", /1 now have no empty cells/);
  assert.match(moments[0]?.detail ?? "", /column\(s\) 5/);
  assert.match(moments[0]?.detail ?? "", /extra upstack to clear before reaching the garbage/);
});

test("navigates to the adjacent key moment without selecting the current event twice", () => {
  const moments = identifyReplayKeyMoments([
    observation({ tick: 3, linesCleared: 1 }),
    observation({ tick: 9, holesDelta: 1 }),
    observation({ tick: 15, maxHeightDelta: 2, holesDelta: 0 }),
  ]);
  assert.equal(findAdjacentReplayKeyMoment(moments, 0, "next")?.tick, 3);
  assert.equal(findAdjacentReplayKeyMoment(moments, 4, "next")?.tick, 9);
  assert.equal(findAdjacentReplayKeyMoment(moments, 4, "previous"), null);
  assert.equal(findAdjacentReplayKeyMoment(moments, 4, "next")?.moveNumber, 2);
  assert.equal(findAdjacentReplayKeyMoment(moments, 10, "previous")?.tick, 3);
  assert.equal(findAdjacentReplayKeyMoment(moments, 10, "next")?.tick, 15);
  assert.equal(findAdjacentReplayKeyMoment(moments, 16, "next"), null);
  assert.equal(findAdjacentReplayKeyMoment(moments, 16, "previous")?.tick, 9);
});


test("identifies only a complete observed continuation matching every route landing", () => {
  const route = [
    { piece: "O", landing: { type: "O", orientation: 0, x: 5, y: 21 } },
    { piece: "T", landing: { type: "T", orientation: 3, x: 3, y: 22 } },
  ] as const;
  const observations = [
    { tick: 10, lockedPiece: { type: "L", orientation: 0, x: 4, y: 20 } },
    { tick: 20, lockedPiece: { type: "O", orientation: 0, x: 5, y: 21 } },
    { tick: 30, lockedPiece: { type: "T", orientation: 3, x: 3, y: 22 } },
  ] as const;
  assert.equal(matchesObservedDownstackContinuation(route, 10, observations), true);
  const mismatch = observations.map((item, index) => index === 2
    ? { ...item, lockedPiece: { ...item.lockedPiece, x: 4 } }
    : item);
  assert.equal(matchesObservedDownstackContinuation(route, 10, mismatch), false);
  assert.equal(matchesObservedDownstackContinuation(route, 10, observations.slice(0, 2)), false);
  const capped = Array.from({ length: 32 }, (_, index) => ({
    tick: index * 10,
    lockedPiece: observations[index % observations.length]!.lockedPiece,
  }));
  assert.equal(matchesObservedDownstackContinuation(route, 0, capped), false);
});
