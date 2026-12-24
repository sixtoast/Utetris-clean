import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { getPreviewPieces } from "../src/queue.ts";
import { pieceCells } from "../src/pieces.ts";

import {
  advanceSimulationTick,
  advanceSimulationTickWithTransitions,
  createSimulation,
  createPreparedSimulation,
  getSimulationResult,
  type SimulationEvent,
  type SimulationState,
} from "../src/simulation.ts";

const seed = ["12345678", "9abcdef0", "0badf00d", "c001d00d"] as const;

test("run starts with the first seeded piece and five previews", () => {
  const state = createSimulation(seed);
  assert.equal(state.activePiece.type, "I");
  assert.deepEqual(state.queue.pending, ["O", "Z", "J", "L", "T", "S"]);
  assert.equal(getPreviewPieces(state.queue).length, 5);
  assert.deepEqual(getPreviewPieces(state.queue), state.queue.pending.slice(0, 5));
  assert.equal(state.nextTick, 0);
  assert.equal(state.elapsedTicks, 0);
  assert.equal(state.status, "active");
  assert.equal(getSimulationResult(state), null);
});

test("prepared training starts preserve a supplied board, active piece, queue and hold", () => {
  const sprint = createSimulation(seed);
  const board = new Uint8Array(400);
  board[390] = 1;
  const prepared = createPreparedSimulation(seed, {
    board,
    activePiece: { type: "T", orientation: 1, x: 3, y: 18 },
    queue: sprint.queue,
    heldPiece: "I",
  });
  assert.deepEqual(prepared.board, board);
  assert.deepEqual(prepared.activePiece, { type: "T", orientation: 1, x: 3, y: 18 });
  assert.deepEqual(prepared.queue, sprint.queue);
  assert.equal(prepared.heldPiece, "I");
  assert.equal(prepared.nextTick, 0);
  assert.equal(prepared.elapsedTicks, 0);
  assert.equal(prepared.status, "active");
  assert.equal(prepared.piecesLocked, 0);
  assert.equal(sprint.board[390], 0, "prepared setup must not mutate the source board");
});

test("prepared training starts reject invalid boards, queues and colliding active pieces", () => {
  const sprint = createSimulation(seed);
  const board = new Uint8Array(400);
  board[390] = 2;
  assert.throws(() => createPreparedSimulation(seed, {
    board, activePiece: { type: "T", orientation: 0, x: 3, y: 18 }, queue: sprint.queue,
  }), /binary/);
  board[390] = 1;
  assert.throws(() => createPreparedSimulation(seed, {
    board, activePiece: { type: "O", orientation: 0, x: 0, y: 38 }, queue: sprint.queue,
  }), /collides/);
  assert.throws(() => createPreparedSimulation(seed, {
    board: new Uint8Array(400),
    activePiece: { type: "T", orientation: 0, x: 3, y: 18 },
    queue: { ...sprint.queue, pending: [...sprint.queue.pending, "I", "O", "T", "S", "Z", "J"] },
  }), /between five and eleven/);
});

test("prepared positions advance through the canonical simulation tick engine", () => {
  const sprint = createSimulation(seed);
  const prepared = createPreparedSimulation(seed, {
    board: new Uint8Array(400),
    activePiece: { type: "O", orientation: 0, x: 4, y: 18 },
    queue: sprint.queue,
  });
  const next = advanceSimulationTick(prepared, [
    { tick: 0, seq: 1, type: "press", action: "hard_drop" },
  ]);
  assert.equal(next.piecesLocked, 1);
  assert.equal(next.elapsedTicks, 1);
  assert.equal(next.status, "active");
  assert.equal(next.board.reduce((sum, cell) => sum + cell, 0), 4);
});

test("one hard-drop tick locks, counts one elapsed tick and spawns the next piece", () => {
  const initial = createSimulation(seed);
  const next = advanceSimulationTick(initial, [
    { tick: 0, seq: 1, type: "press", action: "hard_drop" },
  ]);
  assert.equal(initial.piecesLocked, 0, "the previous state is immutable");
  assert.equal(initial.board.reduce((sum, cell) => sum + cell, 0), 0);
  assert.equal(next.piecesLocked, 1);
  assert.equal(next.elapsedTicks, 1);
  assert.equal(next.nextTick, 1);
  assert.equal(next.activePiece.type, "O");
  assert.deepEqual([next.activePiece.x, next.activePiece.y], [4, 18]);
  assert.equal(next.board.reduce((sum, cell) => sum + cell, 0), 4);
  assert.equal(next.status, "active");
});

test("hold followed by hard drop in the same tick targets the replacement piece", () => {
  const next = advanceSimulationTick(createSimulation(seed), [
    { tick: 0, seq: 1, type: "press", action: "hold" },
    { tick: 0, seq: 2, type: "press", action: "hard_drop" },
  ]);
  assert.equal(next.piecesLocked, 1);
  assert.equal(next.heldPiece, "I");
  assert.equal(next.activePiece.type, "Z");
  assert.equal(next.holdUsedThisPiece, false);
  assert.equal(next.elapsedTicks, 1);
});

test("hard drop cuts off later presses and key-downs but still processes key-up cleanup", () => {
  const initial = createSimulation(seed);
  const next = advanceSimulationTick(initial, [
    { tick: 0, seq: 1, type: "key_down", control: "left" },
    { tick: 0, seq: 2, type: "press", action: "hard_drop" },
    { tick: 0, seq: 3, type: "key_down", control: "right" },
    { tick: 0, seq: 4, type: "key_up", control: "left" },
  ]);
  assert.equal(next.activePiece.type, "O");
  assert.equal(next.horizontal.leftHeld, false);
  assert.equal(next.horizontal.rightHeld, false);
  assert.equal(next.piecesLocked, 1);
});

test("hard drop before hold ignores the hold; hold before hard drop applies it", () => {
  const hardDropFirst = advanceSimulationTick(createSimulation(seed), [
    { tick: 0, seq: 1, type: "press", action: "hard_drop" },
    { tick: 0, seq: 2, type: "press", action: "hold" },
  ]);
  assert.equal(hardDropFirst.heldPiece, null);
  assert.equal(hardDropFirst.activePiece.type, "O");

  const holdFirst = advanceSimulationTick(createSimulation(seed), [
    { tick: 0, seq: 1, type: "press", action: "hold" },
    { tick: 0, seq: 2, type: "press", action: "hard_drop" },
  ]);
  assert.equal(holdFirst.heldPiece, "I");
  assert.equal(holdFirst.activePiece.type, "Z");
});

test("soft drop first moves on tick twelve, not on key-down", () => {
  let state = advanceSimulationTick(createSimulation(seed), [
    { tick: 0, seq: 1, type: "key_down", control: "soft_drop" },
  ]);
  const startingY = state.activePiece.y;
  for (let tick = 1; tick <= 11; tick += 1) state = advanceSimulationTick(state);
  assert.equal(state.activePiece.y, startingY);
  state = advanceSimulationTick(state);
  assert.equal(state.activePiece.y, startingY + 1);
  assert.equal(state.elapsedTicks, 13);
});

test("invalid event batches fail atomically and require ordered events for this tick", () => {
  const initial = createSimulation(seed);
  const invalid = [
    { tick: 0, seq: 2, type: "press", action: "hold" },
    { tick: 0, seq: 1, type: "press", action: "hard_drop" },
  ] as unknown as SimulationEvent[];
  assert.throws(() => advanceSimulationTick(initial, invalid), /strictly ascending/);
  assert.equal(initial.activePiece.type, "I");
  assert.equal(initial.piecesLocked, 0);
  assert.equal(initial.nextTick, 0);
});

test("terminal states are absorbing", () => {
  const terminal = {
    ...createSimulation(seed),
    status: "failed" as const,
    failureReason: "spawn_collision" as const,
    elapsedTicks: 3,
    nextTick: 3,
  };
  const result = advanceSimulationTick(terminal, [
    { tick: 3, seq: 1, type: "press", action: "hard_drop" },
  ]);
  assert.equal(result, terminal);
  assert.deepEqual(getSimulationResult(result), {
    status: "failed",
    elapsedTicks: 3,
    linesCleared: 0,
    piecesLocked: 0,
    failureReason: "spawn_collision",
  });
});


test("a due DAS repeat after hold moves the replacement piece", () => {
  let state = createSimulation(seed);
  state = advanceSimulationTick(state, [
    { tick: 0, seq: 1, type: "key_down", control: "left" },
  ]);
  for (let tick = 1; tick < 40; tick += 1) state = advanceSimulationTick(state);
  const held = advanceSimulationTick(state, [
    { tick: 40, seq: 1, type: "press", action: "hold" },
  ]);
  assert.equal(held.activePiece.type, "O");
  assert.equal(held.activePiece.x, 3);
  assert.equal(held.horizontal.nextRepeatTick, 48);
  assert.equal(held.holdUsedThisPiece, true);
});

test("ordinary hard-drop spawn preserves held horizontal DAS for the next piece", () => {
  let state = createSimulation(seed);
  state = advanceSimulationTick(state, [
    { tick: 0, seq: 1, type: "key_down", control: "left" },
  ]);
  state = advanceSimulationTick(state, [
    { tick: 1, seq: 1, type: "press", action: "hard_drop" },
  ]);
  assert.equal(state.activePiece.type, "O");
  assert.equal(state.horizontal.leftHeld, true);
  assert.equal(state.horizontal.nextRepeatTick, 40);

  for (let tick = 2; tick < 40; tick += 1) state = advanceSimulationTick(state);
  state = advanceSimulationTick(state);
  assert.equal(state.activePiece.type, "O");
  assert.equal(state.activePiece.x, 3);
  assert.equal(state.horizontal.nextRepeatTick, 48);
});

test("40-line completion takes precedence over hidden-row top-out on the same lock", () => {
  const initial = createSimulation(seed);
  const prepared = {
    ...initial,
    board: initial.board.slice(),
    activePiece: { type: "I" as const, orientation: 0 as const, x: 3, y: 38 },
    linesCleared: 39,
  };
  prepared.board[0] = 1; // A hidden-row mino remains after the bottom-row clear.
  for (let x = 0; x < 10; x += 1) {
    if (x < 3 || x > 6) prepared.board[39 * 10 + x] = 1;
  }
  const complete = advanceSimulationTick(prepared, [
    { tick: 0, seq: 1, type: "press", action: "hard_drop" },
  ]);
  assert.equal(complete.status, "complete");
  assert.equal(complete.linesCleared, 40);
  assert.equal(complete.piecesLocked, 1);
  assert.equal(complete.elapsedTicks, 1);
  assert.equal(complete.failureReason, null);
  assert.deepEqual(getSimulationResult(complete), {
    status: "complete",
    elapsedTicks: 1,
    linesCleared: 40,
    piecesLocked: 1,
    failureReason: null,
  });
});

test("hidden-row top-out is evaluated after line-clear resolution", () => {
  const initial = createSimulation(seed);
  const prepared = {
    ...initial,
    board: initial.board.slice(),
    activePiece: { type: "I" as const, orientation: 0 as const, x: 3, y: 38 },
  };
  prepared.board[0] = 1;
  for (let x = 0; x < 10; x += 1) {
    if (x < 3 || x > 6) prepared.board[39 * 10 + x] = 1;
  }
  const failed = advanceSimulationTick(prepared, [
    { tick: 0, seq: 1, type: "press", action: "hard_drop" },
  ]);
  assert.equal(failed.status, "failed");
  assert.equal(failed.failureReason, "hidden_row_topout");
  assert.equal(failed.linesCleared, 1);
  assert.equal(failed.piecesLocked, 1);
  assert.equal(failed.elapsedTicks, 1);
});


test("grounded piece locks after 120 subsequent grounded ticks", () => {
  const initial = createSimulation(seed);
  let state: SimulationState = {
    ...initial,
    activePiece: { type: "I", orientation: 0, x: 3, y: 38 },
  };
  for (let tick = 0; tick <= 120; tick += 1) {
    state = advanceSimulationTick(state);
  }
  assert.equal(state.piecesLocked, 1);
  assert.equal(state.activePiece.type, "O");
  assert.equal(state.elapsedTicks, 121);
  assert.equal(state.status, "active");
});


test("hold replacement spawn collision fails immediately without consuming an occupied-hold queue", () => {
  const initial = createSimulation(seed);
  const prepared = {
    ...initial,
    board: initial.board.slice(),
    activePiece: { type: "T" as const, orientation: 0 as const, x: 3, y: 22 },
    heldPiece: "O" as const,
  };
  prepared.board[18 * 10 + 4] = 1; // Block the held O piece's canonical spawn.
  const pendingBefore = [...prepared.queue.pending];

  const failed = advanceSimulationTick(prepared, [
    { tick: 0, seq: 1, type: "press", action: "hold" },
  ]);

  assert.equal(failed.status, "failed");
  assert.equal(failed.failureReason, "hold_spawn_collision");
  assert.equal(failed.activePiece.type, "O");
  assert.equal(failed.heldPiece, "T");
  assert.deepEqual(failed.queue.pending, pendingBefore);
  assert.equal(failed.elapsedTicks, 1);
});

test("successful grounded rotation composes with one lock-delay reset", () => {
  const initial = createSimulation(seed);
  const prepared: SimulationState = {
    ...initial,
    activePiece: { type: "T", orientation: 0, x: 3, y: 38 },
    lockDelay: {
      grounded: true,
      elapsedGroundedTicks: 20,
      resetsUsed: 0,
      skipIncrementOnNextAdvance: false,
      status: "active",
    },
  };

  const rotated = advanceSimulationTick(prepared, [
    { tick: 0, seq: 1, type: "press", action: "rotate_clockwise" },
  ]);

  assert.equal(rotated.activePiece.orientation, 1);
  assert.equal(rotated.lockDelay.grounded, true);
  assert.equal(rotated.lockDelay.elapsedGroundedTicks, 0);
  assert.equal(rotated.lockDelay.resetsUsed, 1);
  assert.equal(rotated.lockDelay.skipIncrementOnNextAdvance, false);
});

test("queue refills with a complete seven-bag when the integrated run crosses a bag boundary", () => {
  let state = createSimulation(seed);

  state = advanceSimulationTick(state, [
    { tick: 0, seq: 1, type: "press", action: "hard_drop" },
  ]);
  assert.equal(state.activePiece.type, "O");
  assert.equal(state.queue.pending.length, 5);

  state = advanceSimulationTick(state, [
    { tick: 1, seq: 1, type: "press", action: "hard_drop" },
  ]);
  assert.equal(state.activePiece.type, "Z");
  assert.equal(state.queue.pending.length, 11);
  assert.equal(getPreviewPieces(state.queue).length, 5);
});

test("held soft drop restarts its interval after ordinary lock and spawn", () => {
  let state = advanceSimulationTick(createSimulation(seed), [
    { tick: 0, seq: 1, type: "key_down", control: "soft_drop" },
    { tick: 0, seq: 2, type: "press", action: "hard_drop" },
  ]);

  assert.equal(state.activePiece.type, "O");
  assert.equal(state.dropTiming.softDropHeld, true);
  assert.equal(state.dropTiming.softDropNextTick, 13);
  const spawnY = state.activePiece.y;

  for (let tick = 1; tick <= 12; tick += 1) {
    state = advanceSimulationTick(state);
  }
  assert.equal(state.activePiece.y, spawnY);

  state = advanceSimulationTick(state);
  assert.equal(state.activePiece.y, spawnY + 1);
});


test("events after a terminal hold-spawn collision in the same tick are rejected", () => {
  const initial = createSimulation(seed);
  const prepared = {
    ...initial,
    board: initial.board.slice(),
    activePiece: { type: "T" as const, orientation: 0 as const, x: 3, y: 22 },
    heldPiece: "O" as const,
  };
  prepared.board[18 * 10 + 4] = 1;

  assert.throws(() => advanceSimulationTick(prepared, [
    { tick: 0, seq: 1, type: "press", action: "hold" },
    { tick: 0, seq: 2, type: "press", action: "rotate_clockwise" },
  ]), /Events after terminal state are invalid/);
  assert.equal(prepared.status, "active");
  assert.equal(prepared.activePiece.type, "T");
});


test("canonical run executes both hand-authored hidden-row clear/top-out fixture cases", () => {
  const fixture = JSON.parse(readFileSync(
    new URL("../../../docs/fixtures/hidden-row-topout-sprint40-v0.1.json", import.meta.url),
    "utf8",
  )) as {
    cases: Array<{
      case_id: string;
      locked_cells_before: number[][];
      piece_cells_to_lock: number[][];
      expected_cleared_rows: number[];
      expected_hidden_cells_after?: number[][];
      expected_visible_cells_after_clear?: number[][];
      expected: "topout" | "continue";
    }>;
  };

  for (const scenario of fixture.cases) {
    const initial = createSimulation(seed);
    const board = initial.board.slice();
    for (const [x, y] of scenario.locked_cells_before) board[y * 10 + x] = 1;
    const activePiece = { type: "O" as const, orientation: 0 as const, x: 4, y: 38 };
    assert.deepEqual(
      pieceCells(activePiece).map(({ x, y }) => [x, y]),
      scenario.piece_cells_to_lock,
      scenario.case_id,
    );

    const prepared = { ...initial, board, activePiece };
    const result = advanceSimulationTick(prepared, [
      { tick: 0, seq: 1, type: "press", action: "hard_drop" },
    ]);

    assert.equal(result.linesCleared, scenario.expected_cleared_rows.length, scenario.case_id);
    if (scenario.expected === "topout") {
      assert.equal(result.status, "failed", scenario.case_id);
      assert.equal(result.failureReason, "hidden_row_topout", scenario.case_id);
      assert.deepEqual(
        scenario.expected_hidden_cells_after?.map(([x, y]) => [x, y]),
        [[0, 19]],
      );
      assert.equal(result.board[19 * 10], 1);
      const expectedCells = [...scenario.locked_cells_before, ...scenario.piece_cells_to_lock]
        .sort((a, b) => a[1] - b[1] || a[0] - b[0]);
      const actualCells: number[][] = [];
      for (let y = 0; y < 40; y += 1) {
        for (let x = 0; x < 10; x += 1) {
          if (result.board[y * 10 + x] === 1) actualCells.push([x, y]);
        }
      }
      assert.deepEqual(actualCells, expectedCells, scenario.case_id);
    } else {
      assert.equal(result.status, "active", scenario.case_id);
      assert.equal(result.failureReason, null, scenario.case_id);
      assert.deepEqual(
        scenario.expected_visible_cells_after_clear,
        [[0, 20]],
      );
      assert.equal(result.board[20 * 10], 1);
      assert.equal(result.board.slice(0, 200).reduce((sum, cell) => sum + cell, 0), 0);
      const actualCells: number[][] = [];
      for (let y = 0; y < 40; y += 1) {
        for (let x = 0; x < 10; x += 1) {
          if (result.board[y * 10 + x] === 1) actualCells.push([x, y]);
        }
      }
      // The O piece's upper row also survives and shifts down when row 39 clears.
      assert.deepEqual(actualCells, [[0, 20], [4, 39], [5, 39]], scenario.case_id);
    }
  }
});


test("executes all hand-authored ADR-0005 same-tick integration scenarios", () => {
  type FixtureScenario = {
    case_id: string;
    tick?: number;
    tick_sequence?: number[];
    initial: {
      board_locked_cells: number[][];
      active_piece: { type: string; orientation: number; x: number; y: number };
      queue: string[];
      hold_piece: string | null;
      hold_used_this_piece: boolean;
      held_controls: { left: boolean; right: boolean; soft_drop: boolean };
      horizontal_repeat: {
        active_direction: "left" | "right" | null;
        next_repeat_tick: number | null;
        arr_ticks: number;
      };
      drop_timing?: {
        normal_gravity_elapsed_ticks: number;
        soft_drop_held: boolean;
        soft_drop_next_tick: number | null;
      };
    };
    events: SimulationEvent[];
    expected?: Record<string, unknown>;
    expected_after_tick_41?: Record<string, unknown>;
    expected_after_tick_48?: Record<string, unknown>;
    expected_after_tick_24?: Record<string, unknown>;
  };

  const fixture = JSON.parse(readFileSync(
    new URL("../../../docs/fixtures/same-tick-integration-sprint40-v0.1.json", import.meta.url),
    "utf8",
  )) as { cases: FixtureScenario[] };

  const occupiedCells = (state: SimulationState): number[][] => {
    const cells: number[][] = [];
    for (let y = 0; y < 40; y += 1) {
      for (let x = 0; x < 10; x += 1) {
        if (state.board[y * 10 + x] === 1) cells.push([x, y]);
      }
    }
    return cells;
  };

  const heldControls = (state: SimulationState) => ({
    left: state.horizontal.leftHeld,
    right: state.horizontal.rightHeld,
    soft_drop: state.dropTiming.softDropHeld,
  });

  const advanceThrough = (
    start: SimulationState,
    targetTick: number,
    events: SimulationEvent[],
  ): SimulationState => {
    let state = start;
    while (state.nextTick <= targetTick && state.status === "active") {
      const tickEvents = events.filter((event) => event.tick === state.nextTick);
      state = advanceSimulationTick(state, tickEvents);
    }
    return state;
  };

  for (const scenario of fixture.cases) {
    const base = createSimulation(seed);
    const startTick = scenario.tick ?? scenario.tick_sequence?.[0];
    assert.notEqual(startTick, undefined, scenario.case_id);

    const board = base.board.slice();
    for (const [x, y] of scenario.initial.board_locked_cells) board[y * 10 + x] = 1;
    const pending = [
      ...scenario.initial.queue,
      ...base.queue.pending.slice(scenario.initial.queue.length),
    ] as SimulationState["queue"]["pending"];
    const prepared: SimulationState = {
      ...base,
      nextTick: startTick as number,
      elapsedTicks: startTick as number,
      board,
      activePiece: { ...scenario.initial.active_piece } as SimulationState["activePiece"],
      queue: { ...base.queue, pending },
      heldPiece: scenario.initial.hold_piece as SimulationState["heldPiece"],
      holdUsedThisPiece: scenario.initial.hold_used_this_piece,
      horizontal: {
        leftHeld: scenario.initial.held_controls.left,
        rightHeld: scenario.initial.held_controls.right,
        activeDirection: scenario.initial.horizontal_repeat.active_direction,
        nextRepeatTick: scenario.initial.horizontal_repeat.next_repeat_tick,
      },
      dropTiming: scenario.initial.drop_timing
        ? {
            normalGravityElapsedTicks: scenario.initial.drop_timing.normal_gravity_elapsed_ticks,
            softDropHeld: scenario.initial.drop_timing.soft_drop_held,
            softDropNextTick: scenario.initial.drop_timing.soft_drop_next_tick,
          }
        : base.dropTiming,
    };

    let after = advanceThrough(prepared, startTick as number, scenario.events);

    switch (scenario.case_id) {
      case "hard-drop-suppresses-due-das-and-soft-drop-but-allows-key-up": {
        assert.deepEqual(occupiedCells(after), scenario.expected?.locked_cells);
        assert.deepEqual(after.activePiece, scenario.expected?.next_active_piece);
        assert.deepEqual(after.queue.pending.slice(0, 2), scenario.expected?.next_queue);
        assert.deepEqual(heldControls(after), scenario.expected?.held_controls_after_spawn);
        assert.deepEqual(after.dropTiming, {
          normalGravityElapsedTicks: 0,
          softDropHeld: false,
          softDropNextTick: null,
        });
        assert.equal(after.linesCleared, 0);
        assert.equal(after.elapsedTicks, 41);
        assert.equal(after.status, "active");
        break;
      }
      case "hold-event-order-targets-replacement-piece": {
        assert.deepEqual(after.heldPiece, scenario.expected?.held_piece);
        assert.equal(after.holdUsedThisPiece, true);
        assert.deepEqual(after.activePiece, scenario.expected?.active_piece_after_events);
        assert.deepEqual(after.queue.pending.slice(0, 2), scenario.expected?.queue_after_hold);
        assert.deepEqual(heldControls(after), scenario.expected?.held_controls);
        assert.equal(after.horizontal.activeDirection, scenario.expected?.active_horizontal_direction);
        assert.equal(after.horizontal.nextRepeatTick, scenario.expected?.next_das_repeat_tick);
        assert.equal(after.dropTiming.normalGravityElapsedTicks, scenario.expected?.normal_gravity_elapsed_ticks_after_phase_3);
        assert.deepEqual({
          grounded: after.lockDelay.grounded,
          elapsed_grounded_ticks: after.lockDelay.elapsedGroundedTicks,
          resets_used: after.lockDelay.resetsUsed,
        }, scenario.expected?.lock_state);
        assert.equal(after.status, "active");
        break;
      }
      case "due-das-repeat-after-hold-moves-replacement-piece": {
        assert.equal(after.heldPiece, scenario.expected?.held_piece);
        assert.equal(after.holdUsedThisPiece, true);
        assert.deepEqual(after.activePiece, scenario.expected?.active_piece_after_phase_2);
        assert.deepEqual(after.queue.pending.slice(0, 1), scenario.expected?.queue_after_hold);
        assert.deepEqual(heldControls(after), scenario.expected?.held_controls);
        assert.equal(after.horizontal.activeDirection, scenario.expected?.active_horizontal_direction);
        assert.equal(after.horizontal.nextRepeatTick, scenario.expected?.next_das_repeat_tick);
        assert.equal(after.status, "active");
        break;
      }
      case "held-direction-and-das-deadline-survive-ordinary-lock-spawn": {
        assert.deepEqual(occupiedCells(after), scenario.expected_after_tick_41?.locked_cells);
        assert.deepEqual(after.activePiece, scenario.expected_after_tick_41?.next_active_piece);
        assert.deepEqual(heldControls(after), scenario.expected_after_tick_41?.held_controls);
        assert.equal(after.horizontal.nextRepeatTick, scenario.expected_after_tick_41?.next_das_repeat_tick);
        assert.equal(after.elapsedTicks, scenario.expected_after_tick_41?.elapsed_ticks);
        assert.equal(after.status, "active");
        after = advanceThrough(after, 48, scenario.events);
        assert.deepEqual(after.activePiece, scenario.expected_after_tick_48?.active_piece);
        assert.deepEqual(heldControls(after), scenario.expected_after_tick_48?.held_controls);
        assert.equal(after.horizontal.nextRepeatTick, scenario.expected_after_tick_48?.next_das_repeat_tick);
        assert.equal(after.elapsedTicks, scenario.expected_after_tick_48?.elapsed_ticks);
        assert.equal(after.status, "active");
        break;
      }
      case "soft-drop-held-through-hold-restarts-per-piece-interval": {
        assert.deepEqual(after.activePiece, scenario.expected?.active_piece);
        assert.equal(after.heldPiece, scenario.expected?.held_piece);
        assert.equal(after.dropTiming.softDropHeld, scenario.expected?.soft_drop_held);
        assert.equal(after.dropTiming.softDropNextTick, scenario.expected?.soft_drop_next_tick);
        assert.equal(after.dropTiming.normalGravityElapsedTicks, scenario.expected?.normal_gravity_elapsed_ticks_after_phase_3);
        assert.equal(after.activePiece.y, 18, "no soft-drop step occurs on the hold tick");
        after = advanceThrough(after, 24, scenario.events);
        assert.equal(after.activePiece.y, 19, "first replacement-piece soft-drop step occurs on tick 24");
        assert.equal(after.dropTiming.softDropNextTick, 36);
        assert.equal(after.status, "active");
        break;
      }
      case "hard-drop-cutoff-consumes-due-horizontal-repeat-without-moving": {
        assert.deepEqual(occupiedCells(after), scenario.expected?.locked_cells);
        assert.deepEqual(after.activePiece, scenario.expected?.next_active_piece);
        assert.deepEqual(heldControls(after), scenario.expected?.held_controls_after_spawn);
        assert.equal(after.horizontal.activeDirection, scenario.expected?.active_horizontal_direction);
        assert.equal(after.horizontal.nextRepeatTick, scenario.expected?.next_horizontal_repeat_tick);
        assert.equal(after.elapsedTicks, scenario.expected?.elapsed_ticks);
        assert.equal(after.status, "active");
        after = advanceThrough(after, 48, scenario.events);
        assert.deepEqual(after.activePiece, scenario.expected?.expected_after_tick_48?.active_piece);
        assert.equal(after.horizontal.nextRepeatTick, scenario.expected?.expected_after_tick_48?.next_horizontal_repeat_tick);
        assert.equal(after.status, "active");
        break;
      }
      default:
        assert.fail(`Unhandled same-tick fixture case: ${scenario.case_id}`);
    }
  }
});


test("grounded SRS rotation at the reset cap preserves the final reset through a simulation tick", () => {
  const initial = createSimulation(seed);
  const prepared: SimulationState = {
    ...initial,
    activePiece: { type: "T", orientation: 0, x: 3, y: 38 },
    lockDelay: {
      grounded: true,
      elapsedGroundedTicks: 119,
      resetsUsed: 14,
      skipIncrementOnNextAdvance: false,
      status: "active",
    },
  };

  const rotated = advanceSimulationTick(prepared, [
    { tick: 0, seq: 1, type: "press", action: "rotate_clockwise" },
  ]);

  assert.equal(rotated.status, "active");
  assert.equal(rotated.activePiece.orientation, 1);
  assert.equal(rotated.lockDelay.grounded, true);
  assert.equal(rotated.lockDelay.elapsedGroundedTicks, 0);
  assert.equal(rotated.lockDelay.resetsUsed, 15);
  assert.equal(rotated.lockDelay.skipIncrementOnNextAdvance, false);

  const nextTick = advanceSimulationTick(rotated);
  assert.equal(nextTick.status, "active");
  assert.equal(nextTick.lockDelay.elapsedGroundedTicks, 1);
  assert.equal(nextTick.lockDelay.resetsUsed, 15);
});

test("failed grounded SRS rotation cannot reset a near-expiry lock timer in simulation", () => {
  const initial = createSimulation(seed);
  const activePiece = { type: "T" as const, orientation: 0 as const, x: 3, y: 38 };
  const board = initial.board.slice();
  for (let y = 34; y < 40; y += 1) {
    for (let x = 1; x < 10; x += 1) board[y * 10 + x] = 1;
  }
  for (const { x, y } of pieceCells(activePiece)) board[y * 10 + x] = 0;

  const prepared: SimulationState = {
    ...initial,
    board,
    activePiece,
    lockDelay: {
      grounded: true,
      elapsedGroundedTicks: 119,
      resetsUsed: 14,
      skipIncrementOnNextAdvance: false,
      status: "active",
    },
  };

  const result = advanceSimulationTick(prepared, [
    { tick: 0, seq: 1, type: "press", action: "rotate_clockwise" },
  ]);

  assert.equal(result.status, "active");
  assert.equal(result.failureReason, null);
  assert.equal(result.piecesLocked, 1);
  assert.equal(result.activePiece.type, "O");
  for (const { x, y } of pieceCells(activePiece)) {
    assert.equal(result.board[y * 10 + x], 1, `original T mino should lock at ${x},${y}`);
  }
});


test("same-tick hold then rotation then hard drop applies every action to the replacement piece", () => {
  const initial = createSimulation(seed);
  const prepared: SimulationState = {
    ...initial,
    activePiece: { type: "J", orientation: 0, x: 3, y: 18 },
    queue: {
      ...initial.queue,
      pending: ["T", "S", "Z", ...initial.queue.pending.slice(3)],
    },
  };

  // Independently specified SRS outcome for a T at spawn, rotated clockwise,
  // then hard-dropped on an empty 10×40 board. Do not derive this oracle by
  // calling the same rotation/drop helpers that the simulation uses.
  const expectedLockedCells: Array<[number, number]> = [[4, 37], [4, 38], [5, 38], [4, 39]];
  const expectedBoard = new Uint8Array(10 * 40);
  for (const [x, y] of expectedLockedCells) expectedBoard[y * 10 + x] = 1;

  const result = advanceSimulationTick(prepared, [
    { tick: 0, seq: 1, type: "press", action: "hold" },
    { tick: 0, seq: 2, type: "press", action: "rotate_clockwise" },
    { tick: 0, seq: 3, type: "press", action: "hard_drop" },
  ]);

  assert.equal(result.status, "active");
  assert.equal(result.failureReason, null);
  assert.equal(result.piecesLocked, 1);
  assert.equal(result.linesCleared, 0);
  assert.deepEqual(result.board, expectedBoard);
  assert.deepEqual(
    Array.from(result.board).flatMap((value, index) => value === 1 ? [[index % 10, Math.floor(index / 10)]] : []),
    expectedLockedCells,
  );
  assert.equal(result.heldPiece, "J");
  assert.equal(result.activePiece.type, "S");
  assert.deepEqual(result.queue.pending.slice(0, 1), ["Z"]);
  assert.equal(result.holdUsedThisPiece, false);
  assert.equal(result.elapsedTicks, 1);
});


test("canonical lock transition captures the post-input held, rotated and dropped piece pose", () => {
  const initial = createSimulation(seed);
  const transition = advanceSimulationTickWithTransitions(initial, [
    { tick: 0, seq: 1, type: "press", action: "hold" },
    { tick: 0, seq: 2, type: "press", action: "rotate_clockwise" },
    { tick: 0, seq: 3, type: "press", action: "hard_drop" },
  ]);
  assert.deepEqual(transition.lockTransition, {
    tick: 0,
    piece: { type: "O", orientation: 0, x: 4, y: 38 },
    linesCleared: 0,
  });
  assert.equal(transition.state.piecesLocked, 1);
  assert.equal(transition.state.activePiece.type, "Z");
});

test("canonical lock transition reports line clears and retains the exact locking pose on completion", () => {
  const initial = createSimulation(seed);
  const prepared = {
    ...initial,
    board: initial.board.slice(),
    activePiece: { type: "I" as const, orientation: 0 as const, x: 3, y: 38 },
    linesCleared: 39,
  };
  prepared.board[0] = 1;
  for (let x = 0; x < 10; x += 1) if (x < 3 || x > 6) prepared.board[39 * 10 + x] = 1;
  const transition = advanceSimulationTickWithTransitions(prepared, [
    { tick: 0, seq: 1, type: "press", action: "hard_drop" },
  ]);
  assert.deepEqual(transition.lockTransition, {
    tick: 0,
    piece: { type: "I", orientation: 0, x: 3, y: 38 },
    linesCleared: 1,
  });
  assert.equal(transition.state.status, "complete");
});
