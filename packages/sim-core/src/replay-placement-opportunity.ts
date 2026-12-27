import type { Orientation, PieceState } from "./pieces.ts";
import type { Piece } from "./randomiser.ts";
import type { ReplayPlaybackSession, ReplayRecord } from "./replay.ts";
import { enumeratePlacementOpportunities, PLACEMENT_OPPORTUNITY_METHOD } from "./placement-opportunity.ts";
import { inspectReplayStacking } from "./replay-stacking.ts";

export type ReplayPlacementContinuationEvidence = {
  /** First preview piece after the observed lock. */
  nextPiece: Piece;
  /** Null when the observed lock is outside the untimed candidate set. */
  observedPlacementCount: number | null;
  /** Range across all current-piece placement candidates. Descriptive, not a ranking. */
  minimumCount: number;
  maximumCount: number;
  observedPlacement: { x: number; y: number; orientation: Orientation; landingCount: number; linesCleared: number; resultingBoard: number[] } | null;
  minimumAlternative: { x: number; y: number; orientation: Orientation; landingCount: number; linesCleared: number; resultingBoard: number[] };
  maximumAlternative: { x: number; y: number; orientation: Orientation; landingCount: number; linesCleared: number; resultingBoard: number[] };
};

export type ReplayPlacementOpportunityResult = {
  tick: number;
  lockedPiece: PieceState;
  status: "matched" | "not-in-untimed-set" | "held-piece-not-assessed" | "blocked-start";
  candidateCount: number;
  /** Null when HOLD makes the starting pose ambiguous or preview evidence is unavailable. */
  continuation: ReplayPlacementContinuationEvidence | null;
  method: typeof PLACEMENT_OPPORTUNITY_METHOD;
};

/**
 * Compare each confirmed lock with geometrically reachable hard-drop outcomes
 * from that tick's actual starting pose. For ordinary placements, also count
 * the next preview piece's untimed outcomes after each candidate board.
 *
 * Continuation counts measure immediate geometric flexibility only. They do
 * not rank board quality, prove timed reachability, or predict survivability.
 */
export const MAX_PLACEMENT_OPPORTUNITY_SAMPLE = 32;

export function inspectReplayPlacementOpportunities(
  replay: Pick<ReplayRecord, "duration_ticks" | "events">,
  playback: ReplayPlaybackSession,
  maxPlacements = MAX_PLACEMENT_OPPORTUNITY_SAMPLE,
): ReplayPlacementOpportunityResult[] {
  if (!Number.isSafeInteger(maxPlacements) || maxPlacements < 1 || maxPlacements > 32) {
    throw new RangeError("Placement opportunity sample size must be an integer from 1 to 32");
  }
  const { observations } = inspectReplayStacking(replay, playback);
  // Spread a bounded sample across the run so the analysis remains responsive
  // without showing only the opening board positions.
  const sampled = observations.length <= maxPlacements
    ? observations
    : maxPlacements === 1
      ? [observations[Math.floor((observations.length - 1) / 2)]]
      : Array.from({ length: maxPlacements }, (_, index) =>
          observations[Math.round(index * (observations.length - 1) / (maxPlacements - 1))],
        );
  return sampled.map<ReplayPlacementOpportunityResult>((observation) => {
    const lockedPiece = observation.lockedPiece;
    const context = observation.tickStartContext;
    const usedHoldThisTick = context.events.some((event) => event.type === "press" && event.action === "hold");
    if (usedHoldThisTick || context.piece !== lockedPiece.type) {
      return {
        tick: observation.tick,
        lockedPiece,
        status: "held-piece-not-assessed",
        candidateCount: 0,
        continuation: null,
        method: PLACEMENT_OPPORTUNITY_METHOD,
      };
    }

    const opportunities = enumeratePlacementOpportunities(
      observation.boardBefore,
      lockedPiece.type,
      {
        type: context.piece,
        orientation: context.orientation,
        x: context.x,
        y: context.y,
      },
    );
    if (opportunities.status === "spawn-blocked") {
      return {
        tick: observation.tick,
        lockedPiece,
        status: "blocked-start",
        candidateCount: 0,
        continuation: null,
        method: opportunities.method,
      };
    }

    const observedIndex = opportunities.candidates.findIndex(({ landing }) =>
      landing.type === lockedPiece.type
      && landing.orientation === lockedPiece.orientation
      && landing.x === lockedPiece.x
      && landing.y === lockedPiece.y,
    );

    const nextPiece = context.previewPieces[0];
    let continuation: ReplayPlacementContinuationEvidence | null = null;
    if (nextPiece) {
      const continuationCounts = opportunities.candidates.map((candidate) => {
        const nextOpportunities = enumeratePlacementOpportunities(candidate.resultingBoard, nextPiece);
        return nextOpportunities.status === "available" ? nextOpportunities.candidates.length : 0;
      });
      const minimumIndex = continuationCounts.indexOf(Math.min(...continuationCounts));
      const maximumIndex = continuationCounts.indexOf(Math.max(...continuationCounts));
      const evidenceFor = (index: number) => ({
        x: opportunities.candidates[index].landing.x,
        y: opportunities.candidates[index].landing.y,
        orientation: opportunities.candidates[index].landing.orientation,
        landingCount: continuationCounts[index],
        linesCleared: opportunities.candidates[index].linesCleared,
        resultingBoard: Array.from(opportunities.candidates[index].resultingBoard),
      });
      continuation = {
        nextPiece,
        observedPlacementCount: observedIndex >= 0 ? continuationCounts[observedIndex] : null,
        minimumCount: continuationCounts[minimumIndex],
        maximumCount: continuationCounts[maximumIndex],
        observedPlacement: observedIndex >= 0 ? evidenceFor(observedIndex) : null,
        minimumAlternative: evidenceFor(minimumIndex),
        maximumAlternative: evidenceFor(maximumIndex),
      };
    }

    return {
      tick: observation.tick,
      lockedPiece,
      status: observedIndex >= 0 ? "matched" : "not-in-untimed-set",
      candidateCount: opportunities.candidates.length,
      continuation,
      method: opportunities.method,
    };
  });
}
