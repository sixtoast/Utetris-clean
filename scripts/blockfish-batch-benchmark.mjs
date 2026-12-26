#!/usr/bin/env node
import { appendFile, readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { runBlockfish, validateBenchmarkPosition } from "./blockfish-benchmark.mjs";
import { compareBlockfishResult } from "./blockfish-compare.mjs";
import { generateBlockfishBenchmarkCorpus } from "./generate-blockfish-benchmark-corpus.mjs";

const DEFAULT_BLOCKFISH_REVISION = "739953f9331b7648f269fc52cff5aae330108ccd";
const DEFAULT_CONFIG = {
  nodeLimit: 50_000,
  suggestionLimit: 32,
  maxPlacements: 5,
  timeoutMs: 120_000,
};
const UTETRIS_ROUTE_LIMITS = {
  maxNodes: 96,
  maxCandidatesPerNode: 12,
  maxRoutes: 8,
};

function option(args, name) {
  const index = args.indexOf(name);
  return index >= 0 ? args[index + 1] : undefined;
}

function numberOption(args, name, fallback) {
  const value = option(args, name);
  if (value === undefined) return fallback;
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed < 1) throw new RangeError(`${name} must be a positive integer`);
  return parsed;
}

function summarisePosition(position, result, comparison) {
  const topNoHold = comparison.topNoHoldSuggestion;
  return {
    positionId: position.positionId,
    source: position.source ?? null,
    blockfish: {
      suggestionsReturned: result.suggestions.length,
      frontierLimitReached: result.frontierLimitReached,
      stats: result.stats,
    },
    utetrisRouteSearch: comparison.utetrisRouteSearch,
    comparison: comparison.summary,
    topNoHoldSuggestion: topNoHold ? {
      rank: topNoHold.rank,
      rating: topNoHold.blockfishRating,
      status: topNoHold.status,
      landing: topNoHold.landing ?? null,
      bottomGarbageRowCleared: topNoHold.bottomGarbageRowCleared ?? false,
      routeMatch: topNoHold.utetrisRouteMatch,
    } : null,
  };
}

function aggregatePositions(positions) {
  const sum = (select) => positions.reduce((total, item) => total + select(item), 0);
  const topNoHold = positions.map((item) => item.topNoHoldSuggestion).filter(Boolean);
  const topNoHoldRouteMatches = topNoHold.filter((item) =>
    item.routeMatch?.status === "matched-bounded-route-witness").length;
  const routeSearchFound = positions.filter((item) =>
    item.utetrisRouteSearch.status === "found").length;
  const routeSearchNotFound = positions.filter((item) =>
    item.utetrisRouteSearch.status === "not-found-within-search").length;

  return {
    positionsAnalysed: positions.length,
    suggestionsReturned: sum((item) => item.blockfish.suggestionsReturned),
    suggestionsReproduced: sum((item) => item.comparison.reproduced),
    suggestionsRejected: sum((item) => item.comparison.rejected),
    fullyAppliedInputPaths: sum((item) => item.comparison.fullyAppliedInputPaths),
    inputPathsWithBlockedActions: sum((item) => item.comparison.inputPathsWithBlockedActions),
    noHoldRouteWitnessMatches: sum((item) => item.comparison.noHoldRouteWitnessMatches),
    noHoldLandingOnlyRouteMatches: sum((item) => item.comparison.noHoldLandingOnlyRouteMatches),
    noHoldNotObservedInRouteSearch: sum((item) => item.comparison.noHoldNotObservedInRouteSearch),
    noHoldBottomGarbageClears: sum((item) => item.comparison.noHoldBottomGarbageClears),
    holdBottomGarbageClears: sum((item) => item.comparison.holdBottomGarbageClears),
    topNoHoldSuggestions: topNoHold.length,
    topNoHoldRouteWitnessMatches,
    topNoHoldBottomGarbageClears: topNoHold.filter((item) => item.bottomGarbageRowCleared).length,
    positionsWithBlockfishFrontierLimit: positions.filter((item) => item.blockfish.frontierLimitReached).length,
    positionsWithUtetrisRouteFound: routeSearchFound,
    positionsWithNoRouteFoundWithinSearch: routeSearchNotFound,
    positionsWithRouteSearch: positions.filter((item) =>
      item.utetrisRouteSearch.status !== "not-run-missing-refill-metadata").length,
  };
}

export async function runBlockfishBatchBenchmark({
  corpus,
  binary = process.env.BLOCKFISH_BIN,
  sourceRevision = process.env.BLOCKFISH_SOURCE_REVISION ?? DEFAULT_BLOCKFISH_REVISION,
  config = DEFAULT_CONFIG,
  routeSearchLimits = UTETRIS_ROUTE_LIMITS,
  onPosition = null,
} = {}) {
  if (typeof binary !== "string" || !binary) {
    throw new Error("Set BLOCKFISH_BIN or pass a binary path for the pinned Blockfish executable");
  }
  if (!corpus || corpus.schemaVersion !== 1 || !Array.isArray(corpus.positions) || corpus.positions.length === 0) {
    throw new TypeError("Input corpus must contain a non-empty positions array");
  }

  const detailed = [];
  const summaries = [];
  const positionIds = new Set();
  for (let index = 0; index < corpus.positions.length; index += 1) {
    const position = validateBenchmarkPosition(corpus.positions[index]);
    if (!position.utetrisRefill) {
      throw new Error(`Position ${position.positionId} is missing the exact 100L refill metadata required for route comparison`);
    }
    if (positionIds.has(position.positionId)) {
      throw new Error(`Duplicate benchmark positionId: ${position.positionId}`);
    }
    positionIds.add(position.positionId);
    const result = await runBlockfish(position, {
      binary,
      sourceRevision,
      ...config,
    });
    const comparison = compareBlockfishResult(position, result, routeSearchLimits);
    const summary = summarisePosition(position, result, comparison);
    detailed.push({ position, result, comparison });
    summaries.push(summary);
    if (onPosition) await onPosition({ index: index + 1, total: corpus.positions.length, summary });
  }

  return {
    schemaVersion: 1,
    benchmarkId: "blockfish-utetris-100l-first-placement-v1",
    corpus: {
      datasetId: corpus.datasetId ?? null,
      sourceKind: corpus.sourceKind ?? null,
      policyVersion: corpus.policyVersion ?? null,
      initialHeight: corpus.initialHeight ?? null,
      positionsPerSeed: corpus.positionsPerSeed ?? null,
      seeds: corpus.seeds ?? [],
    },
    config: {
      blockfish: { ...config, sourceRevision },
      utetrisRouteSearch: { ...routeSearchLimits },
    },
    summary: aggregatePositions(summaries),
    positions: detailed,
    positionSummaries: summaries,
    interpretation: [
      `Corpus source: ${corpus.sourceKind ?? "unspecified"}. Synthetic positions are not human replay evidence.`,
      "Blockfish and UTetris are compared on the same board, active piece, preview, hold state and exact 100L refill cursor.",
      "A route-witness match requires the same first landing and the same post-refill board and garbage-provenance mask.",
      "A missing route witness means it was not retained within UTetris's bounded node, candidate and route limits; it is not proof of impossibility.",
      "Blockfish ratings are ordinal within each position and are not calibrated move grades across positions.",
      "The report measures first-placement compatibility and bounded-route overlap; it does not establish a globally best move.",
    ],
  };
}

async function main() {
  const args = process.argv.slice(2);
  const inputPath = option(args, "--input");
  const outputPath = option(args, "--output");
  const binary = option(args, "--binary") ?? process.env.BLOCKFISH_BIN;
  const nodeLimit = numberOption(args, "--node-limit", DEFAULT_CONFIG.nodeLimit);
  const suggestionLimit = numberOption(args, "--suggestion-limit", DEFAULT_CONFIG.suggestionLimit);
  const maxPlacements = numberOption(args, "--max-placements", DEFAULT_CONFIG.maxPlacements);
  const corpus = inputPath
    ? await readFile(inputPath, "utf8").then(JSON.parse)
    : generateBlockfishBenchmarkCorpus();
  const report = await runBlockfishBatchBenchmark({
    corpus,
    binary,
    config: { ...DEFAULT_CONFIG, nodeLimit, suggestionLimit, maxPlacements },
    onPosition: ({ index, total, summary }) => {
      process.stderr.write(
        `[${index}/${total}] ${summary.positionId}: ${summary.blockfish.suggestionsReturned} suggestions, ${summary.comparison.reproduced} replayed, ${summary.comparison.noHoldRouteWitnessMatches} no-HOLD route witnesses.\n`,
      );
    },
  });
  const output = `${JSON.stringify(report, null, 2)}\n`;
  if (outputPath) await writeFile(outputPath, output);
  else process.stdout.write(output);
  process.stderr.write(`${JSON.stringify(report.summary)}\n`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    process.stderr.write(`Blockfish batch benchmark failed: ${error instanceof Error ? error.message : String(error)}\n`);
    process.exitCode = 1;
  });
}
