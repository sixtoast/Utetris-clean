import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { createReplayPlayback, executeReplay, type ReplayRecord } from "../src/replay.ts";
import { executeDownstackRouteWithSimulation, inspectReplayDownstackOpportunities, MAX_REPLAY_DOWNSTACK_SAMPLE } from "../src/replay-downstack.ts";

const realPlayerReplays = [
  {
    target: "10L",
    filename: "utetris-cheese-failed-2026-12-27T01-03-00-026Z.json",
  },
  {
    target: "18L",
    filename: "utetris-cheese-failed-2026-12-27T12-41-31-435Z.json",
  },
  {
    target: "100L",
    filename: "utetris-cheese-failed-2026-12-27T12-47-52-383Z.json",
  },
] as const;

function renderAuditBoard(board: ArrayLike<number>, garbageMask: ArrayLike<number>): string[] {
  return Array.from({ length: 40 }, (_, row) => {
    const start = row * 10;
    return Array.from({ length: 10 }, (_, column) => {
      const index = start + column;
      if (board[index] !== 1) return ".";
      return garbageMask[index] === 1 ? "G" : "#";
    }).join("");
  });
}

for (const { target, filename } of realPlayerReplays) {
  test(`replays the owner's ${target} Cheese run through the canonical simulation and matches its recorded result`, () => {
    const replay = JSON.parse(readFileSync(
      new URL(`../../../${filename}`, import.meta.url),
      "utf8",
    )) as ReplayRecord;

    assert.ok(replay.expected_result, "the real-player replay must include its recorded expected result");

    const execution = executeReplay(replay, {
      simulationBuildId: replay.simulation_build_id,
      maxDurationTicks: 300_000,
    });
    assert.ok(execution.result, "the replay must reach its recorded terminal result");
    assert.equal(execution.result.status, "failed");
    assert.equal(execution.result.failureReason, "hidden_row_topout");
    assert.equal(execution.result.elapsedTicks, replay.duration_ticks);
    assert.equal(execution.result.linesCleared, replay.expected_result.lines_cleared);
    assert.equal(execution.result.piecesLocked, replay.expected_result.pieces_locked);
    assert.equal(execution.result.garbageRowsCleared, replay.expected_result.garbage_rows_cleared);
    assert.equal(execution.result.garbageCellsCleared, replay.expected_result.garbage_cells_cleared);
    assert.deepEqual(execution.finalBoard, replay.expected_result.final_board);

    console.log(`REAL_PLAYER_${target}_REPLAY_VERIFIED ` + JSON.stringify({
      durationTicks: execution.result.elapsedTicks,
      linesCleared: execution.result.linesCleared,
      piecesLocked: execution.result.piecesLocked,
      garbageRowsCleared: execution.result.garbageRowsCleared,
      garbageCellsCleared: execution.result.garbageCellsCleared,
      failureReason: execution.result.failureReason,
    }));
  });
}


for (const { target, filename } of realPlayerReplays) {
  test(`audits downstack evidence across sampled positions in the owner's ${target} Cheese replay`, () => {
    const replay = JSON.parse(readFileSync(
      new URL(`../../../${filename}`, import.meta.url),
      "utf8",
    )) as ReplayRecord;

    const playback = createReplayPlayback(replay, {
      simulationBuildId: replay.simulation_build_id,
      maxDurationTicks: 300_000,
    });
    const opportunities = inspectReplayDownstackOpportunities(replay, playback, MAX_REPLAY_DOWNSTACK_SAMPLE);

    assert.equal(
      opportunities.length,
      Math.min(replay.expected_result?.pieces_locked ?? 0, MAX_REPLAY_DOWNSTACK_SAMPLE),
      "the audit must cover the evenly distributed sample of confirmed locks",
    );
    assert.ok(opportunities.length > 0);

    const summary = {
      sampledPositions: opportunities.length,
      immediateClearPositions: opportunities.filter(
        item => (item.nextPiece?.placementsClearingGarbage ?? 0) > 0,
      ).length,
      twoPieceSetupPositions: opportunities.filter(
        item => (item.twoPieceSetup?.setupRoutes ?? 0) > 0,
      ).length,
      threePieceRecoveryPositions: opportunities.filter(
        item => item.threePieceRecovery?.example !== null &&
          item.threePieceRecovery?.example !== undefined,
      ).length,
      multiPieceRouteFound: opportunities.filter(
        item => item.multiPieceRoute?.status === "found",
      ).length,
      multiPieceSearchBoundedWithoutRoute: opportunities.filter(
        item => item.multiPieceRoute?.status === "not-found-within-search" &&
          !item.multiPieceRoute.searchComplete,
      ).length,
      positionsWithCoveredOpenings: opportunities.filter(
        item => item.openingChanges.some(change => change.blockedColumns.length > 0),
      ).length,
      placementImpactSamples: opportunities.filter(item => item.placementImpact !== null).length,
      primaryWitnessPositions: opportunities.filter(item =>
        item.practicePlacements !== null || item.multiPieceRoute?.status === "found",
      ).length,
      ticks: opportunities.map(item => item.tick),
    };

    assert.equal(
      new Set(summary.ticks).size,
      summary.ticks.length,
      "sampled replay positions must be distinct",
    );
    assert.ok(
      summary.primaryWitnessPositions <= opportunities.length,
      "primary coaching witnesses must map to sampled replay positions",
    );

    console.log(`REAL_PLAYER_${target}_DOWNSTACK_AUDIT ` + JSON.stringify(summary));
    if (target === "18L") {
      const witness = opportunities.find(
        item => item.multiPieceRoute?.status === "found" && item.routeStartState !== null,
      );
      if (witness?.multiPieceRoute?.route && witness.routeStartState) {
        const state = witness.routeStartState;
        console.log("REAL_PLAYER_18L_DOWNSTACK_ROUTE_WITNESS " + JSON.stringify({
          tick: witness.tick,
          precedingLockedPiece: witness.lockedPiece,
          start: {
            activePiece: state.activePiece,
            queue: state.queue.pending,
            garbageRowsRemaining: Math.max(0, (state.garbageRowsTarget ?? 0) - (state.garbageRowsCleared ?? 0)),
            board: renderAuditBoard(state.board, state.garbageMask!),
          },
          search: {
            pieces: witness.multiPieceRoute.pieces,
            nodesExpanded: witness.multiPieceRoute.nodesExpanded,
            candidatesExamined: witness.multiPieceRoute.candidatesExamined,
            searchComplete: witness.multiPieceRoute.searchComplete,
            candidateSamplingLimited: witness.multiPieceRoute.candidateSamplingLimited,
          },
          route: witness.multiPieceRoute.route.map(step => ({
            piece: step.piece,
            landing: step.landing,
            inputPath: step.inputPath,
            linesCleared: step.linesCleared,
            garbageRowsCleared: step.garbageRowsCleared,
            garbageRowsFed: step.garbageRowsFed,
            remainingGarbageRows: step.remainingGarbageRows,
            board: renderAuditBoard(step.board, step.garbageMask),
          })),
        }));

        const actualPlayback = playback.seek(witness.tick);
        const captureNextActualLock = () => {
          const before = playback.snapshot();
          let after = before;
          while (after.state.status === "active" && after.state.piecesLocked === before.state.piecesLocked) {
            after = playback.step();
          }
          const locked = after.state.piecesLocked > before.state.piecesLocked;
          return {
            locked,
            status: after.state.status,
            ...(locked && after.lockTransition ? {
              transition: after.lockTransition,
              garbageRowsCleared: (after.state.garbageRowsCleared ?? 0) - (before.state.garbageRowsCleared ?? 0),
            } : {}),
            garbageRowsRemaining: Math.max(0, (after.state.garbageRowsTarget ?? 0) - (after.state.garbageRowsCleared ?? 0)),
            board: renderAuditBoard(after.state.board, after.state.garbageMask!),
          };
        };
        const actualFirstLock = captureNextActualLock();
        const actualSecondLock = actualFirstLock.locked ? captureNextActualLock() : null;
        const actualThirdLock = actualSecondLock?.locked ? captureNextActualLock() : null;
        const firstRouteStep = witness.multiPieceRoute.route[0]!;
        const secondRouteStep = witness.multiPieceRoute.route[1]!;
        assert.ok(actualSecondLock?.transition, "the replay must contain the first post-witness O lock");
        assert.equal(actualSecondLock.transition.piece.type, firstRouteStep.piece);
        assert.deepEqual(actualSecondLock.transition.piece, firstRouteStep.landing);
        assert.deepEqual(actualSecondLock.board, renderAuditBoard(firstRouteStep.board, firstRouteStep.garbageMask));
        assert.ok(actualThirdLock?.transition, "the replay must contain the actual piece following the O setup");
        assert.equal(actualThirdLock.transition.piece.type, secondRouteStep.piece);
        const actualThirdMatchesRouteLanding = JSON.stringify(actualThirdLock.transition.piece) === JSON.stringify(secondRouteStep.landing);
        const actualThirdMatchesRouteBoard = JSON.stringify(actualThirdLock.board) === JSON.stringify(
          renderAuditBoard(secondRouteStep.board, secondRouteStep.garbageMask),
        );
        const canonicalRoute = executeDownstackRouteWithSimulation(state, witness.multiPieceRoute.route);
        console.log("REAL_PLAYER_18L_CANONICAL_ROUTE_EXECUTION " + JSON.stringify({
          status: canonicalRoute.status,
          ...("reason" in canonicalRoute ? { reason: canonicalRoute.reason } : {}),
          ticksAdvanced: canonicalRoute.ticksAdvanced,
          locks: canonicalRoute.frames.flatMap(frame => frame.lockedPiece ? [{
            piece: frame.lockedPiece,
            garbageRowsCleared: frame.state.garbageRowsCleared,
            garbageRowsRemaining: Math.max(0, (frame.state.garbageRowsTarget ?? 0) - (frame.state.garbageRowsCleared ?? 0)),
            board: renderAuditBoard(frame.state.board, frame.state.garbageMask!),
          }] : []),
        }));
        console.log("REAL_PLAYER_18L_ACTUAL_CONTINUATION " + JSON.stringify({
          fromTick: actualPlayback.processedTicks,
          first: actualFirstLock,
          second: actualSecondLock,
          third: actualThirdLock,
          thirdMatchesRouteLanding: actualThirdMatchesRouteLanding,
          thirdMatchesRouteBoard: actualThirdMatchesRouteBoard,
        }));
      }
    }
  });
}
