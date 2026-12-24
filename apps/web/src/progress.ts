export type LocalRunRecord = {
  status: "complete" | "failed";
  elapsedTicks: number;
  linesCleared: number;
  piecesLocked: number;
  finishedAt: number;
};

export type LocalProgress = {
  runsStarted: number;
  runsCompleted: number;
  totalLinesCleared: number;
  totalPiecesPlaced: number;
  recentRuns: LocalRunRecord[];
};

export type RunOutcome = Pick<LocalRunRecord, "status" | "elapsedTicks" | "linesCleared" | "piecesLocked">;

export const DEFAULT_LOCAL_PROGRESS: Readonly<LocalProgress> = {
  runsStarted: 0,
  runsCompleted: 0,
  totalLinesCleared: 0,
  totalPiecesPlaced: 0,
  recentRuns: [],
};

const MAX_COUNTER = 1_000_000_000;
const MAX_RECENT_RUNS = 10;

function safeCounter(value: unknown): number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0
    ? Math.min(value, MAX_COUNTER)
    : 0;
}

function safeTimestamp(value: unknown): number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0 ? value : 0;
}

function parseRunRecord(value: unknown): LocalRunRecord | null {
  if (typeof value !== "object" || value === null) return null;
  const record = value as Record<string, unknown>;
  if (record.status !== "complete" && record.status !== "failed") return null;
  const elapsedTicks = safeCounter(record.elapsedTicks);
  const linesCleared = safeCounter(record.linesCleared);
  const piecesLocked = safeCounter(record.piecesLocked);
  const finishedAt = safeTimestamp(record.finishedAt);
  if (linesCleared > 43) return null;
  return { status: record.status, elapsedTicks, linesCleared, piecesLocked, finishedAt };
}

export function parseLocalProgress(raw: string | null): LocalProgress {
  if (!raw) return { ...DEFAULT_LOCAL_PROGRESS, recentRuns: [] };
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) {
      return { ...DEFAULT_LOCAL_PROGRESS, recentRuns: [] };
    }
    const record = parsed as Record<string, unknown>;
    const runsStarted = safeCounter(record.runsStarted);
    const runsCompleted = Math.min(safeCounter(record.runsCompleted), runsStarted);
    const recentRuns = Array.isArray(record.recentRuns)
      ? record.recentRuns.map(parseRunRecord).filter((run): run is LocalRunRecord => run !== null).slice(0, MAX_RECENT_RUNS)
      : [];
    return {
      runsStarted,
      runsCompleted,
      totalLinesCleared: safeCounter(record.totalLinesCleared),
      totalPiecesPlaced: safeCounter(record.totalPiecesPlaced),
      recentRuns,
    };
  } catch {
    return { ...DEFAULT_LOCAL_PROGRESS, recentRuns: [] };
  }
}

export function startLocalRun(progress: LocalProgress): LocalProgress {
  return {
    ...progress,
    runsStarted: Math.min(progress.runsStarted + 1, MAX_COUNTER),
  };
}

export function recordLocalRun(
  progress: LocalProgress,
  outcome: RunOutcome,
  finishedAt: number,
): LocalProgress {
  const record: LocalRunRecord = {
    status: outcome.status,
    elapsedTicks: safeCounter(outcome.elapsedTicks),
    linesCleared: Math.min(safeCounter(outcome.linesCleared), 43),
    piecesLocked: safeCounter(outcome.piecesLocked),
    finishedAt: safeTimestamp(finishedAt),
  };
  return {
    ...progress,
    runsCompleted: Math.min(
      progress.runsStarted,
      progress.runsCompleted + (outcome.status === "complete" ? 1 : 0),
    ),
    totalLinesCleared: Math.min(progress.totalLinesCleared + record.linesCleared, MAX_COUNTER),
    totalPiecesPlaced: Math.min(progress.totalPiecesPlaced + record.piecesLocked, MAX_COUNTER),
    recentRuns: [record, ...progress.recentRuns].slice(0, MAX_RECENT_RUNS),
  };
}

export function serializeLocalProgress(progress: LocalProgress): string {
  return JSON.stringify({
    runsStarted: safeCounter(progress.runsStarted),
    runsCompleted: Math.min(safeCounter(progress.runsCompleted), safeCounter(progress.runsStarted)),
    totalLinesCleared: safeCounter(progress.totalLinesCleared),
    totalPiecesPlaced: safeCounter(progress.totalPiecesPlaced),
    recentRuns: progress.recentRuns.map(parseRunRecord).filter((run): run is LocalRunRecord => run !== null).slice(0, MAX_RECENT_RUNS),
  });
}


export type RecentRunSummary = {
  sampleSize: number;
  clears: number;
  failures: number;
  clearRatePercent: number | null;
  averageClearTicks: number | null;
  bestClearTicks: number | null;
};

/** Summarise the supplied recent-run window; completed-run time metrics exclude failed runs. */
export function summariseRecentRuns(runs: readonly LocalRunRecord[]): RecentRunSummary {
  const clears = runs.filter((run) => run.status === "complete");
  const failures = runs.length - clears.length;
  const clearTicks = clears.map((run) => run.elapsedTicks);
  return {
    sampleSize: runs.length,
    clears: clears.length,
    failures,
    clearRatePercent: runs.length > 0 ? (clears.length / runs.length) * 100 : null,
    averageClearTicks: clearTicks.length > 0
      ? Math.round(clearTicks.reduce((total, ticks) => total + ticks, 0) / clearTicks.length)
      : null,
    bestClearTicks: clearTicks.length > 0 ? Math.min(...clearTicks) : null,
  };
}
