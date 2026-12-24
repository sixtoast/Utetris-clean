import type { ReplayStackingObservation } from "../../../packages/sim-core/src/replay-stacking.ts";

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
    label = "HOLES INCREASED";
    headline = holes + " more buried hole" + (holes === 1 ? "" : "s");
    explanation =
      "The measured hole count increased by " + holes +
      " after this lock. Review the board and upcoming queue; this is a factual cue, not a mistake verdict.";
  } else if (holes !== null && holes < 0) {
    label = "HOLES REDUCED";
    headline = Math.abs(holes) + " fewer buried holes";
    explanation =
      "The measured hole count decreased by " + Math.abs(holes) +
      " after this lock. Check whether the resulting surface still gives the next pieces useful access.";
  } else if (height !== null && height > 0) {
    label = "STACK HEIGHT ROSE";
    headline = "Highest column +" + height;
    explanation =
      "The highest column increased by " + height +
      " cell" + (height === 1 ? "" : "s") +
      ". Inspect how the next pieces fit this surface; height alone does not determine placement quality.";
  }

  return {
    label,
    headline,
    explanation,
    holesText: holes === null ? "Not comparable" : holes > 0 ? "+" + holes : String(holes),
    heightText: height === null ? "Not comparable" : height > 0 ? "+" + height : String(height),
  };
}

/** Bound the number of review controls while spreading them across the full run. */
export function sampleReplayMoveReview(
  observations: readonly ReplayMoveReviewSource[],
  maximum = 200,
): ReplayMoveReview[] {
  if (!Number.isSafeInteger(maximum) || maximum < 1 || maximum > 500) {
    throw new RangeError("Replay review sample size must be an integer from 1 to 500");
  }
  const selected = observations.length <= maximum
    ? observations
    : maximum === 1
      ? [observations[Math.floor((observations.length - 1) / 2)]]
      : Array.from({ length: maximum }, (_, index) =>
          observations[Math.round(index * (observations.length - 1) / (maximum - 1))],
        );

  return selected.flatMap((observation) => observation
    ? [{
        ...observation,
        moveNumber: observations.indexOf(observation) + 1,
        insight: describeReplayPlacement(observation),
      }]
    : []);
}


export type ReplayKeyMomentKind = "line-clear" | "hole-change" | "height-change";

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
): ReplayKeyMoment[] {
  const moments: ReplayKeyMoment[] = [];
  observations.forEach((observation, index) => {
    if (observation.linesCleared > 0) {
      moments.push({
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
      moments.push({
        tick: observation.tick,
        moveNumber: observation.moveNumber ?? index + 1,
        kind: "hole-change",
        label: increased ? "HOLES INCREASED" : "HOLES REDUCED",
        detail: amount + " " + (increased ? "more" : "fewer") +
          " buried hole" + (amount === 1 ? "" : "s") + " after this lock.",
      });
      return;
    }

    if (observation.maxHeightDelta !== 0) {
      const increased = observation.maxHeightDelta > 0;
      const amount = Math.abs(observation.maxHeightDelta);
      moments.push({
        tick: observation.tick,
        moveNumber: observation.moveNumber ?? index + 1,
        kind: "height-change",
        label: increased ? "STACK HEIGHT ROSE" : "STACK HEIGHT FELL",
        detail: "The tallest column " + (increased ? "rose" : "fell") +
          " by " + amount + " cell" + (amount === 1 ? "" : "s") + ".",
      });
    }
  });
  return moments;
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
