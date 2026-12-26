#!/usr/bin/env node
import { readFile, writeFile } from "node:fs/promises";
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
  const position = validateBenchmarkPosition(rawPosition);
  if (result.position?.positionId !== position.positionId) {
    throw new Error("Position ID mismatch between input and Blockfish result");
  }
  if (result.positionFingerprint !== fingerprintBenchmarkPosition(position)) {
    throw new Error("Position fingerprint mismatch; regenerate the Blockfish result from this exact board, queue and hold state");
  }
  if (result.position?.activePiece !== position.activePiece ||
      JSON.stringify(result.position?.previewPieces) !== JSON.stringify(position.previewPieces) ||
      result.position?.holdPiece !== position.holdPiece) {
    throw new Error("Piece queue or hold state mismatch between input and Blockfish result");
  }
  if (!Array.isArray(result.suggestions) || result.suggestions.length === 0) {
    throw new Error("Blockfish result contains no suggestions");
  }

  const { board, garbageMask } = toBoard(
    position.boardRowsBottomUp,
    position.garbageMaskRowsBottomUp,
  );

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
    };
  });

  const reproduced = comparisons.filter((entry) => entry.status === "reproduced");
  const noHold = reproduced.filter((entry) => !entry.firstPlacementUsesHold);
  const hold = reproduced.filter((entry) => entry.firstPlacementUsesHold);
  const topNoHold = comparisons.find((entry) => !entry.blockfishFirstPlacementUsesHold) ?? null;
  const topHold = comparisons.find((entry) => entry.blockfishFirstPlacementUsesHold) ?? null;

  const report = {
    schemaVersion: 1,
    engine: result.engine,
    utetrisRevision: result.utetrisRevision ?? null,
    position: result.position,
    search: {
      stats: result.stats,
      frontierLimitReached: result.frontierLimitReached,
      suggestionLimit: result.config?.suggestionLimit ?? null,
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
    },
    topSuggestion: comparisons[0] ?? null,
    topHoldSuggestion: topHold,
    topNoHoldSuggestion: topNoHold,
    comparisons,
    interpretation: [
      "Blockfish ratings rank suggestions only within this single analysis; they are not calibrated move grades or proof of optimality.",
      "A reached frontier cap means the Blockfish search was budget-limited.",
      "No-HOLD first placements are the common comparison subset for the current UTetris multi-piece route search.",
      "HOLD first placements are replayed through the canonical engine but are outside the current route-search model.",
      "A reproduced placement validates input/landing compatibility; it does not by itself validate a multi-piece route or player move grade.",
    ],
  };

  const json = `${JSON.stringify(report, null, 2)}\n`;
  if (outputPath) await writeFile(outputPath, json);
  else process.stdout.write(json);
}

main().catch((error) => {
  process.stderr.write(`Blockfish comparison failed: ${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
});
