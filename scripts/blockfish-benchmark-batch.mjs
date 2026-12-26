#!/usr/bin/env node
/**
 * Run the pinned offline Blockfish solver over a deterministic position corpus
 * and replay every suggestion through UTetris's canonical first-placement API.
 */
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import {
  fingerprintBenchmarkPosition,
  runBlockfish,
  validateBenchmarkPosition,
} from "./blockfish-benchmark.mjs";
import { replayBlockfishFirstPlacement } from "../packages/sim-core/src/blockfish-interop.ts";

const WIDTH = 10;
const HEIGHT = 40;

function toBoard(position) {
  const board = new Uint8Array(WIDTH * HEIGHT);
  const garbageMask = new Uint8Array(WIDTH * HEIGHT);
  for (let bottomY = 0; bottomY < HEIGHT; bottomY += 1) {
    const boardRow = position.boardRowsBottomUp[bottomY];
    const maskRow = position.garbageMaskRowsBottomUp[bottomY];
    const y = HEIGHT - 1 - bottomY;
    for (let x = 0; x < WIDTH; x += 1) {
      const index = y * WIDTH + x;
      board[index] = boardRow[x] === "." ? 0 : 1;
      garbageMask[index] = maskRow[x] === "G" ? 1 : 0;
    }
  }
  return { board, garbageMask };
}

function compareSuggestion(position, board, garbageMask, suggestion, rank) {
  const replay = replayBlockfishFirstPlacement({
    board,
    garbageMask,
    activePiece: position.activePiece,
    previewPieces: position.previewPieces,
    holdPiece: position.holdPiece,
    holdUsedThisPiece: position.holdUsedThisPiece,
    inputs: suggestion.firstPlacementInputs,
  });
  if (replay.status !== "reproduced") {
    return {
      rank,
      rating: suggestion.rating,
      usesHold: suggestion.firstPlacementUsesHold,
      status: "rejected",
      reason: replay.reason,
      inputPathFullyApplied: false,
      matchedPlacementOpportunity: false,
      bottomGarbageRowCleared: false,
    };
  }
  return {
    rank,
    rating: suggestion.rating,
    usesHold: suggestion.firstPlacementUsesHold,
    status: "reproduced",
    inputPathFullyApplied: replay.inputPathFullyApplied,
    blockedActions: replay.blockedActions,
    holdClassificationMatches:
      replay.firstPlacementUsesHold === suggestion.firstPlacementUsesHold,
    matchedPlacementOpportunity: replay.matchedPlacementOpportunity,
    comparableToCurrentRouteSearch: replay.comparableToCurrentRouteSearch,
    landing: replay.landing,
    linesCleared: replay.linesCleared,
    garbageRowsCleared: replay.garbageRowsCleared,
    bottomGarbageRowCleared: replay.bottomGarbageRowCleared,
  };
}

export async function runBlockfishCorpusBenchmark(corpus, options = {}) {
  if (!corpus || corpus.schemaVersion !== 1 || !Array.isArray(corpus.positions)) {
    throw new TypeError("Input must be a version 1 UTetris Blockfish corpus");
  }
  if (corpus.positions.length === 0) throw new RangeError("Benchmark corpus contains no positions");

  const positionReports = [];
  const totals = {
    positions: 0,
    positionsWithSuggestions: 0,
    frontierLimitedPositions: 0,
    suggestions: 0,
    reproduced: 0,
    rejected: 0,
    fullyApplied: 0,
    blockedInputPaths: 0,
    opportunityMatches: 0,
    bottomGarbageClears: 0,
    holdSuggestions: 0,
    noHoldSuggestions: 0,
    topNoHoldSuggestions: 0,
    topNoHoldBottomGarbageClears: 0,
    topNoHoldOpportunityMatches: 0,
    topHoldSuggestions: 0,
    topHoldBottomGarbageClears: 0,
  };
  let engine = null;

  for (const entry of corpus.positions) {
    const position = validateBenchmarkPosition(entry.position ?? entry);
    const fingerprint = fingerprintBenchmarkPosition(position);
    const solverResult = await runBlockfish(position, options);
    if (solverResult.positionFingerprint !== fingerprint) {
      throw new Error("Solver result fingerprint mismatch for " + position.positionId);
    }
    engine = solverResult.engine;
    const { board, garbageMask } = toBoard(position);
    const comparisons = solverResult.suggestions.map((suggestion, index) =>
      compareSuggestion(position, board, garbageMask, suggestion, index + 1),
    );
    const reproduced = comparisons.filter((item) => item.status === "reproduced");
    const hold = comparisons.filter((item) => item.usesHold);
    const noHold = comparisons.filter((item) => !item.usesHold);
    const topHold = comparisons.find((item) => item.usesHold) ?? null;
    const topNoHold = comparisons.find((item) => !item.usesHold) ?? null;

    totals.positions += 1;
    if (comparisons.length > 0) totals.positionsWithSuggestions += 1;
    if (solverResult.frontierLimitReached) totals.frontierLimitedPositions += 1;
    totals.suggestions += comparisons.length;
    totals.reproduced += reproduced.length;
    totals.rejected += comparisons.length - reproduced.length;
    totals.fullyApplied += reproduced.filter((item) => item.inputPathFullyApplied).length;
    totals.blockedInputPaths += reproduced.filter((item) => !item.inputPathFullyApplied).length;
    totals.opportunityMatches += reproduced.filter((item) => item.matchedPlacementOpportunity).length;
    totals.bottomGarbageClears += reproduced.filter((item) => item.bottomGarbageRowCleared).length;
    totals.holdSuggestions += hold.length;
    totals.noHoldSuggestions += noHold.length;
    if (topNoHold) {
      totals.topNoHoldSuggestions += 1;
      if (topNoHold.bottomGarbageRowCleared) totals.topNoHoldBottomGarbageClears += 1;
      if (topNoHold.matchedPlacementOpportunity) totals.topNoHoldOpportunityMatches += 1;
    }
    if (topHold) {
      totals.topHoldSuggestions += 1;
      if (topHold.bottomGarbageRowCleared) totals.topHoldBottomGarbageClears += 1;
    }

    positionReports.push({
      positionId: position.positionId,
      source: entry.source ?? null,
      fingerprint,
      engine: solverResult.engine,
      search: {
        config: solverResult.config,
        stats: solverResult.stats,
        frontierLimitReached: solverResult.frontierLimitReached,
      },
      summary: {
        suggestions: comparisons.length,
        reproduced: reproduced.length,
        rejected: comparisons.length - reproduced.length,
        holdSuggestions: hold.length,
        noHoldSuggestions: noHold.length,
        fullyApplied: reproduced.filter((item) => item.inputPathFullyApplied).length,
        blockedInputPaths: reproduced.filter((item) => !item.inputPathFullyApplied).length,
        opportunityMatches: reproduced.filter((item) => item.matchedPlacementOpportunity).length,
        bottomGarbageClears: reproduced.filter((item) => item.bottomGarbageRowCleared).length,
      },
      topHoldSuggestion: topHold,
      topNoHoldSuggestion: topNoHold,
      comparisons,
    });
  }

  return {
    schemaVersion: 1,
    benchmark: "utetris-blockfish-100l-corpus",
    corpus: {
      name: corpus.corpus ?? null,
      generatorVersion: corpus.generatorVersion ?? null,
      policy: corpus.policy ?? null,
      seedRuns: corpus.seedRuns ?? [],
    },
    engine,
    configuration: {
      nodeLimit: options.nodeLimit ?? 50000,
      suggestionLimit: options.suggestionLimit ?? 32,
      maxPlacements: options.maxPlacements ?? 5,
      sourceRevision: options.sourceRevision ?? process.env.BLOCKFISH_REVISION ?? null,
    },
    summary: totals,
    interpretation: [
      "The corpus is controlled synthetic play generated through the canonical UTetris simulation; it is not a human replay sample.",
      "Blockfish ratings are only ordered within one position and are not move grades or proof of optimality.",
      "A frontier cap means the search was budget-limited; it is not an exhaustive result.",
      "HOLD and no-HOLD suggestions are reported separately. The current UTetris multi-piece route search does not model future HOLD.",
      "Canonical reproduction validates first-placement input and geometry. It does not prove the full 100L strategy or that the move is best.",
      "Blockfish optimises the current bottom-row clear and does not receive UTetris's future 100L refill sequence.",
    ],
    positions: positionReports,
  };
}

function option(args, name) {
  const index = args.indexOf(name);
  return index >= 0 ? args[index + 1] : undefined;
}

async function main() {
  const args = process.argv.slice(2);
  const inputPath = option(args, "--input");
  const outputPath = option(args, "--output");
  if (!inputPath) {
    throw new Error("Usage: node --experimental-strip-types scripts/blockfish-benchmark-batch.mjs --input corpus.json --output report.json");
  }
  const corpus = JSON.parse(await readFile(inputPath, "utf8"));
  const numberOption = (name, fallback) => {
    const value = option(args, name);
    return value === undefined ? fallback : Number(value);
  };
  const report = await runBlockfishCorpusBenchmark(corpus, {
    ...(process.env.BLOCKFISH_BIN ? { binary: process.env.BLOCKFISH_BIN } : {}),
    sourceRevision: process.env.BLOCKFISH_REVISION ?? null,
    nodeLimit: numberOption("--node-limit", 50000),
    suggestionLimit: numberOption("--suggestions", 32),
    maxPlacements: numberOption("--placements", 5),
    timeoutMs: numberOption("--timeout-ms", 120000),
  });
  const json = JSON.stringify(report, null, 2) + "\n";
  if (outputPath) await writeFile(outputPath, json, "utf8");
  else process.stdout.write(json);
  process.stdout.write(JSON.stringify(report.summary, null, 2) + "\n");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    process.stderr.write("Blockfish batch benchmark failed: " + error.message + "\n");
    process.exitCode = 1;
  });
}
