export type DownstackPracticeOutcome = "passed" | "failed" | "abandoned" | "unverified";

export type DownstackPracticeAttempt = {
  scenarioKey: string;
  outcome: DownstackPracticeOutcome;
  elapsedTicks: number;
  piecesLocked: number;
  garbageRowsCleared: number;
  finishedAt: number;
};

export type DownstackPracticeProgress = {
  attempts: DownstackPracticeAttempt[];
};

export type DownstackPracticeSummary = {
  totalAttempts: number;
  completedAttempts: number;
  passes: number;
  failures: number;
  abandoned: number;
  unverified: number;
  recentCompleted: number;
  recentPasses: number;
  recentFailures: number;
  recommendation: "insufficient-evidence" | "repeat-position" | "no-repeat-suggested";
};

export const DEFAULT_DOWNSTACK_PRACTICE_PROGRESS: Readonly<DownstackPracticeProgress> = {
  attempts: [],
};

export const DOWNSTACK_REPEAT_SAMPLE_SIZE = 3;
export const DOWNSTACK_REPEAT_FAILURE_THRESHOLD = 2;
const MAX_ATTEMPTS = 40;
const MAX_SCENARIO_KEY_LENGTH = 16_384;
const MAX_COUNTER = 1_000_000;
const MAX_TIMESTAMP = 8_640_000_000_000_000;

function safeInteger(value: unknown, maximum: number): number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0
    ? Math.min(value, maximum)
    : 0;
}

function parseAttempt(value: unknown): DownstackPracticeAttempt | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return null;
  const item = value as Record<string, unknown>;
  if (
    typeof item.scenarioKey !== "string" ||
    item.scenarioKey.length === 0 ||
    item.scenarioKey.length > MAX_SCENARIO_KEY_LENGTH ||
    (item.outcome !== "passed" && item.outcome !== "failed" &&
      item.outcome !== "abandoned" && item.outcome !== "unverified")
  ) return null;
  return {
    scenarioKey: item.scenarioKey,
    outcome: item.outcome,
    elapsedTicks: safeInteger(item.elapsedTicks, MAX_COUNTER),
    piecesLocked: safeInteger(item.piecesLocked, MAX_COUNTER),
    garbageRowsCleared: safeInteger(item.garbageRowsCleared, MAX_COUNTER),
    finishedAt: safeInteger(item.finishedAt, MAX_TIMESTAMP),
  };
}

/** Read bounded, non-sensitive local history for exact replay-derived positions. */
export function parseDownstackPracticeProgress(raw: string | null): DownstackPracticeProgress {
  if (!raw) return { attempts: [] };
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return { attempts: [] };
    const attempts = (parsed as Record<string, unknown>).attempts;
    if (!Array.isArray(attempts)) return { attempts: [] };
    return {
      attempts: attempts.map(parseAttempt)
        .filter((attempt): attempt is DownstackPracticeAttempt => attempt !== null)
        .slice(0, MAX_ATTEMPTS),
    };
  } catch {
    return { attempts: [] };
  }
}

export function recordDownstackPracticeAttempt(
  progress: DownstackPracticeProgress,
  attempt: DownstackPracticeAttempt,
): DownstackPracticeProgress {
  const parsed = parseAttempt(attempt);
  if (!parsed) return progress;
  return {
    attempts: [
      parsed,
      ...progress.attempts.map(parseAttempt)
        .filter((item): item is DownstackPracticeAttempt => item !== null),
    ].slice(0, MAX_ATTEMPTS),
  };
}

export function serializeDownstackPracticeProgress(progress: DownstackPracticeProgress): string {
  return JSON.stringify({
    attempts: progress.attempts.map(parseAttempt)
      .filter((attempt): attempt is DownstackPracticeAttempt => attempt !== null)
      .slice(0, MAX_ATTEMPTS),
  });
}

/**
 * Compare only the same exact replay-derived board, garbage provenance, active
 * piece, queue, ruleset/build and placement window. Abandoned/unverified attempts
 * are visible but never enter the three-attempt repeat prompt.
 */
export function summariseDownstackPracticeAttempts(
  progress: DownstackPracticeProgress,
  scenarioKey: string,
): DownstackPracticeSummary {
  const comparable = progress.attempts.filter((attempt) => attempt.scenarioKey === scenarioKey);
  const completed = comparable.filter((attempt) => attempt.outcome === "passed" || attempt.outcome === "failed");
  const recent = completed.slice(0, DOWNSTACK_REPEAT_SAMPLE_SIZE);
  const recentPasses = recent.filter((attempt) => attempt.outcome === "passed").length;
  const recentFailures = recent.length - recentPasses;
  return {
    totalAttempts: comparable.length,
    completedAttempts: completed.length,
    passes: completed.filter((attempt) => attempt.outcome === "passed").length,
    failures: completed.filter((attempt) => attempt.outcome === "failed").length,
    abandoned: comparable.filter((attempt) => attempt.outcome === "abandoned").length,
    unverified: comparable.filter((attempt) => attempt.outcome === "unverified").length,
    recentCompleted: recent.length,
    recentPasses,
    recentFailures,
    recommendation: recent.length < DOWNSTACK_REPEAT_SAMPLE_SIZE
      ? "insufficient-evidence"
      : recentFailures >= DOWNSTACK_REPEAT_FAILURE_THRESHOLD
        ? "repeat-position"
        : "no-repeat-suggested",
  };
}
