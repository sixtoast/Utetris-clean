import assert from "node:assert/strict";
import test from "node:test";
import type { SeedWordsHex } from "../../../packages/sim-core/src/randomiser.ts";

import { advanceSimulationTick, createCheeseRaceSimulation, createCheeseSimulation } from "../../../packages/sim-core/src/simulation.ts";
import {
  createCompleteTheLineScenario,
  createFourLineWellScenario,
  createReplayDownstackScenario,
  createReplayPlacementScenario,
  getReplayDownstackScenarioKey,
  evaluateCompleteTheLineObjective,
  evaluateTrainingScenarioObjective,
} from "../src/training-scenarios.ts";

test("complete-the-line scenario starts from a valid prepared board", () => {
  const scenario = createCompleteTheLineScenario();
  assert.equal(scenario.id, "complete-the-line");
  assert.equal(scenario.initialState.status, "active");
  assert.equal(scenario.initialState.activePiece.type, "I");
  assert.deepEqual(scenario.initialState.activePiece, {
    type: "I", orientation: 0, x: 6, y: 37,
  });
  assert.equal(scenario.initialState.board.slice(390, 400).filter(Boolean).length, 6);
  assert.equal(scenario.initialState.board.slice(390, 400).every((cell, index) =>
    index < 6 ? cell === 1 : cell === 0
  ), true);
});

test("hard-dropping the prepared I piece clears exactly one line", () => {
  const scenario = createCompleteTheLineScenario();
  const next = advanceSimulationTick(scenario.initialState, scenario.solutionEvents);
  const result = evaluateCompleteTheLineObjective(
    scenario.initialState.linesCleared,
    next,
  );

  assert.equal(next.linesCleared, 1);
  assert.equal(next.piecesLocked, 1);
  assert.equal(result.status, "passed");
  assert.equal(result.linesCleared, 1);
  assert.equal(next.board.slice(390, 400).every((cell) => cell === 0), true);
});

test("a misplaced hard drop fails immediately instead of remaining in progress", () => {
  const scenario = createCompleteTheLineScenario();
  const next = advanceSimulationTick(scenario.initialState, [
    { tick: 0, seq: 0, type: "key_down", control: "left" },
    { tick: 0, seq: 1, type: "press", action: "hard_drop" },
  ]);
  const result = evaluateCompleteTheLineObjective(
    scenario.initialState.linesCleared,
    next,
  );
  assert.equal(next.piecesLocked, 1);
  assert.equal(next.linesCleared, 0);
  assert.equal(result.status, "failed");
});

test("objective remains in progress before the player locks a piece", () => {
  const scenario = createCompleteTheLineScenario();
  const result = evaluateCompleteTheLineObjective(
    scenario.initialState.linesCleared,
    scenario.initialState,
  );
  assert.equal(result.status, "in-progress");
  assert.equal(result.linesCleared, 0);
});

test("scenario attempts use an independent simulation state", () => {
  const first = createCompleteTheLineScenario();
  const second = createCompleteTheLineScenario();
  const next = advanceSimulationTick(first.initialState, first.solutionEvents);
  assert.equal(next.linesCleared, 1);
  assert.equal(second.initialState.linesCleared, 0);
  assert.equal(second.initialState.board.slice(390, 400).filter(Boolean).length, 6);
});

test("four-line well starts with a vertical I one column left of the open well", () => {
  const scenario = createFourLineWellScenario();
  assert.equal(scenario.id, "four-line-well");
  assert.equal(scenario.targetLines, 4);
  assert.equal(scenario.maxPlacements, 1);
  assert.equal(scenario.initialState.status, "active");
  assert.deepEqual(scenario.initialState.activePiece, {
    type: "I", orientation: 1, x: 2, y: 32,
  });
  for (let row = 36; row < 40; row += 1) {
    assert.equal(scenario.initialState.board[row * 10 + 5], 0);
    assert.equal(scenario.initialState.board.slice(row * 10, row * 10 + 10)
      .filter(Boolean).length, 9);
  }
});

test("moving into the well and hard-dropping the I clears four lines", () => {
  const scenario = createFourLineWellScenario();
  const next = advanceSimulationTick(scenario.initialState, scenario.solutionEvents);
  const result = evaluateTrainingScenarioObjective(
    scenario,
    scenario.initialState.linesCleared,
    next,
  );
  assert.equal(next.linesCleared, 4);
  assert.equal(next.piecesLocked, 1);
  assert.equal(result.status, "passed");
  assert.equal(result.linesCleared, 4);
  assert.equal(next.board.slice(360, 400).every((cell) => cell === 0), true);
});

test("dropping before moving into the well fails the one-placement lesson", () => {
  const scenario = createFourLineWellScenario();
  const next = advanceSimulationTick(scenario.initialState, [
    { tick: 0, seq: 0, type: "press", action: "hard_drop" },
  ]);
  const result = evaluateTrainingScenarioObjective(
    scenario,
    scenario.initialState.linesCleared,
    next,
  );
  assert.equal(next.piecesLocked, 1);
  assert.equal(next.linesCleared, 0);
  assert.equal(result.status, "failed");
});

test("replay placement retry preserves the exact Cheese position and original landing", () => {
  const source = createCheeseSimulation([
    "12345678", "9abcdef0", "0badf00d", "c001d00d",
  ] as unknown as SeedWordsHex, 10);
  source.heldPiece = "T";
  source.holdUsedThisPiece = true;
  const expectedPlacement = { ...source.activePiece };
  const expectedBoard = source.board.slice();
  const scenario = createReplayPlacementScenario(
    source,
    42,
    expectedPlacement,
    expectedBoard,
    0,
  );

  assert.equal(scenario.id, "replay-placement");
  assert.equal(scenario.sourceTick, 42);
  assert.deepEqual(scenario.expectedPlacement, expectedPlacement);
  assert.deepEqual(scenario.expectedBoard, expectedBoard);
  assert.equal(scenario.expectedLinesCleared, 0);
  assert.deepEqual(scenario.initialState.board, source.board);
  assert.deepEqual(scenario.initialState.garbageMask, source.garbageMask);
  assert.deepEqual(scenario.initialState.queue.pending, source.queue.pending);
  assert.deepEqual(scenario.initialState.queue.randomState, source.queue.randomState);
  assert.equal(scenario.initialState.heldPiece, "T");
  assert.equal(scenario.initialState.holdUsedThisPiece, true);
  assert.equal(scenario.initialState.garbageRowsTarget, source.garbageRowsTarget);
  assert.equal(scenario.initialState.garbageRowsCleared, source.garbageRowsCleared);
  assert.equal(scenario.initialState.heldPiece, "T");
  assert.equal(scenario.initialState.holdUsedThisPiece, true);
  assert.equal(scenario.initialState.nextTick, 0);
  assert.equal(scenario.initialState.elapsedTicks, 0);
  assert.equal(scenario.initialState.piecesLocked, 0);
});

test("replay placement retry reveals progressive hints from the recorded landing", () => {
  const source = createCheeseSimulation([
    "12345678", "9abcdef0", "0badf00d", "c001d00d",
  ] as unknown as SeedWordsHex, 10);
  const scenario = createReplayPlacementScenario(
    source,
    42,
    { type: "T", orientation: 2, x: 4, y: 31 },
    source.board.slice(),
    2,
  );

  assert.equal(scenario.hintSteps.length, 3);
  assert.match(scenario.hintSteps[0], /original replay locked a T piece/i);
  assert.match(scenario.hintSteps[1], /orientation 2 at column 5/i);
  assert.match(scenario.hintSteps[1], new RegExp("retry starts at orientation " + source.activePiece.orientation));
  assert.match(scenario.hintSteps[2], /T, orientation 2, column 5, row 32/i);
  assert.match(scenario.hintSteps[2], /cleared 2 lines/i);
  assert.match(scenario.hintSteps[2], /not a claim that the landing was optimal/i);
  assert.equal(scenario.comparison, "recorded");
});

test("sampled alternative retry labels its target without claiming optimality", () => {
  const source = createCheeseSimulation([
    "12345678", "9abcdef0", "0badf00d", "c001d00d",
  ] as unknown as SeedWordsHex, 10);
  const scenario = createReplayPlacementScenario(
    source,
    43,
    { type: "T", orientation: 1, x: 3, y: 30 },
    source.board.slice(),
    1,
    "sampled-alternative",
  );

  assert.equal(scenario.comparison, "sampled-alternative");
  assert.match(scenario.title, /sampled alternative/i);
  assert.match(scenario.hintSteps[0], /sampled alternative landing/i);
  assert.match(scenario.hintSteps[2], /sampled alternative/i);
  assert.match(scenario.hintSteps[2], /not a claim that the landing was optimal/i);
});

test("replay placement retry preserves the live 100L Cheese refill sequence", () => {
  const source = createCheeseRaceSimulation([
    "12345678", "9abcdef0", "0badf00d", "c001d00d",
  ] as unknown as SeedWordsHex, 10);
  const scenario = createReplayPlacementScenario(
    source,
    99,
    { ...source.activePiece },
    source.board.slice(),
    0,
  );
  assert.deepEqual(scenario.initialState.garbageHoles, source.garbageHoles);
  assert.equal(scenario.initialState.garbageRowsGenerated, source.garbageRowsGenerated);
  assert.equal(scenario.initialState.garbageRowsTarget, 100);
  assert.equal(scenario.initialState.garbageGeneratorVersion, source.garbageGeneratorVersion);
});

test("replay placement retry objective completes after exactly one confirmed lock", () => {
  const source = createCheeseSimulation([
    "12345678", "9abcdef0", "0badf00d", "c001d00d",
  ] as unknown as SeedWordsHex, 10);
  const scenario = createReplayPlacementScenario(
    source,
    0,
    { ...source.activePiece },
    source.board.slice(),
    0,
  );
  const before = evaluateTrainingScenarioObjective(scenario, 0, scenario.initialState);
  assert.equal(before.status, "in-progress");
  assert.equal(before.unit, "placements");
  assert.equal(before.progress, 0);

  const after = advanceSimulationTick(scenario.initialState, [
    { tick: 0, seq: 0, type: "press", action: "hard_drop" },
  ]);
  const completed = evaluateTrainingScenarioObjective(scenario, 0, after);
  assert.equal(after.piecesLocked, 1);
  assert.equal(completed.status, "passed");
  assert.equal(completed.progress, 1);
  assert.equal(completed.target, 1);
});

test("replay-derived downstack practice preserves the exact Cheese board, garbage and queue", () => {
  const source = createCheeseSimulation([
    "12345678", "9abcdef0", "0badf00d", "c001d00d",
  ] as unknown as SeedWordsHex, 10);
  source.heldPiece = "T";
  source.holdUsedThisPiece = true;
  const scenario = createReplayDownstackScenario(source, 42, 2);
  assert.equal(scenario.id, "replay-downstack");
  assert.equal(scenario.sourceTick, 42);
  assert.equal(scenario.maxPlacements, 2);
  assert.equal(scenario.targetGarbageRows, 1);
  assert.equal(scenario.initialState.status, "active");
  assert.deepEqual(scenario.initialState.board, source.board);
  assert.deepEqual(scenario.initialState.garbageMask, source.garbageMask);
  assert.deepEqual(scenario.initialState.queue.pending, source.queue.pending);
  assert.deepEqual(scenario.initialState.queue.randomState, source.queue.randomState);
  assert.equal(scenario.initialState.garbageRowsTarget, source.garbageRowsTarget);
  assert.equal(scenario.initialState.garbageRowsCleared, source.garbageRowsCleared);
  assert.equal(scenario.initialState.nextTick, 0);
  assert.equal(scenario.initialState.elapsedTicks, 0);
  assert.equal(scenario.initialState.piecesLocked, 0);
  assert.equal(typeof scenario.scenarioKey, "string");
  assert.ok(scenario.scenarioKey.length > 0);
});

test("replay downstack retry cannot use HOLD twice in the same piece turn", () => {
  const source = createCheeseSimulation([
    "12345678", "9abcdef0", "0badf00d", "c001d00d",
  ] as unknown as SeedWordsHex, 10);
  source.heldPiece = "T";
  source.holdUsedThisPiece = true;
  const scenario = createReplayDownstackScenario(source, 12, 1);
  const activePiece = { ...scenario.initialState.activePiece };
  const pending = [...scenario.initialState.queue.pending];
  const randomState = [...scenario.initialState.queue.randomState];

  const attempted = advanceSimulationTick(scenario.initialState, [
    { tick: 0, seq: 0, type: "press", action: "hold" },
  ]);

  assert.deepEqual(attempted.activePiece, activePiece);
  assert.equal(attempted.heldPiece, "T");
  assert.equal(attempted.holdUsedThisPiece, true);
  assert.deepEqual(attempted.queue.pending, pending);
  assert.deepEqual(attempted.queue.randomState, randomState);
});

test("replay downstack practice preserves the live Cheese Race refill sequence", () => {
  const source = createCheeseRaceSimulation([
    "12345678", "9abcdef0", "0badf00d", "c001d00d",
  ] as unknown as SeedWordsHex, 10);
  const scenario = createReplayDownstackScenario(source, 99, 3);

  assert.equal(scenario.initialState.garbageRowsTarget, 100);
  assert.equal(
    scenario.initialState.garbageGeneratorVersion,
    source.garbageGeneratorVersion,
  );
  assert.deepEqual(scenario.initialState.garbageHoles, source.garbageHoles);
  assert.equal(scenario.initialState.garbageRowsGenerated, source.garbageRowsGenerated);

  const changedRefillSequence = {
    ...source,
    garbageHoles: [...source.garbageHoles!],
  };
  changedRefillSequence.garbageHoles[0] =
    (changedRefillSequence.garbageHoles[0]! + 1) % 10;
  assert.notEqual(
    getReplayDownstackScenarioKey(source, 3),
    getReplayDownstackScenarioKey(changedRefillSequence, 3),
    "different future refill holes must not share a practice-position identity",
  );
});

test("replay downstack identity compares the exact board, queue and witness window, not replay tick", () => {
  const source = createCheeseSimulation([
    "12345678", "9abcdef0", "0badf00d", "c001d00d",
  ] as unknown as SeedWordsHex, 10);
  const first = getReplayDownstackScenarioKey(source, 2);
  const identity = JSON.parse(first) as Record<string, unknown>;
  const samePositionAtAnotherTick = createReplayDownstackScenario(source, 999, 2).scenarioKey;
  const differentWindow = getReplayDownstackScenarioKey(source, 3);
  const changedBoard = { ...source, board: source.board.slice() };
  changedBoard.board[0] = 1;
  const differentBoard = getReplayDownstackScenarioKey(changedBoard, 2);
  const changedHoldState = { ...source, holdUsedThisPiece: true };
  const differentHoldState = getReplayDownstackScenarioKey(changedHoldState, 2);

  assert.equal(first, samePositionAtAnotherTick);
  assert.equal(identity.version, 2);
  assert.equal(identity.rulesetId, source.rulesetId);
  assert.equal(identity.rulesetVersion, source.rulesetVersion);
  assert.equal(identity.randomiserVersion, source.randomiserVersion);
  assert.notEqual(first, differentWindow);
  assert.notEqual(first, differentBoard);
  assert.notEqual(first, differentHoldState);
});

test("replay-derived downstack objective uses original-garbage clears and its full placement window", () => {
  const source = createCheeseSimulation([
    "12345678", "9abcdef0", "0badf00d", "c001d00d",
  ] as unknown as SeedWordsHex, 10);
  const scenario = createReplayDownstackScenario(source, 8, 2);
  const beforeClear = {
    ...scenario.initialState,
    piecesLocked: 1,
  };
  const inProgress = evaluateTrainingScenarioObjective(
    scenario,
    scenario.initialState.linesCleared,
    beforeClear,
  );
  assert.equal(inProgress.status, "in-progress");
  assert.equal(inProgress.progress, 0);
  assert.equal(inProgress.target, 1);
  assert.equal(inProgress.unit, "original garbage rows");

  const passed = {
    ...beforeClear,
    garbageRowsCleared: scenario.initialGarbageRowsCleared + 1,
  };
  assert.equal(
    evaluateTrainingScenarioObjective(scenario, 0, passed).status,
    "passed",
  );
  const terminalAfterClear = { ...passed, status: "failed" as const };
  const terminalResult = evaluateTrainingScenarioObjective(scenario, 0, terminalAfterClear);
  assert.equal(terminalResult.status, "passed");
  assert.match(
    terminalResult.message,
    /same lock also topped out.*not a surviving run/i,
    "the clear objective remains passed, but feedback must disclose the top-out",
  );

  const failed = { ...scenario.initialState, piecesLocked: 2 };
  assert.equal(
    evaluateTrainingScenarioObjective(scenario, 0, failed).status,
    "failed",
  );
});
