#!/usr/bin/env node
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { clearFullLinesWithGarbage } from "../packages/sim-core/src/garbage-provenance.ts";
import { BOARD_HEIGHT, BOARD_WIDTH, lockPiece } from "../packages/sim-core/src/board.ts";
import { pushCheeseGarbageRow } from "../packages/sim-core/src/cheese-garbage.ts";
import { enumeratePlacementOpportunities } from "../packages/sim-core/src/placement-opportunity.ts";
import { createSpawnState } from "../packages/sim-core/src/pieces.ts";
import { measureStackingBoard } from "../packages/sim-core/src/replay-stacking.ts";
import {
  advanceSimulationTickWithTransitions,
  createCheeseRaceSimulation,
} from "../packages/sim-core/src/simulation.ts";
import { validateBenchmarkPosition } from "./blockfish-benchmark.mjs";

export const BLOCKFISH_CORPUS_POLICY = "greedy-bottom-row-clear-v1";

export const DEFAULT_BENCHMARK_SEEDS = [
  { seedId: "seed-a", seed: ["12345678", "9abcdef0", "0badf00d", "c001d00d"] },
  { seedId: "seed-b", seed: ["a5a5a5a5", "01234567", "89abcdef", "fedcba98"] },
  { seedId: "seed-c", seed: ["13579bdf", "2468ace0", "deadbeef", "cafebabe"] },
];

function advance(state, events = []) {
  const tick = state.nextTick;
  return advanceSimulationTickWithTransitions(
    state,
    events.map((event, seq) => ({ tick, seq, ...event })),
  );
}

function samePose(left, right) {
  return left.type === right.type &&
    left.orientation === right.orientation &&
    left.x === right.x &&
    left.y === right.y;
}

function hasHiddenOccupancy(board) {
  for (let index = 0; index < 20 * BOARD_WIDTH; index += 1) {
    if (board[index] === 1) return true;
  }
  return false;
}

function predictPostLockState(state, landing) {
  const locked = lockPiece(state.board, landing);
  const cleared = clearFullLinesWithGarbage(locked, state.garbageMask);
  let board = cleared.board;
  let garbageMask = cleared.garbageMask;
  let rowsFed = 0;
  const rowsClearedAfter = (state.garbageRowsCleared ?? 0) + cleared.garbageRowsCleared;
  const target = state.garbageRowsTarget ?? 100;

  if (rowsClearedAfter < target && !hasHiddenOccupancy(board)) {
    const rowsToFeed = Math.min(
      cleared.garbageRowsCleared,
      target - (state.garbageRowsGenerated ?? 0),
    );
    for (let index = 0; index < rowsToFeed; index += 1) {
      const hole = state.garbageHoles?.[(state.garbageRowsGenerated ?? 0) + index];
      if (hole === undefined) throw new Error("Seeded Cheese Race refill sequence ended unexpectedly");
      const fed = pushCheeseGarbageRow(board, garbageMask, hole);
      board = fed.board;
      garbageMask = fed.garbageMask;
      rowsFed += 1;
    }
  }

  return {
    board,
    garbageMask,
    rowsFed,
    topOut: hasHiddenOccupancy(board),
    garbageRowsCleared: cleared.garbageRowsCleared,
    linesCleared: cleared.linesCleared,
    clearedRows: cleared.clearedRows,
    metrics: measureStackingBoard(board),
  };
}

function scoreCandidate(state, candidate) {
  const predicted = predictPostLockState(state, candidate.landing);
  const bottomGarbageRowCleared =
    predicted.clearedRows.includes(BOARD_HEIGHT - 1) && predicted.garbageRowsCleared > 0;
  return {
    candidate,
    predicted,
    score: [
      predicted.topOut ? 1 : 0,
      bottomGarbageRowCleared ? 0 : 1,
      -predicted.garbageRowsCleared,
      predicted.metrics.maxHeight,
      predicted.metrics.aggregateHeight,
      predicted.metrics.holes,
      predicted.metrics.bumpiness,
      candidate.landing.y,
      candidate.landing.x,
      candidate.landing.orientation,
    ],
  };
}

function compareScores(left, right) {
  for (let index = 0; index < left.length; index += 1) {
    if (left[index] !== right[index]) return left[index] - right[index];
  }
  return 0;
}

function applyPlacementPath(initialState, inputPath) {
  let state = initialState;
  let lockTransition = null;

  for (let index = 0; index < inputPath.length; index += 1) {
    const action = inputPath[index];
    if (state.status !== "active") throw new Error("Simulation stopped before the placement path completed");

    if (action === "left" || action === "right") {
      state = advance(state, [{ type: "key_down", control: action }]).state;
      state = advance(state, [{ type: "key_up", control: action }]).state;
      continue;
    }

    if (action === "down") {
      const beforeY = state.activePiece.y;
      state = advance(state, [{ type: "key_down", control: "soft_drop" }]).state;
      // The canonical soft-drop repeat interval is 12 ticks; hold through that tick once.
      for (let tick = 0; tick < 12; tick += 1) state = advance(state).state;
      state = advance(state, [{ type: "key_up", control: "soft_drop" }]).state;
      if (state.activePiece.y !== beforeY + 1) {
        throw new Error("Canonical soft-drop did not apply the requested one-cell placement input");
      }
      continue;
    }

    if (action === "rotate_cw" || action === "rotate_ccw") {
      state = advance(state, [{
        type: "press",
        action: action === "rotate_cw" ? "rotate_clockwise" : "rotate_counter_clockwise",
      }]).state;
      continue;
    }

    if (action === "hard_drop") {
      if (index !== inputPath.length - 1) throw new Error("Hard drop must be the final placement input");
      const transition = advance(state, [{ type: "press", action: "hard_drop" }]);
      state = transition.state;
      lockTransition = transition.lockTransition;
      continue;
    }

    throw new Error(`Unsupported placement input: ${action}`);
  }

  if (!lockTransition) throw new Error("Placement path did not finish with a canonical hard-drop lock");
  return { state, lockTransition };
}

function chooseAndApplyPlacement(state) {
  const opportunities = enumeratePlacementOpportunities(
    state.board,
    state.activePiece.type,
    state.activePiece,
  );
  if (opportunities.status !== "available" || opportunities.candidates.length === 0) {
    throw new Error("No geometric placement opportunities are available for the current seeded position");
  }

  const ranked = opportunities.candidates
    .map((candidate) => scoreCandidate(state, candidate))
    .sort((left, right) => compareScores(left.score, right.score));

  for (const entry of ranked) {
    if (entry.predicted.topOut) continue;
    const applied = applyPlacementPath(state, entry.candidate.inputPath);
    if (!samePose(applied.lockTransition.piece, entry.candidate.landing)) {
      throw new Error("Canonical input path did not reproduce its selected placement opportunity");
    }
    if (applied.state.status !== "active") {
      throw new Error("A predicted safe benchmark placement caused a canonical simulation top-out");
    }
    if (!applied.state.garbageMask ||
        !applied.state.board.every((cell, index) => cell === entry.predicted.board[index]) ||
        !applied.state.garbageMask.every((cell, index) => cell === entry.predicted.garbageMask[index])) {
      throw new Error("Canonical simulation outcome differed from the predicted lock, clear and refill result");
    }
    return { state: applied.state, candidate: entry.candidate, predicted: entry.predicted };
  }

  throw new Error("No safe deterministic placement survived canonical simulation and 100L refill");
}

function rowsBottomUp(board, garbageMask, kind) {
  const rows = [];
  for (let bottomY = 0; bottomY < BOARD_HEIGHT; bottomY += 1) {
    const y = BOARD_HEIGHT - 1 - bottomY;
    let row = "";
    for (let x = 0; x < BOARD_WIDTH; x += 1) {
      const index = y * BOARD_WIDTH + x;
      if (kind === "mask") row += garbageMask[index] === 1 ? "G" : ".";
      else if (board[index] === 0) row += ".";
      else row += garbageMask[index] === 1 ? "G" : "X";
    }
    rows.push(row);
  }
  return rows;
}

function snapshotPosition(state, seedId, lockIndex) {
  if (state.status !== "active" || !state.garbageMask || !state.garbageHoles ||
      state.garbageRowsGenerated === undefined ||
      state.garbageRowsCleared === undefined ||
      state.garbageRowsTarget !== 100) {
    throw new Error("Benchmark samples must be active 100L Cheese Race positions");
  }
  const spawn = createSpawnState(state.activePiece.type);
  if (!samePose(state.activePiece, spawn)) {
    throw new Error("Benchmark sample was not captured at the post-lock spawn state");
  }

  const position = {
    schemaVersion: 1,
    positionId: `synthetic-${seedId}-lock-${String(lockIndex).padStart(2, "0")}`,
    mode: "cheese-race",
    target: 100,
    ruleset: "guideline-srs",
    holdUsedThisPiece: state.holdUsedThisPiece,
    activePiece: state.activePiece.type,
    previewPieces: state.queue.pending.slice(0, 4),
    holdPiece: state.heldPiece,
    boardRowsBottomUp: rowsBottomUp(state.board, state.garbageMask, "board"),
    garbageMaskRowsBottomUp: rowsBottomUp(state.board, state.garbageMask, "mask"),
    utetrisRefill: {
      holes: [...state.garbageHoles],
      rowsGenerated: state.garbageRowsGenerated,
      rowsCleared: state.garbageRowsCleared,
      rowsTarget: state.garbageRowsTarget,
    },
    source: {
      generator: BLOCKFISH_CORPUS_POLICY,
      seedId,
      lockIndex,
    },
  };
  return validateBenchmarkPosition(position);
}

export function generateBlockfishBenchmarkCorpus({
  seeds = DEFAULT_BENCHMARK_SEEDS,
  positionsPerSeed = 10,
  initialHeight = 10,
} = {}) {
  if (!Array.isArray(seeds) || seeds.length !== 3) {
    throw new RangeError("The first benchmark corpus must use exactly three deterministic seeds");
  }
  if (!Number.isSafeInteger(positionsPerSeed) || positionsPerSeed < 1 || positionsPerSeed > 20) {
    throw new RangeError("positionsPerSeed must be an integer from 1 through 20");
  }
  if (!Number.isSafeInteger(initialHeight) || initialHeight < 1 || initialHeight > 20) {
    throw new RangeError("initialHeight must be an integer from 1 through 20");
  }
  const seedIds = new Set();
  const positions = [];

  for (const { seedId, seed } of seeds) {
    if (typeof seedId !== "string" || !seedId || seedIds.has(seedId)) {
      throw new TypeError("Every deterministic seed must have a unique non-empty seedId");
    }
    seedIds.add(seedId);
    let state = createCheeseRaceSimulation(seed, initialHeight);

    for (let lockIndex = 0; lockIndex < positionsPerSeed; lockIndex += 1) {
      positions.push(snapshotPosition(state, seedId, lockIndex));
      const applied = chooseAndApplyPlacement(state);
      state = applied.state;
    }
  }

  return {
    schemaVersion: 1,
    datasetId: "utetris-blockfish-100l-synthetic-v1",
    sourceKind: "synthetic-deterministic-simulation",
    policyVersion: BLOCKFISH_CORPUS_POLICY,
    initialHeight,
    positionsPerSeed,
    seeds: seeds.map(({ seedId, seed }) => ({ seedId, seed: [...seed] })),
    positions,
  };
}

function option(args, name) {
  const index = args.indexOf(name);
  return index >= 0 ? args[index + 1] : undefined;
}

async function main() {
  const args = process.argv.slice(2);
  const outputPath = option(args, "--output");
  const positionsPerSeed = Number(option(args, "--positions-per-seed") ?? "10");
  const corpus = generateBlockfishBenchmarkCorpus({ positionsPerSeed });
  const output = `${JSON.stringify(corpus, null, 2)}\n`;
  if (outputPath) await writeFile(outputPath, output);
  else process.stdout.write(output);
  process.stderr.write(`Generated ${corpus.positions.length} deterministic positions across ${corpus.seeds.length} seeds using ${BLOCKFISH_CORPUS_POLICY}.\n`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    process.stderr.write(`Blockfish corpus generation failed: ${error instanceof Error ? error.message : String(error)}\n`);
    process.exitCode = 1;
  });
}
