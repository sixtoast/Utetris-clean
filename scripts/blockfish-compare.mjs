#!/usr/bin/env node
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { pushCheeseGarbageRow } from "../packages/sim-core/src/cheese-garbage.ts";
import { createSpawnState } from "../packages/sim-core/src/pieces.ts";
import { inspectMultiPieceDownstackRoute } from "../packages/sim-core/src/replay-downstack.ts";
import { replayBlockfishFirstPlacement } from "../packages/sim-core/src/blockfish-interop.ts";
import { fingerprintBenchmarkPosition, validateBenchmarkPosition } from "./blockfish-benchmark.mjs";

const WIDTH = 10;
const HEIGHT = 40;

function option(args, name) {
  const index = args.indexOf(name);
  return index >= 0 ? args[index + 1] : undefined;
}

function toBoard(rows, maskRows) {
  if (!Array.isArray(rows) || rows.length !== HEIGHT ||
      !Array.isArray(maskRows) || maskRows.length !== HEIGHT) {
    throw new TypeError("Input must contain 40 bottom-up board and garbage-mask rows");
  }

  const board = new Uint8Array(WIDTH * HEIGHT);
  const garbageMask = new Uint8Array(WIDTH * HEIGHT);
  for (let bottomY = 0; bottomY < HEIGHT; bottomY += 1) {
    const boardRow = rows[bottomY];
    const maskRow = maskRows[bottomY];
    if (typeof boardRow !== "string" || !/^[.GX]{10}$/.test(boardRow) ||
        typeof maskRow !== "string" || !/^[.G]{10}$/.test(maskRow)) {
      throw new TypeError(`Invalid board or garbage-mask row at bottom-up index ${bottomY}`);
    }
    const y = HEIGHT - 1 - bottomY;
    for (let x = 0; x < WIDTH; x += 1) {
      board[y * WIDTH + x] = boardRow[x] === "." ? 0 : 1;
      garbageMask[y * WIDTH + x] = maskRow[x] === "G" ? 1 : 0;
    }
  }
  return { board, garbageMask };
}

function sameLanding(left, right) {
  return left.type === right.type &&
    left.orientation === right.orientation &&
    left.x === right.x &&
    left.y === right.y;
}

function sameCells(left, right) {
  return (Array.isArray(right) || right instanceof Uint8Array) && left.length === right.length &&
    left.every((cell, index) => cell === right[index]);
}

function hasHiddenOccupancy(board) {
  for (let index = 0; index < 20 * WIDTH; index += 1) {
    if (board[index] === 1) return true;
  }
  return false;
}

function applyRefillToReplay(replay, refill) {
  let board = replay.resultingBoard.slice();
  let garbageMask = replay.resultingGarbageMask.slice();
  let rowsFed = 0;
  const objectiveComplete = refill.rowsCleared + replay.garbageRowsCleared >= refill.rowsTarget;
  if (!objectiveComplete && !hasHiddenOccupancy(board) && replay.garbageRowsCleared > 0) {
    const remainingToGenerate = refill.rowsTarget - refill.rowsGenerated;
    const rowsToFeed = Math.min(replay.garbageRowsCleared, remainingToGenerate);
    for (let index = 0; index < rowsToFeed; index += 1) {
      const hole = refill.holes[refill.rowsGenerated + index];
      if (hole === undefined) throw new Error("100L refill sequence is incomplete for this comparison");
      const fed = pushCheeseGarbageRow(board, garbageMask, hole);
      board = fed.board;
      garbageMask = fed.garbageMask;
      rowsFed += 1;
      if (hasHiddenOccupancy(board)) break;
    }
  }
  return { board, garbageMask, rowsFed };
}

function routeMatchForReplay(replay, routeSearch, refill) {
  if (replay.status !== "reproduced") return { status: "not-replayed" };
  if (replay.firstPlacementUsesHold) {
    return { status: "not-comparable-hold-not-modelled", retainedLandingMatches: 0, retainedOutcomeMatches: 0 };
  }
  if (!routeSearch || !refill) return { status: "not-run-missing-refill-metadata" };

  const firstSteps = routeSearch.routes.flatMap((route) => route.length > 0 ? [route[0]] : []);
  const landingMatches = firstSteps.filter((step) => sameLanding(step.landing, replay.landing));
  const expected = applyRefillToReplay(replay, refill);
  const outcomeMatches = landingMatches.filter((step) =>
    step.garbageRowsCleared === replay.garbageRowsCleared &&
    step.linesCleared === replay.linesCleared &&
    step.garbageRowsFed === expected.rowsFed &&
    sameCells(expected.board, step.board) &&
    sameCells(expected.garbageMask, step.garbageMask)
  );

  return {
    status: outcomeMatches.length > 0
      ? "matched-bounded-route-witness"
      : landingMatches.length > 0
        ? "landing-matched-but-refill-outcome-differed"
        : "not-observed-within-bounded-route-search",
    retainedLandingMatches: landingMatches.length,
    retainedOutcomeMatches: outcomeMatches.length,
  };
}

function summariseReplay(replay) {
  if (replay.status !== "reproduced") return replay;
  return {
    status: replay.status,
    firstPlacementUsesHold: replay.firstPlacementUsesHold,
    pieceUsed: replay.pieceUsed,
    holdAfter: replay.holdAfter,
    nextActivePieceAfterLock: replay.nextActivePieceAfterLock,
    previewPiecesAfterLock: replay.previewPiecesAfterLock,
    landing: replay.landing,
    landingCells: replay.landingCells,
    canonicalInputPath: replay.canonicalInputPath,
    matchedPlacementOpportunity: replay.matchedPlacementOpportunity,
    comparableToCurrentRouteSearch: replay.comparableToCurrentRouteSearch,
    blockedActions: replay.blockedActions,
    inputPathFullyApplied: replay.inputPathFullyApplied,
    linesCleared: replay.linesCleared,
    garbageRowsCleared: replay.garbageRowsCleared,
    garbageCellsCleared: replay.garbageCellsCleared,
    bottomGarbageRowCleared: replay.bottomGarbageRowCleared,
    limitations: replay.limitations,
  };
}

/**
 * Compare one exact Blockfish result with UTetris's canonical first-placement
 * replay and, when supplied, the bounded multi-piece route witnesses.
 * Missing route witnesses are never treated as proof that a route is impossible.
 */
export function compareBlockfishResult(rawPosition, result, routeSearchOptions = {}) {
  const position = validateBenchmarkPosition(rawPosition);
  if (result.position?.positionId !== position.positionId) {
    throw new Error("Position ID mismatch between input and Blockfish result");
  }
  if (result.positionFingerprint !== fingerprintBenchmarkPosition(position)) {
    throw new Error("Position fingerprint mismatch; regenerate the Blockfish result from this exact board, queue, hold state and refill cursor");
  }
  if (result.position?.activePiece !== position.activePiece ||
      JSON.stringify(result.position?.previewPieces) !== JSON.stringify(position.previewPieces) ||
      result.position?.holdPiece !== position.holdPiece ||
      JSON.stringify(result.position?.utetrisRefill ?? null) !== JSON.stringify(position.utetrisRefill ?? null) ||
      JSON.stringify(result.position?.source ?? null) !== JSON.stringify(position.source ?? null)) {
    throw new Error("Piece queue, hold state or UTetris refill cursor mismatch between input and Blockfish result");
  }
  if (!Array.isArray(result.suggestions) || result.suggestions.length === 0) {
    throw new Error("Blockfish result contains no suggestions");
  }

  const { board, garbageMask } = toBoard(
    position.boardRowsBottomUp,
    position.garbageMaskRowsBottomUp,
  );
  const routeSearch = position.utetrisRefill
    ? inspectMultiPieceDownstackRoute(
      board,
      garbageMask,
      [position.activePiece, ...position.previewPieces],
      {
        initialPieceState: createSpawnState(position.activePiece),
        ...routeSearchOptions,
        refill: position.utetrisRefill,
      },
    )
    : null;

  const comparisons = result.suggestions.map((suggestion, index) => {
    const replay = replayBlockfishFirstPlacement({
      board,
      garbageMask,
      activePiece: position.activePiece,
      previewPieces: position.previewPieces,
      holdPiece: position.holdPiece,
      holdUsedThisPiece: position.holdUsedThisPiece,
      inputs: suggestion.firstPlacementInputs,
    });
    const summary = summariseReplay(replay);
    return {
      rank: index + 1,
      blockfishRating: suggestion.rating,
      blockfishFirstPlacementUsesHold: suggestion.firstPlacementUsesHold,
      blockfishInputs: suggestion.firstPlacementInputs,
      ...summary,
      holdClassificationMatches:
        replay.status === "reproduced" &&
        replay.firstPlacementUsesHold === suggestion.firstPlacementUsesHold,
      utetrisRouteMatch: routeMatchForReplay(replay, routeSearch, position.utetrisRefill),
    };
  });

  const reproduced = comparisons.filter((entry) => entry.status === "reproduced");
  const noHold = reproduced.filter((entry) => !entry.firstPlacementUsesHold);
  const hold = reproduced.filter((entry) => entry.firstPlacementUsesHold);
  const topNoHold = comparisons.find((entry) => !entry.blockfishFirstPlacementUsesHold) ?? null;
  const topHold = comparisons.find((entry) => entry.blockfishFirstPlacementUsesHold) ?? null;

  return {
    schemaVersion: 2,
    engine: result.engine,
    utetrisRevision: result.utetrisRevision ?? null,
    position: result.position,
    search: {
      stats: result.stats,
      frontierLimitReached: result.frontierLimitReached,
      suggestionLimit: result.config?.suggestionLimit ?? null,
    },
    utetrisRouteSearch: routeSearch ? {
      status: routeSearch.status,
      pieces: routeSearch.pieces,
      nodesExpanded: routeSearch.nodesExpanded,
      nodesDiscovered: routeSearch.nodesDiscovered,
      candidatesExamined: routeSearch.candidatesExamined,
      searchComplete: routeSearch.searchComplete,
      nodeBudget: routeSearch.nodeBudget,
      candidatesPerNode: routeSearch.candidatesPerNode,
      candidateSamplingLimited: routeSearch.candidateSamplingLimited,
      routeLimit: routeSearch.routeLimit,
      routeLimitReached: routeSearch.routeLimitReached,
      retainedRoutes: routeSearch.routes.length,
    } : {
      status: "not-run-missing-refill-metadata",
    },
    summary: {
      suggestionsReturned: result.suggestions.length,
      reproduced: reproduced.length,
      rejected: comparisons.length - reproduced.length,
      reproducedHoldSuggestions: hold.length,
      reproducedNoHoldSuggestions: noHold.length,
      fullyAppliedInputPaths: reproduced.filter((entry) => entry.inputPathFullyApplied).length,
      inputPathsWithBlockedActions: reproduced.filter((entry) => !entry.inputPathFullyApplied).length,
      noHoldBottomGarbageClears: noHold.filter((entry) => entry.bottomGarbageRowCleared).length,
      holdBottomGarbageClears: hold.filter((entry) => entry.bottomGarbageRowCleared).length,
      noHoldOpportunityMatches: noHold.filter((entry) => entry.matchedPlacementOpportunity).length,
      holdOpportunityMatches: hold.filter((entry) => entry.matchedPlacementOpportunity).length,
      noHoldRouteWitnessMatches: noHold.filter((entry) =>
        entry.utetrisRouteMatch?.status === "matched-bounded-route-witness").length,
      noHoldLandingOnlyRouteMatches: noHold.filter((entry) =>
        entry.utetrisRouteMatch?.status === "landing-matched-but-refill-outcome-differed").length,
      noHoldNotObservedInRouteSearch: noHold.filter((entry) =>
        entry.utetrisRouteMatch?.status === "not-observed-within-bounded-route-search").length,
    },
    topSuggestion: comparisons[0] ?? null,
    topHoldSuggestion: topHold,
    topNoHoldSuggestion: topNoHold,
    comparisons,
    interpretation: [
      "Blockfish ratings rank suggestions only within this single analysis; they are not calibrated move grades or proof of optimality.",
      "A reached frontier cap means the Blockfish search was budget-limited.",
      "No-HOLD first placements are compared with UTetris's bounded multi-piece route witnesses only when the exact 100L refill sequence and cursor are present.",
      "A route-witness match means the same first landing and post-refill board/provenance state appears in a retained UTetris route.",
      "A missing route witness means only that it was not observed within UTetris's node, candidate-sampling and route-retention limits; it does not prove the route is impossible.",
      "HOLD first placements are replayed through the canonical engine but remain outside the current multi-piece route-search model.",
      "A reproduced placement validates input/landing compatibility; it does not by itself validate a multi-piece route or player move grade.",
    ],
  };
}

async function main() {
  const args = process.argv.slice(2);
  const inputPath = option(args, "--input");
  const resultPath = option(args, "--result");
  const outputPath = option(args, "--output");
  if (!inputPath || !resultPath) {
    throw new Error("Usage: node --experimental-strip-types scripts/blockfish-compare.mjs --input position.json --result blockfish-result.json [--output comparison.json]");
  }

  const [rawPosition, result] = await Promise.all([
    readFile(inputPath, "utf8").then(JSON.parse),
    readFile(resultPath, "utf8").then(JSON.parse),
  ]);
  const report = compareBlockfishResult(rawPosition, result);
  const json = `${JSON.stringify(report, null, 2)}\n`;
  if (outputPath) await writeFile(outputPath, json);
  else process.stdout.write(json);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    process.stderr.write(`Blockfish comparison failed: ${error instanceof Error ? error.message : String(error)}\n`);
    process.exitCode = 1;
  });
}
