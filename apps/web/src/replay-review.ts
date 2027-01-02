import type { ReplayStackingObservation } from "../../../packages/sim-core/src/replay-stacking.ts";
import type { Piece } from "../../../packages/sim-core/src/randomiser.ts";
import type { DownstackRouteStep, ReplayDownstackOpportunity } from "../../../packages/sim-core/src/replay-downstack.ts";

export type ReplayMoveReviewSource = Pick<
  ReplayStackingObservation,
  | "tick"
  | "linesCleared"
  | "lockedPiece"
  | "holesDelta"
  | "maxHeightDelta"
  | "aggregateHeightDelta"
  | "bumpinessDelta"
  | "geometryComparable"
>;

export type ReplayMoveInsight = {
  label: string;
  headline: string;
  explanation: string;
  holesText: string;
  heightText: string;
};

export type ReplayMoveReview = ReplayMoveReviewSource & {
  moveNumber: number;
  insight: ReplayMoveInsight;
};

/**
 * Translate replay-measured placement facts into concise coaching language.
 * This intentionally avoids move grades or claims of strategic optimality.
 */
export function describeReplayPlacement(
  observation: ReplayMoveReviewSource,
): ReplayMoveInsight {
  if (observation.linesCleared > 0) {
    return {
      label: "LINE CLEAR",
      headline: observation.linesCleared + " line" + (observation.linesCleared === 1 ? "" : "s") + " cleared",
      explanation:
        "This placement cleared " + observation.linesCleared +
        " line" + (observation.linesCleared === 1 ? "" : "s") +
        ". Row compaction changes the board geometry, so hole and height changes are not attributed to this lock.",
      holesText: "Not compared after row compaction",
      heightText: "Not compared after row compaction",
    };
  }

  const holes = observation.geometryComparable ? observation.holesDelta : null;
  const height = observation.geometryComparable ? observation.maxHeightDelta : null;
  let label = "NO LINE CLEAR";
  let headline = "No line cleared";
  let explanation =
    "This lock did not clear a line. Inspect the resulting surface and the next pieces before deciding what the placement achieved.";

  if (holes !== null && holes > 0) {
    label = "MORE TRAPPED GAPS";
    headline = holes + " more gap" + (holes === 1 ? "" : "s") + " trapped under blocks";
    explanation =
      "After this piece locked, the board had " + holes +
      " more empty space trapped below blocks. That can make future clears harder, but it is not automatically a mistake. Check the next pieces and the board shape.";
  } else if (holes !== null && holes < 0) {
    label = "FEWER TRAPPED GAPS";
    headline = Math.abs(holes) + " fewer trapped gap" + (Math.abs(holes) === 1 ? "" : "s");
    explanation =
      "This placement reduced the number of empty spaces trapped below blocks by " + Math.abs(holes) +
      ". Check that the next pieces can still reach the openings you need.";
  } else if (height !== null && height > 0) {
    label = "STACK GOT TALLER";
    headline = "Tallest column rose " + height + " cell" + (height === 1 ? "" : "s");
    explanation =
      "The tallest part of the stack rose by " + height +
      " cell" + (height === 1 ? "" : "s") +
      ". Check whether the next pieces can fit the surface without trapping more gaps.";
  }

  return {
    label,
    headline,
    explanation,
    holesText: holes === null ? "Not comparable" : holes > 0 ? "+" + holes : String(holes),
    heightText: height === null ? "Not comparable" : height > 0 ? "+" + height : String(height),
  };
}


export type DownstackRecoveryRouteSummary = {
  pieces: readonly Piece[];
  placementsToFirstGarbageClear: number;
  peakMaxHeightIncrease: number;
  finalMaxHeightDelta: number;
  coveredOpening?: {
    holeColumn: number;
    coverBlocks: number;
    coverRemovedAtPlacement: number;
    garbageRowClearedAtPlacement: number;
  };
  subsequentGarbageClear?: {
    holeColumn: number;
    placement: number;
  };
};

export type DownstackRecoveryRouteInsight = {
  title: string;
  explanation: string;
  nextStep: string;
};

/**
 * Explain a recovery route from measured board-height changes.
 * A temporary upstack is described only when the measured peak exceeds
 * the final height relative to the starting board.
 */
export function describeDownstackRecoveryRoute(
  summary: DownstackRecoveryRouteSummary,
): DownstackRecoveryRouteInsight {
  const route = summary.pieces.join(" → ");
  const finalHeight = summary.finalMaxHeightDelta < 0
    ? "ends " + Math.abs(summary.finalMaxHeightDelta) + " cell(s) lower than it started"
    : summary.finalMaxHeightDelta > 0
      ? "ends " + summary.finalMaxHeightDelta + " cell(s) higher than it started"
      : "returns to its starting height";

  if (summary.coveredOpening) {
    const opening = summary.coveredOpening;
    const followUp = summary.subsequentGarbageClear &&
      summary.subsequentGarbageClear.holeColumn !== opening.holeColumn &&
      summary.subsequentGarbageClear.placement > opening.garbageRowClearedAtPlacement
      ? summary.subsequentGarbageClear
      : undefined;
    return {
      title: followUp
        ? "Clear the cover, then switch to another garbage opening"
        : "Clear the cover to reach its original garbage opening",
      explanation:
        "The original garbage hole in column " + (opening.holeColumn + 1) +
        " had " + opening.coverBlocks + " player-built block(s) above it. Placement " +
        opening.coverRemovedAtPlacement + " clears the row containing that cover; placement " +
        opening.garbageRowClearedAtPlacement + " then clears that original garbage row." +
        (followUp
          ? " The route then reaches a different original hole in column " +
            (followUp.holeColumn + 1) + " and clears it on placement " + followUp.placement + "."
          : "") +
        " This is a measured route example, not proof that it is the safest or best option.",
      nextStep: followUp
        ? "Watch the first clear: it removes your own cover, not the garbage. The next placement can then reach the exposed hole. Follow the later board changes to see how the route reaches a different opening."
        : "Watch the first clear: it removes your own cover, not the garbage. The next placement can then reach the exposed hole. Do not assume the route switches to another original hole unless the later board evidence shows it.",
    };
  }

  if (
    summary.peakMaxHeightIncrease > summary.finalMaxHeightDelta &&
    summary.peakMaxHeightIncrease > 0 &&
    summary.placementsToFirstGarbageClear > 1
  ) {
    return {
      title: "A temporary upstack creates this recovery route",
      explanation:
        "This " + summary.pieces.length + "-piece route (" + route +
        ") temporarily raises the tallest stack by up to " + summary.peakMaxHeightIncrease +
        " cell(s), then clears original garbage after " + summary.placementsToFirstGarbageClear +
        " placements. By the end, it " + finalHeight +
        ". This is a measured route example, not proof that it is the safest or best option.",
      nextStep:
        "Compare the intermediate boards with the final clear. The setup pieces build above the garbage; the later placement must actually remove the row. A temporary upstack is only useful when the follow-up works.",
    };
  }

  return {
    title: "A multi-piece recovery route exists",
    explanation:
      "A bounded search found a reproducible " + summary.pieces.length +
      "-piece route (" + route + ") that clears original garbage after " +
      summary.placementsToFirstGarbageClear + " placements. This is an example, not a fastest, safest or best-move claim.",
    nextStep:
      "Follow the displayed boards in order and check what each piece changes before the eventual garbage clear.",
  };
}

export type DownstackRouteStageSummary = {
  piece: Piece;
  linesCleared: number;
  garbageRowsCleared: number;
  remainingGarbageRows: number;
};

/** Explain what one displayed route stage actually clears. */
export function describeDownstackRouteStage(
  summary: DownstackRouteStageSummary,
): string {
  const rows = summary.remainingGarbageRows + " original garbage row" +
    (summary.remainingGarbageRows === 1 ? " remains" : "s remain");
  if (summary.garbageRowsCleared > 0) {
    return "The " + summary.piece + " clears " + summary.garbageRowsCleared +
      " original garbage row" + (summary.garbageRowsCleared === 1 ? "" : "s") +
      " across " + summary.linesCleared + " line" +
      (summary.linesCleared === 1 ? "" : "s") + ". " + rows + ".";
  }
  if (summary.linesCleared > 0) {
    return "The " + summary.piece + " clears " + summary.linesCleared +
      " line" + (summary.linesCleared === 1 ? "" : "s") +
      ", but none of the original garbage rows. " + rows + ".";
  }
  return "The " + summary.piece + " locks without clearing a line. " + rows + ".";
}

/** Bound the number of review controls while spreading them across the full run. */
export function sampleReplayMoveReview(
  observations: readonly ReplayMoveReviewSource[],
  maximum = 200,
  requiredTicks: readonly number[] = [],
): ReplayMoveReview[] {
  if (!Number.isSafeInteger(maximum) || maximum < 1 || maximum > 500) {
    throw new RangeError("Replay review sample size must be an integer from 1 to 500");
  }
  let selectedIndices: number[];
  if (observations.length <= maximum) {
    selectedIndices = Array.from({ length: observations.length }, (_, index) => index);
  } else {
    const required = [...new Set(requiredTicks)]
      .map(tick => observations.findIndex(observation => observation.tick === tick))
      .filter(index => index >= 0)
      .slice(0, maximum);
    const selected = new Set(required);
    const remaining = Array.from({ length: observations.length }, (_, index) => index)
      .filter(index => !selected.has(index));
    const slots = maximum - selected.size;
    const sampledRemaining = slots >= remaining.length
      ? remaining
      : slots === 1
        ? [remaining[Math.floor((remaining.length - 1) / 2)]]
        : Array.from({ length: slots }, (_, index) =>
            remaining[Math.round(index * (remaining.length - 1) / (slots - 1))],
          );
    for (const index of sampledRemaining) selected.add(index);
    selectedIndices = [...selected].sort((a, b) => a - b);
  }

  return selectedIndices.flatMap(index => {
    const observation = observations[index];
    return observation
      ? [{
          ...observation,
          moveNumber: index + 1,
          insight: describeReplayPlacement(observation),
        }]
      : [];
  });
}


export type ReplayKeyMomentKind =
  | "line-clear"
  | "hole-change"
  | "height-change"
  | "direct-garbage-clear"
  | "two-piece-setup"
  | "three-piece-recovery"
  | "multi-piece-recovery"
  | "garbage-opening-blocked"
  | "garbage-opening-narrowed";

export type ReplayDownstackKeyMomentEvidence = {
  tick: number;
  nextPiece: {
    piece: Piece;
    placementsClearingGarbage: number;
    example: { garbageRowsCleared: number } | null;
  } | null;
  twoPieceSetup: {
    firstPiece: Piece;
    secondPiece: Piece;
    setupRoutes: number;
    example: { garbageRowsClearedBySecond: number } | null;
  } | null;
  threePieceRecovery: {
    firstPiece: Piece;
    secondPiece: Piece;
    thirdPiece: Piece;
    example: { garbageRowsClearedByThird: number } | null;
  } | null;
  multiPieceRoute?: {
    status: "found" | "not-found-within-search";
    pieces: readonly Piece[];
    route: readonly { piece: Piece }[] | null;
    nodesExpanded: number;
    candidatesExamined: number;
    searchComplete: boolean;
  } | null;
  openingChanges: readonly {
    blockedColumns: readonly number[];
    remainingColumns: readonly number[];
  }[];
};

export type ReplayKeyMoment = {
  tick: number;
  moveNumber: number;
  kind: ReplayKeyMomentKind;
  label: string;
  detail: string;
};

/**
 * Identify replay moments using only explicit, measured placement outcomes.
 * No arbitrary quality thresholds or move grades are applied.
 */
export function identifyReplayKeyMoments(
  observations: readonly (ReplayMoveReviewSource & { moveNumber?: number })[],
  downstackEvidence: readonly ReplayDownstackKeyMomentEvidence[] = [],
): ReplayKeyMoment[] {
  const momentsByTick = new Map<number, ReplayKeyMoment>();
  observations.forEach((observation, index) => {
    if (observation.linesCleared > 0) {
      momentsByTick.set(observation.tick, {
        tick: observation.tick,
        moveNumber: observation.moveNumber ?? index + 1,
        kind: "line-clear",
        label: observation.linesCleared + "-LINE CLEAR",
        detail: "This placement cleared " + observation.linesCleared +
          " line" + (observation.linesCleared === 1 ? "" : "s") + ".",
      });
      return;
    }

    if (!observation.geometryComparable) return;
    if (observation.holesDelta !== 0) {
      const increased = observation.holesDelta > 0;
      const amount = Math.abs(observation.holesDelta);
      momentsByTick.set(observation.tick, {
        tick: observation.tick,
        moveNumber: observation.moveNumber ?? index + 1,
        kind: "hole-change",
        label: increased ? "MORE TRAPPED GAPS" : "FEWER TRAPPED GAPS",
        detail: "After this lock, the board had " + amount + " " +
          (increased ? "more" : "fewer") + " empty space" + (amount === 1 ? "" : "s") +
          " trapped below blocks.",
      });
      return;
    }

    if (observation.maxHeightDelta !== 0) {
      const increased = observation.maxHeightDelta > 0;
      const amount = Math.abs(observation.maxHeightDelta);
      momentsByTick.set(observation.tick, {
        tick: observation.tick,
        moveNumber: observation.moveNumber ?? index + 1,
        kind: "height-change",
        label: increased ? "STACK GOT TALLER" : "STACK GOT LOWER",
        detail: "The tallest part of the stack " + (increased ? "rose" : "fell") +
          " by " + amount + " cell" + (amount === 1 ? "" : "s") + ".",
      });
    }
  });

  const moveNumbers = new Map(observations.map((observation, index) => [
    observation.tick,
    observation.moveNumber ?? index + 1,
  ]));
  for (const evidence of downstackEvidence) {
    const moveNumber = moveNumbers.get(evidence.tick);
    if (moveNumber === undefined) continue;
    let moment: ReplayKeyMoment | null = null;

    if (evidence.nextPiece?.example && evidence.nextPiece.placementsClearingGarbage > 0) {
      moment = {
        tick: evidence.tick,
        moveNumber,
        kind: "direct-garbage-clear",
        label: "DIRECT GARBAGE CLEAR",
        detail: "The next " + evidence.nextPiece.piece + " has " +
          evidence.nextPiece.placementsClearingGarbage + " possible placements that clear original garbage. " +
          "One reproducible example clears " + evidence.nextPiece.example.garbageRowsCleared + " row(s).",
      };
    } else if (evidence.twoPieceSetup?.example && evidence.twoPieceSetup.setupRoutes > 0) {
      moment = {
        tick: evidence.tick,
        moveNumber,
        kind: "two-piece-setup",
        label: "TWO-PIECE SETUP",
        detail: "A bounded search found " + evidence.twoPieceSetup.setupRoutes +
          " " + evidence.twoPieceSetup.firstPiece + " → " + evidence.twoPieceSetup.secondPiece +
          " setup route(s). The recorded example clears " +
          evidence.twoPieceSetup.example.garbageRowsClearedBySecond +
          " original-garbage row(s) with the second piece.",
      };
    } else if (evidence.threePieceRecovery?.example) {
      moment = {
        tick: evidence.tick,
        moveNumber,
        kind: "three-piece-recovery",
        label: "THREE-PIECE RECOVERY",
        detail: "A bounded search found a " + evidence.threePieceRecovery.firstPiece + " → " +
          evidence.threePieceRecovery.secondPiece + " → " + evidence.threePieceRecovery.thirdPiece +
          " recovery witness. The example clears " +
          evidence.threePieceRecovery.example.garbageRowsClearedByThird +
          " original-garbage row(s) with the third piece.",
      };
    } else if (
      evidence.multiPieceRoute?.status === "found" &&
      evidence.multiPieceRoute.route &&
      evidence.multiPieceRoute.route.length >= 2
    ) {
      const routeLength = evidence.multiPieceRoute.route.length;
      moment = {
        tick: evidence.tick,
        moveNumber,
        kind: "multi-piece-recovery",
        label: routeLength + "-PIECE RECOVERY ROUTE",
        detail: "A bounded search found a reproducible " +
          evidence.multiPieceRoute.pieces.slice(0, routeLength).join(" → ") +
          " route that clears original garbage after " + routeLength + " placements. It examined " +
          evidence.multiPieceRoute.nodesExpanded + " board states and " +
          evidence.multiPieceRoute.candidatesExamined + " landing candidates. " +
          (evidence.multiPieceRoute.searchComplete
            ? "The retained deduplicated search completed within its limits; this is still not a timed or optimal recommendation."
            : "The search hit candidate-sampling, node-budget or route-count limits; this is a witness, not proof that this is the only or best route."),
      };
    } else {
      const changedOpenings = evidence.openingChanges.filter(change => change.blockedColumns.length > 0);
      if (changedOpenings.length > 0) {
        const fullyBlocked = changedOpenings.filter(change => change.remainingColumns.length === 0).length;
        moment = {
          tick: evidence.tick,
          moveNumber,
          kind: fullyBlocked > 0 ? "garbage-opening-blocked" : "garbage-opening-narrowed",
          label: fullyBlocked > 0 ? "GARBAGE OPENING BLOCKED" : "GARBAGE OPENING NARROWED",
          detail: "This lock filled previously empty cells in " + changedOpenings.length +
            " surviving original-garbage opening(s) at column(s) " +
            [...new Set(changedOpenings.flatMap(change => change.blockedColumns))]
              .sort((left, right) => left - right)
              .map(column => column + 1).join(", ") + "; " + fullyBlocked +
            " now have no empty cells. Covering a route can leave extra upstack to clear before reaching the garbage. The bounded search found no immediate or setup witness here.",
        };
      }
    }

    if (moment) momentsByTick.set(evidence.tick, moment);
  }

  return [...momentsByTick.values()].sort((left, right) => left.tick - right.tick);
}

/** Return the closest key moment strictly before or at/after the current replay cursor. */
export function findAdjacentReplayKeyMoment(
  moments: readonly ReplayKeyMoment[],
  processedTicks: number,
  direction: "previous" | "next",
): ReplayKeyMoment | null {
  if (direction === "next") {
    return moments.find(moment => moment.tick >= processedTicks) ?? null;
  }
  for (let index = moments.length - 1; index >= 0; index -= 1) {
    const moment = moments[index];
    if (moment && moment.tick < processedTicks - 1) return moment;
  }
  return null;
}


/**
 * Build the player-facing review from every confirmed placement in the replay.
 * The UI list is scrollable, so no move is silently omitted from long runs.
 */
export function buildReplayRunReview(
  observations: readonly ReplayMoveReviewSource[],
  downstackEvidence: readonly ReplayDownstackKeyMomentEvidence[] = [],
): { placements: ReplayMoveReview[]; keyMoments: ReplayKeyMoment[] } {
  const placements = observations.map((observation, index) => ({
    ...observation,
    moveNumber: index + 1,
    insight: describeReplayPlacement(observation),
  }));
  return {
    placements,
    keyMoments: identifyReplayKeyMoments(
      observations.map((observation, index) => ({ ...observation, moveNumber: index + 1 })),
      downstackEvidence,
    ),
  };
}


/** Map a replay simulation tick to its one-based confirmed-placement number. */
export function findReplayMoveNumber(
  placements: readonly Pick<ReplayMoveReview, "tick" | "moveNumber">[],
  tick: number,
): number | null {
  return placements.find(placement => placement.tick === tick)?.moveNumber ?? null;
}


/** Return true only when a complete sampled replay contains every route placement as the immediately following actual lock sequence. */
export function matchesObservedDownstackContinuation(
  route: readonly Pick<DownstackRouteStep, "piece" | "landing">[],
  sourceTick: number,
  observations: readonly Pick<ReplayDownstackOpportunity, "tick" | "lockedPiece">[],
  maximumSampleCount = 32,
): boolean {
  if (!Number.isSafeInteger(sourceTick) || !Number.isSafeInteger(maximumSampleCount) || maximumSampleCount < 1 || observations.length >= maximumSampleCount || route.length === 0) return false;
  const ordered = [...observations].sort((left, right) => left.tick - right.tick);
  const sourceIndex = ordered.findIndex(observation => observation.tick === sourceTick);
  if (sourceIndex < 0 || ordered.length - sourceIndex - 1 < route.length) return false;
  return route.every((step, index) => {
    const actual = ordered[sourceIndex + index + 1]?.lockedPiece;
    return Boolean(actual && actual.type === step.piece && actual.type === step.landing.type && actual.orientation === step.landing.orientation && actual.x === step.landing.x && actual.y === step.landing.y);
  });
}
