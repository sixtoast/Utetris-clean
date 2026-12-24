export type SprintFoundationsBaseline = {
  elapsedTicks: number;
  piecesLocked: number;
  recordedAt: number;
};

export type SprintFoundationsProgress = {
  baseline: SprintFoundationsBaseline | null;
  completedAttempts: number;
};

export type VerifiedSprintOutcome = {
  status: "complete" | "failed";
  elapsedTicks: number;
  linesCleared: number;
  piecesLocked: number;
};

export type SprintFoundationsComparison = "baseline" | "faster" | "slower" | "matched" | "not-a-clear";

export type SprintFoundationsRecord = {
  progress: SprintFoundationsProgress;
  comparison: SprintFoundationsComparison;
  differenceTicks: number | null;
};

export const DEFAULT_SPRINT_FOUNDATIONS_PROGRESS: Readonly<SprintFoundationsProgress> = {
  baseline: null,
  completedAttempts: 0,
};

const MAX_COUNTER = 1_000_000_000;

function safeCounter(value: unknown): number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0
    ? Math.min(value, MAX_COUNTER)
    : 0;
}

function safeTimestamp(value: unknown): number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0 ? value : 0;
}

function parseBaseline(value: unknown): SprintFoundationsBaseline | null {
  if (typeof value !== "object" || value === null) return null;
  const record = value as Record<string, unknown>;
  const elapsedTicks = safeCounter(record.elapsedTicks);
  const piecesLocked = safeCounter(record.piecesLocked);
  const recordedAt = safeTimestamp(record.recordedAt);
  if (elapsedTicks < 1 || piecesLocked < 1 || recordedAt < 1) return null;
  return { elapsedTicks, piecesLocked, recordedAt };
}

export function parseSprintFoundationsProgress(raw: string | null): SprintFoundationsProgress {
  if (!raw) return { ...DEFAULT_SPRINT_FOUNDATIONS_PROGRESS };
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return { ...DEFAULT_SPRINT_FOUNDATIONS_PROGRESS };
    const record = parsed as Record<string, unknown>;
    const baseline = parseBaseline(record.baseline);
    const completedAttempts = safeCounter(record.completedAttempts);
    return {
      baseline,
      completedAttempts: baseline ? Math.max(1, completedAttempts) : 0,
    };
  } catch {
    return { ...DEFAULT_SPRINT_FOUNDATIONS_PROGRESS };
  }
}

export function serializeSprintFoundationsProgress(progress: SprintFoundationsProgress): string {
  return JSON.stringify({
    baseline: progress.baseline ? parseBaseline(progress.baseline) : null,
    completedAttempts: progress.baseline ? Math.max(1, safeCounter(progress.completedAttempts)) : 0,
  });
}

/**
 * Records only a completed 40-line outcome supplied after deterministic replay verification.
 * Failed/partial runs never establish or replace the baseline.
 */
export function recordVerifiedSprint(
  progress: SprintFoundationsProgress,
  outcome: VerifiedSprintOutcome,
  recordedAt: number,
): SprintFoundationsRecord {
  if (
    outcome.status !== "complete" ||
    outcome.linesCleared !== 40 ||
    !Number.isSafeInteger(outcome.elapsedTicks) || outcome.elapsedTicks < 1 ||
    !Number.isSafeInteger(outcome.piecesLocked) || outcome.piecesLocked < 1 ||
    !Number.isSafeInteger(recordedAt) || recordedAt < 1
  ) {
    return { progress, comparison: "not-a-clear", differenceTicks: null };
  }

  if (!progress.baseline) {
    return {
      progress: {
        baseline: {
          elapsedTicks: outcome.elapsedTicks,
          piecesLocked: outcome.piecesLocked,
          recordedAt,
        },
        completedAttempts: 1,
      },
      comparison: "baseline",
      differenceTicks: null,
    };
  }

  const differenceTicks = progress.baseline.elapsedTicks - outcome.elapsedTicks;
  return {
    progress: {
      ...progress,
      completedAttempts: Math.min(progress.completedAttempts + 1, MAX_COUNTER),
    },
    comparison: differenceTicks > 0 ? "faster" : differenceTicks < 0 ? "slower" : "matched",
    differenceTicks,
  };
}
