import assert from "node:assert/strict";
import test from "node:test";

import { BOARD_HEIGHT, BOARD_WIDTH, createEmptyBoard, hardDrop, lockPiece, movePiece } from "../src/board.ts";
import { executeDownstackRouteWithSimulation, type DownstackRouteStep, getDownstackRouteRefill, inspectReplayPositionMultiPieceDownstackRoute, inspectDownstackPlacementImpact, inspectDownstackRouteResidue, inspectGarbageOpeningChanges, inspectMultiPieceDownstackRoute, inspectNextPieceGarbageOpportunities, inspectReplayDownstackOpportunities, inspectThreePieceRecoveryRoute, inspectTwoPieceSetupRoutes } from "../src/replay-downstack.ts";
import { createReplayPlayback, REPLAY_SCHEMA_VERSION, type ReplayRecord } from "../src/replay.ts";
import { CHEESE_RACE_GARBAGE_GENERATOR_VERSION, pushCheeseGarbageRow } from "../src/cheese-garbage.ts";
import { advanceSimulationTickWithTransitions, createCheeseRaceSimulation, createCheeseSimulation, createSimulation, RANDOMISER_VERSION, RULESET_ID, RULESET_VERSION, type SimulationEvent, type SimulationState } from "../src/simulation.ts";
import { pieceCells } from "../src/pieces.ts";
import { createLockDelayState } from "../src/lock-delay.ts";
import { createDropTimingState } from "../src/drop-timing.ts";
import { createSpawnState } from "../src/pieces.ts";
import type { SeedWordsHex } from "../src/randomiser.ts";

const seed = ["12345678", "9abcdef0", "0badf00d", "c001d00d"] as unknown as SeedWordsHex;
const options = { simulationBuildId: "downstack-opportunity-test", maxDurationTicks: 20 };

function cheeseReplay(events: ReplayRecord["events"], durationTicks = 1): ReplayRecord {
  return {
    replay_schema_version: REPLAY_SCHEMA_VERSION,
    ruleset_id: RULESET_ID,
    ruleset_version: RULESET_VERSION,
    randomiser_version: RANDOMISER_VERSION,
    seed,
    simulation_build_id: options.simulationBuildId,
    duration_ticks: durationTicks,
    events,
    expected_result: null,
    challenge: {
      mode: "cheese",
      garbage_height: 10,
      garbage_generator_version: "utetris.cheese-garbage-v1",
    },
  };
}

test("executes a downstack route through canonical gravity and soft-drop ticks", () => {
  const startingState = createSimulation(seed);
  const landing = hardDrop(startingState.board, startingState.activePiece);
  const expectedBoard = lockPiece(startingState.board, landing);
  const step: DownstackRouteStep = {
    piece: landing.type,
    landing,
    landingCells: pieceCells(landing),
    inputPath: ["down", "hard_drop"],
    board: Array.from(expectedBoard),
    garbageMask: Array.from(new Uint8Array(expectedBoard.length)),
    linesCleared: 0,
    clearedRows: [],
    garbageRowsCleared: 0,
    garbageRowsFed: 0,
    remainingGarbageRows: 0,
    objectiveComplete: true,
    topOut: false,
  };

  const result = executeDownstackRouteWithSimulation(startingState, [step]);
  assert.equal(result.status, "executable");
  if (result.status !== "executable") return;
  assert.equal(result.finalState.piecesLocked, 1);
  assert.deepEqual(Array.from(result.finalState.board), Array.from(expectedBoard));
  assert.ok(result.ticksAdvanced >= 13, "one soft-drop step must respect its 12-tick cadence");
  assert.ok(result.frames.some((frame) => frame.state.activePiece.y > startingState.activePiece.y));
  assert.ok(result.frames.some((frame) => frame.lockedPiece !== null));

  const alreadyHeld = {
    ...startingState,
    horizontal: {
      leftHeld: true,
      rightHeld: false,
      activeDirection: "left" as const,
      nextRepeatTick: startingState.nextTick + 1,
    },
    dropTiming: {
      ...startingState.dropTiming,
      softDropHeld: true,
      softDropNextTick: startingState.nextTick,
    },
  };
  const heldStep: DownstackRouteStep = {
    ...step,
    inputPath: ["down", "down", "hard_drop"],
  };
  const heldResult = executeDownstackRouteWithSimulation(alreadyHeld, [heldStep]);
  assert.equal(heldResult.status, "executable");
  if (heldResult.status === "executable") {
    const softDropTicks = heldResult.frames
      // A due attempt is identified by consuming the deadline that was
      // already scheduled before this tick. A key-down can also set the next
      // deadline to tick + 12, but that is not itself a drop attempt.
      .filter((frame, index, frames) => {
        const previousDueTick = index === 0
          ? alreadyHeld.dropTiming.softDropNextTick
          : frames[index - 1]!.state.dropTiming.softDropNextTick;
        return frame.state.dropTiming.softDropHeld &&
          previousDueTick === frame.tick &&
          frame.state.dropTiming.softDropNextTick === frame.tick + 12;
      })
      .map((frame) => frame.tick);
    assert.equal(softDropTicks.length, 2, "the route must execute both requested soft-drop steps");
    assert.equal(softDropTicks[1]! - softDropTicks[0]!, 12, "the repeated soft drop must honour its 12-tick cadence");
    // The first drop is already due on the starting tick; only the second waits 12 ticks, then hard drop advances once more.
    assert.equal(heldResult.ticksAdvanced, 14, "canonical ticks include the due-now drop, the second 12-tick cadence and the final hard drop");
    assert.deepEqual(Array.from(heldResult.finalState.board), Array.from(expectedBoard));
  }
});

test("rejects a route when exhausted lock delay locks before its planned hard drop", () => {
  const base = createSimulation(seed);
  const startingState: SimulationState = {
    ...base,
    board: createEmptyBoard(),
    activePiece: { type: "O", orientation: 0, x: 0, y: BOARD_HEIGHT - 2 },
    lockDelay: createLockDelayState({
      grounded: true,
      elapsedGroundedTicks: 119,
      resetsUsed: 15,
    }),
  };
  const landing = hardDrop(startingState.board, startingState.activePiece);
  const expectedBoard = lockPiece(startingState.board, landing);
  const step: DownstackRouteStep = {
    piece: "O",
    landing,
    landingCells: pieceCells(landing),
    // The left tap is blocked by the wall. With all resets used, the 120th
    // grounded tick locks the O before the following hard-drop action.
    inputPath: ["left", "hard_drop"],
    board: Array.from(expectedBoard),
    garbageMask: Array.from(new Uint8Array(expectedBoard.length)),
    linesCleared: 0,
    clearedRows: [],
    garbageRowsCleared: 0,
    garbageRowsFed: 0,
    remainingGarbageRows: 0,
    objectiveComplete: true,
    topOut: false,
  };

  const result = executeDownstackRouteWithSimulation(startingState, [step]);
  assert.equal(result.status, "not-executable");
  if (result.status === "not-executable") {
    assert.match(result.reason, /locked before its route hard drop/i);
    assert.equal(result.ticksAdvanced, 1);
    assert.equal(result.frames[0]?.lockedPiece?.type, "O");
    assert.equal(result.frames[0]?.lockedPiece?.x, 0);
  }
});

test("rejects a geometric landing when canonical gravity changes the reachable route", () => {
  const base = createSimulation(seed);
  const board = createEmptyBoard();
  // The O can move left at its starting height, but after the due gravity
  // step the same move is blocked by this cell.
  board[(30 * BOARD_WIDTH) + 3] = 1;
  const startingPiece = { type: "O" as const, orientation: 0 as const, x: 3, y: 28 };
  const geometricLanding = hardDrop(board, startingPiece);
  const expectedBoard = lockPiece(board, geometricLanding);
  const startingState: SimulationState = {
    ...base,
    board,
    activePiece: startingPiece,
    dropTiming: createDropTimingState(239),
  };
  const step: DownstackRouteStep = {
    piece: "O",
    landing: geometricLanding,
    landingCells: pieceCells(geometricLanding),
    // Geometric search assumes the right-then-left path stays at one height.
    // Canonical gravity drops the piece between those taps, making the left
    // tap collide with the overhang and changing the eventual landing.
    inputPath: ["right", "left", "hard_drop"],
    board: Array.from(expectedBoard),
    garbageMask: Array.from(new Uint8Array(expectedBoard.length)),
    linesCleared: 0,
    clearedRows: [],
    garbageRowsCleared: 0,
    garbageRowsFed: 0,
    remainingGarbageRows: 0,
    objectiveComplete: true,
    topOut: false,
  };

  const result = executeDownstackRouteWithSimulation(startingState, [step]);
  assert.equal(result.status, "not-executable");
  if (result.status === "not-executable") {
    assert.match(result.reason, /landing differs from the geometric witness/i);
    assert.equal(result.frames[0]?.state.activePiece.y, 29);
    assert.equal(result.ticksAdvanced, 3);
  }
});

test("executes a two-piece route through canonical queue progression and garbage clear", () => {
  const base = createCheeseSimulation(seed, 1);
  const board = createEmptyBoard();
  const garbageMask = new Uint8Array(board.length);
  const bottom = (BOARD_HEIGHT - 1) * BOARD_WIDTH;
  for (const x of [0, 1, 2, 7, 8, 9]) {
    board[bottom + x] = 1;
    garbageMask[bottom + x] = 1;
  }

  const pieces = ["O", "O"] as const;
  const witness = inspectMultiPieceDownstackRoute(board, garbageMask, pieces, {
    maxNodes: 96,
    maxCandidatesPerNode: 128,
    maxRoutes: 32,
  });
  assert.equal(witness.status, "found");
  assert.equal(witness.route?.length, 2);
  const breadthFirstWitness = inspectMultiPieceDownstackRoute(board, garbageMask, pieces, {
    maxNodes: 96,
    maxCandidatesPerNode: 128,
    maxRoutes: 32,
    searchStrategy: "breadth-first",
  });
  const repeatedBreadthFirstWitness = inspectMultiPieceDownstackRoute(board, garbageMask, pieces, {
    maxNodes: 96,
    maxCandidatesPerNode: 128,
    maxRoutes: 32,
    searchStrategy: "breadth-first",
  });
  assert.equal(breadthFirstWitness.status, "found");
  assert.equal(breadthFirstWitness.route?.length, 2);
  assert.deepEqual(breadthFirstWitness, repeatedBreadthFirstWitness);
  assert.equal(breadthFirstWitness.nodesExpandedByDepth.length, pieces.length);
  assert.equal(breadthFirstWitness.candidatesExaminedByDepth.length, pieces.length);
  assert.equal(breadthFirstWitness.nodesExpandedByDepth.reduce((sum, count) => sum + count, 0), breadthFirstWitness.nodesExpanded);
  assert.equal(breadthFirstWitness.candidatesExaminedByDepth.reduce((sum, count) => sum + count, 0), breadthFirstWitness.candidatesExamined);
  const targetDirectedWitness = inspectMultiPieceDownstackRoute(board, garbageMask, pieces, {
    maxNodes: 96,
    maxCandidatesPerNode: 128,
    maxRoutes: 32,
    objective: "initial-bottom-garbage-row-clear",
    searchStrategy: "target-directed",
  });
  const repeatedTargetDirectedWitness = inspectMultiPieceDownstackRoute(board, garbageMask, pieces, {
    maxNodes: 96,
    maxCandidatesPerNode: 128,
    maxRoutes: 32,
    objective: "initial-bottom-garbage-row-clear",
    searchStrategy: "target-directed",
  });
  assert.equal(targetDirectedWitness.status, "found");
  assert.equal(targetDirectedWitness.route?.length, 2);
  assert.deepEqual(targetDirectedWitness, repeatedTargetDirectedWitness);
  const beamWitness = inspectMultiPieceDownstackRoute(board, garbageMask, pieces, {
    maxNodes: 96,
    maxCandidatesPerNode: 128,
    maxRoutes: 32,
    searchStrategy: "beam",
    beamWidth: 16,
  });
  const repeatedBeamWitness = inspectMultiPieceDownstackRoute(board, garbageMask, pieces, {
    maxNodes: 96,
    maxCandidatesPerNode: 128,
    maxRoutes: 32,
    searchStrategy: "beam",
    beamWidth: 16,
  });
  assert.equal(beamWitness.status, "found");
  assert.equal(beamWitness.route?.length, 2);
  assert.deepEqual(beamWitness, repeatedBeamWitness);
  // This small fixture retains the complete frontier.
  assert.equal(beamWitness.searchComplete, true);

  const prunedBeamWitness = inspectMultiPieceDownstackRoute(board, garbageMask, pieces, {
    maxNodes: 96,
    maxCandidatesPerNode: 128,
    maxRoutes: 32,
    searchStrategy: "beam",
    beamWidth: 1,
  });
  const repeatedPrunedBeamWitness = inspectMultiPieceDownstackRoute(board, garbageMask, pieces, {
    maxNodes: 96,
    maxCandidatesPerNode: 128,
    maxRoutes: 32,
    searchStrategy: "beam",
    beamWidth: 1,
  });
  assert.deepEqual(prunedBeamWitness, repeatedPrunedBeamWitness);
  assert.equal(prunedBeamWitness.searchComplete, false);
  const startingState: SimulationState = {
    ...base,
    board,
    garbageMask,
    activePiece: createSpawnState("O"),
    queue: {
      ...base.queue,
      pending: ["O", "O", ...base.queue.pending.slice(2)] as typeof base.queue.pending,
    },
    garbageRowsTarget: 1,
    garbageRowsCleared: 0,
    garbageCellsCleared: 0,
  };

  const execution = executeDownstackRouteWithSimulation(startingState, witness.route!);
  assert.equal(execution.status, "executable");
  if (execution.status !== "executable") return;
  assert.equal(execution.finalState.piecesLocked, 2);
  assert.equal(execution.finalState.garbageRowsCleared, 1);
  const breadthFirstExecution = executeDownstackRouteWithSimulation(startingState, breadthFirstWitness.route!);
  assert.equal(breadthFirstExecution.status, "executable");
  if (breadthFirstExecution.status === "executable") {
    assert.equal(breadthFirstExecution.finalState.piecesLocked, 2);
    assert.equal(breadthFirstExecution.finalState.garbageRowsCleared, 1);
    assert.deepEqual(Array.from(breadthFirstExecution.finalState.board), breadthFirstWitness.route![1]!.board);
  }
  const targetDirectedExecution = executeDownstackRouteWithSimulation(startingState, targetDirectedWitness.route!);
  assert.equal(targetDirectedExecution.status, "executable");
  if (targetDirectedExecution.status === "executable") {
    assert.equal(targetDirectedExecution.finalState.piecesLocked, 2);
    assert.equal(targetDirectedExecution.finalState.garbageRowsCleared, 1);
    assert.deepEqual(Array.from(targetDirectedExecution.finalState.board), targetDirectedWitness.route![1]!.board);
  }
  const beamExecution = executeDownstackRouteWithSimulation(startingState, beamWitness.route!);
  assert.equal(beamExecution.status, "executable");
  if (beamExecution.status === "executable") {
    assert.equal(beamExecution.finalState.piecesLocked, 2);
    assert.equal(beamExecution.finalState.garbageRowsCleared, 1);
    assert.deepEqual(Array.from(beamExecution.finalState.board), beamWitness.route![1]!.board);
  }
  assert.equal(execution.finalState.status, "complete");
  assert.deepEqual(Array.from(execution.finalState.board), witness.route![1]!.board);
  assert.deepEqual(
    Array.from(execution.finalState.garbageMask!),
    witness.route![1]!.garbageMask,
  );
  assert.ok(execution.frames.some((frame) => frame.lockedPiece?.type === "O"));
  assert.equal(execution.frames.filter((frame) => frame.lockedPiece !== null).length, 2);
});

test("executes an exact 100L refill route through the canonical tick engine", () => {
  const startingState = createCheeseRaceSimulation(seed, 1);
  const board = createEmptyBoard();
  const garbageMask = new Uint8Array(board.length);
  const bottom = (BOARD_HEIGHT - 1) * BOARD_WIDTH;

  // A deterministic four-cell opening lets the I piece clear the tracked row;
  // the next row must use the second recorded hole, not a generated guess.
  for (let x = 0; x < BOARD_WIDTH; x += 1) {
    if (x >= 3 && x <= 6) continue;
    board[bottom + x] = 1;
    garbageMask[bottom + x] = 1;
  }
  const holes = [...startingState.garbageHoles!];
  holes[1] = 2;
  const exactStart: SimulationState = {
    ...startingState,
    board,
    garbageMask,
    activePiece: { type: "I", orientation: 0, x: 3, y: 17 },
    garbageRowsTarget: 100,
    garbageRowsCleared: 0,
    garbageRowsGenerated: 1,
    garbageHoles: holes,
  };

  const witness = inspectMultiPieceDownstackRoute(board, garbageMask, ["I"], {
    maxNodes: 8,
    maxCandidatesPerNode: 128,
    refill: { holes, rowsGenerated: 1, rowsCleared: 0, rowsTarget: 100 },
  });
  assert.equal(witness.status, "found");
  assert.equal(witness.route?.length, 1);
  const execution = executeDownstackRouteWithSimulation(exactStart, witness.route!);

  assert.equal(execution.status, "executable");
  if (execution.status !== "executable") return;
  assert.equal(execution.finalState.garbageRowsCleared, 1);
  assert.equal(execution.finalState.garbageRowsGenerated, 2);
  assert.equal(execution.finalState.garbageRowsTarget, 100);
  assert.equal(execution.finalState.garbageHoles?.[1], 2);
  assert.equal(execution.finalState.board[bottom + 2], 0);
  assert.equal(execution.finalState.garbageMask?.[bottom + 2], 0);
  assert.equal(execution.finalState.board[bottom + 3], 1);
  assert.equal(execution.finalState.garbageMask?.[bottom + 3], 1);
});

test("releases controls held by the source replay before applying a fresh route tap", () => {
  const startingState = createSimulation(seed);
  const leftHeldState = {
    ...startingState,
    horizontal: {
      leftHeld: true,
      rightHeld: false,
      activeDirection: "left" as const,
      nextRepeatTick: startingState.nextTick + 40,
    },
  };
  const firstMove = movePiece(startingState.board, startingState.activePiece, -1, 0);
  assert.ok(firstMove);
  const landing = hardDrop(startingState.board, firstMove!);
  const expectedBoard = lockPiece(startingState.board, landing);
  const step: DownstackRouteStep = {
    piece: landing.type,
    landing,
    landingCells: pieceCells(landing),
    inputPath: ["left", "hard_drop"],
    board: Array.from(expectedBoard),
    garbageMask: Array.from(new Uint8Array(expectedBoard.length)),
    linesCleared: 0,
    clearedRows: [],
    garbageRowsCleared: 0,
    garbageRowsFed: 0,
    remainingGarbageRows: 0,
    objectiveComplete: true,
    topOut: false,
  };

  const result = executeDownstackRouteWithSimulation(leftHeldState, [step]);
  assert.equal(result.status, "executable");
  if (result.status === "executable") {
    assert.equal(result.frames.find((frame) => frame.lockedPiece)?.lockedPiece?.x, landing.x);
    assert.deepEqual(Array.from(result.finalState.board), Array.from(expectedBoard));
  }
});

test("rejects a geometric route when its expected landing differs from the canonical lock", () => {
  const startingState = createSimulation(seed);
  const landing = hardDrop(startingState.board, startingState.activePiece);
  const expectedBoard = lockPiece(startingState.board, landing);
  const step: DownstackRouteStep = {
    piece: landing.type,
    landing: { ...landing, x: landing.x + 1 },
    landingCells: pieceCells(landing),
    inputPath: ["hard_drop"],
    board: Array.from(expectedBoard),
    garbageMask: Array.from(new Uint8Array(expectedBoard.length)),
    linesCleared: 0,
    clearedRows: [],
    garbageRowsCleared: 0,
    garbageRowsFed: 0,
    remainingGarbageRows: 0,
    objectiveComplete: true,
    topOut: false,
  };

  const result = executeDownstackRouteWithSimulation(startingState, [step]);
  assert.equal(result.status, "not-executable");
  if (result.status === "not-executable") {
    assert.match(result.reason, /landing differs/i);
  }
});

test("next-piece downstack opportunities respect the active piece's current side of the field", () => {
  const board = createEmptyBoard();
  const garbageMask = new Uint8Array(board.length);

  // A deep wall separates the two four-column chambers. Starting above it
  // would let the piece travel across the board, so begin below its top.
  for (let y = 25; y < BOARD_HEIGHT; y += 1) {
    board[y * BOARD_WIDTH + 4] = 1;
    board[y * BOARD_WIDTH + 5] = 1;
  }

  const rowStart = (BOARD_HEIGHT - 1) * BOARD_WIDTH;
  // The row is otherwise solid, with its only gap at column 9. Only the
  // three cells in the right chamber are original garbage; the left side
  // and divider are ordinary stack cells.
  for (let x = 0; x < 9; x += 1) {
    board[rowStart + x] = 1;
  }
  for (const x of [6, 7, 8]) {
    garbageMask[rowStart + x] = 1;
  }

  const fromRightChamber = inspectNextPieceGarbageOpportunities(
    board,
    garbageMask,
    "I",
    { type: "I", orientation: 0, x: 6, y: 30 },
  );
  const fromLeftChamber = inspectNextPieceGarbageOpportunities(
    board,
    garbageMask,
    "I",
    { type: "I", orientation: 0, x: 0, y: 30 },
  );

  assert.ok(fromRightChamber.candidatePlacements > 0);
  assert.ok(fromLeftChamber.candidatePlacements > 0);
  assert.ok(fromRightChamber.placementsClearingGarbage > 0);
  assert.equal(fromLeftChamber.placementsClearingGarbage, 0);
  assert.equal(fromRightChamber.maximumGarbageRowsFromOnePlacement, 1);
  assert.equal(fromRightChamber.piece, "I");
  assert.ok(fromRightChamber.example);
  assert.equal(fromRightChamber.example!.landing.type, "I");
  assert.equal(fromRightChamber.example!.landingCells.length, 4);
  assert.equal(fromRightChamber.example!.garbageRowsCleared, 1);
  assert.equal(fromLeftChamber.example, null);
});

test("refreshes a multi-piece witness input path from the active piece's current position", () => {
  const board = createEmptyBoard();
  const garbageMask = new Uint8Array(board.length);
  const result = inspectNextPieceGarbageOpportunities(
    board,
    garbageMask,
    "O",
    { type: "O", orientation: 0, x: 5, y: 0 },
    { type: "O", orientation: 0, x: 0, y: 38 },
  );

  assert.ok(result.targetInputPath);
  assert.equal(result.targetInputPath!.at(-1), "hard_drop");
  assert.equal(result.targetInputPath!.filter((action) => action === "left").length, 5);
});

test("records actual Cheese board openings and the real next piece after a lock", () => {
  const record = cheeseReplay([
    { tick: 0, seq: 0, type: "press", action: "hard_drop" },
  ]);
  const observations = inspectReplayDownstackOpportunities(
    record,
    createReplayPlayback(record, options),
  );

  assert.equal(observations.length, 1);
  assert.equal(observations[0].tick, 0);
  assert.ok(observations[0].garbageRowsRemaining > 0);
  assert.equal(observations[0].openings.length, observations[0].garbageRowsRemaining);
  assert.equal(observations[0].status, "available");
  assert.ok(Array.isArray(observations[0].openingChanges));
  assert.ok(observations[0].nextPiece);
  assert.ok(observations[0].nextPiece!.candidatePlacements > 0);
  assert.ok(observations[0].placementImpact);
  assert.ok(observations[0].placementImpact!.candidateLandings > 0);
  assert.ok("multiPieceRoute" in observations[0]);
  if (observations[0].multiPieceRoute?.status === "found") {
    assert.ok(observations[0].multiPieceRoute.route);
    assert.ok(observations[0].multiPieceRoute.route!.length >= 1);
    assert.ok(observations[0].multiPieceRoute.route!.length <= 5);
    assert.ok(observations[0].routeStartState);
    assert.equal(
      observations[0].routeStartState!.activePiece.type,
      observations[0].multiPieceRoute.pieces[0],
    );
  } else {
    assert.equal(observations[0].routeStartState, null);
  }
  assert.ok(
    observations[0].placementImpact!.sampledAlternativeLandings <= 6,
  );
  assert.ok(
    observations[0].nextPiece!.placementsClearingGarbage
      <= observations[0].nextPiece!.candidatePlacements,
  );
  assert.equal(
    observations[0].practiceState === null,
    observations[0].practicePlacements === null,
  );
  if (observations[0].practiceState) {
    assert.equal(observations[0].practiceState.status, "active");
    assert.ok([1, 2, 3].includes(observations[0].practicePlacements!));
    assert.ok(observations[0].practiceState.garbageMask);
  }
  if (observations[0].nextPiece!.placementsClearingGarbage > 0) {
    assert.ok(observations[0].nextPiece!.example);
    assert.equal(observations[0].nextPiece!.example!.landingCells.length, 4);
  }
});

// Scripted alternating one-cell movement + hard drops exercise the canonical replay path;
// these controlled traces are not presented as human play or a skill-quality benchmark.
test("analyses deterministic multi-lock Cheese replays across 10L, 18L and 100L", () => {
  const seeds = [
    seed,
    ["87654321", "0fedcba9", "c3d2e1f0", "8796a5b4"] as unknown as SeedWordsHex,
    ["a1b2c3d4", "10293847", "55667788", "90abcdef"] as unknown as SeedWordsHex,
    ["fedcba98", "76543210", "13579bdf", "2468ace0"] as unknown as SeedWordsHex,
  ] as const;
  const targets = [
    {
      label: "10L",
      challenge: {
        mode: "cheese" as const,
        garbage_height: 10,
        garbage_generator_version: "utetris.cheese-garbage-v1" as const,
      },
    },
    {
      label: "18L",
      challenge: {
        mode: "cheese" as const,
        garbage_height: 18,
        garbage_generator_version: "utetris.cheese-garbage-v1" as const,
      },
    },
    {
      label: "100L",
      challenge: {
        mode: "cheese" as const,
        garbage_height: 10,
        garbage_rows_target: 100 as const,
        garbage_generator_version: CHEESE_RACE_GARBAGE_GENERATOR_VERSION,
      },
    },
  ];

  let replayCount = 0;
  let observedLockCount = 0;
  let simulatedLockCount = 0;
  for (let seedIndex = 0; seedIndex < seeds.length; seedIndex += 1) {
    for (const target of targets) {
      let state = target.label === "100L"
        ? createCheeseRaceSimulation(seeds[seedIndex], 10)
        : createCheeseSimulation(seeds[seedIndex], target.label === "10L" ? 10 : 18);
      const events: ReplayRecord["events"][number][] = [];
      for (let tick = 0; tick < 3 && state.status === "active"; tick += 1) {
        const control = (seedIndex + tick) % 2 === 0 ? "left" as const : "right" as const;
        const seq = tick * 3;
        const tickEvents: ReplayRecord["events"][number][] = [
          { tick, seq, type: "key_down", control },
          { tick, seq: seq + 1, type: "press", action: "hard_drop" },
          { tick, seq: seq + 2, type: "key_up", control },
        ];
        events.push(...tickEvents);
        state = advanceSimulationTickWithTransitions(state, tickEvents).state;
      }
      const durationTicks = state.elapsedTicks;
      const replayOptions = { ...options, maxDurationTicks: Math.max(options.maxDurationTicks, durationTicks) };
      const record: ReplayRecord = {
        ...cheeseReplay(events, durationTicks),
        seed: seeds[seedIndex],
        challenge: target.challenge,
      };
      const playback = createReplayPlayback(record, replayOptions);
      const final = playback.seek(durationTicks);
      assert.equal(final.state.piecesLocked, state.piecesLocked, `${target.label} seed ${seedIndex + 1}`);
      assert.ok(final.state.garbageMask, `${target.label} seed ${seedIndex + 1}`);

      const observations = inspectReplayDownstackOpportunities(record, playback, 32);
      const repeated = inspectReplayDownstackOpportunities(
        record,
        createReplayPlayback(record, replayOptions),
        32,
      );
      assert.equal(observations.length, state.piecesLocked, `${target.label} seed ${seedIndex + 1}`);
      assert.deepEqual(observations, repeated, `${target.label} seed ${seedIndex + 1} deterministic analysis`);
      assert.deepEqual(observations.map((item) => item.tick), Array.from({ length: state.piecesLocked }, (_, index) => index));
      for (const observation of observations) {
        assert.ok(observation.lockedPiece, `${target.label} seed ${seedIndex + 1}`);
        assert.ok(observation.garbageRowsRemaining >= 0, `${target.label} seed ${seedIndex + 1}`);
        if (target.label === "100L") {
          // Only generated rows exist on the board; future target rows are not yet present.
          assert.ok(
            observation.openings.length <= observation.garbageRowsRemaining,
            `${target.label} seed ${seedIndex + 1}`,
          );
        } else {
          // Covered holes remain original garbage rows but are not currently open.
          assert.ok(
            observation.openings.length <= observation.garbageRowsRemaining,
            `${target.label} seed ${seedIndex + 1}`,
          );
        }
        if (observation.placementImpact) {
          assert.equal(observation.placementImpact.lockedPiece, observation.lockedPiece.type);
          assert.ok(observation.placementImpact.candidateLandings > 0);
        }
      }
      if (target.label === "100L") {
        assert.equal(final.state.garbageRowsTarget, 100);
        assert.equal(final.state.garbageHoles?.length, 100);
        assert.ok((final.state.garbageRowsGenerated ?? 0) >= 10);
        assert.ok((final.state.garbageRowsGenerated ?? 0) <= 100);
      }
      replayCount += 1;
      observedLockCount += observations.length;
      simulatedLockCount += state.piecesLocked;
    }
  }

  assert.equal(replayCount, 12);
  assert.equal(observedLockCount, simulatedLockCount);
  assert.ok(observedLockCount >= 24, `expected at least 24 observed locks, received ${observedLockCount}`);
});

// A bounded route-search policy produces reproducible garbage-directed traces.
// This is solver-guided synthetic play, not human behaviour or a skill benchmark.
test("replays solver-guided garbage-directed placements through canonical Cheese ticks", (t) => {
  const seeds = [
    seed,
    ["87654321", "0fedcba9", "c3d2e1f0", "8796a5b4"] as unknown as SeedWordsHex,
    ["a1b2c3d4", "10293847", "55667788", "90abcdef"] as unknown as SeedWordsHex,
    ["fedcba98", "76543210", "13579bdf", "2468ace0"] as unknown as SeedWordsHex,
  ] as const;
  const targets = [
    { label: "10L", create: (caseSeed: SeedWordsHex) => createCheeseSimulation(caseSeed, 10), challenge: { mode: "cheese" as const, garbage_height: 10, garbage_generator_version: "utetris.cheese-garbage-v1" as const } },
    { label: "18L", create: (caseSeed: SeedWordsHex) => createCheeseSimulation(caseSeed, 18), challenge: { mode: "cheese" as const, garbage_height: 18, garbage_generator_version: "utetris.cheese-garbage-v1" as const } },
    { label: "100L", create: (caseSeed: SeedWordsHex) => createCheeseRaceSimulation(caseSeed, 10), challenge: { mode: "cheese" as const, garbage_height: 10, garbage_rows_target: 100 as const, garbage_generator_version: CHEESE_RACE_GARBAGE_GENERATOR_VERSION } },
  ];
  let replayCount = 0;
  let routeGuidedPlacements = 0;
  let directClearPlacements = 0;
  let fallbackPlacements = 0;
  let lockObservations = 0;
  let routeSearchCount = 0;
  const routeDepths: number[] = [];
  const runOutcomes: Array<{ target: string; locks: number; garbageRowsCleared: number; status: SimulationState["status"] }> = [];

  for (const caseSeed of seeds) {
    for (const target of targets) {
      let state = target.create(caseSeed);
      const events: ReplayRecord["events"][number][] = [];
      let nextSequence = 0;
      for (let lock = 0; lock < 6 && state.status === "active"; lock += 1) {
        // Search from every exact post-lock position, not just the replay start.
        // The active piece and queue have advanced through canonical simulation,
        // so each witness is tied to the actual state reached by the prior locks.
        const route = inspectReplayPositionMultiPieceDownstackRoute(state, {
          maxNodes: 48,
          maxCandidatesPerNode: 8,
          maxRoutes: 2,
        });
        routeSearchCount += 1;
        const direct = state.garbageMask
          ? inspectNextPieceGarbageOpportunities(
              state.board,
              state.garbageMask,
              state.activePiece.type,
              state.activePiece,
            )
          : null;
        const path = route?.route?.[0]?.inputPath ??
          direct?.example?.inputPath ??
          ["hard_drop" as const];
        if (route?.route?.[0]) {
          routeGuidedPlacements += 1;
          routeDepths.push(route.route.length);
        } else if (direct?.example) directClearPlacements += 1;
        else fallbackPlacements += 1;

        const beforeLocks = state.piecesLocked;
        for (const action of path) {
          const tick = state.nextTick;
          const seq = nextSequence;
          if (action === "left" || action === "right") {
            events.push(
              { tick, seq, type: "key_down", control: action },
              { tick, seq: seq + 1, type: "key_up", control: action },
            );
            nextSequence += 2;
          } else if (action === "down") {
            events.push(
              { tick, seq, type: "key_down", control: "soft_drop" },
              { tick, seq: seq + 1, type: "key_up", control: "soft_drop" },
            );
            nextSequence += 2;
          } else if (action === "rotate_cw" || action === "rotate_ccw") {
            events.push({ tick, seq, type: "press", action: action === "rotate_cw" ? "rotate_clockwise" : "rotate_counter_clockwise" });
            nextSequence += 1;
          } else {
            events.push({ tick, seq, type: "press", action: "hard_drop" });
            nextSequence += 1;
          }
          state = advanceSimulationTickWithTransitions(state, events.filter((event) => event.tick === tick)).state;
          // The replay event list is assembled independently from the same deterministic state.
          if (state.status !== "active" || state.piecesLocked > beforeLocks) break;
        }
        if (state.piecesLocked === beforeLocks) {
          const tick = state.nextTick;
          const drop = { tick, seq: nextSequence, type: "press" as const, action: "hard_drop" as const };
          nextSequence += 1;
          events.push(drop);
          state = advanceSimulationTickWithTransitions(state, [drop]).state;
        }
        assert.equal(state.piecesLocked, beforeLocks + 1, target.label + " lock " + lock);
      }

      const record: ReplayRecord = {
        ...cheeseReplay(events, state.elapsedTicks),
        seed: caseSeed,
        challenge: target.challenge,
      };
      const replayOptions = { ...options, maxDurationTicks: Math.max(options.maxDurationTicks, state.elapsedTicks) };
      const playback = createReplayPlayback(record, replayOptions);
      const final = playback.seek(state.elapsedTicks);
      assert.equal(final.state.piecesLocked, state.piecesLocked, target.label);
      const observations = inspectReplayDownstackOpportunities(record, playback, 32);
      assert.equal(observations.length, state.piecesLocked, target.label);
      assert.deepEqual(
        observations,
        inspectReplayDownstackOpportunities(record, createReplayPlayback(record, replayOptions), 32),
        target.label + " deterministic replay-derived analysis",
      );
      lockObservations += observations.length;
      replayCount += 1;
      runOutcomes.push({
        target: target.label,
        locks: state.piecesLocked,
        garbageRowsCleared: state.garbageRowsCleared ?? 0,
        status: state.status,
      });
    }
  }

  assert.equal(replayCount, 12);
  const selectedPlacements = routeGuidedPlacements + directClearPlacements + fallbackPlacements;
  assert.equal(selectedPlacements, lockObservations);
  assert.equal(routeSearchCount, lockObservations, "each observed lock must receive a bounded search from its exact post-lock state");
  assert.ok(lockObservations >= 48, `expected at least 48 observed placements across the expanded traces, received ${lockObservations}`);
  assert.ok(routeGuidedPlacements + directClearPlacements > 0, "at least one placement should follow a discovered route or direct-clear witness");
  t.diagnostic("Synthetic policy coverage: " + JSON.stringify({
    replayCount,
    lockObservations,
    routeSearchCount,
    routeGuidedPlacements,
    directClearPlacements,
    fallbackPlacements,
    routeDepths,
    runOutcomes,
  }));
});

test("rejects a garbage mask that marks an empty cell", () => {
  const board = createEmptyBoard();
  const garbageMask = new Uint8Array(board.length);
  garbageMask[BOARD_WIDTH * (BOARD_HEIGHT - 1)] = 1;
  assert.throws(
    () => inspectNextPieceGarbageOpportunities(board, garbageMask, "I"),
    /cannot mark an empty board cell/,
  );
});

test("rejects an excessive replay sample size", () => {
  const record = cheeseReplay([{ tick: 0, seq: 0, type: "press", action: "hard_drop" }]);
  assert.throws(
    () => inspectReplayDownstackOpportunities(record, createReplayPlayback(record, options), 33),
    /sample size/,
  );
});

test("does not produce downstack coaching observations for ordinary Sprint replays", () => {
  const record: ReplayRecord = {
    replay_schema_version: REPLAY_SCHEMA_VERSION,
    ruleset_id: RULESET_ID,
    ruleset_version: RULESET_VERSION,
    randomiser_version: RANDOMISER_VERSION,
    seed,
    simulation_build_id: options.simulationBuildId,
    duration_ticks: 1,
    events: [{ tick: 0, seq: 0, type: "press", action: "hard_drop" }],
    expected_result: null,
  };
  assert.deepEqual(
    inspectReplayDownstackOpportunities(record, createReplayPlayback(record, options)),
    [],
  );
});

test("finds a real two-piece setup route without claiming it is a timed or optimal route", () => {
  const board = createEmptyBoard();
  const garbageMask = new Uint8Array(board.length);
  const bottom = (BOARD_HEIGHT - 1) * BOARD_WIDTH;
  for (const x of [0, 1, 2, 7, 8, 9]) {
    board[bottom + x] = 1;
    garbageMask[bottom + x] = 1;
  }

  // The I can already clear the four-cell opening without a setup, so an
  // O-then-I sequence must not be labelled as a newly created route.
  const preExistingRoute = inspectTwoPieceSetupRoutes(board, garbageMask, "O", "I");
  assert.equal(preExistingRoute.setupRoutes, 0);
  assert.equal(preExistingRoute.example, null);

  // Two O pieces can fill the four-cell opening in sequence. The first O
  // alone does not clear garbage; it creates a new landing route for the second.
  const result = inspectTwoPieceSetupRoutes(board, garbageMask, "O", "O");
  assert.ok(result.firstPiecePlacements > 0);
  assert.ok(result.firstPlacementsWithRoute > 0);
  assert.ok(result.setupRoutes > 0);
  assert.equal(result.firstPiece, "O");
  assert.equal(result.secondPiece, "O");
  assert.equal(result.maximumGarbageRowsFromOneSetupRoute, 1);
  assert.ok(result.example);
  assert.equal(result.example!.firstLanding.type, "O");
  assert.equal(result.example!.secondLanding.type, "O");
  assert.equal(result.example!.garbageRowsClearedBySecond, 1);
  assert.equal(result.example!.firstLandingCells.length, 4);
  assert.equal(result.example!.secondLandingCells.length, 4);
  assert.equal(result.example!.firstInputPath.at(-1), "hard_drop");
  assert.equal(result.example!.secondInputPath.at(-1), "hard_drop");
  assert.ok(result.example!.openingChanges.length > 0);
  assert.ok(result.example!.openingChanges.some((change) =>
    change.beforeColumns.length > change.afterColumns.length,
  ));

  // Compare real route witnesses from the same starting board and exact O,O queue.
  // The first O temporarily occupies two original opening columns; the second
  // O completes the clear. This is a factual access trace, not an efficiency grade.
  const routeSearch = inspectMultiPieceDownstackRoute(board, garbageMask, ["O", "O"], {
    maxNodes: 96,
    maxCandidatesPerNode: 128,
    maxRoutes: 32,
  });
  assert.equal(routeSearch.status, "found");
  assert.ok(routeSearch.comparisons.length > 0);
  assert.ok(routeSearch.comparisons.some((comparison) =>
    comparison.firstPlacementOpeningAccess.some((opening) =>
      opening.status === "covered-by-first-placement",
    ),
  ));
  assert.ok(routeSearch.comparisons.some((comparison) =>
    comparison.firstPlacementOpeningAccess.some((opening) =>
      opening.status === "still-open",
    ),
  ));
  assert.ok(routeSearch.comparisons.every((comparison) =>
    comparison.placementsToFirstGarbageClear === 2,
  ));
});

test("three-piece recovery search does not invent a route when no original garbage exists", () => {
  const board = createEmptyBoard();
  const garbageMask = new Uint8Array(board.length);
  const result = inspectThreePieceRecoveryRoute(
    board,
    garbageMask,
    "O",
    "T",
    "I",
  );
  assert.equal(result.example, null);
  assert.equal(result.firstPiece, "O");
  assert.equal(result.secondPiece, "T");
  assert.equal(result.thirdPiece, "I");
  assert.ok(result.sampledFirstLandings > 0);
  assert.ok(result.sampledFirstLandings <= 8);
});

test("finds a bounded three-piece route that creates new access to original garbage", () => {
  const board = createEmptyBoard();
  const garbageMask = new Uint8Array(board.length);
  const upperRow = (BOARD_HEIGHT - 3) * BOARD_WIDTH;
  const middleRow = (BOARD_HEIGHT - 2) * BOARD_WIDTH;
  const bottomRow = (BOARD_HEIGHT - 1) * BOARD_WIDTH;

  // A player-built overhang blocks the direct route to the four-cell opening.
  board[upperRow + 4] = 1;
  board[middleRow + 7] = 1;
  board[middleRow + 8] = 1;
  for (let x = 4; x < BOARD_WIDTH; x += 1) {
    board[bottomRow + x] = 1;
    garbageMask[bottomRow + x] = 1;
  }

  const result = inspectThreePieceRecoveryRoute(
    board,
    garbageMask,
    "Z",
    "T",
    "L",
    { type: "Z", orientation: 0, x: 5, y: 18 },
  );

  assert.ok(result.example, "expected a reproducible three-piece recovery witness");
  assert.equal(result.firstPiece, "Z");
  assert.equal(result.secondPiece, "T");
  assert.equal(result.thirdPiece, "L");
  assert.equal(result.example!.firstLanding.type, "Z");
  assert.equal(result.example!.secondLanding.type, "T");
  assert.equal(result.example!.thirdLanding.type, "L");
  assert.equal(result.example!.firstInputPath.at(-1), "hard_drop");
  assert.equal(result.example!.secondInputPath.at(-1), "hard_drop");
  assert.equal(result.example!.thirdInputPath.at(-1), "hard_drop");
  assert.equal(result.example!.garbageRowsClearedByThird, 1);
  assert.equal(result.example!.stages.length, 3);
  for (const stage of result.example!.stages) {
    assert.equal(stage.board.length, BOARD_WIDTH * BOARD_HEIGHT);
    assert.equal(stage.garbageMask.length, BOARD_WIDTH * BOARD_HEIGHT);
  }
  for (const cell of result.example!.firstLandingCells) {
    assert.equal(result.example!.stages[0].board[cell.y * BOARD_WIDTH + cell.x], 1);
    assert.equal(result.example!.stages[0].garbageMask[cell.y * BOARD_WIDTH + cell.x], 0);
  }
  for (const cell of result.example!.secondLandingCells) {
    assert.equal(result.example!.stages[1].board[cell.y * BOARD_WIDTH + cell.x], 1);
    assert.equal(result.example!.stages[1].garbageMask[cell.y * BOARD_WIDTH + cell.x], 0);
  }
  for (const cell of result.example!.thirdLandingCells) {
    assert.equal(result.example!.stages[2].board[cell.y * BOARD_WIDTH + cell.x], 1);
    assert.equal(result.example!.stages[2].garbageMask[cell.y * BOARD_WIDTH + cell.x], 0);
  }
  assert.ok(result.sampledFirstLandings <= 8);
});

test("compares the actual lock with alternate landings by next-piece garbage options", () => {
  const board = createEmptyBoard();
  const garbageMask = new Uint8Array(board.length);
  const bottom = (BOARD_HEIGHT - 1) * BOARD_WIDTH;
  for (const x of [0, 1, 2, 7, 8, 9]) {
    board[bottom + x] = 1;
    garbageMask[bottom + x] = 1;
  }

  const spawn = { type: "O" as const, orientation: 0 as const, x: 3, y: 0 };
  const actualLanding = { ...spawn, y: BOARD_HEIGHT - 2 };
  const impact = inspectDownstackPlacementImpact(
    board,
    garbageMask,
    spawn,
    actualLanding,
    "I",
  );

  assert.ok(impact);
  assert.equal(impact.lockedPiece, "O");
  assert.equal(impact.nextPiece, "I");
  assert.ok(impact.candidateLandings > 1);
  assert.ok(impact.sampledAlternativeLandings > 0);
  assert.ok(impact.minimumNextPieceClearOptions <= impact.actualNextPieceClearOptions);
  assert.ok(impact.actualNextPieceClearOptions <= impact.maximumNextPieceClearOptions);
  assert.ok(impact.alternativeLandingsWithMoreOptions > 0);
  assert.ok(impact.maximumNextPieceClearOptions > impact.actualNextPieceClearOptions);
});


test("reports empty cells filled in surviving original-garbage rows through compaction", () => {
  const beforeBoard = createEmptyBoard();
  const beforeMask = new Uint8Array(beforeBoard.length);
  const afterBoard = createEmptyBoard();
  const afterMask = new Uint8Array(afterBoard.length);
  const firstRow = BOARD_HEIGHT - 3;
  const secondRow = BOARD_HEIGHT - 1;

  // First original-garbage row has two empty cells. The left cell is filled;
  // the right empty cell remains. A separate full row below it is cleared, so
  // the first row moves down by one position.
  for (let x = 0; x < BOARD_WIDTH; x += 1) {
    if (x !== 2 && x !== 7) {
      beforeBoard[firstRow * BOARD_WIDTH + x] = 1;
      beforeMask[firstRow * BOARD_WIDTH + x] = 1;
    }
    beforeBoard[secondRow * BOARD_WIDTH + x] = 1;
    beforeMask[secondRow * BOARD_WIDTH + x] = 1;
  }
  beforeBoard[firstRow * BOARD_WIDTH + 7] = 0;
  beforeMask[firstRow * BOARD_WIDTH + 7] = 0;

  // Construct the resulting board/mask directly: the row at firstRow was
  // shifted down by the cleared bottom row, and its column-2 hole was filled.
  afterBoard.set(beforeBoard);
  afterMask.set(beforeMask);
  afterBoard[firstRow * BOARD_WIDTH + 2] = 1;
  afterBoard[firstRow * BOARD_WIDTH + 7] = 0;
  afterMask[firstRow * BOARD_WIDTH + 2] = 0;
  afterMask[firstRow * BOARD_WIDTH + 7] = 0;
  const clearedRows = [secondRow];

  // Rebuild the compacted arrays to represent the actual line-clear result.
  const compactedBoard = createEmptyBoard();
  const compactedMask = new Uint8Array(afterMask.length);
  for (let row = 0; row < BOARD_HEIGHT; row += 1) {
    if (row === secondRow) continue;
    const destination = row + 1;
    compactedBoard.set(afterBoard.subarray(row * BOARD_WIDTH, (row + 1) * BOARD_WIDTH), destination * BOARD_WIDTH);
    compactedMask.set(afterMask.subarray(row * BOARD_WIDTH, (row + 1) * BOARD_WIDTH), destination * BOARD_WIDTH);
  }

  const changes = inspectGarbageOpeningChanges(
    beforeBoard,
    beforeMask,
    compactedBoard,
    compactedMask,
    clearedRows,
  );
  assert.deepEqual(changes, [{
    row: firstRow,
    afterRow: firstRow + 1,
    blockedColumns: [2],
    remainingColumns: [7],
  }]);

  // A 100L refill pushes the compacted field up by one more row. The same
  // original-garbage row therefore returns to its starting row index.
  const refilledBoard = compactedBoard.slice();
  const refilledMask = compactedMask.slice();
  refilledBoard.copyWithin(0, BOARD_WIDTH);
  refilledMask.copyWithin(0, BOARD_WIDTH);
  const refillBottom = (BOARD_HEIGHT - 1) * BOARD_WIDTH;
  refilledBoard.fill(1, refillBottom, refillBottom + BOARD_WIDTH);
  refilledMask.fill(1, refillBottom, refillBottom + BOARD_WIDTH);
  refilledBoard[refillBottom + 4] = 0;
  refilledMask[refillBottom + 4] = 0;
  const refilledChanges = inspectGarbageOpeningChanges(
    beforeBoard,
    beforeMask,
    refilledBoard,
    refilledMask,
    clearedRows,
    1,
  );
  assert.deepEqual(refilledChanges, [{
    row: firstRow,
    afterRow: firstRow,
    blockedColumns: [2],
    remainingColumns: [7],
  }]);
});


test("rejects invalid row metadata and inconsistent garbage masks for opening changes", () => {
  const board = createEmptyBoard();
  const mask = new Uint8Array(board.length);
  const afterBoard = board.slice();
  const afterMask = mask.slice();

  assert.throws(
    () => inspectGarbageOpeningChanges(board, mask, afterBoard, afterMask, [BOARD_HEIGHT]),
    /unique board row indices/,
  );
  assert.throws(
    () => inspectGarbageOpeningChanges(board, mask, afterBoard, afterMask, [1, 1]),
    /unique board row indices/,
  );

  const invalidMask = mask.slice();
  invalidMask[0] = 1;
  assert.throws(
    () => inspectGarbageOpeningChanges(board, invalidMask, afterBoard, afterMask, []),
    /cannot mark an empty board cell/,
  );
});


test("finds a reproducible multi-piece route using a five-piece known preview", () => {
  const board = createEmptyBoard();
  const garbageMask = new Uint8Array(board.length);
  const bottom = (BOARD_HEIGHT - 1) * BOARD_WIDTH;
  for (const x of [0, 1, 2, 7, 8, 9]) {
    board[bottom + x] = 1;
    garbageMask[bottom + x] = 1;
  }

  const result = inspectMultiPieceDownstackRoute(
    board,
    garbageMask,
    ["O", "O", "T", "I", "S"],
    { maxNodes: 96, maxCandidatesPerNode: 64 },
  );

  assert.equal(result.status, "found");
  assert.ok(result.route);
  assert.ok(result.route!.length >= 2 && result.route!.length <= 5);
  assert.deepEqual(
    result.route!.map((step) => step.piece),
    result.pieces.slice(0, result.route!.length),
  );
  assert.ok(result.route!.slice(0, -1).every((step) => step.garbageRowsCleared === 0));
  assert.equal(result.route!.at(-1)!.garbageRowsCleared, 1);
  assert.equal(result.route!.at(-1)!.remainingGarbageRows, 0);
  assert.equal(result.route![0].inputPath.at(-1), "hard_drop");
  assert.equal(result.route![1].inputPath.at(-1), "hard_drop");
  assert.equal(result.route![1].board.length, BOARD_WIDTH * BOARD_HEIGHT);
  assert.equal(result.route![1].garbageMask.length, BOARD_WIDTH * BOARD_HEIGHT);
  assert.equal(typeof result.searchComplete, "boolean");
  assert.ok(result.limitations.some((limitation) => limitation.includes("not a fastest, safest, best or optimal route")));
  assert.ok(result.nodesExpanded <= result.nodeBudget);
  assert.ok(result.nodesDiscovered <= result.nodeBudget);
  assert.ok(result.nodesDiscovered >= result.nodesExpanded);
  assert.ok(result.candidatesExamined > 0);
});

test("bottom-row objective continues after an upper garbage row clears and tracks the target", () => {
  const board = createEmptyBoard();
  const garbageMask = new Uint8Array(board.length);
  const upperRow = BOARD_HEIGHT - 2;
  const bottomRow = BOARD_HEIGHT - 1;
  const upperStart = upperRow * BOARD_WIDTH;
  const bottomStart = bottomRow * BOARD_WIDTH;

  // The first T's single lower cell clears the upper row. Its three upper
  // cells fall into that row; the next T can then clear the bottom-row hole.
  for (let x = 0; x < BOARD_WIDTH; x += 1) {
    if (x !== 4) {
      board[upperStart + x] = 1;
      garbageMask[upperStart + x] = 1;
    }
    if (x !== 8) {
      board[bottomStart + x] = 1;
      garbageMask[bottomStart + x] = 1;
    }
  }

  const result = inspectMultiPieceDownstackRoute(board, garbageMask, ["T", "T"], {
    maxNodes: 512,
    maxCandidatesPerNode: 128,
    maxRoutes: 8,
    refill: {
      holes: [4, 8, 6, ...Array(97).fill(8)],
      rowsGenerated: 2,
      rowsCleared: 0,
      rowsTarget: 100,
    },
    objective: "initial-bottom-garbage-row-clear",
  });

  assert.equal(result.objective, "initial-bottom-garbage-row-clear");
  assert.equal(result.status, "found");
  assert.ok(result.route);
  assert.equal(result.route.length, 2);
  assert.equal(result.route[0]?.garbageRowsCleared, 1);
  assert.equal(result.route[0]?.garbageRowsFed, 1);
  assert.ok(result.route[1]?.garbageRowsCleared >= 1);
  assert.equal(result.route[1]?.garbageRowsFed, 1);
  const finalBottomRow = result.route[1]?.board.slice(bottomStart, bottomStart + BOARD_WIDTH);
  assert.equal(finalBottomRow?.[8], 0);
  assert.equal(finalBottomRow?.[6], 1);
  assert.deepEqual(result.route[0]?.clearedRows, [upperRow]);
  assert.ok(result.route[1]?.clearedRows.includes(bottomRow - 1));
  const bottomTrace = result.comparisons[0]?.residueTraces.find(
    (trace) => trace.initialGarbageRow === bottomRow,
  );
  assert.equal(bottomTrace?.garbageRowClearedAtPlacement, 2);
  assert.equal(bottomTrace?.holeColumn, 8, "the route must switch from the upper row's column-4 hole to the lower row's column-8 hole");
});

test("bottom-row objective does not count a clear that immediately tops out", () => {
  const board = createEmptyBoard();
  const garbageMask = new Uint8Array(board.length);
  board[0] = 1;
  garbageMask[0] = 0;
  const bottom = (BOARD_HEIGHT - 1) * BOARD_WIDTH;
  for (let x = 0; x < BOARD_WIDTH; x += 1) {
    if (x === 4) continue;
    board[bottom + x] = 1;
    garbageMask[bottom + x] = 1;
  }

  const result = inspectMultiPieceDownstackRoute(board, garbageMask, ["T"], {
    maxNodes: 512,
    maxCandidatesPerNode: 128,
    objective: "initial-bottom-garbage-row-clear",
  });

  assert.equal(result.status, "not-found-within-search");
  assert.equal(result.routes.length, 0);
});


test("removes a player-built cover before switching between two original garbage holes", () => {
  const board = createEmptyBoard();
  const garbageMask = new Uint8Array(board.length);
  const coverRow = BOARD_HEIGHT - 3;
  const upperGarbageRow = BOARD_HEIGHT - 2;
  const bottomGarbageRow = BOARD_HEIGHT - 1;
  const coverStart = coverRow * BOARD_WIDTH;
  const upperStart = upperGarbageRow * BOARD_WIDTH;
  const bottomStart = bottomGarbageRow * BOARD_WIDTH;

  // Three adjacent cells are open for the first T. The filled cell at
  // column 4 genuinely covers the upper garbage hole beneath this row.
  // The lower original-garbage row has a different hole at column 8.
  for (let x = 0; x < BOARD_WIDTH; x += 1) {
    if (x >= 3) board[coverStart + x] = 1;
    if (x !== 4) {
      board[upperStart + x] = 1;
      garbageMask[upperStart + x] = 1;
    }
    if (x !== 8) {
      board[bottomStart + x] = 1;
      garbageMask[bottomStart + x] = 1;
    }
  }

  const result = inspectMultiPieceDownstackRoute(board, garbageMask, ["T", "T", "T"], {
    maxNodes: 512,
    maxCandidatesPerNode: 128,
    maxRoutes: 8,
    objective: "initial-bottom-garbage-row-clear",
  });

  assert.equal(result.status, "found");
  assert.ok(result.route);
  assert.equal(result.route.length, 3);
  assert.deepEqual(result.route.map(step => step.piece), ["T", "T", "T"]);
  assert.deepEqual(result.route.map(step => step.clearedRows), [
    [coverRow],
    [upperGarbageRow],
    [bottomGarbageRow],
  ]);
  assert.deepEqual(result.route.map(step => step.garbageRowsCleared), [0, 1, 1]);
  assert.deepEqual(result.route.map(step => step.remainingGarbageRows), [2, 1, 0]);

  const comparison = result.comparisons[0];
  const upperTrace = comparison?.residueTraces.find(trace => trace.initialGarbageRow === upperGarbageRow);
  assert.equal(upperTrace?.holeColumn, 4);
  assert.equal(upperTrace?.initialPlayerCellsAboveHole, 1);
  assert.equal(upperTrace?.residueClearedAtPlacement, 1);
  assert.equal(upperTrace?.residueClearedByLineClear, true);
  assert.equal(upperTrace?.garbageRowClearedAtPlacement, 2);

  const lowerTrace = comparison?.residueTraces.find(trace => trace.initialGarbageRow === bottomGarbageRow);
  assert.equal(lowerTrace?.holeColumn, 8);
  assert.equal(lowerTrace?.garbageRowClearedAtPlacement, 3);

  // The witness must also survive the canonical tick engine from the exact
  // active-piece and queue state that a player would have at this position.
  const base = createCheeseSimulation(seed, 2);
  const startingState: SimulationState = {
    ...base,
    board,
    garbageMask,
    activePiece: createSpawnState("T"),
    queue: {
      ...base.queue,
      pending: ["T", "T", ...base.queue.pending.slice(2)] as typeof base.queue.pending,
    },
    garbageRowsTarget: 2,
    garbageRowsCleared: 0,
    garbageCellsCleared: 0,
  };
  const execution = executeDownstackRouteWithSimulation(startingState, result.route);
  assert.equal(execution.status, "executable");
  if (execution.status === "executable") {
    assert.equal(execution.finalState.garbageRowsCleared, 2);
    assert.equal(execution.finalState.piecesLocked, 3);
    assert.deepEqual(Array.from(execution.finalState.board), result.route[2]!.board);
    assert.deepEqual(Array.from(execution.finalState.garbageMask!), result.route[2]!.garbageMask);
  }
});

test("bottom-row objective advances the exact refill cursor across multiple upper clears", () => {
  const board = createEmptyBoard();
  const garbageMask = new Uint8Array(board.length);
  const rows = [BOARD_HEIGHT - 3, BOARD_HEIGHT - 2, BOARD_HEIGHT - 1];
  const holes = [0, 4, 8, 2, 6, 9, ...Array(94).fill(5)];
  for (let index = 0; index < rows.length; index += 1) {
    const start = rows[index]! * BOARD_WIDTH;
    for (let x = 0; x < BOARD_WIDTH; x += 1) {
      if (x === holes[index]) continue;
      board[start + x] = 1;
      garbageMask[start + x] = 1;
    }
  }

  const result = inspectMultiPieceDownstackRoute(board, garbageMask, ["T", "T", "T"], {
    maxNodes: 512,
    maxCandidatesPerNode: 128,
    maxRoutes: 8,
    refill: {
      holes,
      rowsGenerated: 3,
      rowsCleared: 0,
      rowsTarget: 100,
    },
    objective: "initial-bottom-garbage-row-clear",
  });

  assert.equal(result.status, "found");
  assert.ok(result.route);
  assert.equal(result.route.length, 3);
  assert.deepEqual(result.route.map((step) => step.garbageRowsCleared), [1, 1, 1]);
  assert.deepEqual(result.route.map((step) => step.garbageRowsFed), [1, 1, 1]);

  let rowsGenerated = 3;
  const bottomStart = (BOARD_HEIGHT - 1) * BOARD_WIDTH;
  for (const step of result.route) {
    rowsGenerated += step.garbageRowsFed;
    const expectedHole = holes[rowsGenerated - 1]!;
    const bottomRow = step.board.slice(bottomStart, bottomStart + BOARD_WIDTH);
    const emptyColumns = bottomRow.flatMap((cell, column) => cell === 0 ? [column] : []);
    assert.deepEqual(emptyColumns, [expectedHole]);
  }

  const bottomTrace = result.comparisons[0]?.residueTraces.find(
    (trace) => trace.initialGarbageRow === BOARD_HEIGHT - 1,
  );
  assert.equal(bottomTrace?.garbageRowClearedAtPlacement, 3);
});

test("finds a genuine four-placement recovery route when four O pieces are required", () => {
  const board = createEmptyBoard();
  const garbageMask = new Uint8Array(board.length);
  const bottom = (BOARD_HEIGHT - 1) * BOARD_WIDTH;

  // Eight adjacent empty cells in one original-garbage row require four
  // two-cell O placements. No earlier placement can complete the row.
  for (const x of [8, 9]) {
    board[bottom + x] = 1;
    garbageMask[bottom + x] = 1;
  }

  const result = inspectMultiPieceDownstackRoute(
    board,
    garbageMask,
    ["O", "O", "O", "O"],
    { maxNodes: 512, maxCandidatesPerNode: 128, maxRoutes: 1 },
  );

  assert.equal(result.status, "found");
  assert.ok(result.route);
  assert.equal(result.route.length, 4);
  assert.deepEqual(result.route.map(step => step.piece), ["O", "O", "O", "O"]);
  assert.deepEqual(result.route.map(step => step.garbageRowsCleared), [0, 0, 0, 1]);
  assert.equal(result.route[3]?.remainingGarbageRows, 0);
  assert.equal(result.pieces.length, 4);
  const occupiedHeight = (cells: readonly number[]): number => {
    for (let row = 0; row < BOARD_HEIGHT; row += 1) {
      if (cells.slice(row * BOARD_WIDTH, (row + 1) * BOARD_WIDTH).some(cell => cell === 1)) {
        return BOARD_HEIGHT - row;
      }
    }
    return 0;
  };
  const initialHeight = occupiedHeight(board);
  assert.equal(initialHeight, 1);
  for (const step of result.route.slice(0, 3)) {
    assert.equal(step.garbageRowsCleared, 0);
    assert.equal(step.remainingGarbageRows, 1);
    assert.ok(
      occupiedHeight(step.board) > initialHeight,
      "the setup placements must temporarily build above the original garbage row",
    );
  }
  assert.equal(result.comparisons[0]?.peakMaxHeightIncrease, 1);
  assert.equal(result.comparisons[0]?.finalMaxHeightDelta, 0, "the remaining setup cells leave the tallest stack at its starting height after the garbage clear");
  assert.ok(result.nodesExpanded <= result.nodeBudget);
  assert.ok(result.nodesDiscovered <= result.nodeBudget);
});

test("finds a genuine five-placement recovery route across four O setups and a vertical I clear", () => {
  const board = createEmptyBoard();
  const garbageMask = new Uint8Array(board.length);
  const bottom = (BOARD_HEIGHT - 1) * BOARD_WIDTH;

  // One original-garbage cell remains in the row. Four O placements fill
  // eight of the nine open cells; a vertical I fills the final cell.
  board[bottom + 9] = 1;
  garbageMask[bottom + 9] = 1;

  const result = inspectMultiPieceDownstackRoute(
    board,
    garbageMask,
    ["O", "O", "O", "O", "I"],
    { maxNodes: 512, maxCandidatesPerNode: 128, maxRoutes: 1 },
  );

  assert.equal(result.status, "found");
  assert.ok(result.route);
  assert.equal(result.route.length, 5);
  assert.deepEqual(result.route.map(step => step.piece), ["O", "O", "O", "O", "I"]);
  assert.deepEqual(result.route.map(step => step.garbageRowsCleared), [0, 0, 0, 0, 1]);
  assert.equal(result.route[4]?.remainingGarbageRows, 0);
  assert.equal(result.pieces.length, 5);
  assert.ok(result.nodesExpanded <= result.nodeBudget);
  assert.ok(result.nodesDiscovered <= result.nodeBudget);
});

test("evaluates a deterministic seeded Cheese position corpus across 10L, 18L and 100L", () => {
  const seeds = [
    seed,
    ["87654321", "0fedcba9", "c3d2e1f0", "8796a5b4"],
    ["a1b2c3d4", "10293847", "55667788", "90abcdef"],
    ["0f1e2d3c", "4b5a6978", "12345678", "9abcdef0"],
  ] as const;
  const cases = seeds.flatMap((caseSeed, seedIndex) => [
    { label: `10L-seed-${seedIndex + 1}`, state: createCheeseSimulation(caseSeed, 10) },
    { label: `18L-seed-${seedIndex + 1}`, state: createCheeseSimulation(caseSeed, 18) },
    { label: `100L-seed-${seedIndex + 1}`, state: createCheeseRaceSimulation(caseSeed, 10) },
  ]);

  assert.equal(cases.length, 12);
  for (const item of cases) {
    assert.equal(item.state.status, "active", item.label);
    assert.ok(item.state.garbageMask, item.label);
    assert.ok(item.state.queue.pending.length >= 3, item.label);

    const first = inspectReplayPositionMultiPieceDownstackRoute(item.state);
    const second = inspectReplayPositionMultiPieceDownstackRoute(item.state);
    assert.ok(first, item.label);
    assert.ok(second, item.label);
    assert.equal(first.status, second.status, item.label);
    assert.deepEqual(first.pieces, second.pieces, item.label);
    assert.deepEqual(first.route, second.route, item.label);
    assert.deepEqual(first.comparisons, second.comparisons, item.label);
    assert.equal(first.nodesDiscovered, second.nodesDiscovered, item.label);
    assert.ok(first.nodesDiscovered <= first.nodeBudget, item.label);
    assert.ok(first.nodesExpanded <= first.nodeBudget, item.label);
    assert.ok(first.candidatesExamined <= first.nodeBudget * first.candidatesPerNode, item.label);
    assert.equal(first.pieces.length, Math.min(5, item.state.queue.pending.length + 1), item.label);

    if (item.label.startsWith("100L")) {
      assert.equal(first.nodeBudget, 96, item.label);
      assert.equal(item.state.garbageHoles?.length, 100, item.label);
      assert.equal(item.state.garbageRowsGenerated, 10, item.label);
      const bottomObjective = inspectReplayPositionMultiPieceDownstackRoute(item.state, {
        maxNodes: 96,
        maxCandidatesPerNode: 12,
        objective: "initial-bottom-garbage-row-clear",
      });
      assert.ok(bottomObjective, item.label);
      assert.equal(bottomObjective.objective, "initial-bottom-garbage-row-clear", item.label);
      assert.ok(bottomObjective.nodesDiscovered <= bottomObjective.nodeBudget, item.label);
    }
  }
});

test("tracks an original garbage hole even when a player placement currently covers it", () => {
  const board = createEmptyBoard();
  const garbageMask = new Uint8Array(board.length);
  const row = BOARD_HEIGHT - 1;
  const start = row * BOARD_WIDTH;
  for (let x = 0; x < BOARD_WIDTH; x += 1) {
    if (x === 4) continue;
    board[start + x] = 1;
    garbageMask[start + x] = 1;
  }
  board[start + 4] = 1; // Player-built cover; the provenance mask still identifies the original hole.

  const trace = inspectDownstackRouteResidue(board, garbageMask, []);
  assert.equal(trace.length, 1);
  assert.equal(trace[0].initialGarbageRow, row);
  assert.equal(trace[0].holeColumn, 4);
  assert.equal(trace[0].initialHoleOpen, false);
  assert.equal(trace[0].initialPlayerCellsAboveHole, 0);
  assert.equal(trace[0].finalHoleStillOpen, false);
  assert.equal(trace[0].status, "no-player-residue-observed");
});

test("traces player residue naturally removed by a line clear above a garbage hole", () => {
  const initialBoard = createEmptyBoard();
  const initialMask = new Uint8Array(initialBoard.length);
  const garbageRow = BOARD_HEIGHT - 1;
  const garbageStart = garbageRow * BOARD_WIDTH;
  for (let x = 0; x < BOARD_WIDTH; x += 1) {
    if (x === 4) continue;
    initialBoard[garbageStart + x] = 1;
    initialMask[garbageStart + x] = 1;
  }
  const playerRow = (garbageRow - 1) * BOARD_WIDTH;
  for (let x = 3; x < BOARD_WIDTH; x += 1) initialBoard[playerRow + x] = 1;

  const afterBoard = createEmptyBoard();
  const afterMask = new Uint8Array(afterBoard.length);
  for (let x = 0; x < BOARD_WIDTH; x += 1) {
    if (x === 4) continue;
    afterBoard[garbageStart + x] = 1;
    afterMask[garbageStart + x] = 1;
  }
  afterBoard[playerRow + 1] = 1; // The T's top cell compacts down after its row clears.

  const trace = inspectDownstackRouteResidue(initialBoard, initialMask, [{
    piece: "T",
    landing: { type: "T", orientation: 0, x: 0, y: garbageRow - 2 },
    landingCells: [{ x: 1, y: garbageRow - 2 }, { x: 0, y: garbageRow - 1 }, { x: 1, y: garbageRow - 1 }, { x: 2, y: garbageRow - 1 }],
    inputPath: ["hard_drop"],
    board: Array.from(afterBoard),
    garbageMask: Array.from(afterMask),
    linesCleared: 1,
    clearedRows: [garbageRow - 1],
    garbageRowsCleared: 0,
    garbageRowsFed: 0,
    remainingGarbageRows: 1,
    objectiveComplete: false,
    topOut: false,
  }]);

  assert.equal(trace.length, 1);
  assert.equal(trace[0].initialGarbageRow, garbageRow);
  assert.equal(trace[0].holeColumn, 4);
  assert.equal(trace[0].initialPlayerCellsAboveHole, 1);
  assert.equal(trace[0].residueClearedAtPlacement, 1);
  assert.equal(trace[0].residueClearedByLineClear, true);
  assert.equal(trace[0].finalPlayerCellsAboveHole, 0);
  assert.equal(trace[0].finalHoleStillOpen, true);
  assert.equal(trace[0].status, "residue-cleared-before-garbage");
});

test("reports rebuilt residue as the final state while retaining the earlier clear event", () => {
  const initialBoard = createEmptyBoard();
  const initialMask = new Uint8Array(initialBoard.length);
  const garbageRow = BOARD_HEIGHT - 1;
  const garbageStart = garbageRow * BOARD_WIDTH;
  for (let x = 0; x < BOARD_WIDTH; x += 1) {
    if (x === 4) continue;
    initialBoard[garbageStart + x] = 1;
    initialMask[garbageStart + x] = 1;
  }
  const playerRow = (garbageRow - 1) * BOARD_WIDTH;
  for (let x = 3; x < BOARD_WIDTH; x += 1) initialBoard[playerRow + x] = 1;

  const clearedBoard = createEmptyBoard();
  const clearedMask = new Uint8Array(clearedBoard.length);
  for (let x = 0; x < BOARD_WIDTH; x += 1) {
    if (x === 4) continue;
    clearedBoard[garbageStart + x] = 1;
    clearedMask[garbageStart + x] = 1;
  }
  clearedBoard[playerRow + 1] = 1;

  const rebuiltBoard = clearedBoard.slice();
  for (let x = 3; x <= 6; x += 1) rebuiltBoard[(garbageRow - 2) * BOARD_WIDTH + x] = 1;

  const trace = inspectDownstackRouteResidue(initialBoard, initialMask, [
    {
      piece: "T",
      landing: { type: "T", orientation: 0, x: 0, y: garbageRow - 2 },
      landingCells: [{ x: 1, y: garbageRow - 2 }, { x: 0, y: garbageRow - 1 }, { x: 1, y: garbageRow - 1 }, { x: 2, y: garbageRow - 1 }],
      inputPath: ["hard_drop"],
      board: Array.from(clearedBoard),
      garbageMask: Array.from(clearedMask),
      linesCleared: 1,
      clearedRows: [garbageRow - 1],
      garbageRowsCleared: 0,
      garbageRowsFed: 0,
      remainingGarbageRows: 1,
      objectiveComplete: false,
      topOut: false,
    },
    {
      piece: "I",
      landing: { type: "I", orientation: 0, x: 3, y: garbageRow - 2 },
      landingCells: [{ x: 3, y: garbageRow - 2 }, { x: 4, y: garbageRow - 2 }, { x: 5, y: garbageRow - 2 }, { x: 6, y: garbageRow - 2 }],
      inputPath: ["hard_drop"],
      board: Array.from(rebuiltBoard),
      garbageMask: Array.from(clearedMask),
      linesCleared: 0,
      clearedRows: [],
      garbageRowsCleared: 0,
      garbageRowsFed: 0,
      remainingGarbageRows: 1,
      objectiveComplete: false,
      topOut: false,
    },
  ]);

  assert.equal(trace.length, 1);
  assert.equal(trace[0].residueClearedAtPlacement, 1);
  assert.equal(trace[0].residueClearedByLineClear, true);
  assert.equal(trace[0].finalPlayerCellsAboveHole, 1);
  assert.equal(trace[0].finalHoleStillOpen, true);
  assert.equal(trace[0].status, "residue-remains");
});

test("tracks uncleared garbage rows through clear compaction and 100L refill", () => {
  const initialBoard = createEmptyBoard();
  const initialMask = new Uint8Array(initialBoard.length);
  const garbageRow = BOARD_HEIGHT - 3;
  const garbageStart = garbageRow * BOARD_WIDTH;
  const bottom = (BOARD_HEIGHT - 1) * BOARD_WIDTH;

  for (let x = 0; x < BOARD_WIDTH; x += 1) {
    if (x !== 4) {
      initialBoard[garbageStart + x] = 1;
      initialMask[garbageStart + x] = 1;
    }
    if (x < 1 || x > 3) {
      initialBoard[bottom + x] = 1;
      initialMask[bottom + x] = 1;
    }
  }

  const afterBoard = createEmptyBoard();
  const afterMask = new Uint8Array(afterBoard.length);
  for (let x = 0; x < BOARD_WIDTH; x += 1) {
    if (x !== 4) {
      afterBoard[garbageStart + x] = 1;
      afterMask[garbageStart + x] = 1;
    }
    if (x !== 5) {
      afterBoard[bottom + x] = 1;
      afterMask[bottom + x] = 1;
    }
  }
  afterBoard[(BOARD_HEIGHT - 2) * BOARD_WIDTH + 2] = 1; // T top cell after the row clear and refill.

  const trace = inspectDownstackRouteResidue(initialBoard, initialMask, [{
    piece: "T",
    landing: { type: "T", orientation: 0, x: 1, y: BOARD_HEIGHT - 2 },
    landingCells: [
      { x: 2, y: BOARD_HEIGHT - 2 },
      { x: 1, y: BOARD_HEIGHT - 1 },
      { x: 2, y: BOARD_HEIGHT - 1 },
      { x: 3, y: BOARD_HEIGHT - 1 },
    ],
    inputPath: ["hard_drop"],
    board: Array.from(afterBoard),
    garbageMask: Array.from(afterMask),
    linesCleared: 1,
    clearedRows: [BOARD_HEIGHT - 1],
    garbageRowsCleared: 1,
    garbageRowsFed: 1,
    remainingGarbageRows: 2,
    objectiveComplete: false,
    topOut: false,
  }]);

  const survivingRow = trace.find((item) => item.initialGarbageRow === garbageRow);
  const clearedRow = trace.find((item) => item.initialGarbageRow === BOARD_HEIGHT - 1);
  assert.ok(survivingRow);
  assert.ok(clearedRow);
  assert.equal(survivingRow.observations[0].garbageRow, garbageRow);
  assert.equal(survivingRow.finalGarbageRow, garbageRow);
  assert.equal(survivingRow.finalHoleStillOpen, true);
  assert.equal(survivingRow.status, "no-player-residue-observed");
  assert.equal(clearedRow.garbageRowClearedAtPlacement, 1);
  assert.equal(clearedRow.status, "garbage-row-cleared");
});

test("returns distinct downstack routes with factual side-by-side comparisons", () => {
  const board = createEmptyBoard();
  const garbageMask = new Uint8Array(board.length);
  const row = BOARD_HEIGHT - 1;
  const holes = [2, 3, 4, 5, 6];

  // A T can fill either three-cell end of the opening; the following O fills
  // the remaining pair. The two first landings leave different post-clear boards.
  const start = row * BOARD_WIDTH;
  for (let x = 0; x < BOARD_WIDTH; x += 1) {
    if (holes.includes(x)) continue;
    board[start + x] = 1;
    garbageMask[start + x] = 1;
  }

  const result = inspectMultiPieceDownstackRoute(board, garbageMask, ["T", "O"], {
    maxNodes: 96,
    maxCandidatesPerNode: 128,
    maxRoutes: 32,
  });

  console.log("TEMP-COVER-ROUTE-METRICS", JSON.stringify(result.comparisons.map((comparison, index) => ({
    index,
    placementsToFirstGarbageClear: comparison.placementsToFirstGarbageClear,
    totalLinesCleared: comparison.totalLinesCleared,
    originalGarbageRowsCleared: comparison.originalGarbageRowsCleared,
    finalRemainingGarbageRows: comparison.finalRemainingGarbageRows,
    finalOpenings: comparison.finalOpenings,
    occupiedCellsAboveFinalOpenings: comparison.occupiedCellsAboveFinalOpenings,
    peakAggregateHeightIncrease: comparison.peakAggregateHeightIncrease,
    finalAggregateHeightDelta: comparison.finalAggregateHeightDelta,
    peakMaxHeightIncrease: comparison.peakMaxHeightIncrease,
    finalMaxHeightDelta: comparison.finalMaxHeightDelta,
    initialHoles: comparison.initialHoles,
    finalHoles: comparison.finalHoles,
    firstPlacementOpeningAccess: comparison.firstPlacementOpeningAccess,
  }))));
  assert.equal(result.status, "found");
  assert.ok(result.routes.length >= 2);
  assert.equal(result.route, result.routes[0]);
  assert.equal(result.comparisons.length, result.routes.length);
  assert.equal(result.routeLimit, 32);
  assert.equal(result.routeLimitReached, false);
  for (const comparison of result.comparisons) {
    assert.equal(comparison.placementsToFirstGarbageClear, 2);
    assert.equal(comparison.originalGarbageRowsCleared, 1);
    assert.equal(comparison.finalRemainingGarbageRows, 0);
    assert.equal(comparison.totalLinesCleared, 1);
    assert.ok(comparison.initialAggregateHeight > 0);
    assert.ok(comparison.peakAggregateHeight >= comparison.initialAggregateHeight);
    assert.ok(comparison.peakAggregateHeightIncrease >= 0);
    assert.equal(comparison.peakAggregateHeightIncrease, Math.max(0, comparison.peakAggregateHeight - comparison.initialAggregateHeight));
    assert.ok(comparison.peakMaxHeight >= comparison.initialMaxHeight);
    assert.ok(comparison.peakMaxHeightIncrease >= 0);
    assert.equal(comparison.finalAggregateHeightDelta, comparison.finalAggregateHeight - comparison.initialAggregateHeight);
    assert.equal(comparison.finalMaxHeightDelta, comparison.finalMaxHeight - comparison.initialMaxHeight);
    assert.ok(comparison.initialHoles >= 0);
    assert.ok(comparison.finalMaxHeight >= 0);
    assert.ok(comparison.finalHoles >= 0);
    assert.equal(comparison.residueTraces.length, 5);
    assert.equal(comparison.residueTraces.filter((trace) => trace.garbageRowClearedAtPlacement === 2).length, 5);
    assert.equal(comparison.firstPlacementOpeningAccess.length, 5);
    assert.equal(comparison.firstPlacementOpeningAccess.filter((opening) =>
      opening.status === "covered-by-first-placement",
    ).length, 3);
    assert.equal(comparison.firstPlacementOpeningAccess.filter((opening) =>
      opening.status === "still-open",
    ).length, 2);
  }
  assert.notDeepEqual(result.routes[0][0].board, result.routes[1][0].board);

  // Continue the exact same start through one more known piece. Compare
  // retained terminal outcomes without collapsing their trade-offs into a
  // weighted grade.
  const horizon = inspectMultiPieceDownstackRoute(board, garbageMask, ["T", "O", "I"], {
    objective: "known-piece-horizon",
    // Keep this regression representative but bounded: the adjacent two-piece
    // fixture already exercises broad candidate coverage; this assertion only
    // needs distinct three-piece terminal witnesses, not a large exhaustive scan.
    maxNodes: 96,
    maxCandidatesPerNode: 128,
    maxRoutes: 32,
  });
  assert.equal(horizon.status, "found");
  assert.ok(horizon.routes.length >= 2, "expected multiple full-preview continuation witnesses");
  assert.ok(horizon.routes.every((route) => route.length === 3));
  assert.ok(horizon.routes.every((route) => route.some((step) => step.garbageRowsCleared > 0)));
  const terminalBoards = new Set(horizon.routes.map((route) => route.at(-1)!.board.join("")));
  const terminalOutcomes = new Set(horizon.comparisons.map((comparison) => JSON.stringify({
    lines: comparison.totalLinesCleared,
    garbage: comparison.originalGarbageRowsCleared,
    remaining: comparison.finalRemainingGarbageRows,
    openings: comparison.finalOpenings,
    residue: comparison.occupiedCellsAboveFinalOpenings,
    peakHeight: comparison.peakMaxHeightIncrease,
    finalHeight: comparison.finalMaxHeightDelta,
    holes: comparison.finalHoles,
  })));
  assert.ok(terminalBoards.size >= 2, "full-preview routes should retain distinct terminal boards");
  assert.ok(terminalOutcomes.size >= 2, "full-preview routes should expose distinct factual outcomes");

  // Compare two routes from this exact same board and T -> O -> I queue.
  // Both temporarily cover the same three original opening columns, clear
  // the same garbage row after two placements, and reach the same peak height.
  // The first retained continuation finishes with fewer holes and a lower
  // aggregate-height delta. This is a measured comparison, not a universal
  // route grade or proof that every temporary cover is worthwhile.
  const measuredCoverContinuation = horizon.comparisons[0]!;
  const measuredAlternative = horizon.comparisons[1]!;
  assert.deepEqual(
    measuredCoverContinuation.firstPlacementOpeningAccess,
    measuredAlternative.firstPlacementOpeningAccess,
  );
  assert.equal(
    measuredCoverContinuation.firstPlacementOpeningAccess.filter(
      (opening) => opening.status === "covered-by-first-placement",
    ).length,
    3,
  );
  assert.equal(
    measuredCoverContinuation.firstPlacementOpeningAccess.filter(
      (opening) => opening.status === "still-open",
    ).length,
    2,
  );
  for (const comparison of [measuredCoverContinuation, measuredAlternative]) {
    assert.equal(comparison.placementsToFirstGarbageClear, 2);
    assert.equal(comparison.totalLinesCleared, 1);
    assert.equal(comparison.originalGarbageRowsCleared, 1);
    assert.equal(comparison.finalRemainingGarbageRows, 0);
    assert.equal(comparison.peakAggregateHeightIncrease, 4);
    assert.equal(comparison.peakMaxHeightIncrease, 1);
    assert.equal(comparison.finalMaxHeightDelta, 1);
  }
  assert.equal(measuredCoverContinuation.finalAggregateHeightDelta, 3);
  assert.equal(measuredAlternative.finalAggregateHeightDelta, 4);
  assert.equal(measuredCoverContinuation.finalHoles, 1);
  assert.equal(measuredAlternative.finalHoles, 2);

  // The two geometric continuations must both be executable from the exact
  // same active piece and T -> O -> I queue in the canonical tick engine.
  const executionBase = createCheeseSimulation(seed, 1);
  const executionStart: SimulationState = {
    ...executionBase,
    board,
    garbageMask,
    activePiece: createSpawnState("T"),
    queue: {
      ...executionBase.queue,
      pending: ["O", "I", ...executionBase.queue.pending.slice(2)] as typeof executionBase.queue.pending,
    },
    garbageRowsTarget: 2,
    garbageRowsCleared: 0,
    garbageCellsCleared: 0,
  };
  const firstCanonical = executeDownstackRouteWithSimulation(executionStart, horizon.routes[0]!);
  const secondCanonical = executeDownstackRouteWithSimulation(executionStart, horizon.routes[1]!);
  if (firstCanonical.status !== "executable") assert.fail(firstCanonical.reason);
  if (secondCanonical.status !== "executable") assert.fail(secondCanonical.reason);
  for (const [execution, route] of [
    [firstCanonical, horizon.routes[0]!],
    [secondCanonical, horizon.routes[1]!],
  ] as const) {
    assert.equal(execution.finalState.piecesLocked, 3);
    assert.equal(execution.finalState.garbageRowsCleared, 1);
    assert.deepEqual(Array.from(execution.finalState.board), route[2]!.board);
    assert.deepEqual(Array.from(execution.finalState.garbageMask!), route[2]!.garbageMask);
  }
  assert.notDeepEqual(
    Array.from(firstCanonical.finalState.board),
    Array.from(secondCanonical.finalState.board),
    "the measured terminal alternatives must remain distinct after canonical execution",
  );

  console.log("KNOWN-HORIZON-COMPARISON", JSON.stringify({
    routeCount: horizon.routes.length,
    searchComplete: horizon.searchComplete,
    routeLimitReached: horizon.routeLimitReached,
    terminalBoards: terminalBoards.size,
    terminalOutcomes: terminalOutcomes.size,
    comparisons: horizon.comparisons.slice(0, 2).map((comparison) => ({
      placementsToFirstGarbageClear: comparison.placementsToFirstGarbageClear,
      coveredOpenings: comparison.firstPlacementOpeningAccess.filter(
        (opening) => opening.status === "covered-by-first-placement",
      ).length,
      stillOpen: comparison.firstPlacementOpeningAccess.filter(
        (opening) => opening.status === "still-open",
      ).length,
      totalLinesCleared: comparison.totalLinesCleared,
      originalGarbageRowsCleared: comparison.originalGarbageRowsCleared,
      finalRemainingGarbageRows: comparison.finalRemainingGarbageRows,
      peakAggregateHeightIncrease: comparison.peakAggregateHeightIncrease,
      finalAggregateHeightDelta: comparison.finalAggregateHeightDelta,
      peakMaxHeightIncrease: comparison.peakMaxHeightIncrease,
      finalMaxHeightDelta: comparison.finalMaxHeightDelta,
      finalHoles: comparison.finalHoles,
    })),
  }));
});

test("reports when the requested number of route witnesses truncates comparisons", () => {
  const board = createEmptyBoard();
  const garbageMask = new Uint8Array(board.length);
  const row = BOARD_HEIGHT - 1;
  const holes = [2, 3, 4, 5, 6];
  const start = row * BOARD_WIDTH;
  for (let x = 0; x < BOARD_WIDTH; x += 1) {
    if (holes.includes(x)) continue;
    board[start + x] = 1;
    garbageMask[start + x] = 1;
  }

  const result = inspectMultiPieceDownstackRoute(board, garbageMask, ["T", "O"], {
    maxNodes: 96,
    maxCandidatesPerNode: 128,
    maxRoutes: 1,
  });

  assert.equal(result.status, "found");
  assert.equal(result.routes.length, 1);
  assert.equal(result.routeLimit, 1);
  assert.equal(result.routeLimitReached, true);
  assert.equal(result.searchComplete, false);
});

test("reconstructs the exact 100L refill sequence and cursor for replay downstack search", () => {
  const raceReplay: ReplayRecord = {
    replay_schema_version: REPLAY_SCHEMA_VERSION,
    ruleset_id: RULESET_ID,
    ruleset_version: RULESET_VERSION,
    randomiser_version: RANDOMISER_VERSION,
    seed,
    simulation_build_id: options.simulationBuildId,
    duration_ticks: 1,
    events: [{ tick: 0, seq: 0, type: "press", action: "hard_drop" }],
    expected_result: null,
    challenge: {
      mode: "cheese",
      garbage_height: 10,
      garbage_rows_target: 100,
      garbage_generator_version: CHEESE_RACE_GARBAGE_GENERATOR_VERSION,
    },
  };
  const playback = createReplayPlayback(raceReplay, options);
  const initialState = playback.snapshot().state;
  const afterLock = playback.step().state;
  assert.equal(afterLock.piecesLocked, 1);
  const refill = getDownstackRouteRefill(afterLock);

  assert.ok(initialState.garbageHoles);
  assert.equal(initialState.garbageRowsTarget, 100);
  assert.equal(initialState.garbageRowsGenerated, 10);
  assert.equal(afterLock.garbageRowsTarget, 100);
  assert.deepEqual(afterLock.garbageHoles, initialState.garbageHoles);
  assert.deepEqual(refill, {
    holes: afterLock.garbageHoles,
    rowsGenerated: afterLock.garbageRowsGenerated,
    rowsCleared: afterLock.garbageRowsCleared,
    rowsTarget: 100,
  });
  assert.equal(refill!.holes.length, 100);
  assert.deepEqual(getDownstackRouteRefill({
    garbageHoles: undefined,
    garbageRowsGenerated: undefined,
    garbageRowsCleared: undefined,
    garbageRowsTarget: 10,
  }), null);
});

test("routes a post-lock replay position through a realistic 100L row and consumes its next hole", () => {
  const raceReplay: ReplayRecord = {
    replay_schema_version: REPLAY_SCHEMA_VERSION,
    ruleset_id: RULESET_ID,
    ruleset_version: RULESET_VERSION,
    randomiser_version: RANDOMISER_VERSION,
    seed,
    simulation_build_id: options.simulationBuildId,
    duration_ticks: 1,
    events: [{ tick: 0, seq: 0, type: "press", action: "hard_drop" }],
    expected_result: null,
    challenge: {
      mode: "cheese",
      garbage_height: 10,
      garbage_rows_target: 100,
      garbage_generator_version: CHEESE_RACE_GARBAGE_GENERATOR_VERSION,
    },
  };
  const playback = createReplayPlayback(raceReplay, options);
  const afterLock = playback.step().state;
  const board = createEmptyBoard();
  const garbageMask = new Uint8Array(board.length);
  const bottom = (BOARD_HEIGHT - 1) * BOARD_WIDTH;

  // A normal Cheese row: nine original-garbage cells and one open hole.
  for (let column = 0; column < BOARD_WIDTH; column += 1) {
    if (column === 4) continue;
    board[bottom + column] = 1;
    garbageMask[bottom + column] = 1;
  }
  const holes = [...afterLock.garbageHoles!];
  const position = {
    ...afterLock,
    board,
    garbageMask,
    activePiece: { type: "I" as const, orientation: 0 as const, x: 3, y: 0 },
    queue: {
      ...afterLock.queue,
      pending: ["O", "T", "S", "Z"] as typeof afterLock.queue.pending,
    },
    garbageRowsTarget: 100,
    garbageRowsGenerated: 10,
    garbageRowsCleared: 0,
    garbageHoles: holes,
  };

  const result = inspectReplayPositionMultiPieceDownstackRoute(position, { maxNodes: 512, maxCandidatesPerNode: 128, maxRoutes: 1 });

  assert.equal(result?.status, "found");
  assert.deepEqual(result?.pieces, ["I", "O", "T", "S", "Z"]);
  assert.equal(result?.route?.length, 1);
  const firstStep = result!.route![0];
  assert.equal(firstStep.garbageRowsCleared, 1);
  assert.equal(firstStep.garbageRowsFed, 1);
  assert.equal(firstStep.board[bottom + holes[10]], 0);
  assert.equal(firstStep.garbageMask[bottom + holes[10]], 0);
  assert.equal(firstStep.board[bottom + ((holes[10] + 1) % BOARD_WIDTH)], 1);
  assert.equal(firstStep.garbageMask[bottom + ((holes[10] + 1) % BOARD_WIDTH)], 1);
});

test("applies the exact supplied 100L refill hole after a route clears original garbage", () => {
  const board = createEmptyBoard();
  const garbageMask = new Uint8Array(board.length);
  const bottom = (BOARD_HEIGHT - 1) * BOARD_WIDTH;
  for (let x = 0; x < BOARD_WIDTH; x += 1) {
    if (x >= 3 && x <= 6) continue;
    board[bottom + x] = 1;
    garbageMask[bottom + x] = 1;
  }

  const result = inspectMultiPieceDownstackRoute(board, garbageMask, ["I"], {
    maxNodes: 1,
    maxCandidatesPerNode: 128,
    refill: { holes: [5, 2], rowsGenerated: 1, rowsCleared: 0, rowsTarget: 2 },
  });

  assert.equal(result.status, "found");
  assert.equal(result.route!.length, 1);
  assert.equal(result.route![0].garbageRowsCleared, 1);
  assert.equal(result.route![0].garbageRowsFed, 1);
  assert.equal(result.route![0].objectiveComplete, false);
  assert.equal(result.route![0].remainingGarbageRows, 1);
  const refilledBottom = (BOARD_HEIGHT - 1) * BOARD_WIDTH;
  assert.equal(result.route![0].board[refilledBottom + 2], 0);
  assert.equal(result.route![0].garbageMask[refilledBottom + 2], 0);
  assert.equal(result.route![0].board[refilledBottom + 3], 1);
  assert.equal(result.route![0].garbageMask[refilledBottom + 3], 1);
});

test("keeps a direct garbage-hole landing when candidate sampling is capped", () => {
  const board = createEmptyBoard();
  const garbageMask = new Uint8Array(board.length);
  const bottom = (BOARD_HEIGHT - 1) * BOARD_WIDTH;
  for (let x = 1; x < BOARD_WIDTH; x += 1) {
    board[bottom + x] = 1;
    garbageMask[bottom + x] = 1;
  }

  const result = inspectMultiPieceDownstackRoute(board, garbageMask, ["I"], {
    maxNodes: 1,
    maxCandidatesPerNode: 1,
  });

  assert.equal(result.status, "found");
  assert.equal(result.candidatesExamined, 1);
  assert.ok(result.route);
  assert.ok(result.route![0].landingCells.some((cell) => cell.x === 0 && cell.y === BOARD_HEIGHT - 1));
  assert.equal(result.route![0].garbageRowsCleared, 1);
  assert.equal(result.candidateSamplingLimited, true);
});

test("caps discovered downstack states within the total node budget", () => {
  const board = createEmptyBoard();
  const garbageMask = new Uint8Array(board.length);
  const result = inspectMultiPieceDownstackRoute(
    board,
    garbageMask,
    ["O", "T", "I", "S", "Z"],
    { maxNodes: 2, maxCandidatesPerNode: 128 },
  );

  assert.equal(result.status, "not-found-within-search");
  assert.equal(result.nodesDiscovered, 2);
  assert.equal(result.nodesExpanded, 2);
  assert.equal(result.nodeBudget, 2);
  assert.equal(result.searchComplete, false);
});

test("reports a bounded no-route result without claiming that no route exists", () => {
  const board = createEmptyBoard();
  const garbageMask = new Uint8Array(board.length);
  const result = inspectMultiPieceDownstackRoute(
    board,
    garbageMask,
    ["O", "T", "I", "S", "Z"],
    { maxNodes: 1, maxCandidatesPerNode: 1 },
  );

  assert.equal(result.status, "not-found-within-search");
  assert.equal(result.route, null);
  assert.equal(result.nodesExpanded, 1);
  assert.equal(result.nodesDiscovered, 1);
  assert.equal(result.searchComplete, false);
  assert.equal(result.candidateSamplingLimited, true);
  assert.ok(result.limitations.some((limitation) => limitation.includes("not proof that no route exists")));
  assert.throws(
    () => inspectMultiPieceDownstackRoute(board, garbageMask, ["I", "O", "T", "S", "Z", "J"]),
    /one to five known pieces/,
  );
});


test("honours the 100L clear-objective completion before refill and top-out checks", () => {
  const board = createEmptyBoard();
  const garbageMask = new Uint8Array(board.length);
  board[0] = 1; // Hidden-row occupancy would top out unless the 100L objective completes first.
  const bottom = (BOARD_HEIGHT - 1) * BOARD_WIDTH;
  for (let x = 0; x < BOARD_WIDTH; x += 1) {
    if (x >= 3 && x <= 6) continue;
    board[bottom + x] = 1;
    garbageMask[bottom + x] = 1;
  }

  const result = inspectMultiPieceDownstackRoute(board, garbageMask, ["I"], {
    maxNodes: 1,
    maxCandidatesPerNode: 128,
    refill: { holes: [2], rowsGenerated: 1, rowsCleared: 0, rowsTarget: 1 },
  });

  assert.equal(result.status, "found");
  assert.equal(result.route![0].objectiveComplete, true);
  assert.equal(result.route![0].garbageRowsFed, 0);
  assert.equal(result.route![0].topOut, false);
  assert.equal(result.route![0].remainingGarbageRows, 0);
});

test("compares the supplied-piece continuation after the first garbage clear", () => {
  const board = createEmptyBoard();
  const garbageMask = new Uint8Array(board.length);
  const row = BOARD_HEIGHT - 1;
  const holes = [2, 3, 4, 5, 6];
  const start = row * BOARD_WIDTH;
  for (let x = 0; x < BOARD_WIDTH; x += 1) {
    if (holes.includes(x)) continue;
    board[start + x] = 1;
    garbageMask[start + x] = 1;
  }

  const pieces = ["T", "O", "I"] as const;
  const firstClear = inspectMultiPieceDownstackRoute(board, garbageMask, pieces, {
    objective: "first-original-garbage-clear",
    maxNodes: 128,
    maxCandidatesPerNode: 128,
    maxRoutes: 4,
  });
  const fullContinuation = inspectMultiPieceDownstackRoute(board, garbageMask, pieces, {
    objective: "known-piece-horizon",
    maxNodes: 128,
    maxCandidatesPerNode: 128,
    maxRoutes: 4,
  });

  assert.equal(firstClear.status, "found");
  assert.equal(firstClear.route?.length, 2);
  assert.equal(fullContinuation.status, "found");
  assert.ok(fullContinuation.routes.length > 0);
  for (const route of fullContinuation.routes) {
    assert.equal(route.length, pieces.length);
    assert.equal(route[2]?.piece, "I");
  }
  assert.ok(
    fullContinuation.routes.some((route) =>
      route.some((step) => step.garbageRowsCleared > 0),
    ),
    "at least one full-preview witness must clear original garbage",
  );
  assert.ok(fullContinuation.comparisons.some((comparison, index) =>
    fullContinuation.routes[index]?.some((step) => step.garbageRowsCleared > 0) &&
    comparison.placementsToFirstGarbageClear >= 1 &&
    comparison.placementsToFirstGarbageClear <= pieces.length &&
    comparison.originalGarbageRowsCleared >= 1 &&
    comparison.totalLinesCleared >= comparison.originalGarbageRowsCleared,
  ));
  assert.ok(
    fullContinuation.route === null || fullContinuation.route.length === pieces.length,
    "the horizon witness must include the third known piece",
  );
});
