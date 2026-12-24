import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { createEmptyBoard } from "../src/board.ts";
import {
  advanceDropPhase,
  applySoftDropKeyEvent,
  createDropTimingState,
  type DropTimingState,
} from "../src/drop-timing.ts";
import { createSpawnState } from "../src/pieces.ts";

type GravityFixture = {
  normal_gravity_interval_ticks: number;
  cases: Array<{
    case_id: string;
    initial_normal_gravity_elapsed_ticks: number;
    piece_origin: [number, number];
    support_cells?: number[][];
    expected_step_tick?: number;
    expected_piece_origin?: [number, number];
    expected_accumulator_after_step?: number;
    expected_first_attempt?: { tick: number; moved: boolean; accumulator: number };
    expected_retry?: { tick: number; moved: boolean; piece_origin: [number, number]; accumulator: number };
  }>;
};

type SoftDropFixture = {
  timing: { soft_drop_interval_ticks: number; normal_gravity_interval_ticks: number };
  cases: Array<{
    case_id: string;
    initial?: {
      soft_drop_held?: boolean;
      soft_drop_elapsed_ticks?: number;
      normal_gravity_elapsed_ticks?: number;
      grounded?: boolean;
      lock_elapsed_ticks?: number;
      lock_resets_used?: number;
    };
    events: Array<{ tick: number; type: "key_down" | "key_up" | "observe"; control?: "soft_drop" }>;
    expected_soft_drop_steps?: number[];
    expected_no_step_ticks?: number[];
    expected?: {
      soft_drop_step_tick?: number;
      normal_gravity_elapsed_ticks_after_soft_drop?: number;
      normal_gravity_step_tick?: number;
      piece_moved?: boolean;
      lock_elapsed_ticks?: number;
      lock_resets_used?: number;
    };
  }>;
};

const fixture = JSON.parse(
  readFileSync(new URL("../../../docs/fixtures/soft-drop-sprint40-v0.1.json", import.meta.url), "utf8"),
) as SoftDropFixture;
const gravityFixture = JSON.parse(
  readFileSync(new URL("../../../docs/fixtures/gravity-sprint40-v0.1.json", import.meta.url), "utf8"),
) as GravityFixture;

function simulate(
  events: SoftDropFixture["cases"][number]["events"],
  initial?: SoftDropFixture["cases"][number]["initial"],
  board = createEmptyBoard(),
  startingPiece = createSpawnState("I"),
) {
  let timing: DropTimingState = createDropTimingState(initial?.normal_gravity_elapsed_ticks ?? 0);
  let piece = startingPiece;
  const softDropSteps: number[] = [];
  const gravitySteps: number[] = [];
  const maxTick = Math.max(...events.map((event) => event.tick));

  for (let tick = 0; tick <= maxTick; tick += 1) {
    for (const event of events.filter((candidate) => candidate.tick === tick)) {
      if (event.type === "key_down" || event.type === "key_up") {
        timing = applySoftDropKeyEvent(timing, tick, event.type);
      }
    }
    const result = advanceDropPhase(board, piece, tick, timing);
    piece = result.piece;
    timing = result.timing;
    if (result.attempted === "soft_drop") softDropSteps.push(tick);
    if (result.attempted === "gravity") gravitySteps.push(tick);
  }

  return { timing, piece, softDropSteps, gravitySteps };
}

test("fixture timing constants match the simulation implementation", () => {
  assert.equal(fixture.timing.soft_drop_interval_ticks, 12);
  assert.equal(fixture.timing.normal_gravity_interval_ticks, 240);
});

test("first soft-drop step occurs at t+12 and repeats every 12 ticks", () => {
  const scenario = fixture.cases.find((item) => item.case_id === "first-step-after-12-held-ticks")!;
  const result = simulate(scenario.events);
  assert.deepEqual(result.softDropSteps, scenario.expected_soft_drop_steps);
  assert.equal(result.softDropSteps.includes(0), false);
  assert.equal(result.softDropSteps.includes(11), false);
});

test("key-up before a due step cancels it", () => {
  const scenario = fixture.cases.find((item) => item.case_id === "release-before-first-step-cancels")!;
  const result = simulate(scenario.events);
  assert.deepEqual(result.softDropSteps, scenario.expected_soft_drop_steps);
});

test("re-press starts a fresh 12-tick interval", () => {
  const scenario = fixture.cases.find((item) => item.case_id === "repress-starts-fresh-interval")!;
  const result = simulate(scenario.events);
  assert.deepEqual(result.softDropSteps, scenario.expected_soft_drop_steps);
});

test("normal gravity pauses during soft drop and resumes from its prior accumulator", () => {
  const scenario = fixture.cases.find((item) => item.case_id === "normal-gravity-accumulator-pauses-during-soft-drop")!;
  const result = simulate(scenario.events, scenario.initial);
  assert.deepEqual(result.softDropSteps, [scenario.expected?.soft_drop_step_tick]);
  assert.deepEqual(result.gravitySteps, [scenario.expected?.normal_gravity_step_tick]);
  assert.equal(result.timing.normalGravityElapsedTicks, 1);
});

test("blocked soft-drop attempt does not move the piece or alter the timing accumulator", () => {
  const scenario = fixture.cases.find((item) => item.case_id === "blocked-soft-drop-does-not-reset-lock")!;
  const board = createEmptyBoard();
  const piece = { type: "I" as const, orientation: 0 as const, x: 3, y: 37 };
  for (let x = 3; x <= 6; x += 1) board[39 * 10 + x] = 1;
  const result = simulate(scenario.events, { normal_gravity_elapsed_ticks: 0 }, board, piece);
  assert.deepEqual(result.softDropSteps, [12]);
  assert.deepEqual(result.gravitySteps, []);
  assert.deepEqual(result.piece, piece);
  const elapsedLockTicks = (scenario.initial?.lock_elapsed_ticks ?? 0) +
    Math.max(...scenario.events.map((event) => event.tick)) + 1;
  assert.equal(elapsedLockTicks, scenario.expected?.lock_elapsed_ticks);
  assert.equal(scenario.initial?.lock_resets_used, scenario.expected?.lock_resets_used);
});

test("normal gravity advances after exactly 240 elapsed ticks", () => {
  const scenario = gravityFixture.cases.find((item) => item.case_id === "normal-gravity-step-after-240-ticks")!;
  const result = advanceDropPhase(
    createEmptyBoard(),
    { type: "I", orientation: 0, x: scenario.piece_origin[0], y: scenario.piece_origin[1] },
    scenario.expected_step_tick!,
    createDropTimingState(scenario.initial_normal_gravity_elapsed_ticks),
  );
  assert.equal(result.attempted, "gravity");
  assert.equal(result.moved, true);
  assert.deepEqual([result.piece.x, result.piece.y], scenario.expected_piece_origin);
  assert.equal(result.timing.normalGravityElapsedTicks, scenario.expected_accumulator_after_step);
});

test("blocked normal gravity retains its due interval and retries after support clears", () => {
  const scenario = gravityFixture.cases.find((item) => item.case_id === "blocked-gravity-retries-after-support-clears")!;
  const board = createEmptyBoard();
  for (const [x, y] of scenario.support_cells!) board[y * 10 + x] = 1;
  const piece = { type: "I" as const, orientation: 0 as const, x: scenario.piece_origin[0], y: scenario.piece_origin[1] };
  const first = advanceDropPhase(board, piece, scenario.expected_first_attempt!.tick, createDropTimingState(scenario.initial_normal_gravity_elapsed_ticks));
  assert.equal(first.attempted, "gravity");
  assert.equal(first.moved, scenario.expected_first_attempt!.moved);
  assert.equal(first.timing.normalGravityElapsedTicks, scenario.expected_first_attempt!.accumulator);

  const clearedSupport = board.slice();
  for (const [x, y] of scenario.support_cells!) clearedSupport[y * 10 + x] = 0;
  const retry = advanceDropPhase(clearedSupport, first.piece, scenario.expected_retry!.tick, first.timing);
  assert.equal(retry.attempted, "gravity");
  assert.equal(retry.moved, scenario.expected_retry!.moved);
  assert.deepEqual([retry.piece.x, retry.piece.y], scenario.expected_retry!.piece_origin);
  assert.equal(retry.timing.normalGravityElapsedTicks, scenario.expected_retry!.accumulator);
});
