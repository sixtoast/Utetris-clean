import { BOARD_HEIGHT, BOARD_WIDTH, lockPiece, type Board } from "./board.ts";
import { clearFullLinesWithGarbage } from "./garbage-provenance.ts";
import { pushCheeseGarbageRow } from "./cheese-garbage.ts";
import { enumeratePlacementOpportunities, PLACEMENT_OPPORTUNITY_METHOD, type PlacementInputAction } from "./placement-opportunity.ts";
import { measureStackingBoard } from "./replay-stacking.ts";
import type { ReplayPlaybackSession, ReplayRecord } from "./replay.ts";
import type { PieceState } from "./pieces.ts";
import type { Piece } from "./randomiser.ts";
import { advanceSimulationTickWithTransitions, type LockedPieceTransition, type SimulationEvent, type SimulationState, type SimulationTickTransition } from "./simulation.ts";

export const MAX_REPLAY_DOWNSTACK_SAMPLE = 32;

export type GarbageOpening = {
  /** Zero-based row index from the top of the 40-row simulation board. */
  row: number;
  /** Empty columns in a row that still contains original garbage. */
  columns: number[];
};

export type NextPieceGarbageOpportunity = {
  piece: Piece;
  /** Untimed geometric hard-drop outcomes for this piece on the supplied board. */
  candidatePlacements: number;
  /** Candidate outcomes that remove at least one original garbage row. */
  placementsClearingGarbage: number;
  /** Greatest number of original garbage rows cleared by one candidate outcome. */
  maximumGarbageRowsFromOnePlacement: number;
  /** First deterministic geometric witness that clears original garbage; never ranked as best. */
  example: {
    landing: PieceState;
    landingCells: Array<{ x: number; y: number }>;
    inputPath: PlacementInputAction[];
    garbageRowsCleared: number;
  } | null;
  /** Current-position route to a requested first-stage landing; null when it is no longer reachable. */
  targetInputPath?: PlacementInputAction[] | null;
  method: typeof PLACEMENT_OPPORTUNITY_METHOD;
};

export type TwoPieceSetupExample = {
  firstInputPath: PlacementInputAction[];
  secondInputPath: PlacementInputAction[];
  firstLanding: PieceState;
  firstLandingCells: Array<{ x: number; y: number }>;
  secondLanding: PieceState;
  secondLandingCells: Array<{ x: number; y: number }>;
  /** Garbage-row openings before and after the first setup placement, keyed by board row. */
  openingChanges: Array<{ row: number; afterRow: number; beforeColumns: number[]; afterColumns: number[] }>;
  garbageRowsClearedBySecond: number;
};

export type TwoPieceSetupOpportunity = {
  firstPiece: Piece;
  secondPiece: Piece;
  firstPiecePlacements: number;
  firstPlacementsWithRoute: number;
  /** Ordered first/second landing pairs where the first sets up a later garbage clear. */
  setupRoutes: number;
  maximumGarbageRowsFromOneSetupRoute: number;
  /** One reproducible geometric example; it is not ranked or recommended. */
  example: TwoPieceSetupExample | null;
  method: typeof PLACEMENT_OPPORTUNITY_METHOD;
};

export type ThreePieceRecoveryExample = {
  firstInputPath: PlacementInputAction[];
  secondInputPath: PlacementInputAction[];
  thirdInputPath: PlacementInputAction[];
  /** Board snapshots after the first and second locks, then immediately before the final clear. */
  stages: Array<{ board: number[]; garbageMask: number[] }>;
  firstLanding: PieceState;
  firstLandingCells: Array<{ x: number; y: number }>;
  secondLanding: PieceState;
  secondLandingCells: Array<{ x: number; y: number }>;
  thirdLanding: PieceState;
  thirdLandingCells: Array<{ x: number; y: number }>;
  garbageRowsClearedByThird: number;
};

export type ThreePieceRecoveryOpportunity = {
  firstPiece: Piece;
  secondPiece: Piece;
  thirdPiece: Piece;
  sampledFirstLandings: number;
  maximumSecondLandingsPerFirst: number;
  /** A witness only; no witness in this bounded search does not prove no route exists. */
  example: ThreePieceRecoveryExample | null;
  method: typeof PLACEMENT_OPPORTUNITY_METHOD;
};

export type ReplayPlacementImpact = {
  lockedPiece: Piece;
  nextPiece: Piece;
  /** Reachable geometric landings for the piece that was just locked. */
  candidateLandings: number;
  /** Number of alternative landings sampled in addition to the actual landing. */
  sampledAlternativeLandings: number;
  /** Direct original-garbage-clearing options left for the actual next piece. */
  actualNextPieceClearOptions: number;
  minimumNextPieceClearOptions: number;
  maximumNextPieceClearOptions: number;
  /** Other reachable landings that leave more immediate options for the next piece. */
  alternativeLandingsWithMoreOptions: number;
};

export type ReplayDownstackOpportunity = {
  tick: number;
  lockedPiece: PieceState;
  garbageRowsRemaining: number;
  openings: GarbageOpening[];
  /** Empty columns filled by this lock in rows that still contain original-garbage cells. */
  openingChanges: Array<{
    row: number;
    afterRow: number;
    blockedColumns: number[];
    remainingColumns: number[];
  }>;
  nextPiece: NextPieceGarbageOpportunity | null;
  twoPieceSetup: TwoPieceSetupOpportunity | null;
  placementImpact: ReplayPlacementImpact | null;
  threePieceRecovery: ThreePieceRecoveryOpportunity | null;
  /** Four-/five-piece fallback witness, searched only when shorter routes were not found. */
  multiPieceRoute: MultiPieceDownstackRouteResult | null;
  /** Exact post-lock state for practising a one-/two-/three-piece witness. */
  practiceState: SimulationState | null;
  /** Exact starting state for replaying a found four-/five-piece route input path. */
  routeStartState: SimulationState | null;
  /** Maximum piece placements needed by the observed one-, two- or three-piece witness. */
  practicePlacements: 1 | 2 | 3 | null;
  status: "available" | "run-ended";
};

export function inspectNextPieceGarbageOpportunities(
  board: Board,
  garbageMask: Uint8Array,
  piece: Piece,
  initialPieceState?: PieceState,
  targetLanding?: PieceState,
): NextPieceGarbageOpportunity {
  if (!(board instanceof Uint8Array) || board.length !== BOARD_WIDTH * BOARD_HEIGHT) {
    throw new TypeError("Board must be a 10×40 Uint8Array");
  }
  if (!(garbageMask instanceof Uint8Array) || garbageMask.length !== BOARD_WIDTH * BOARD_HEIGHT) {
    throw new TypeError("Garbage mask must be a 10×40 Uint8Array");
  }
  for (let index = 0; index < board.length; index += 1) {
    if (board[index] !== 0 && board[index] !== 1) {
      throw new RangeError("Board cells must be 0 or 1");
    }
    if (garbageMask[index] !== 0 && garbageMask[index] !== 1) {
      throw new RangeError("Garbage mask cells must be 0 or 1");
    }
    if (garbageMask[index] === 1 && board[index] !== 1) {
      throw new RangeError("Garbage mask cannot mark an empty board cell");
    }
  }
  const opportunities = enumeratePlacementOpportunities(board, piece, initialPieceState);
  let placementsClearingGarbage = 0;
  let maximumGarbageRowsFromOnePlacement = 0;
  let example: NextPieceGarbageOpportunity["example"] = null;

  for (const candidate of opportunities.candidates) {
    const lockedBoard = lockPiece(board, candidate.landing);
    const cleared = clearFullLinesWithGarbage(lockedBoard, garbageMask);
    if (cleared.garbageRowsCleared > 0) {
      placementsClearingGarbage += 1;
      if (!example) {
        example = {
          landing: { ...candidate.landing },
          landingCells: candidate.landingCells.map((cell) => ({ ...cell })),
          inputPath: [...candidate.inputPath],
          garbageRowsCleared: cleared.garbageRowsCleared,
        };
      }
    }
    maximumGarbageRowsFromOnePlacement = Math.max(
      maximumGarbageRowsFromOnePlacement,
      cleared.garbageRowsCleared,
    );
  }

  const targetCandidate = targetLanding && opportunities.status === "available"
    ? opportunities.candidates.find((candidate) =>
        candidate.landing.type === targetLanding.type &&
        candidate.landing.orientation === targetLanding.orientation &&
        candidate.landing.x === targetLanding.x &&
        candidate.landing.y === targetLanding.y,
      )
    : undefined;

  return {
    piece,
    candidatePlacements: opportunities.candidates.length,
    placementsClearingGarbage,
    maximumGarbageRowsFromOnePlacement,
    example,
    ...(targetLanding ? { targetInputPath: targetCandidate ? [...targetCandidate.inputPath] : null } : {}),
    method: opportunities.method,
  };
}

/**
 * Compare the actual lock with other untimed reachable landings of that same
 * active piece. The comparison measures only immediate garbage-clearing
 * options for the next piece; it does not assign strategic value to a landing.
 */
export function inspectDownstackPlacementImpact(
  board: Board,
  garbageMask: Uint8Array,
  initialPieceState: PieceState,
  actualLanding: PieceState,
  nextPiece: Piece,
): ReplayPlacementImpact | null {
  const opportunities = enumeratePlacementOpportunities(
    board,
    initialPieceState.type,
    initialPieceState,
  );
  if (opportunities.status !== "available") return null;

  const actualCandidate = opportunities.candidates.find((candidate) =>
    candidate.landing.x === actualLanding.x &&
    candidate.landing.y === actualLanding.y &&
    candidate.landing.orientation === actualLanding.orientation,
  );
  if (!actualCandidate) return null;

  // Keep replay review responsive: inspect the actual landing plus a deterministic,
  // evenly distributed sample of at most six alternatives.
  const alternatives = opportunities.candidates.filter((candidate) => candidate !== actualCandidate);
  const alternativeSampleCount = Math.min(6, alternatives.length);
  const sampledIndices = new Set(
    alternativeSampleCount === 1
      ? [Math.floor((alternatives.length - 1) / 2)]
      : Array.from({ length: alternativeSampleCount }, (_, index) =>
          Math.round(index * (alternatives.length - 1) / (alternativeSampleCount - 1)),
        ),
  );
  const selected = [
    actualCandidate,
    ...alternatives.filter((_, index) => sampledIndices.has(index)),
  ];
  const values: number[] = [];
  let actualNextPieceClearOptions: number | null = null;
  let sampledAlternativeLandings = 0;

  for (const candidate of selected) {
    const cleared = clearFullLinesWithGarbage(
      lockPiece(board, candidate.landing),
      garbageMask,
    );
    if (hasHiddenRowOccupancy(cleared.board)) continue;

    const nextOptions = inspectNextPieceGarbageOpportunities(
      cleared.board,
      cleared.garbageMask,
      nextPiece,
    ).placementsClearingGarbage;
    values.push(nextOptions);

    if (candidate === actualCandidate) {
      actualNextPieceClearOptions = nextOptions;
    } else {
      sampledAlternativeLandings += 1;
    }
  }

  if (actualNextPieceClearOptions === null || values.length === 0) return null;
  return {
    lockedPiece: initialPieceState.type,
    nextPiece,
    candidateLandings: opportunities.candidates.length,
    sampledAlternativeLandings,
    actualNextPieceClearOptions,
    minimumNextPieceClearOptions: Math.min(...values),
    maximumNextPieceClearOptions: Math.max(...values),
    alternativeLandingsWithMoreOptions: values.filter(
      (value) => value > actualNextPieceClearOptions!,
    ).length,
  };
}

function hasHiddenRowOccupancy(board: Board): boolean {
  for (let index = 0; index < 20 * BOARD_WIDTH; index += 1) {
    if (board[index] === 1) return true;
  }
  return false;
}

/**
 * Find bounded, untimed two-piece setup routes using the actual upcoming pieces.
 * A route is counted only when the first placement does not clear original
 * garbage and the second placement does. HOLD and timing constraints are excluded.
 */
export function inspectTwoPieceSetupRoutes(
  board: Board,
  garbageMask: Uint8Array,
  firstPiece: Piece,
  secondPiece: Piece,
  firstInitialState?: PieceState,
): TwoPieceSetupOpportunity {
  const first = enumeratePlacementOpportunities(board, firstPiece, firstInitialState);
  // A second-piece landing that already clears garbage on the original board
  // is not evidence that the first placement created a setup route.
  const baselineSecond = enumeratePlacementOpportunities(board, secondPiece);
  const baselineGarbageClears = new Set<string>();
  if (baselineSecond.status === "available") {
    for (const candidate of baselineSecond.candidates) {
      const cleared = clearFullLinesWithGarbage(lockPiece(board, candidate.landing), garbageMask);
      if (cleared.garbageRowsCleared > 0) {
        baselineGarbageClears.add(
          `${candidate.landing.orientation}:${candidate.landing.x}:${candidate.landing.y}`,
        );
      }
    }
  }
  let firstPlacementsWithRoute = 0;
  let setupRoutes = 0;
  let maximumGarbageRowsFromOneSetupRoute = 0;
  let example: TwoPieceSetupExample | null = null;

  if (first.status === "available") {
    for (const firstCandidate of first.candidates) {
      const firstLocked = lockPiece(board, firstCandidate.landing);
      const firstClear = clearFullLinesWithGarbage(firstLocked, garbageMask);
      // Immediate clears are already reported separately; this metric is for setups.
      if (firstClear.garbageRowsCleared > 0 || hasHiddenRowOccupancy(firstClear.board)) continue;

      const second = enumeratePlacementOpportunities(firstClear.board, secondPiece);
      if (second.status !== "available") continue;
      let thisFirstHasRoute = false;

      for (const secondCandidate of second.candidates) {
        const landingKey = `${secondCandidate.landing.orientation}:${secondCandidate.landing.x}:${secondCandidate.landing.y}`;
        if (baselineGarbageClears.has(landingKey)) continue;
        const secondLocked = lockPiece(firstClear.board, secondCandidate.landing);
        const secondClear = clearFullLinesWithGarbage(secondLocked, firstClear.garbageMask);
        if (secondClear.garbageRowsCleared === 0 || hasHiddenRowOccupancy(secondClear.board)) continue;

        setupRoutes += 1;
        thisFirstHasRoute = true;
        maximumGarbageRowsFromOneSetupRoute = Math.max(
          maximumGarbageRowsFromOneSetupRoute,
          firstClear.garbageRowsCleared + secondClear.garbageRowsCleared,
        );
        if (example === null) {
          const beforeOpenings = inspectGarbageOpenings(board, garbageMask);
          const afterOpenings = inspectGarbageOpenings(firstClear.board, firstClear.garbageMask);
          const afterByRow = new Map(afterOpenings.map((opening) => [opening.row, opening.columns]));
          const openingChanges = beforeOpenings.flatMap((opening) => {
            // Ordinary player-built line clears can compact the field. Track this
            // original-garbage row to its new position instead of comparing stale row numbers.
            const clearedBelow = firstClear.clearedRows.filter((clearedRow) => clearedRow > opening.row).length;
            const afterRow = opening.row + clearedBelow;
            const afterColumns = afterByRow.get(afterRow);
            if (!afterColumns || opening.columns.join(",") === afterColumns.join(",")) return [];
            return [{
              row: opening.row,
              afterRow,
              beforeColumns: [...opening.columns],
              afterColumns: [...afterColumns],
            }];
          });
          example = {
            firstInputPath: [...firstCandidate.inputPath],
            secondInputPath: [...secondCandidate.inputPath],
            firstLanding: { ...firstCandidate.landing },
            firstLandingCells: firstCandidate.landingCells.map((cell) => ({ ...cell })),
            secondLanding: { ...secondCandidate.landing },
            secondLandingCells: secondCandidate.landingCells.map((cell) => ({ ...cell })),
            openingChanges,
            garbageRowsClearedBySecond: secondClear.garbageRowsCleared,
          };
        }
      }

      if (thisFirstHasRoute) firstPlacementsWithRoute += 1;
    }
  }

  return {
    firstPiece,
    secondPiece,
    firstPiecePlacements: first.status === "available" ? first.candidates.length : 0,
    firstPlacementsWithRoute,
    setupRoutes,
    maximumGarbageRowsFromOneSetupRoute,
    example,
    method: PLACEMENT_OPPORTUNITY_METHOD,
  };
}

function samplePlacementCandidates<T>(items: readonly T[], maximum: number): T[] {
  if (items.length <= maximum) return [...items];
  if (maximum <= 1) return [items[Math.floor((items.length - 1) / 2)]];
  const indices = new Set(
    Array.from({ length: maximum }, (_, index) =>
      Math.round(index * (items.length - 1) / (maximum - 1)),
    ),
  );
  return [...indices].map((index) => items[index]);
}

/**
 * Find one bounded three-piece recovery witness. The first two placements must
 * preserve original garbage; the third must create a new garbage-clearing
 * landing that was not already available after the first placement.
 */
export function inspectThreePieceRecoveryRoute(
  board: Board,
  garbageMask: Uint8Array,
  firstPiece: Piece,
  secondPiece: Piece,
  thirdPiece: Piece,
  firstInitialState?: PieceState,
): ThreePieceRecoveryOpportunity {
  const first = enumeratePlacementOpportunities(board, firstPiece, firstInitialState);
  let example: ThreePieceRecoveryExample | null = null;
  const firstCandidates = first.status === "available"
    ? samplePlacementCandidates(first.candidates, 8)
    : [];

  for (const firstCandidate of firstCandidates) {
    const firstLockedBoard = lockPiece(board, firstCandidate.landing);
    const firstClear = clearFullLinesWithGarbage(firstLockedBoard, garbageMask);
    if (firstClear.garbageRowsCleared > 0 || hasHiddenRowOccupancy(firstClear.board)) continue;

    const baselineThird = enumeratePlacementOpportunities(firstClear.board, thirdPiece);
    const baselineGarbageClears = new Set<string>();
    if (baselineThird.status === "available") {
      for (const candidate of baselineThird.candidates) {
        const cleared = clearFullLinesWithGarbage(
          lockPiece(firstClear.board, candidate.landing),
          firstClear.garbageMask,
        );
        if (cleared.garbageRowsCleared > 0) {
          baselineGarbageClears.add(
            `${candidate.landing.orientation}:${candidate.landing.x}:${candidate.landing.y}`,
          );
        }
      }
    }

    const second = enumeratePlacementOpportunities(firstClear.board, secondPiece);
    if (second.status !== "available") continue;
    const secondCandidates = samplePlacementCandidates(second.candidates, 8);

    for (const secondCandidate of secondCandidates) {
      const secondLockedBoard = lockPiece(firstClear.board, secondCandidate.landing);
      const secondClear = clearFullLinesWithGarbage(secondLockedBoard, firstClear.garbageMask);
      if (secondClear.garbageRowsCleared > 0 || hasHiddenRowOccupancy(secondClear.board)) continue;

      const third = enumeratePlacementOpportunities(secondClear.board, thirdPiece);
      if (third.status !== "available") continue;
      for (const thirdCandidate of third.candidates) {
        const key = `${thirdCandidate.landing.orientation}:${thirdCandidate.landing.x}:${thirdCandidate.landing.y}`;
        if (baselineGarbageClears.has(key)) continue;
        const thirdLockedBoard = lockPiece(secondClear.board, thirdCandidate.landing);
        const thirdClear = clearFullLinesWithGarbage(
          thirdLockedBoard,
          secondClear.garbageMask,
        );
        if (thirdClear.garbageRowsCleared === 0 || hasHiddenRowOccupancy(thirdClear.board)) continue;
        example = {
          firstInputPath: [...firstCandidate.inputPath],
          secondInputPath: [...secondCandidate.inputPath],
          thirdInputPath: [...thirdCandidate.inputPath],
          stages: [
            { board: Array.from(firstLockedBoard), garbageMask: Array.from(garbageMask) },
            { board: Array.from(secondLockedBoard), garbageMask: Array.from(firstClear.garbageMask) },
            { board: Array.from(thirdLockedBoard), garbageMask: Array.from(secondClear.garbageMask) },
          ],
          firstLanding: { ...firstCandidate.landing },
          firstLandingCells: firstCandidate.landingCells.map((cell) => ({ ...cell })),
          secondLanding: { ...secondCandidate.landing },
          secondLandingCells: secondCandidate.landingCells.map((cell) => ({ ...cell })),
          thirdLanding: { ...thirdCandidate.landing },
          thirdLandingCells: thirdCandidate.landingCells.map((cell) => ({ ...cell })),
          garbageRowsClearedByThird: thirdClear.garbageRowsCleared,
        };
        break;
      }
      if (example) break;
    }
    if (example) break;
  }

  return {
    firstPiece,
    secondPiece,
    thirdPiece,
    sampledFirstLandings: firstCandidates.length,
    maximumSecondLandingsPerFirst: 8,
    example,
    method: PLACEMENT_OPPORTUNITY_METHOD,
  };
}


export const MAX_DOWNSTACK_ROUTE_HORIZON = 5;
export const DEFAULT_DOWNSTACK_ROUTE_NODE_BUDGET = 96;
export const DEFAULT_DOWNSTACK_ROUTE_CANDIDATES_PER_NODE = 12;
export const DEFAULT_DOWNSTACK_ROUTE_LIMIT = 8;

export type DownstackRouteRefill = {
  /** Full deterministic 100L hole sequence from the replay's exact position. */
  holes: readonly number[];
  /** Number of garbage rows already generated, used as the next hole index. */
  rowsGenerated: number;
  /** Number of original-garbage rows already cleared in the replay position. */
  rowsCleared: number;
  /** Total original-garbage target (normally 100). */
  rowsTarget: number;
};

export type DownstackRouteStep = {
  piece: Piece;
  landing: PieceState;
  landingCells: Array<{ x: number; y: number }>;
  inputPath: PlacementInputAction[];
  board: number[];
  garbageMask: number[];
  linesCleared: number;
  /** Exact row indices removed before compaction, from the pre-clear board. */
  clearedRows: number[];
  garbageRowsCleared: number;
  garbageRowsFed: number;
  remainingGarbageRows: number;
  objectiveComplete: boolean;
  topOut: boolean;
};

export type DownstackResidueObservation = {
  placement: number;
  garbageRow: number;
  playerCellsAboveHole: number;
  holeStillOpen: boolean;
  /** Whether this placement cleared at least one row above the tracked garbage row. */
  clearedRowsAbove: boolean;
};

export type DownstackResidueTrace = {
  initialGarbageRow: number;
  holeColumn: number;
  initialHoleOpen: boolean;
  initialPlayerCellsAboveHole: number;
  observations: DownstackResidueObservation[];
  finalGarbageRow: number | null;
  finalPlayerCellsAboveHole: number | null;
  finalHoleStillOpen: boolean | null;
  residueClearedAtPlacement: number | null;
  residueClearedByLineClear: boolean;
  garbageRowClearedAtPlacement: number | null;
  status: "garbage-row-cleared" | "residue-cleared-before-garbage" | "residue-remains" | "no-player-residue-observed" | "row-shifted-out";
};

export type DownstackFirstPlacementOpeningAccess = {
  garbageRow: number;
  holeColumn: number;
  status: "initially-covered" | "still-open" | "covered-by-first-placement" | "garbage-row-cleared" | "not-observed";
};

export type DownstackRouteComparison = {
  /** Number of placements from the shared starting position to the first garbage clear. */
  placementsToFirstGarbageClear: number;
  /** State of each original garbage hole after this route's first placement. */
  firstPlacementOpeningAccess: DownstackFirstPlacementOpeningAccess[];
  totalLinesCleared: number;
  originalGarbageRowsCleared: number;
  /** Rows cleared that contained no original-garbage cells; descriptive, not a residue verdict. */
  nonGarbageRowsCleared: number;
  finalRemainingGarbageRows: number;
  finalOpenings: GarbageOpening[];
  /** Occupied cells vertically above each still-open garbage-row hole, summed across openings. */
  occupiedCellsAboveFinalOpenings: number;
  /** Per-original-hole residue history for this exact route; observations follow row compaction/refill. */
  residueTraces: DownstackResidueTrace[];
  initialAggregateHeight: number;
  peakAggregateHeight: number;
  peakAggregateHeightIncrease: number;
  finalAggregateHeight: number;
  finalAggregateHeightDelta: number;
  initialMaxHeight: number;
  peakMaxHeight: number;
  peakMaxHeightIncrease: number;
  finalMaxHeight: number;
  finalMaxHeightDelta: number;
  initialHoles: number;
  finalHoles: number;
};

export type MultiPieceDownstackRouteObjective =
  | "first-original-garbage-clear"
  | "initial-bottom-garbage-row-clear"
  | "known-piece-horizon";

export type MultiPieceDownstackRouteResult = {
  objective?: MultiPieceDownstackRouteObjective;
  status: "found" | "not-found-within-search";
  pieces: Piece[];
  /** First route found, retained for compatibility with the original prototype. */
  route: DownstackRouteStep[] | null;
  /** Distinct terminal board/provenance witnesses, ordered by piece depth then discovery. */
  routes: DownstackRouteStep[][];
  /** Side-by-side factual metrics for each returned route. */
  comparisons: DownstackRouteComparison[];
  /** Expanded board/queue states, not individual geometric movement states. */
  nodesExpanded: number;
  /** Expanded states by known-piece depth, starting with depth zero. */
  nodesExpandedByDepth: number[];
  /** Landing candidates simulated by known-piece depth. */
  candidatesExaminedByDepth: number[];
  /** Total unique states discovered, including the initial position and queued frontier. */
  nodesDiscovered: number;
  /** Landing candidates actually simulated. */
  candidatesExamined: number;
  /** True only when every candidate in every retained state was inspected within budget; equivalent histories may be deduplicated. */
  searchComplete: boolean;
  nodeBudget: number;
  candidatesPerNode: number;
  /** True when one or more states had more candidates than the per-node sample cap. */
  candidateSamplingLimited: boolean;
  routeLimit: number;
  routeLimitReached: boolean;
  /** A route is a reproducible geometric witness, not a timed or optimal recommendation. */
  limitations: readonly string[];
};

const MULTI_PIECE_ROUTE_LIMITATIONS = [
  "Uses untimed one-cell movement and SRS geometric reachability; gravity, DAS/ARR, lock delay and per-tick input ordering are not simulated.",
  "Treats the supplied pieces as the exact known sequence. HOLD is not searched or substituted; provide the replay's actual post-HOLD sequence.",
  "Searches only the supplied preview (maximum five pieces). The default objective stops at the first original-garbage clear; the optional bottom-row objective tracks the initial bottom row; known-piece-horizon records the terminal state after the supplied sequence (or earlier challenge completion).",
  "Route comparisons describe the sampled witnesses only. Non-garbage rows cleared are not automatically identified as residue above a particular hole.",
  "Equivalent board/provenance states with matching line-clear and peak-height metrics are merged; alternate input histories with the same signature may be omitted.",
  "Candidate sampling and node budgets can omit routes. A missing route is not proof that no route exists.",
  "A found route is an inspectable witness, not a fastest, safest, best or optimal route.",
] as const;

function countRemainingOriginalGarbageRows(garbageMask: Uint8Array): number {
  let count = 0;
  for (let row = 0; row < BOARD_HEIGHT; row += 1) {
    const start = row * BOARD_WIDTH;
    let containsGarbage = false;
    for (let column = 0; column < BOARD_WIDTH; column += 1) {
      if (garbageMask[start + column] === 1) {
        containsGarbage = true;
        break;
      }
    }
    if (containsGarbage) count += 1;
  }
  return count;
}

function downstackSearchStateKey(board: Board, garbageMask: Uint8Array): string {
  let key = "";
  for (let index = 0; index < board.length; index += 1) {
    key += board[index] === 1 ? "1" : "0";
    key += garbageMask[index] === 1 ? "1" : "0";
  }
  return key;
}

/**
 * Search a deterministic, bounded tree of up to five known pieces for a
 * reproducible garbage-clear route. The default objective stops at the first
 * original-garbage clear. The optional initial-bottom-row objective tracks
 * that specific original row through other clears, compaction and exact refill.
 * The known-piece-horizon objective instead continues through the supplied
 * queue and records the terminal continuation (unless the challenge completes
 * or the route tops out first), enabling factual end-state comparisons.
 *
 * For 100L replay positions, pass the exact refill holes and generated-row
 * cursor. The helper never generates or guesses future pieces or garbage holes.
 */
export function inspectMultiPieceDownstackRoute(
  board: Board,
  garbageMask: Uint8Array,
  pieces: readonly Piece[],
  options: {
    initialPieceState?: PieceState;
    maxNodes?: number;
    maxCandidatesPerNode?: number;
    maxRoutes?: number;
    refill?: DownstackRouteRefill;
    objective?: MultiPieceDownstackRouteObjective;
    searchStrategy?: "depth-first" | "breadth-first" | "target-directed" | "beam";
    beamWidth?: number;
  } = {},
): MultiPieceDownstackRouteResult {
  if (!Array.isArray(pieces) || pieces.length < 1 || pieces.length > MAX_DOWNSTACK_ROUTE_HORIZON) {
    throw new RangeError("Downstack route search requires one to five known pieces");
  }
  if (!(board instanceof Uint8Array) || board.length !== BOARD_WIDTH * BOARD_HEIGHT) {
    throw new TypeError("Board must be a 10×40 Uint8Array");
  }
  if (!(garbageMask instanceof Uint8Array) || garbageMask.length !== board.length) {
    throw new TypeError("Garbage mask must be a 10×40 Uint8Array");
  }
  for (let index = 0; index < board.length; index += 1) {
    if ((board[index] !== 0 && board[index] !== 1) ||
        (garbageMask[index] !== 0 && garbageMask[index] !== 1) ||
        (garbageMask[index] === 1 && board[index] !== 1)) {
      throw new RangeError("Board and original-garbage mask must contain consistent binary cells");
    }
  }
  const maxNodes = options.maxNodes ?? DEFAULT_DOWNSTACK_ROUTE_NODE_BUDGET;
  const maxCandidatesPerNode = options.maxCandidatesPerNode ?? DEFAULT_DOWNSTACK_ROUTE_CANDIDATES_PER_NODE;
  if (!Number.isSafeInteger(maxNodes) || maxNodes < 1 || maxNodes > 512) {
    throw new RangeError("Downstack route node budget must be an integer from 1 to 512");
  }
  if (!Number.isSafeInteger(maxCandidatesPerNode) || maxCandidatesPerNode < 1 || maxCandidatesPerNode > 128) {
    throw new RangeError("Downstack route candidate cap must be an integer from 1 to 128");
  }
  const searchStrategy = options.searchStrategy ?? "depth-first";
  if (searchStrategy !== "depth-first" && searchStrategy !== "breadth-first" &&
      searchStrategy !== "target-directed" && searchStrategy !== "beam") {
    throw new RangeError("Unknown downstack route search strategy");
  }
  const beamWidth = options.beamWidth ?? 128;
  if (!Number.isSafeInteger(beamWidth) || beamWidth < 1 || beamWidth > 128) {
    throw new RangeError("Downstack route beam width must be an integer from 1 to 128");
  }
  const maxRoutes = options.maxRoutes ?? DEFAULT_DOWNSTACK_ROUTE_LIMIT;
  const objective = options.objective ?? "first-original-garbage-clear";
  if (!Number.isSafeInteger(maxRoutes) || maxRoutes < 1 || maxRoutes > 32) {
    throw new RangeError("Downstack route limit must be an integer from 1 to 32");
  }
  if (objective !== "first-original-garbage-clear" &&
      objective !== "initial-bottom-garbage-row-clear" &&
      objective !== "known-piece-horizon") {
    throw new RangeError("Unknown downstack route objective");
  }
  if (options.initialPieceState && options.initialPieceState.type !== pieces[0]) {
    throw new TypeError("Initial state piece must match the first known piece");
  }
  if (options.refill) {
    const refill = options.refill;
    if (!Array.isArray(refill.holes) || !Number.isSafeInteger(refill.rowsTarget) ||
        refill.rowsTarget < 1 || refill.rowsTarget > refill.holes.length ||
        !Number.isSafeInteger(refill.rowsGenerated) || refill.rowsGenerated < 0 ||
        refill.rowsGenerated > refill.rowsTarget ||
        !Number.isSafeInteger(refill.rowsCleared) || refill.rowsCleared < 0 ||
        refill.rowsCleared > refill.rowsTarget ||
        refill.rowsGenerated < refill.rowsCleared ||
        refill.holes.some((hole) => !Number.isInteger(hole) || hole < 0 || hole >= BOARD_WIDTH)) {
      throw new RangeError("100L refill state must contain a valid hole sequence and generated-row cursor");
    }
  }

  const initialMetrics = measureStackingBoard(board);
  let initialTargetGarbageRow: number | null = null;
  if (objective === "initial-bottom-garbage-row-clear") {
    for (let row = BOARD_HEIGHT - 1; row >= 0; row -= 1) {
      const start = row * BOARD_WIDTH;
      if (garbageMask.subarray(start, start + BOARD_WIDTH).some((cell) => cell === 1)) {
        initialTargetGarbageRow = row;
        break;
      }
    }
    if (initialTargetGarbageRow === null) {
      throw new RangeError("Initial-bottom-row objective requires original garbage");
    }
  }
  type SearchNode = {
    board: Board;
    garbageMask: Uint8Array;
    route: DownstackRouteStep[];
    totalLinesCleared: number;
    peakAggregateHeight: number;
    peakMaxHeight: number;
    targetGarbageRow: number | null;
    refillRowsGenerated: number;
    refillRowsCleared: number;
  };
  // Depth-first expansion reaches longer known-piece witnesses within the
  // bounded node budget. Candidate ordering is a search heuristic only; routes
  // are never ranked or described as optimal. The known-piece-horizon objective
  // records only continuations that actually clear original garbage.
  let nodesExpanded = 0;
  let nodesDiscovered = 1;
  let candidatesExamined = 0;
  const nodesExpandedByDepth = Array.from({ length: pieces.length }, () => 0);
  const candidatesExaminedByDepth = Array.from({ length: pieces.length }, () => 0);
  let candidateSamplingLimited = false;
  let budgetExhausted = false;
  let discoveryBudgetReached = false;
  let routeLimitReached = false;
  let beamPruned = false;
  // Beam search may generate many children before selecting the next layer.
  // Bound queued/discovered states separately from the expansion budget.
  const maxDiscoveredStates = searchStrategy === "beam" ? maxNodes * maxCandidatesPerNode : maxNodes;
  const targetDirectedPriority = (node: SearchNode): number[] => {
    if (node.targetGarbageRow === null) return [Number.MAX_SAFE_INTEGER, 0, 0, 0, 0, node.route.length];
    let targetHoleColumn = -1;
    const targetStart = node.targetGarbageRow * BOARD_WIDTH;
    for (let column = 0; column < BOARD_WIDTH; column += 1) {
      if (node.garbageMask[targetStart + column] === 0 && node.board[targetStart + column] === 0) {
        targetHoleColumn = column;
        break;
      }
    }
    let blockersAboveTarget = 0;
    if (targetHoleColumn >= 0) {
      for (let row = 0; row < node.targetGarbageRow; row += 1) {
        if (node.board[row * BOARD_WIDTH + targetHoleColumn] === 1) blockersAboveTarget += 1;
      }
    }
    let originalGarbageRowsAboveTarget = 0;
    for (let row = 0; row < node.targetGarbageRow; row += 1) {
      const rowStart = row * BOARD_WIDTH;
      if (node.garbageMask.subarray(rowStart, rowStart + BOARD_WIDTH).some((cell) => cell === 1)) {
        originalGarbageRowsAboveTarget += 1;
      }
    }
    // Lexicographic target heuristic: open the tracked hole's column first,
    // then remove original-garbage rows above it, while preferring safer boards.
    return [
      blockersAboveTarget,
      originalGarbageRowsAboveTarget,
      -node.totalLinesCleared,
      node.peakMaxHeight,
      node.peakAggregateHeight,
      node.route.length,
    ];
  };
  const compareTargetDirected = (
    left: { node: SearchNode; depth: number; order: number },
    right: { node: SearchNode; depth: number; order: number },
  ): number => {
    const leftPriority = targetDirectedPriority(left.node);
    const rightPriority = targetDirectedPriority(right.node);
    for (let index = 0; index < leftPriority.length; index += 1) {
      const difference = leftPriority[index]! - rightPriority[index]!;
      if (difference !== 0) return difference;
    }
    return left.order - right.order;
  };
  const breadthFirstFrontier: Array<{ node: SearchNode; depth: number; order: number }> = [];
  let frontierOrder = 0;
  const beamDiversityKey = (node: SearchNode): string => {
    const metrics = measureStackingBoard(node.board);
    let targetHoleColumn = -1;
    let blockersAboveTarget = 0;
    let originalGarbageRowsAboveTarget = 0;
    if (node.targetGarbageRow !== null) {
      const targetStart = node.targetGarbageRow * BOARD_WIDTH;
      for (let column = 0; column < BOARD_WIDTH; column += 1) {
        if (node.garbageMask[targetStart + column] === 0 && node.board[targetStart + column] === 0) {
          targetHoleColumn = column;
          break;
        }
      }
      if (targetHoleColumn >= 0) {
        for (let row = 0; row < node.targetGarbageRow; row += 1) {
          if (node.board[row * BOARD_WIDTH + targetHoleColumn] === 1) blockersAboveTarget += 1;
        }
      }
      for (let row = 0; row < node.targetGarbageRow; row += 1) {
        const start = row * BOARD_WIDTH;
        if (node.garbageMask.subarray(start, start + BOARD_WIDTH).some((cell) => cell === 1)) {
          originalGarbageRowsAboveTarget += 1;
        }
      }
    }
    // Coarse contour bands preserve different stack shapes without treating
    // every one-cell height variation as a separate diversity class.
    const contour = metrics.columnHeights.map((height) => Math.floor(height / 3)).join(",");
    return `${node.targetGarbageRow ?? "none"}:${targetHoleColumn}:${blockersAboveTarget}:${originalGarbageRowsAboveTarget}:${node.refillRowsGenerated}:${node.refillRowsCleared}:${contour}`;
  };
  const selectDiverseBeam = (
    layer: Array<{ node: SearchNode; depth: number; order: number }>,
  ): Array<{ node: SearchNode; depth: number; order: number }> => {
    layer.sort(compareTargetDirected);
    const selected: Array<{ node: SearchNode; depth: number; order: number }> = [];
    const selectedKeys = new Set<string>();
    const deferred: Array<{ node: SearchNode; depth: number; order: number }> = [];
    for (const item of layer) {
      const key = beamDiversityKey(item.node);
      if (!selectedKeys.has(key) && selected.length < beamWidth) {
        selectedKeys.add(key);
        selected.push(item);
      } else {
        deferred.push(item);
      }
    }
    for (const item of deferred) {
      if (selected.length >= beamWidth) break;
      selected.push(item);
    }
    return selected;
  };
  const routes: DownstackRouteStep[][] = [];
  const seenRouteEnds = new Set<string>();
  const seenByDepth = Array.from({ length: pieces.length + 1 }, () => new Set<string>());

  const search = (node: SearchNode, depth: number): void => {
    if (budgetExhausted || depth >= pieces.length) return;
    if (nodesExpanded >= maxNodes) {
      budgetExhausted = true;
      return;
    }
    nodesExpanded += 1;
    nodesExpandedByDepth[depth] += 1;

    const piece = pieces[depth];
    const opportunities = enumeratePlacementOpportunities(
      node.board,
      piece,
      depth === 0 ? options.initialPieceState : undefined,
    );
    if (opportunities.status !== "available") return;
    if (opportunities.candidates.length > maxCandidatesPerNode) candidateSamplingLimited = true;

    const rowsWithOriginalGarbage = new Uint8Array(BOARD_HEIGHT);
    for (let row = 0; row < BOARD_HEIGHT; row += 1) {
      const rowStart = row * BOARD_WIDTH;
      for (let column = 0; column < BOARD_WIDTH; column += 1) {
        if (node.garbageMask[rowStart + column] === 1) {
          rowsWithOriginalGarbage[row] = 1;
          break;
        }
      }
    }
    const targetRowHasGarbage = node.targetGarbageRow !== null &&
      node.garbageMask.subarray(
        node.targetGarbageRow * BOARD_WIDTH,
        (node.targetGarbageRow + 1) * BOARD_WIDTH,
      ).some((cell) => cell === 1);
    const openingProgress = (candidate: typeof candidates[number]): number => {
      let targetProgress = 0;
      let anyGarbageProgress = 0;
      for (const cell of candidate.landingCells) {
        const index = cell.y * BOARD_WIDTH + cell.x;
        if (node.board[index] !== 0 || node.garbageMask[index] !== 0) continue;
        if (node.targetGarbageRow !== null && cell.y === node.targetGarbageRow && targetRowHasGarbage) {
          targetProgress += 1;
        }
        if (rowsWithOriginalGarbage[cell.y] === 1) anyGarbageProgress += 1;
      }
      // Prefer direct progress on the target when it is reachable. If an
      // upper garbage row blocks access, retain the normal opening heuristic
      // so the search can clear that row and continue towards the target.
      return targetProgress > 0 ? targetProgress : anyGarbageProgress;
    };
    // Rank every reachable landing before applying the candidate cap. Sampling
    // first can discard the only placement that fills an original-garbage hole,
    // leaving the later sort unable to recover that useful candidate.
    const rankedCandidates = [...opportunities.candidates]
      .sort((left, right) => openingProgress(right) - openingProgress(left));
    const progressCandidates = rankedCandidates.filter((candidate) => openingProgress(candidate) > 0);
    const candidates = rankedCandidates.length <= maxCandidatesPerNode
      ? rankedCandidates
      : progressCandidates.length >= maxCandidatesPerNode
        ? progressCandidates.slice(0, maxCandidatesPerNode)
        : [
            ...progressCandidates,
            ...samplePlacementCandidates(
              rankedCandidates.filter((candidate) => openingProgress(candidate) === 0),
              maxCandidatesPerNode - progressCandidates.length,
            ),
          ];

    for (const candidate of candidates) {
      if (budgetExhausted) return;
      candidatesExamined += 1;
      candidatesExaminedByDepth[depth] += 1;
      const lockedBoard = lockPiece(node.board, candidate.landing);
      const cleared = clearFullLinesWithGarbage(lockedBoard, node.garbageMask);
      let nextBoard = cleared.board;
      let nextGarbageMask = cleared.garbageMask;
      let garbageRowsFed = 0;
      const objectiveComplete = Boolean(options.refill &&
        node.refillRowsCleared + cleared.garbageRowsCleared >= options.refill.rowsTarget);
      // The canonical engine completes the target before checking top-out or feeding refill rows.
      let topOut = !objectiveComplete && hasHiddenRowOccupancy(nextBoard);
      if (options.refill && !objectiveComplete && !topOut && cleared.garbageRowsCleared > 0) {
        const remainingToGenerate = options.refill.rowsTarget - node.refillRowsGenerated;
        const rowsToFeed = Math.min(cleared.garbageRowsCleared, remainingToGenerate);
        for (let index = 0; index < rowsToFeed; index += 1) {
          const hole = options.refill.holes[node.refillRowsGenerated + index];
          if (hole === undefined) throw new Error("100L refill sequence is incomplete");
          const fed = pushCheeseGarbageRow(nextBoard, nextGarbageMask, hole);
          nextBoard = fed.board;
          nextGarbageMask = fed.garbageMask;
          garbageRowsFed += 1;
          if (hasHiddenRowOccupancy(nextBoard)) {
            topOut = true;
            break;
          }
        }
      }
      const nextMetrics = measureStackingBoard(nextBoard);
      const totalLinesCleared = node.totalLinesCleared + cleared.linesCleared;
      const peakAggregateHeight = Math.max(node.peakAggregateHeight, nextMetrics.aggregateHeight);
      const peakMaxHeight = Math.max(node.peakMaxHeight, nextMetrics.maxHeight);
      const step: DownstackRouteStep = {
        piece,
        landing: { ...candidate.landing },
        landingCells: candidate.landingCells.map((cell) => ({ ...cell })),
        inputPath: [...candidate.inputPath],
        board: Array.from(nextBoard),
        garbageMask: Array.from(nextGarbageMask),
        linesCleared: cleared.linesCleared,
        clearedRows: [...cleared.clearedRows],
        garbageRowsCleared: cleared.garbageRowsCleared,
        garbageRowsFed,
        remainingGarbageRows: countRemainingOriginalGarbageRows(nextGarbageMask),
        objectiveComplete,
        topOut,
      };
      const route = [...node.route, step];
      const nextRefillRowsGenerated = node.refillRowsGenerated + garbageRowsFed;
      const nextRefillRowsCleared = node.refillRowsCleared + cleared.garbageRowsCleared;
      let nextTargetGarbageRow = node.targetGarbageRow;
      let targetGarbageRowCleared = false;
      if (nextTargetGarbageRow !== null) {
        if (cleared.clearedRows.includes(nextTargetGarbageRow)) {
          targetGarbageRowCleared = true;
          nextTargetGarbageRow = null;
        } else {
          const clearedBelowTarget = cleared.clearedRows.filter((row) => row > nextTargetGarbageRow).length;
          nextTargetGarbageRow += clearedBelowTarget - garbageRowsFed;
          if (nextTargetGarbageRow < 0 || nextTargetGarbageRow >= BOARD_HEIGHT) {
            nextTargetGarbageRow = null;
          }
        }
      }
      const objectiveReached = objective === "known-piece-horizon"
        ? objectiveComplete || (
            depth === pieces.length - 1 &&
            !topOut &&
            route.some((routeStep) => routeStep.garbageRowsCleared > 0)
          )
        : objective === "initial-bottom-garbage-row-clear"
          ? targetGarbageRowCleared && !topOut
          : cleared.garbageRowsCleared > 0;
      if (objectiveReached) {
        const routeEndKey = `${route.length}:${downstackSearchStateKey(nextBoard, nextGarbageMask)}:${totalLinesCleared}:${peakAggregateHeight}:${peakMaxHeight}`;
        if (!seenRouteEnds.has(routeEndKey)) {
          if (routes.length >= maxRoutes) {
            routeLimitReached = true;
          } else {
            seenRouteEnds.add(routeEndKey);
            routes.push(route);
          }
        }
        continue;
      }
      if (topOut || depth === pieces.length - 1 ||
          (objective === "initial-bottom-garbage-row-clear" && nextTargetGarbageRow === null)) continue;
      const key = `${downstackSearchStateKey(nextBoard, nextGarbageMask)}:${nextTargetGarbageRow ?? "none"}:${nextRefillRowsGenerated}:${nextRefillRowsCleared}:${totalLinesCleared}:${peakAggregateHeight}:${peakMaxHeight}`;
      if (seenByDepth[depth + 1]!.has(key)) continue;
      if (nodesDiscovered >= maxDiscoveredStates) {
        if (searchStrategy === "depth-first") {
          budgetExhausted = true;
          return;
        }
        discoveryBudgetReached = true;
        continue;
      }
      seenByDepth[depth + 1]!.add(key);
      nodesDiscovered += 1;
      const nextNode: SearchNode = {
        board: nextBoard,
        garbageMask: nextGarbageMask,
        route,
        totalLinesCleared,
        peakAggregateHeight,
        peakMaxHeight,
        targetGarbageRow: nextTargetGarbageRow,
        refillRowsGenerated: nextRefillRowsGenerated,
        refillRowsCleared: nextRefillRowsCleared,
      };
      if (searchStrategy === "depth-first") search(nextNode, depth + 1);
      else breadthFirstFrontier.push({ node: nextNode, depth: depth + 1, order: frontierOrder++ });
    }
  };

  const initialNode: SearchNode = {
    board: board.slice(),
    garbageMask: garbageMask.slice(),
    route: [],
    totalLinesCleared: 0,
    peakAggregateHeight: initialMetrics.aggregateHeight,
    peakMaxHeight: initialMetrics.maxHeight,
    targetGarbageRow: initialTargetGarbageRow,
    refillRowsGenerated: options.refill?.rowsGenerated ?? 0,
    refillRowsCleared: options.refill?.rowsCleared ?? 0,
  };
  if (searchStrategy === "depth-first") {
    search(initialNode, 0);
  } else if (searchStrategy === "beam") {
    breadthFirstFrontier.push({ node: initialNode, depth: 0, order: frontierOrder++ });
    while (breadthFirstFrontier.length > 0 && !budgetExhausted) {
      if (nodesExpanded >= maxNodes) {
        budgetExhausted = true;
        break;
      }
      let nextDepth = Number.MAX_SAFE_INTEGER;
      for (const item of breadthFirstFrontier) nextDepth = Math.min(nextDepth, item.depth);
      const layer: Array<{ node: SearchNode; depth: number; order: number }> = [];
      for (let index = breadthFirstFrontier.length - 1; index >= 0; index -= 1) {
        if (breadthFirstFrontier[index]!.depth === nextDepth) {
          layer.push(breadthFirstFrontier.splice(index, 1)[0]!);
        }
      }
      const selected = selectDiverseBeam(layer);
      if (selected.length < layer.length) beamPruned = true;
      for (const next of selected) {
        if (nodesExpanded >= maxNodes || budgetExhausted) break;
        search(next.node, next.depth);
      }
    }
    if (discoveryBudgetReached) budgetExhausted = true;
  } else {
    breadthFirstFrontier.push({ node: initialNode, depth: 0, order: frontierOrder++ });
    while (breadthFirstFrontier.length > 0 && !budgetExhausted) {
      if (nodesExpanded >= maxNodes) {
        budgetExhausted = true;
        break;
      }
      if (searchStrategy === "target-directed") breadthFirstFrontier.sort(compareTargetDirected);
      const next = breadthFirstFrontier.shift()!;
      search(next.node, next.depth);
    }
    if (discoveryBudgetReached) budgetExhausted = true;
  }

  const searchComplete = !budgetExhausted && !candidateSamplingLimited && !routeLimitReached && !beamPruned;
  const comparisons = routes.map((route): DownstackRouteComparison => {
    const finalStep = route[route.length - 1];
    const finalBoard = Uint8Array.from(finalStep.board);
    const finalMask = Uint8Array.from(finalStep.garbageMask);
    const finalMetrics = measureStackingBoard(finalBoard);
    const finalOpenings = inspectGarbageOpenings(finalBoard, finalMask);
    const occupiedCellsAboveFinalOpenings = finalOpenings.reduce((total, opening) => {
      let occupied = 0;
      for (const column of opening.columns) {
        for (let row = 0; row < opening.row; row += 1) {
          if (finalBoard[row * BOARD_WIDTH + column] === 1) occupied += 1;
        }
      }
      return total + occupied;
    }, 0);
    let peakMaxHeight = initialMetrics.maxHeight;
    let peakAggregateHeight = initialMetrics.aggregateHeight;
    for (const step of route) {
      const stepMetrics = measureStackingBoard(Uint8Array.from(step.board));
      peakMaxHeight = Math.max(peakMaxHeight, stepMetrics.maxHeight);
      peakAggregateHeight = Math.max(peakAggregateHeight, stepMetrics.aggregateHeight);
    }
    const residueTraces = inspectDownstackRouteResidue(board, garbageMask, route);
    const firstPlacementOpeningAccess: DownstackFirstPlacementOpeningAccess[] = residueTraces.map((trace) => {
      if (!trace.initialHoleOpen) {
        return { garbageRow: trace.initialGarbageRow, holeColumn: trace.holeColumn, status: "initially-covered" };
      }
      if (trace.garbageRowClearedAtPlacement === 1) {
        return { garbageRow: trace.initialGarbageRow, holeColumn: trace.holeColumn, status: "garbage-row-cleared" };
      }
      const firstObservation = trace.observations[0];
      if (!firstObservation) {
        return { garbageRow: trace.initialGarbageRow, holeColumn: trace.holeColumn, status: "not-observed" };
      }
      return {
        garbageRow: trace.initialGarbageRow,
        holeColumn: trace.holeColumn,
        status: firstObservation.holeStillOpen ? "still-open" : "covered-by-first-placement",
      };
    });
    return {
      placementsToFirstGarbageClear: Math.max(1, route.findIndex((step) => step.garbageRowsCleared > 0) + 1),
      firstPlacementOpeningAccess,
      totalLinesCleared: route.reduce((sum, step) => sum + step.linesCleared, 0),
      originalGarbageRowsCleared: route.reduce((sum, step) => sum + step.garbageRowsCleared, 0),
      nonGarbageRowsCleared: route.reduce((sum, step) => sum + step.linesCleared - step.garbageRowsCleared, 0),
      finalRemainingGarbageRows: finalStep.remainingGarbageRows,
      finalOpenings,
      occupiedCellsAboveFinalOpenings,
      residueTraces,
      initialAggregateHeight: initialMetrics.aggregateHeight,
      peakAggregateHeight,
      peakAggregateHeightIncrease: Math.max(0, peakAggregateHeight - initialMetrics.aggregateHeight),
      finalAggregateHeight: finalMetrics.aggregateHeight,
      finalAggregateHeightDelta: finalMetrics.aggregateHeight - initialMetrics.aggregateHeight,
      initialMaxHeight: initialMetrics.maxHeight,
      peakMaxHeight,
      peakMaxHeightIncrease: Math.max(0, peakMaxHeight - initialMetrics.maxHeight),
      finalMaxHeight: finalMetrics.maxHeight,
      finalMaxHeightDelta: finalMetrics.maxHeight - initialMetrics.maxHeight,
      initialHoles: initialMetrics.holes,
      finalHoles: finalMetrics.holes,
    };
  });
  return {
    objective,
    status: routes.length > 0 ? "found" : "not-found-within-search",
    pieces: [...pieces],
    route: routes[0] ?? null,
    routes,
    comparisons,
    nodesExpanded,
    nodesExpandedByDepth,
    nodesDiscovered,
    candidatesExamined,
    candidatesExaminedByDepth,
    searchComplete,
    nodeBudget: maxNodes,
    candidatesPerNode: maxCandidatesPerNode,
    candidateSamplingLimited,
    routeLimit: maxRoutes,
    routeLimitReached,
    limitations: MULTI_PIECE_ROUTE_LIMITATIONS,
  };
}

/**
 * Trace player-built cells above each original garbage opening through a
 * demonstrated route. Row indices follow line-clear compaction and 100L refill.
 * This reports when observed residue disappears; it does not infer an optimal
 * placement count or claim that residue necessarily costs an extra piece.
 */
export function inspectDownstackRouteResidue(
  initialBoard: Board,
  initialGarbageMask: Uint8Array,
  route: readonly DownstackRouteStep[],
): DownstackResidueTrace[] {
  const validateBoardAndMask = (board: Uint8Array, mask: Uint8Array, label: string): void => {
    if (!(board instanceof Uint8Array) || board.length !== BOARD_WIDTH * BOARD_HEIGHT ||
        !(mask instanceof Uint8Array) || mask.length !== board.length) {
      throw new TypeError(`${label} board and garbage mask must be 10×40 Uint8Arrays`);
    }
    for (let index = 0; index < board.length; index += 1) {
      if ((board[index] !== 0 && board[index] !== 1) ||
          (mask[index] !== 0 && mask[index] !== 1) ||
          (mask[index] === 1 && board[index] !== 1)) {
        throw new RangeError(`${label} board and garbage mask contain inconsistent cells`);
      }
    }
  };
  validateBoardAndMask(initialBoard, initialGarbageMask, "Initial");
  if (!Array.isArray(route)) throw new TypeError("Downstack route must be an array");

  // Trace every original hole column from the provenance mask, even when a
  // player placement currently covers it. Looking only at empty cells would
  // silently omit the exact dirty-cover cases this analysis is meant to explain.
  const initialGarbageRows: Array<{ row: number; holeColumns: number[] }> = [];
  for (let row = 0; row < BOARD_HEIGHT; row += 1) {
    const start = row * BOARD_WIDTH;
    const hasOriginalGarbage = initialGarbageMask.subarray(start, start + BOARD_WIDTH).some((cell) => cell === 1);
    if (!hasOriginalGarbage) continue;
    const holeColumns: number[] = [];
    for (let column = 0; column < BOARD_WIDTH; column += 1) {
      if (initialGarbageMask[start + column] === 0) holeColumns.push(column);
    }
    if (holeColumns.length > 0) initialGarbageRows.push({ row, holeColumns });
  }
  return initialGarbageRows.flatMap((opening) => opening.holeColumns.map((holeColumn) => {
    let currentRow = opening.row;
    let lastPlayerCellsAbove = 0;
    for (let row = 0; row < currentRow; row += 1) {
      const index = row * BOARD_WIDTH + holeColumn;
      if (initialBoard[index] === 1 && initialGarbageMask[index] === 0) lastPlayerCellsAbove += 1;
    }
    const initialPlayerCellsAboveHole = lastPlayerCellsAbove;
    const initialHoleOpen = initialBoard[currentRow * BOARD_WIDTH + holeColumn] === 0;
    const observations: DownstackResidueObservation[] = [];
    let residueClearedAtPlacement: number | null = null;
    let residueClearedByLineClear = false;
    let garbageRowClearedAtPlacement: number | null = null;
    let finalHoleStillOpen: boolean | null = initialHoleOpen;
    let status: DownstackResidueTrace["status"] =
      initialPlayerCellsAboveHole > 0 ? "residue-remains" : "no-player-residue-observed";

    for (let index = 0; index < route.length; index += 1) {
      const step = route[index];
      if (!Array.isArray(step.clearedRows) ||
          step.clearedRows.some((row) => !Number.isSafeInteger(row) || row < 0 || row >= BOARD_HEIGHT) ||
          new Set(step.clearedRows).size !== step.clearedRows.length ||
          !Number.isSafeInteger(step.garbageRowsFed) || step.garbageRowsFed < 0 ||
          step.garbageRowsFed > BOARD_HEIGHT) {
        throw new RangeError("Route steps must contain valid cleared rows and refill counts");
      }
      const stepBoard = Uint8Array.from(step.board);
      const stepMask = Uint8Array.from(step.garbageMask);
      validateBoardAndMask(stepBoard, stepMask, `Route step ${index + 1}`);

      if (step.clearedRows.includes(currentRow)) {
        garbageRowClearedAtPlacement = index + 1;
        status = "garbage-row-cleared";
        currentRow = -1;
        finalHoleStillOpen = null;
        break;
      }

      const clearedBelow = step.clearedRows.filter((row) => row > currentRow).length;
      const nextRow = currentRow + clearedBelow - step.garbageRowsFed;
      if (nextRow < 0 || nextRow >= BOARD_HEIGHT) {
        status = "row-shifted-out";
        currentRow = -1;
        finalHoleStillOpen = null;
        break;
      }

      let playerCellsAboveHole = 0;
      for (let row = 0; row < nextRow; row += 1) {
        const cell = row * BOARD_WIDTH + holeColumn;
        if (stepBoard[cell] === 1 && stepMask[cell] === 0) playerCellsAboveHole += 1;
      }
      const clearedRowsAbove = step.clearedRows.some((row) => row < currentRow);
      const holeStillOpen = stepBoard[nextRow * BOARD_WIDTH + holeColumn] === 0;
      observations.push({
        placement: index + 1,
        garbageRow: nextRow,
        playerCellsAboveHole,
        holeStillOpen,
        clearedRowsAbove,
      });

      if (lastPlayerCellsAbove > 0 && playerCellsAboveHole === 0 && residueClearedAtPlacement === null) {
        residueClearedAtPlacement = index + 1;
        residueClearedByLineClear = clearedRowsAbove;
      }
      // Status describes the latest board; the placement field preserves the first historical clear event.
      // Later placements can rebuild residue above the same opening.
      if (playerCellsAboveHole > 0) {
        status = "residue-remains";
      } else if (initialPlayerCellsAboveHole > 0 && residueClearedAtPlacement !== null) {
        status = "residue-cleared-before-garbage";
      } else {
        status = "no-player-residue-observed";
      }
      lastPlayerCellsAbove = playerCellsAboveHole;
      currentRow = nextRow;
      finalHoleStillOpen = holeStillOpen;
    }

    return {
      initialGarbageRow: opening.row,
      holeColumn,
      initialHoleOpen,
      initialPlayerCellsAboveHole,
      observations,
      finalGarbageRow: currentRow >= 0 ? currentRow : null,
      finalPlayerCellsAboveHole: currentRow >= 0 ? lastPlayerCellsAbove : null,
      finalHoleStillOpen: currentRow >= 0 ? finalHoleStillOpen : null,
      residueClearedAtPlacement,
      residueClearedByLineClear,
      garbageRowClearedAtPlacement,
      status,
    };
  }));
}

export function inspectGarbageOpenings(board: Board, garbageMask: Uint8Array): GarbageOpening[] {
  const openings: GarbageOpening[] = [];
  for (let row = 0; row < BOARD_HEIGHT; row += 1) {
    const start = row * BOARD_WIDTH;
    let containsOriginalGarbage = false;
    const columns: number[] = [];
    for (let column = 0; column < BOARD_WIDTH; column += 1) {
      const index = start + column;
      if (garbageMask[index] === 1) containsOriginalGarbage = true;
      if (board[index] === 0) columns.push(column);
    }
    if (containsOriginalGarbage) openings.push({ row, columns });
  }
  return openings;
}

/**
 * Explain which previously empty cells were filled by a confirmed lock, while tracking
 * surviving original-garbage rows through any line-clear compaction.
 */
export function inspectGarbageOpeningChanges(
  beforeBoard: Board,
  beforeGarbageMask: Uint8Array,
  afterBoard: Board,
  afterGarbageMask: Uint8Array,
  clearedRows: readonly number[],
  rowsFed = 0,
): ReplayDownstackOpportunity["openingChanges"] {
  if (!Number.isSafeInteger(rowsFed) || rowsFed < 0 || rowsFed > BOARD_HEIGHT) {
    throw new RangeError("Fed garbage row count must be a non-negative board-sized integer");
  }
  const validateBoardAndMask = (board: Board, mask: Uint8Array, label: string): void => {
    if (!(board instanceof Uint8Array) || board.length !== BOARD_WIDTH * BOARD_HEIGHT) {
      throw new TypeError(`${label} board must be a 10×40 Uint8Array`);
    }
    if (!(mask instanceof Uint8Array) || mask.length !== BOARD_WIDTH * BOARD_HEIGHT) {
      throw new TypeError(`${label} garbage mask must be a 10×40 Uint8Array`);
    }
    for (let index = 0; index < board.length; index += 1) {
      if (board[index] !== 0 && board[index] !== 1) {
        throw new RangeError(`${label} board cells must be 0 or 1`);
      }
      if (mask[index] !== 0 && mask[index] !== 1) {
        throw new RangeError(`${label} garbage mask cells must be 0 or 1`);
      }
      if (mask[index] === 1 && board[index] !== 1) {
        throw new RangeError(`${label} garbage mask cannot mark an empty board cell`);
      }
    }
  };
  validateBoardAndMask(beforeBoard, beforeGarbageMask, "Before");
  validateBoardAndMask(afterBoard, afterGarbageMask, "After");
  if (!Array.isArray(clearedRows) || clearedRows.some((row) =>
    !Number.isSafeInteger(row) || row < 0 || row >= BOARD_HEIGHT,
  ) || new Set(clearedRows).size !== clearedRows.length) {
    throw new RangeError("Cleared rows must be unique board row indices");
  }
  const beforeOpenings = inspectGarbageOpenings(beforeBoard, beforeGarbageMask);
  const afterByRow = new Map(
    inspectGarbageOpenings(afterBoard, afterGarbageMask).map((opening) => [opening.row, opening.columns]),
  );
  const cleared = new Set(clearedRows);

  return beforeOpenings.flatMap((opening) => {
    if (cleared.has(opening.row)) return [];
    const afterRow = opening.row + clearedRows.filter((row) => row > opening.row).length - rowsFed;
    if (afterRow < 0) return [];
    const remainingColumns = afterByRow.get(afterRow);
    if (!remainingColumns) return [];
    const blockedColumns = opening.columns.filter((column) => !remainingColumns.includes(column));
    return blockedColumns.length > 0
      ? [{ row: opening.row, afterRow, blockedColumns, remainingColumns: [...remainingColumns] }]
      : [];
  });
}

/**
 * Return the exact refill cursor required by 100L route search.
 * Non-100L Cheese runs intentionally return null rather than synthesising a queue.
 */
export function getDownstackRouteRefill(
  state: Pick<SimulationState, "garbageHoles" | "garbageRowsGenerated" | "garbageRowsCleared" | "garbageRowsTarget">,
): DownstackRouteRefill | null {
  if (
    state.garbageHoles === undefined ||
    state.garbageRowsGenerated === undefined ||
    state.garbageRowsCleared === undefined ||
    state.garbageRowsTarget === undefined
  ) return null;

  return {
    holes: [...state.garbageHoles],
    rowsGenerated: state.garbageRowsGenerated,
    rowsCleared: state.garbageRowsCleared,
    rowsTarget: state.garbageRowsTarget,
  };
}

/**
 * Search from one exact post-lock replay state. The active piece and preview
 * are copied from that state; 100L refill is enabled only when its full cursor
 * is present. This seam is exported so replay-to-solver fidelity can be tested
 * without depending on a lucky random Cheese seed.
 */
export function inspectReplayPositionMultiPieceDownstackRoute(
  state: SimulationState,
  searchOptions: {
    maxNodes?: number;
    maxCandidatesPerNode?: number;
    maxRoutes?: number;
    objective?: MultiPieceDownstackRouteObjective;
  } = {},
): MultiPieceDownstackRouteResult | null {
  if (state.status !== "active" || !state.garbageMask) return null;
  const pieces = [
    state.activePiece.type,
    ...state.queue.pending.slice(0, MAX_DOWNSTACK_ROUTE_HORIZON - 1),
  ];
  if (pieces.length < 4) return null;

  const refill = getDownstackRouteRefill(state);
  if (state.garbageHoles !== undefined && refill === null) return null;

  return inspectMultiPieceDownstackRoute(
    state.board,
    state.garbageMask,
    pieces,
    {
      initialPieceState: state.activePiece,
      maxNodes: searchOptions.maxNodes ?? DEFAULT_DOWNSTACK_ROUTE_NODE_BUDGET,
      maxCandidatesPerNode: searchOptions.maxCandidatesPerNode ?? DEFAULT_DOWNSTACK_ROUTE_CANDIDATES_PER_NODE,
      maxRoutes: searchOptions.maxRoutes ?? DEFAULT_DOWNSTACK_ROUTE_LIMIT,
      objective: searchOptions.objective ?? "first-original-garbage-clear",
      ...(refill ? { refill } : {}),
    },
  );
}

function hasCheeseLock(before: SimulationState, after: SimulationState): boolean {
  return after.piecesLocked === before.piecesLocked + 1 && Boolean(before.garbageMask && after.garbageMask);
}

/**
 * Inspect a bounded, evenly distributed sample of confirmed Cheese locks.
 * Opportunity counts describe only the actual next piece on the resulting
 * board. The search is untimed and does not rank moves or prove survivability.
 */
export function inspectReplayDownstackOpportunities(
  replay: Pick<ReplayRecord, "duration_ticks" | "events">,
  playback: ReplayPlaybackSession,
  maxPlacements = MAX_REPLAY_DOWNSTACK_SAMPLE,
): ReplayDownstackOpportunity[] {
  if (!Number.isSafeInteger(maxPlacements) || maxPlacements < 1 || maxPlacements > 32) {
    throw new RangeError("Downstack sample size must be an integer from 1 to 32");
  }

  let lockCount = 0;
  let before = playback.reset();
  for (let tick = 0; tick < replay.duration_ticks; tick += 1) {
    const after = playback.step();
    if (hasCheeseLock(before.state, after.state)) lockCount += 1;
    before = after;
    if (after.state.status !== "active") break;
  }
  if (lockCount === 0) return [];

  const sampleCount = Math.min(lockCount, maxPlacements);
  const sampleIndices = new Set(
    sampleCount === 1
      ? [Math.floor((lockCount - 1) / 2)]
      : Array.from({ length: sampleCount }, (_, index) =>
          Math.round(index * (lockCount - 1) / (sampleCount - 1)),
        ),
  );

  const observations: ReplayDownstackOpportunity[] = [];
  let lockIndex = 0;
  before = playback.reset();
  for (let tick = 0; tick < replay.duration_ticks; tick += 1) {
    const after = playback.step();
    if (hasCheeseLock(before.state, after.state)) {
      if (sampleIndices.has(lockIndex)) {
        const nextPiece = after.state.status === "active"
          ? inspectNextPieceGarbageOpportunities(
              after.state.board,
              after.state.garbageMask!,
              after.state.activePiece.type,
              after.state.activePiece,
            )
          : null;
        const twoPieceSetup = after.state.status === "active" && after.state.queue.pending[0]
          ? inspectTwoPieceSetupRoutes(
              after.state.board,
              after.state.garbageMask!,
              after.state.activePiece.type,
              after.state.queue.pending[0],
              after.state.activePiece,
            )
          : null;
        const lockClear = before.state.garbageMask && after.lockTransition
          ? clearFullLinesWithGarbage(
              lockPiece(before.state.board, after.lockTransition.piece),
              before.state.garbageMask,
            )
          : null;
        const openingChanges = before.state.garbageMask && after.state.garbageMask && lockClear
          ? inspectGarbageOpeningChanges(
              before.state.board,
              before.state.garbageMask,
              after.state.board,
              after.state.garbageMask,
              lockClear.clearedRows,
              Math.max(0, (after.state.garbageRowsGenerated ?? 0) - (before.state.garbageRowsGenerated ?? 0)),
            )
          : [];
        const placementImpact = after.state.status === "active" && before.state.garbageMask && after.lockTransition
          ? inspectDownstackPlacementImpact(
              before.state.board,
              before.state.garbageMask,
              before.state.activePiece,
              after.lockTransition.piece,
              after.state.activePiece.type,
            )
          : null;
        const threePieceRecovery = after.state.status === "active" &&
          nextPiece &&
          nextPiece.placementsClearingGarbage === 0 &&
          twoPieceSetup?.setupRoutes === 0 &&
          after.state.queue.pending[0] &&
          after.state.queue.pending[1]
          ? inspectThreePieceRecoveryRoute(
              after.state.board,
              after.state.garbageMask!,
              after.state.activePiece.type,
              after.state.queue.pending[0],
              after.state.queue.pending[1],
              after.state.activePiece,
            )
          : null;
        const practicePlacements: 1 | 2 | 3 | null =
          nextPiece && nextPiece.placementsClearingGarbage > 0
            ? 1
            : twoPieceSetup && twoPieceSetup.setupRoutes > 0
              ? 2
              : threePieceRecovery?.example
                ? 3
                : null;
        const multiPieceRoute = after.state.status === "active" &&
          (nextPiece?.placementsClearingGarbage ?? 0) === 0 &&
          (twoPieceSetup?.setupRoutes ?? 0) === 0 &&
          !threePieceRecovery?.example
          ? inspectReplayPositionMultiPieceDownstackRoute(after.state)
          : null;
        observations.push({
          tick,
          lockedPiece: { ...after.lockTransition!.piece },
          garbageRowsRemaining: Math.max(
            0,
            (after.state.garbageRowsTarget ?? 0) - (after.state.garbageRowsCleared ?? 0),
          ),
          openings: inspectGarbageOpenings(after.state.board, after.state.garbageMask!),
          openingChanges,
          nextPiece,
          twoPieceSetup,
          placementImpact,
          threePieceRecovery,
          multiPieceRoute,
          practiceState: practicePlacements === null ? null : after.state,
          routeStartState: multiPieceRoute?.status === "found" ? after.state : null,
          practicePlacements,
          status: nextPiece ? "available" : "run-ended",
        });
      }
      lockIndex += 1;
    }
    before = after;
    if (after.state.status !== "active") break;
  }

  return observations;
}


export type CanonicalDownstackRouteFrame = {
  tick: number;
  state: SimulationState;
  lockedPiece: PieceState | null;
};

export type CanonicalDownstackRouteExecution =
  | {
      status: "executable";
      frames: CanonicalDownstackRouteFrame[];
      finalState: SimulationState;
      ticksAdvanced: number;
    }
  | {
      status: "not-executable";
      reason: string;
      frames: CanonicalDownstackRouteFrame[];
      finalState: SimulationState;
      ticksAdvanced: number;
    };

function sameNumberArray(left: ArrayLike<number>, right: readonly number[]): boolean {
  if (left.length !== right.length) return false;
  for (let index = 0; index < left.length; index += 1) {
    if (left[index] !== right[index]) return false;
  }
  return true;
}

/**
 * Execute a geometric Cheese route witness through the canonical tick engine.
 *
 * Unlike the geometric search, this includes actual gravity, soft-drop cadence,
 * DAS/ARR scheduling, SRS, lock delay, line clears, top-out and 100L refill.
 * A route is accepted only when every canonical lock matches the witness.
 */
export function executeDownstackRouteWithSimulation(
  startingState: SimulationState,
  route: readonly DownstackRouteStep[],
  options: { maxTicks?: number } = {},
): CanonicalDownstackRouteExecution {
  const maxTicks = options.maxTicks ?? 2_400;
  if (!Number.isSafeInteger(maxTicks) || maxTicks < 1 || maxTicks > 10_000) {
    throw new RangeError("Canonical route tick budget must be from 1 through 10000");
  }
  if (route.length === 0 || route.length > 5) {
    throw new RangeError("Canonical route execution requires one to five route steps");
  }
  if (startingState.status !== "active") {
    throw new RangeError("Canonical route execution requires an active starting state");
  }

  let state = startingState;
  let ticksAdvanced = 0;
  const frames: CanonicalDownstackRouteFrame[] = [];
  const fail = (reason: string): CanonicalDownstackRouteExecution => ({
    status: "not-executable",
    reason,
    frames,
    finalState: state,
    ticksAdvanced,
  });

  const advance = (events: readonly SimulationEvent[] = []): SimulationTickTransition | null => {
    if (ticksAdvanced >= maxTicks) return null;
    const tick = state.nextTick;
    const transition = advanceSimulationTickWithTransitions(state, events);
    state = transition.state;
    ticksAdvanced += 1;
    frames.push({
      tick,
      state,
      lockedPiece: transition.lockTransition ? { ...transition.lockTransition.piece } : null,
    });
    return transition;
  };

  for (let stepIndex = 0; stepIndex < route.length; stepIndex += 1) {
    const step = route[stepIndex]!;
    if (state.status !== "active" || state.activePiece.type !== step.piece) {
      return fail("The canonical active piece does not match route step " + (stepIndex + 1) + ".");
    }
    const garbageRowsClearedBefore = state.garbageRowsCleared ?? 0;
    const garbageRowsGeneratedBefore = state.garbageRowsGenerated ?? 0;
    if (step.inputPath.at(-1) !== "hard_drop") {
      return fail("Route step " + (stepIndex + 1) + " has no final hard drop.");
    }

    let lockTransition: LockedPieceTransition | null = null;
    const runTick = (events: readonly SimulationEvent[] = []): boolean => {
      const transition = advance(events);
      if (!transition) return false;
      if (transition.lockTransition) {
        if (lockTransition !== null) return false;
        lockTransition = transition.lockTransition;
      }
      return state.status === "active" || stepIndex === route.length - 1;
    };

    for (const action of step.inputPath) {
      if (lockTransition) return fail("The piece locked before its route hard drop.");
      const tick = state.nextTick;
      let events: SimulationEvent[] = [];
      let sequence = 0;

      // The geometric witness describes fresh discrete actions, not keys that
      // happened to remain held in the source replay. Release those controls
      // on this tick before applying the route action.
      if (state.horizontal.leftHeld) {
        events.push({ tick, seq: sequence++, type: "key_up", control: "left" });
      }
      if (state.horizontal.rightHeld) {
        events.push({ tick, seq: sequence++, type: "key_up", control: "right" });
      }
      if (action !== "down" && state.dropTiming.softDropHeld) {
        events.push({ tick, seq: sequence++, type: "key_up", control: "soft_drop" });
      }

      if (action === "left" || action === "right") {
        events.push(
          { tick, seq: sequence++, type: "key_down", control: action },
          { tick, seq: sequence++, type: "key_up", control: action },
        );
        if (!runTick(events)) return fail("The canonical tick budget was exceeded or the run ended during horizontal movement.");
      } else if (action === "rotate_cw" || action === "rotate_ccw") {
        events.push({
          tick,
          seq: sequence++,
          type: "press",
          action: action === "rotate_cw" ? "rotate_clockwise" : "rotate_counter_clockwise",
        });
        if (!runTick(events)) return fail("The canonical tick budget was exceeded or the run ended during rotation.");
      } else if (action === "down") {
        if (!state.dropTiming.softDropHeld) {
          events.push({ tick, seq: sequence++, type: "key_down", control: "soft_drop" });
        }
        // Releasing stale horizontal holds can require a preparatory tick. If
        // soft drop was already due on that tick, the engine consumes the
        // requested step there; do not wait for and consume a second step.
        const softDropDueNow = state.dropTiming.softDropHeld &&
          state.dropTiming.softDropNextTick === tick;
        if (events.length > 0 && !runTick(events)) {
          return fail("The canonical tick budget was exceeded or the run ended while preparing soft drop.");
        }
        if (!softDropDueNow || events.length === 0) {
          while (state.dropTiming.softDropHeld && state.dropTiming.softDropNextTick !== state.nextTick) {
            const dueTick = state.dropTiming.softDropNextTick;
            if (dueTick === null || dueTick < state.nextTick) {
              return fail("The canonical soft-drop schedule diverged from the expected tick.");
            }
            if (!runTick()) return fail("The canonical tick budget was exceeded or the run ended while waiting for soft drop.");
          }
          if (state.dropTiming.softDropHeld && !runTick()) {
            return fail("The canonical tick budget was exceeded or the run ended on the soft-drop tick.");
          }
        }
      } else if (action === "hard_drop") {
        events.push({ tick, seq: sequence++, type: "press", action: "hard_drop" });
        if (!runTick(events)) return fail("The canonical tick budget was exceeded or the run ended during hard drop.");
      }
      if (state.status === "failed") return fail("The route caused a top-out under canonical simulation.");
    }

    if (!lockTransition) {
      return fail("The canonical engine did not lock route step " + (stepIndex + 1) + ".");
    }
    if (
      lockTransition.piece.type !== step.landing.type ||
      lockTransition.piece.x !== step.landing.x ||
      lockTransition.piece.y !== step.landing.y ||
      lockTransition.piece.orientation !== step.landing.orientation
    ) {
      return fail("The canonical landing differs from the geometric witness at route step " + (stepIndex + 1) + ".");
    }
    if (!sameNumberArray(state.board, step.board)) {
      return fail("The canonical board differs from the geometric witness after route step " + (stepIndex + 1) + ".");
    }
    const actualGarbageMask = state.garbageMask ?? new Uint8Array(state.board.length);
    if (!sameNumberArray(actualGarbageMask, step.garbageMask)) {
      return fail("The canonical garbage provenance differs from the geometric witness after route step " + (stepIndex + 1) + ".");
    }
    if (lockTransition.linesCleared !== step.linesCleared) {
      return fail("The canonical line-clear count differs from the geometric witness at route step " + (stepIndex + 1) + ".");
    }
    if (
      state.garbageRowsCleared !== undefined &&
      state.garbageRowsCleared - garbageRowsClearedBefore !== step.garbageRowsCleared
    ) {
      return fail("The canonical original-garbage clear count differs from the route witness at route step " + (stepIndex + 1) + ".");
    }
    if (
      state.garbageRowsGenerated !== undefined &&
      state.garbageRowsGenerated - garbageRowsGeneratedBefore !== step.garbageRowsFed
    ) {
      return fail("The canonical 100L refill count differs from the route witness at route step " + (stepIndex + 1) + ".");
    }
    if (step.topOut || state.status === "failed") {
      return fail("The route witness ends in top-out.");
    }
    if (stepIndex < route.length - 1 && state.status !== "active") {
      return fail("The run became terminal before the route was complete.");
    }
    if (stepIndex < route.length - 1 && state.activePiece.type !== route[stepIndex + 1]!.piece) {
      return fail("The canonical next piece differs from route step " + (stepIndex + 2) + ".");
    }
  }

  return { status: "executable", frames, finalState: state, ticksAdvanced };
}
