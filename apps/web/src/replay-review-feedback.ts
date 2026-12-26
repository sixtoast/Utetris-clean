export type CoachFeedbackAssessment = "accurate" | "unclear" | "misleading" | "unsupported";

export type CoachFeedbackInput = {
  tick: number;
  moveNumber: number;
  label: string;
  headline: string;
  explanation: string;
  assessment: CoachFeedbackAssessment;
  note?: string;
};

export type CoachFeedbackEntry = {
  tick: number;
  moveNumber: number;
  label: string;
  headline: string;
  explanation: string;
  assessment: CoachFeedbackAssessment;
  note: string;
};

export type CoachFeedbackExport = {
  format: "utetris.coach-feedback";
  version: 1;
  generatedAt: string;
  privacy: {
    includesReplayData: false;
    includesGeneratedPlayerIdentifiers: false;
    includesBoardOrQueueState: false;
    notesAreUserSupplied: true;
  };
  reviews: CoachFeedbackEntry[];
};

const ASSESSMENTS = new Set<CoachFeedbackAssessment>([
  "accurate",
  "unclear",
  "misleading",
  "unsupported",
]);

function boundedText(value: string, maximum: number, field: string): string {
  if (typeof value !== "string") throw new TypeError(field + " must be text");
  const trimmed = value.trim();
  if (trimmed.length > maximum) throw new RangeError(field + " exceeds " + maximum + " characters");
  return trimmed;
}

/** Construct a review record from an explicit allow-list of fields. */
export function createCoachFeedbackEntry(input: CoachFeedbackInput): CoachFeedbackEntry {
  if (!Number.isSafeInteger(input.tick) || input.tick < 0) {
    throw new RangeError("Feedback tick must be a non-negative safe integer");
  }
  if (!Number.isSafeInteger(input.moveNumber) || input.moveNumber < 1) {
    throw new RangeError("Feedback move number must be a positive safe integer");
  }
  if (!ASSESSMENTS.has(input.assessment)) throw new TypeError("Unknown coaching assessment");

  return {
    tick: input.tick,
    moveNumber: input.moveNumber,
    label: boundedText(input.label, 40, "Label"),
    headline: boundedText(input.headline, 120, "Headline"),
    explanation: boundedText(input.explanation, 600, "Explanation"),
    assessment: input.assessment,
    note: boundedText(input.note ?? "", 500, "Note"),
  };
}

/**
 * Build a privacy-limited export. It deliberately excludes replay payloads,
 * board/queue states, seeds, player/profile identifiers and arbitrary input keys.
 */
export function createCoachFeedbackExport(
  entries: readonly CoachFeedbackInput[],
  generatedAt = new Date().toISOString(),
): CoachFeedbackExport {
  if (entries.length > 200) throw new RangeError("A feedback export can contain at most 200 reviews");
  const timestamp = new Date(generatedAt);
  if (!Number.isFinite(timestamp.getTime())) throw new RangeError("Feedback export timestamp is invalid");

  const reviews = entries.map(createCoachFeedbackEntry).sort((left, right) =>
    left.moveNumber - right.moveNumber || left.tick - right.tick,
  );
  const ticks = new Set<number>();
  for (const review of reviews) {
    if (ticks.has(review.tick)) throw new RangeError("Feedback contains a duplicate replay tick");
    ticks.add(review.tick);
  }

  return {
    format: "utetris.coach-feedback",
    version: 1,
    generatedAt: timestamp.toISOString(),
    privacy: {
      includesReplayData: false,
      includesGeneratedPlayerIdentifiers: false,
      includesBoardOrQueueState: false,
      notesAreUserSupplied: true,
    },
    reviews,
  };
}

export function serialiseCoachFeedbackExport(
  entries: readonly CoachFeedbackInput[],
  generatedAt?: string,
): string {
  return JSON.stringify(createCoachFeedbackExport(entries, generatedAt), null, 2);
}
