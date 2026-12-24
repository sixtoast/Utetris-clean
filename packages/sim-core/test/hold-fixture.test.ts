import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import {
  advanceSimulationTick,
  createSimulation,
  type SimulationEvent,
  type SimulationState,
} from "../src/simulation.ts";
import { createSpawnState } from "../src/pieces.ts";
import type { Piece } from "../src/randomiser.ts";

const seed = ["12345678", "9abcdef0", "0badf00d", "c001d00d"] as const;
const orientations: Record<string, 0 | 1 | 2 | 3> = {
  "0": 0,
  R: 1,
  "2": 2,
  L: 3,
};

type HoldScenario = {
  case_id: string;
  initial: {
    active: Piece;
    queue: Piece[];
    hold: Piece | null;
    hold_used: boolean;
    active_orientation?: string;
    active_origin?: [number, number];
    locked_cells?: number[][];
  };
  action?: "hold";
  events?: Array<{ action: string }>;
  expected: {
    active: Piece;
    queue?: Piece[];
    hold: Piece | null;
    hold_used: boolean;
    active_orientation?: string;
    active_origin?: [number, number];
    gravity_accumulator?: number;
    lock_elapsed_ticks?: number | null;
    lock_resets_used?: number;
    ignored?: boolean;
    hold_available?: boolean;
    status?: "topout";
    reason?: string;
  };
};

test("executes all hand-authored hold fixture cases through the canonical run loop", () => {
  const fixture = JSON.parse(readFileSync(
    new URL("../../../docs/fixtures/hold-sprint40-v0.1.json", import.meta.url),
    "utf8",
  )) as { cases: HoldScenario[] };

  for (const scenario of fixture.cases) {
    const base = createSimulation(seed);
    const board = base.board.slice();
    for (const [x, y] of scenario.initial.locked_cells ?? []) board[y * 10 + x] = 1;

    const canonical = createSpawnState(scenario.initial.active);
    const activePiece: SimulationState["activePiece"] = {
      ...canonical,
      orientation: orientations[scenario.initial.active_orientation ?? "0"],
      x: scenario.initial.active_origin?.[0] ?? canonical.x,
      y: scenario.initial.active_origin?.[1] ?? canonical.y,
    };
    const pending = [
      ...scenario.initial.queue,
      ...base.queue.pending.slice(scenario.initial.queue.length),
    ] as SimulationState["queue"]["pending"];

    const prepared: SimulationState = {
      ...base,
      board,
      activePiece,
      queue: { ...base.queue, pending },
      heldPiece: scenario.initial.hold,
      holdUsedThisPiece: scenario.initial.hold_used,
    };

    // The fourth fixture describes lock and spawn as derived transitions, not player inputs.
    // A hard drop is the canonical input that produces both transitions in one tick.
    const action = scenario.action ?? "hard_drop";
    if (scenario.events) {
      assert.deepEqual(
        scenario.events.map((event) => event.action),
        ["lock_active_piece", "spawn_next_piece"],
        scenario.case_id,
      );
    }
    const event: SimulationEvent = {
      tick: 0,
      seq: 1,
      type: "press",
      action: action === "hold" ? "hold" : "hard_drop",
    };
    const result = advanceSimulationTick(prepared, [event]);
    const expected = scenario.expected;

    assert.equal(result.activePiece.type, expected.active, scenario.case_id);
    assert.equal(result.heldPiece, expected.hold, scenario.case_id);
    assert.equal(result.holdUsedThisPiece, expected.hold_used, scenario.case_id);
    if (expected.queue) {
      assert.deepEqual(result.queue.pending.slice(0, expected.queue.length), expected.queue, scenario.case_id);
    }
    if (expected.active_orientation !== undefined) {
      assert.equal(String(result.activePiece.orientation), expected.active_orientation, scenario.case_id);
    }
    if (expected.active_origin) {
      assert.deepEqual([result.activePiece.x, result.activePiece.y], expected.active_origin, scenario.case_id);
    }
    if (expected.gravity_accumulator !== undefined) {
      // The fixture records the immediate hold reset; the full tick then advances normal gravity once.
      assert.equal(result.dropTiming.normalGravityElapsedTicks, expected.gravity_accumulator + 1, scenario.case_id);
    }
    if (expected.lock_elapsed_ticks !== undefined) {
      assert.equal(result.lockDelay.elapsedGroundedTicks, expected.lock_elapsed_ticks, scenario.case_id);
    }
    if (expected.lock_resets_used !== undefined) {
      assert.equal(result.lockDelay.resetsUsed, expected.lock_resets_used, scenario.case_id);
    }
    if (expected.ignored) {
      assert.equal(result.status, "active", scenario.case_id);
      assert.equal(result.activePiece.type, scenario.initial.active, scenario.case_id);
      assert.deepEqual(result.queue.pending.slice(0, scenario.initial.queue.length), scenario.initial.queue, scenario.case_id);
    }
    if (expected.hold_available) {
      assert.equal(result.status, "active", scenario.case_id);
      assert.equal(result.holdUsedThisPiece, false, scenario.case_id);
    }
    if (expected.status === "topout") {
      assert.equal(result.status, "failed", scenario.case_id);
      assert.equal(result.failureReason, "hold_spawn_collision", scenario.case_id);
    } else {
      assert.equal(result.status, "active", scenario.case_id);
      assert.equal(result.failureReason, null, scenario.case_id);
    }
  }
});
