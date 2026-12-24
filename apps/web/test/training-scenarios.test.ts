import assert from "node:assert/strict";
import test from "node:test";

import { advanceSimulationTick } from "../../../packages/sim-core/src/simulation.ts";
import {
  createCompleteTheLineScenario,
  createFourLineWellScenario,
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
