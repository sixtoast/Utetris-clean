import {
  inspectGarbageOpenings,
  inspectNextPieceGarbageOpportunities,
  inspectThreePieceRecoveryRoute,
  inspectTwoPieceSetupRoutes,
} from "../../../packages/sim-core/src/replay-downstack.ts";
import type { Board } from "../../../packages/sim-core/src/board.ts";
import type { PieceState } from "../../../packages/sim-core/src/pieces.ts";
import type { Piece } from "../../../packages/sim-core/src/randomiser.ts";

type Request = {
  requestId: number;
  board: Uint8Array;
  garbageMask: Uint8Array;
  piece: PieceState;
  upcomingPieces: Piece[];
};

const workerScope = self as DedicatedWorkerGlobalScope;

workerScope.addEventListener("message", (event: MessageEvent<Request>) => {
  const request = event.data;
  try {
    const board = request.board as Board;
    const opportunities = inspectNextPieceGarbageOpportunities(
      board,
      request.garbageMask,
      request.piece.type,
      request.piece,
    );
    const twoPieceSetup = opportunities.placementsClearingGarbage === 0 && request.upcomingPieces[0]
      ? inspectTwoPieceSetupRoutes(
          board,
          request.garbageMask,
          request.piece.type,
          request.upcomingPieces[0],
          request.piece,
        )
      : null;
    const threePieceRecovery = twoPieceSetup?.setupRoutes === 0 &&
      request.upcomingPieces[0] && request.upcomingPieces[1]
      ? inspectThreePieceRecoveryRoute(
          board,
          request.garbageMask,
          request.piece.type,
          request.upcomingPieces[0],
          request.upcomingPieces[1],
          request.piece,
        )
      : null;
    workerScope.postMessage({
      requestId: request.requestId,
      analysis: {
        opportunities,
        twoPieceSetup,
        threePieceRecovery,
        openings: inspectGarbageOpenings(board, request.garbageMask),
      },
    });
  } catch (error) {
    workerScope.postMessage({
      requestId: request.requestId,
      error: error instanceof Error ? error.message : "Unknown downstack analysis error",
    });
  }
});
