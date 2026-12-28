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
import {
  replayBlockfishFirstPlacement,
  replayBlockfishPlacementSequence,
} from "../packages/sim-core/src/blockfish-interop.ts";
import { createSpawnState } from "../packages/sim-core/src/pieces.ts";
import { inspectMultiPieceDownstackRoute } from "../packages/sim-core/src/replay-downstack.ts";
import {
  compareBlockfishFirstPlacementToRouteSearch,
  countBottomObjectiveRouteWitnesses,
} from "../packages/sim-core/src/blockfish-route-comparison.ts";

const WIDTH = 10;
const HEIGHT = 40;
// Offline comparison uses a higher, still bounded budget than production
// coaching while keeping the 30-position run practical.
const UTETRIS_ROUTE_CONFIG = {
  maxNodes: 512,
  maxCandidatesPerNode: 64,
  maxRoutes: 32,
  searchStrategy: "beam",
  beamWidth: 128,
  objective: "initial-bottom-garbage-row-clear",
};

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


function sequenceSummary(result) {
  if (result.status === "rejected") {
    return { status: "rejected", reason: result.reason };
  }
  return {
    status: result.status,
    reason: result.status === "partial" ? result.reason : null,
    placementsRequested: result.placementsRequested,
    placementsReplayed: result.placementsReplayed,
    completedAllPlacements: result.completedAllPlacements,
    replayedPrefixFullyApplied: result.replayedPrefixFullyApplied,
    allInputPathsFullyApplied: result.allInputPathsFullyApplied,
    terminalStatus: result.terminalStatus,
    totalLinesCleared: result.totalLinesCleared,
    totalGarbageRowsCleared: result.totalGarbageRowsCleared,
    totalGarbageRowsFed: result.totalGarbageRowsFed,
    refillState: result.refillState,
  };
}

function firstLandingDivergence(noRefill, withRefill) {
  if (noRefill.status === "rejected" || withRefill.status === "rejected") return null;
  const count = Math.min(noRefill.steps.length, withRefill.steps.length);
  for (let index = 0; index < count; index += 1) {
    const left = noRefill.steps[index];
    const right = withRefill.steps[index];
    if (left.pieceUsed !== right.pieceUsed ||
        left.landing.type !== right.landing.type ||
        left.landing.x !== right.landing.x ||
        left.landing.y !== right.landing.y ||
        left.landing.orientation !== right.landing.orientation) {
      return index + 1;
    }
  }
  if (noRefill.steps.length !== withRefill.steps.length) return count + 1;
  return null;
}

function compareSuggestion(position, board, garbageMask, suggestion, rank, routeSearch) {
  const noRefillLine = replayBlockfishPlacementSequence({
    board,
    garbageMask,
    activePiece: position.activePiece,
    previewPieces: position.previewPieces,
    holdPiece: position.holdPiece,
    holdUsedThisPiece: position.holdUsedThisPiece,
    placements: suggestion.placements,
  });
  const exactRefillLine = replayBlockfishPlacementSequence({
    board,
    garbageMask,
    activePiece: position.activePiece,
    previewPieces: position.previewPieces,
    holdPiece: position.holdPiece,
    holdUsedThisPiece: position.holdUsedThisPiece,
    placements: suggestion.placements,
    refill: position.utetrisRefill,
  });
  const fullLineReplay = {
    noRefill: sequenceSummary(noRefillLine),
    exact100LRefill: sequenceSummary(exactRefillLine),
    holdPlacementIndexes: suggestion.placements.flatMap((placement, index) =>
      placement.includes("hold") ? [index + 1] : []),
    terminalPlacementUsesHold: suggestion.placements.at(-1)?.includes("hold") ?? false,
    trailingInputs: suggestion.trailingInputs,
    trailingInputsFullyApplied: suggestion.trailingInputs.length === 0,
    terminalTrailingHoldOnly: suggestion.trailingInputs.length > 0 &&
      suggestion.trailingInputs.every((input) => input === "hold"),
    firstLandingDivergence: firstLandingDivergence(noRefillLine, exactRefillLine),
  };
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
      fullLineReplay,
      matchedPlacementOpportunity: false,
      bottomGarbageRowCleared: false,
      utetrisRouteMatch: {
        status: "not-replayed",
        retainedLandingMatches: 0,
        retainedOutcomeMatches: 0,
        retainedBottomObjectiveRoutes: 0,
      },
    };
  }
  const holdClassificationMatches =
    replay.firstPlacementUsesHold === suggestion.firstPlacementUsesHold;
  const utetrisRouteMatch = holdClassificationMatches
    ? compareBlockfishFirstPlacementToRouteSearch(replay, routeSearch, position.utetrisRefill, garbageMask)
    : {
        status: "not-replayed",
        retainedLandingMatches: 0,
        retainedOutcomeMatches: 0,
        retainedBottomObjectiveRoutes: 0,
      };
  return {
    rank,
    rating: suggestion.rating,
    usesHold: suggestion.firstPlacementUsesHold,
    status: "reproduced",
    inputPathFullyApplied: replay.inputPathFullyApplied,
    fullLineReplay,
    blockedActions: replay.blockedActions,
    holdClassificationMatches,
    matchedPlacementOpportunity: replay.matchedPlacementOpportunity,
    comparableToCurrentRouteSearch: replay.comparableToCurrentRouteSearch,
    landing: replay.landing,
    linesCleared: replay.linesCleared,
    garbageRowsCleared: replay.garbageRowsCleared,
    bottomGarbageRowCleared: replay.bottomGarbageRowCleared,
    utetrisRouteMatch,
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
    holdClassificationMismatches: 0,
    opportunityMatches: 0,
    bottomGarbageClears: 0,
    holdSuggestions: 0,
    noHoldSuggestions: 0,
    topNoHoldSuggestions: 0,
    topNoHoldBottomGarbageClears: 0,
    topNoHoldOpportunityMatches: 0,
    topHoldSuggestions: 0,
    topHoldBottomGarbageClears: 0,
    positionsWithRouteSearch: 0,
    positionsWithRouteFound: 0,
    positionsWithBottomObjectiveRouteFound: 0,
    bottomObjectiveRoutesRetained: 0,
    routeSearchCompletePositions: 0,
    routeSearchNodeBudgetExhaustedPositions: 0,
    routeSearchCandidateSamplingLimitedPositions: 0,
    routeSearchRouteLimitReachedPositions: 0,
    noHoldBottomObjectiveRouteWitnessMatches: 0,
    noHoldLandingOnlyBottomObjectiveRouteMatches: 0,
    noHoldNotObservedInBottomObjectiveRouteSearch: 0,
    topNoHoldBottomObjectiveRouteWitnessMatches: 0,
    fullLineSuggestions: 0,
    fullLineNoRefillCompleted: 0,
    fullLineNoRefillPartial: 0,
    fullLineNoRefillRejected: 0,
    fullLineNoRefillReplayedPrefixFullyApplied: 0,
    fullLineExactRefillCompleted: 0,
    fullLineExactRefillPartial: 0,
    fullLineExactRefillRejected: 0,
    fullLineExactRefillReplayedPrefixFullyApplied: 0,
    fullLineExactRefillTopOuts: 0,
    fullLineSuggestionsWithTrailingInputs: 0,
    fullLineTerminalHoldOnlyExtensions: 0,
    fullLineTrailingHoldOnlyInputs: 0,
    fullLineOtherTrailingInputSequences: 0,
    fullLineLandingDivergences: 0,
  };
  let engine = null;

  for (const entry of corpus.positions) {
    const position = validateBenchmarkPosition(entry.position ?? entry);
    if (!position.utetrisRefill) {
      throw new Error("Position " + position.positionId + " is missing the exact 100L refill metadata required for route comparison");
    }
    const fingerprint = fingerprintBenchmarkPosition(position);
    const solverResult = await runBlockfish(position, options);
    if (solverResult.positionFingerprint !== fingerprint) {
      throw new Error("Solver result fingerprint mismatch for " + position.positionId);
    }
    engine = solverResult.engine;
    const { board, garbageMask } = toBoard(position);
    const routeSearch = inspectMultiPieceDownstackRoute(
      board,
      garbageMask,
      [position.activePiece, ...position.previewPieces],
      {
        initialPieceState: createSpawnState(position.activePiece),
        ...UTETRIS_ROUTE_CONFIG,
        refill: position.utetrisRefill,
        objective: "initial-bottom-garbage-row-clear",
      },
    );
    const bottomObjectiveRoutes = countBottomObjectiveRouteWitnesses(routeSearch, garbageMask);
    const comparisons = solverResult.suggestions.map((suggestion, index) =>
      compareSuggestion(position, board, garbageMask, suggestion, index + 1, routeSearch),
    );
    const reproduced = comparisons.filter((item) => item.status === "reproduced");
    const hold = comparisons.filter((item) => item.usesHold);
    const noHold = comparisons.filter((item) => !item.usesHold);
    const topHold = comparisons.find((item) => item.usesHold) ?? null;
    const topNoHold = comparisons.find((item) => !item.usesHold) ?? null;
    const noHoldBottomObjectiveRouteWitnessMatches = noHold.filter((item) =>
      item.utetrisRouteMatch.status === "matched-bounded-bottom-row-route-witness").length;
    const noHoldLandingOnlyBottomObjectiveRouteMatches = noHold.filter((item) =>
      item.utetrisRouteMatch.status === "landing-matched-but-bottom-row-route-outcome-differed").length;
    const noHoldNotObservedInBottomObjectiveRouteSearch = noHold.filter((item) =>
      item.utetrisRouteMatch.status === "not-observed-within-bounded-bottom-row-route-search").length;

    totals.positions += 1;
    totals.positionsWithRouteSearch += 1;
    if (routeSearch.status === "found") totals.positionsWithRouteFound += 1;
    if (bottomObjectiveRoutes > 0) totals.positionsWithBottomObjectiveRouteFound += 1;
    totals.bottomObjectiveRoutesRetained += bottomObjectiveRoutes;
    if (routeSearch.searchComplete) totals.routeSearchCompletePositions += 1;
    if (routeSearch.nodesExpanded >= routeSearch.nodeBudget) {
      totals.routeSearchNodeBudgetExhaustedPositions += 1;
    }
    if (routeSearch.candidateSamplingLimited) {
      totals.routeSearchCandidateSamplingLimitedPositions += 1;
    }
    if (routeSearch.routeLimitReached) totals.routeSearchRouteLimitReachedPositions += 1;
    totals.noHoldBottomObjectiveRouteWitnessMatches += noHoldBottomObjectiveRouteWitnessMatches;
    totals.noHoldLandingOnlyBottomObjectiveRouteMatches += noHoldLandingOnlyBottomObjectiveRouteMatches;
    totals.noHoldNotObservedInBottomObjectiveRouteSearch += noHoldNotObservedInBottomObjectiveRouteSearch;
    if (comparisons.length > 0) totals.positionsWithSuggestions += 1;
    if (solverResult.frontierLimitReached) totals.frontierLimitedPositions += 1;
    totals.suggestions += comparisons.length;
    totals.reproduced += reproduced.length;
    totals.rejected += comparisons.length - reproduced.length;
    totals.fullyApplied += reproduced.filter((item) => item.inputPathFullyApplied).length;
    totals.blockedInputPaths += reproduced.filter((item) => !item.inputPathFullyApplied).length;
    totals.holdClassificationMismatches +=
      reproduced.filter((item) => !item.holdClassificationMatches).length;
    totals.opportunityMatches += reproduced.filter((item) => item.matchedPlacementOpportunity).length;
    totals.bottomGarbageClears += reproduced.filter((item) => item.bottomGarbageRowCleared).length;
    totals.holdSuggestions += hold.length;
    totals.noHoldSuggestions += noHold.length;
    totals.fullLineSuggestions += comparisons.length;
    for (const item of comparisons) {
      const noRefill = item.fullLineReplay.noRefill;
      const exactRefill = item.fullLineReplay.exact100LRefill;
      if (noRefill.status === "partial") totals.fullLineNoRefillPartial += 1;
      if (noRefill.status === "rejected") totals.fullLineNoRefillRejected += 1;
      if (noRefill.status !== "rejected" && noRefill.replayedPrefixFullyApplied) {
        totals.fullLineNoRefillReplayedPrefixFullyApplied += 1;
      }
      if (noRefill.status === "partial" &&
          noRefill.reason === "blockfish-hold-only-terminal-placement-not-spawnable-in-utetris") {
        totals.fullLineTerminalHoldOnlyExtensions += 1;
      }
      if (noRefill.status === "reproduced" && noRefill.completedAllPlacements) {
        totals.fullLineNoRefillCompleted += 1;
      }
      if (exactRefill.status === "partial") totals.fullLineExactRefillPartial += 1;
      if (exactRefill.status === "rejected") totals.fullLineExactRefillRejected += 1;
      if (exactRefill.status !== "rejected" && exactRefill.replayedPrefixFullyApplied) {
        totals.fullLineExactRefillReplayedPrefixFullyApplied += 1;
      }
      if (exactRefill.status === "reproduced") {
        if (exactRefill.completedAllPlacements) totals.fullLineExactRefillCompleted += 1;
        if (exactRefill.terminalStatus === "top-out") totals.fullLineExactRefillTopOuts += 1;
      }
      if (item.fullLineReplay.trailingInputs.length > 0) {
        totals.fullLineSuggestionsWithTrailingInputs += 1;
        if (item.fullLineReplay.terminalTrailingHoldOnly) {
          totals.fullLineTrailingHoldOnlyInputs += 1;
        } else {
          totals.fullLineOtherTrailingInputSequences += 1;
        }
      }
      if (item.fullLineReplay.firstLandingDivergence !== null) {
        totals.fullLineLandingDivergences += 1;
      }
    }
    if (topNoHold) {
      totals.topNoHoldSuggestions += 1;
      if (topNoHold.bottomGarbageRowCleared) totals.topNoHoldBottomGarbageClears += 1;
      if (topNoHold.matchedPlacementOpportunity) totals.topNoHoldOpportunityMatches += 1;
      if (topNoHold.utetrisRouteMatch.status === "matched-bounded-bottom-row-route-witness") {
        totals.topNoHoldBottomObjectiveRouteWitnessMatches += 1;
      }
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
      utetrisRouteSearch: {
        status: routeSearch.status,
        objective: routeSearch.objective,
        searchStrategy: UTETRIS_ROUTE_CONFIG.searchStrategy,
        beamWidth: UTETRIS_ROUTE_CONFIG.beamWidth ?? null,
        pieces: routeSearch.pieces,
        nodesExpanded: routeSearch.nodesExpanded,
        nodesExpandedByDepth: routeSearch.nodesExpandedByDepth,
        nodesDiscovered: routeSearch.nodesDiscovered,
        candidatesExamined: routeSearch.candidatesExamined,
        candidatesExaminedByDepth: routeSearch.candidatesExaminedByDepth,
        searchComplete: routeSearch.searchComplete,
        nodeBudget: routeSearch.nodeBudget,
        candidatesPerNode: routeSearch.candidatesPerNode,
        candidateSamplingLimited: routeSearch.candidateSamplingLimited,
        routeLimit: routeSearch.routeLimit,
        routeLimitReached: routeSearch.routeLimitReached,
        retainedRoutes: routeSearch.routes.length,
        bottomObjectiveRoutes,
      },
      summary: {
        suggestions: comparisons.length,
        reproduced: reproduced.length,
        rejected: comparisons.length - reproduced.length,
        holdSuggestions: hold.length,
        noHoldSuggestions: noHold.length,
        fullyApplied: reproduced.filter((item) => item.inputPathFullyApplied).length,
        blockedInputPaths: reproduced.filter((item) => !item.inputPathFullyApplied).length,
        holdClassificationMismatches:
          reproduced.filter((item) => !item.holdClassificationMatches).length,
        opportunityMatches: reproduced.filter((item) => item.matchedPlacementOpportunity).length,
        bottomGarbageClears: reproduced.filter((item) => item.bottomGarbageRowCleared).length,
        fullLineNoRefillCompleted: comparisons.filter((item) => item.fullLineReplay.noRefill.status === "reproduced" && item.fullLineReplay.noRefill.completedAllPlacements).length,
        fullLineNoRefillPartial: comparisons.filter((item) => item.fullLineReplay.noRefill.status === "partial").length,
        fullLineNoRefillRejected: comparisons.filter((item) => item.fullLineReplay.noRefill.status === "rejected").length,
        fullLineNoRefillReplayedPrefixFullyApplied: comparisons.filter((item) => item.fullLineReplay.noRefill.status !== "rejected" && item.fullLineReplay.noRefill.replayedPrefixFullyApplied).length,
        fullLineExactRefillCompleted: comparisons.filter((item) => item.fullLineReplay.exact100LRefill.status === "reproduced" && item.fullLineReplay.exact100LRefill.completedAllPlacements).length,
        fullLineExactRefillPartial: comparisons.filter((item) => item.fullLineReplay.exact100LRefill.status === "partial").length,
        fullLineExactRefillRejected: comparisons.filter((item) => item.fullLineReplay.exact100LRefill.status === "rejected").length,
        fullLineExactRefillReplayedPrefixFullyApplied: comparisons.filter((item) => item.fullLineReplay.exact100LRefill.status !== "rejected" && item.fullLineReplay.exact100LRefill.replayedPrefixFullyApplied).length,
        fullLineSuggestionsWithTrailingInputs: comparisons.filter((item) => item.fullLineReplay.trailingInputs.length > 0).length,
        fullLineTerminalHoldOnlyExtensions: comparisons.filter((item) => item.fullLineReplay.noRefill.status === "partial" && item.fullLineReplay.noRefill.reason === "blockfish-hold-only-terminal-placement-not-spawnable-in-utetris").length,
        fullLineTrailingHoldOnlyInputs: comparisons.filter((item) => item.fullLineReplay.terminalTrailingHoldOnly).length,
        fullLineOtherTrailingInputSequences: comparisons.filter((item) => item.fullLineReplay.trailingInputs.length > 0 && !item.fullLineReplay.terminalTrailingHoldOnly).length,
        fullLineLandingDivergences: comparisons.filter((item) => item.fullLineReplay.firstLandingDivergence !== null).length,
        noHoldBottomObjectiveRouteWitnessMatches,
        noHoldLandingOnlyBottomObjectiveRouteMatches,
        noHoldNotObservedInBottomObjectiveRouteSearch,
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
    utetrisRouteSearch: UTETRIS_ROUTE_CONFIG,
    summary: totals,
    interpretation: [
      "The corpus is controlled synthetic play generated through the canonical UTetris simulation; it is not a human replay sample.",
      "Blockfish ratings are only ordered within one position and are not move grades or proof of optimality.",
      "A frontier cap means the search was budget-limited; it is not an exhaustive result.",
      "HOLD and no-HOLD suggestions are reported separately. The current UTetris multi-piece route search does not model future HOLD.",
      "No-HOLD first placements are compared only with retained UTetris routes that clear the initial bottom-most original-garbage row, using the exact 100L refill sequence and cursor.",
      "A bottom-row route-witness match requires the same first landing and the same post-refill board and garbage-provenance mask.",
      "The benchmark invokes the explicit initial-bottom-garbage-row objective, which tracks the target row through line-clear compaction and exact refill and continues after other garbage rows clear. The default first-original-garbage-clear coaching objective remains unchanged.",
      "A missing bottom-row route witness means only that no qualifying route was retained within the bounded node, candidate-sampling and route limits; it does not prove impossibility.",
      "Each full Blockfish suggestion is replayed as a sequence of hard-drop-delimited placements, both without refill (solver-model compatibility) and with the exact UTetris 100L refill holes. The same inputs can produce different later landings once refill is introduced; the report records the first landing divergence.",
      "Canonical reproduction validates the supplied input sequence, not move quality or an optimal 100L strategy. A sequence that ends in top-out or cannot consume the known queue is not counted as a completed full line.",
      "Blockfish may emit a terminal HOLD placement after its preview queue is exhausted because its internal state can still select the held piece. UTetris cannot spawn a new active piece without a queue draw; this solver-only tail is reported separately and is not treated as a canonical replay.",
      "Blockfish does not receive the future 100L refill sequence; only UTetris's independent route search uses that exact metadata.",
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
