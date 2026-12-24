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

type StaticAnalysis = {
  twoPieceSetup: ReturnType<typeof inspectTwoPieceSetupRoutes> | null;
  threePieceRecovery: ReturnType<typeof inspectThreePieceRecoveryRoute> | null;
  openings: ReturnType<typeof inspectGarbageOpenings>;
};

const workerScope = self as DedicatedWorkerGlobalScope;
let cachedScenario: {
  board: Uint8Array;
  garbageMask: Uint8Array;
  piece: Piece;
  upcomingPieces: Piece[];
  analysis: StaticAnalysis;
} | null = null;

function sameBytes(left: Uint8Array, right: Uint8Array): boolean {
  if (left.length !== right.length) return false;
  for (let index = 0; index < left.length; index += 1) {
    if (left[index] !== right[index]) return false;
  }
  return true;
}

function samePieces(left: Piece[], right: Piece[]): boolean {
  return left.length === right.length && left.every((piece, index) => piece === right[index]);
}

function getStaticAnalysis(request: Request, board: Board): StaticAnalysis {
  const cached = cachedScenario;
  if (
    cached &&
    cached.piece === request.piece.type &&
    sameBytes(cached.board, request.board) &&
    sameBytes(cached.garbageMask, request.garbageMask) &&
    samePieces(cached.upcomingPieces, request.upcomingPieces)
  ) {
    return cached.analysis;
  }

  // Setup witnesses are deliberately computed from the normal spawn state.
  // The current piece's live reachability to that witness is checked separately
  // below, so movement/falling does not invalidate this board-level search.
  const twoPieceSetup = request.upcomingPieces[0]
    ? inspectTwoPieceSetupRoutes(
        board,
        request.garbageMask,
        request.piece.type,
        request.upcomingPieces[0],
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
      )
    : null;
  const analysis = {
    twoPieceSetup,
    threePieceRecovery,
    openings: inspectGarbageOpenings(board, request.garbageMask),
  };
  cachedScenario = {
    board: new Uint8Array(request.board),
    garbageMask: new Uint8Array(request.garbageMask),
    piece: request.piece.type,
    upcomingPieces: [...request.upcomingPieces],
    analysis,
  };
  return analysis;
}

workerScope.addEventListener("message", (event: MessageEvent<Request>) => {
  const request = event.data;
  try {
    const board = request.board as Board;
    const staticAnalysis = getStaticAnalysis(request, board);
    const targetLanding = staticAnalysis.twoPieceSetup?.example?.firstLanding ??
      staticAnalysis.threePieceRecovery?.example?.firstLanding;
    const opportunities = inspectNextPieceGarbageOpportunities(
      board,
      request.garbageMask,
      request.piece.type,
      request.piece,
      targetLanding,
    );
    workerScope.postMessage({
      requestId: request.requestId,
      analysis: {
        opportunities,
        ...staticAnalysis,
      },
    });
  } catch (error) {
    workerScope.postMessage({
      requestId: request.requestId,
      error: error instanceof Error ? error.message : "Unknown downstack analysis error",
    });
  }
});
