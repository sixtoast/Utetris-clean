export type PracticeExerciseId = "hold-swap" | "rotation-placement" | "downstack";
export type PracticeAttemptOutcome = "passed" | "failed" | "abandoned" | "unverified";
export type PracticeScenarioId = "hold-swap-foundation" | "rotation-placement-foundation" | "replay-downstack" | "legacy-random";

export type PracticeAttempt = {
  exercise: PracticeExerciseId;
  outcome: PracticeAttemptOutcome;
  scenarioId: PracticeScenarioId;
  scenarioVersion: number;
  elapsedTicks: number;
  finishedAt: number;
  /** Present only for a replay-derived downstack position. */
  scenarioKey?: string;
  placementsUsed?: number;
  garbageRowsCleared?: number;
};

export type PracticeProgress = {
  attempts: PracticeAttempt[];
};

const MAX_ATTEMPTS = 20;
const MAX_TICKS = 1_000_000;
const MAX_TIMESTAMP = 8_640_000_000_000_000;
const MAX_SCENARIO_VERSION = 1_000_000;

export const DEFAULT_PRACTICE_PROGRESS: Readonly<PracticeProgress> = {
  attempts: [],
};

function safeInteger(value: unknown, maximum: number): number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0
    ? Math.min(value, maximum)
    : 0;
}

function parseAttempt(value: unknown): PracticeAttempt | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return null;
  const item = value as Record<string, unknown>;
  if (item.outcome !== "passed" && item.outcome !== "failed" && item.outcome !== "abandoned" && item.outcome !== "unverified") return null;

  if (item.exercise === "downstack") {
    if (
      item.scenarioId !== "replay-downstack" ||
      typeof item.scenarioVersion !== "number" ||
      !Number.isSafeInteger(item.scenarioVersion) ||
      item.scenarioVersion < 1 ||
      item.scenarioVersion > MAX_SCENARIO_VERSION ||
      typeof item.scenarioKey !== "string" ||
      item.scenarioKey.length < 1 ||
      item.scenarioKey.length > 4096 ||
      typeof item.placementsUsed !== "number" ||
      !Number.isSafeInteger(item.placementsUsed) ||
      item.placementsUsed < 0 ||
      item.placementsUsed > 3 ||
      typeof item.garbageRowsCleared !== "number" ||
      !Number.isSafeInteger(item.garbageRowsCleared) ||
      item.garbageRowsCleared < 0 ||
      item.garbageRowsCleared > 1000
    ) return null;
    return {
      exercise: "downstack",
      outcome: item.outcome,
      scenarioId: "replay-downstack",
      scenarioVersion: item.scenarioVersion,
      scenarioKey: item.scenarioKey,
      elapsedTicks: safeInteger(item.elapsedTicks, MAX_TICKS),
      finishedAt: safeInteger(item.finishedAt, MAX_TIMESTAMP),
      placementsUsed: item.placementsUsed,
      garbageRowsCleared: item.garbageRowsCleared,
    };
  }

  if (item.exercise !== "hold-swap" && item.exercise !== "rotation-placement") return null;
  const legacy = (item.scenarioId === undefined && item.scenarioVersion === undefined) || (item.scenarioId === "legacy-random" && item.scenarioVersion === 0);
  const expectedScenario = item.exercise === "hold-swap" ? "hold-swap-foundation" : "rotation-placement-foundation";
  const scenarioVersion = item.scenarioVersion;
  if (!legacy && (
    item.scenarioId !== expectedScenario ||
    typeof scenarioVersion !== "number" ||
    !Number.isSafeInteger(scenarioVersion) ||
    scenarioVersion < 1 ||
    scenarioVersion > MAX_SCENARIO_VERSION
  )) return null;
  return {
    exercise: item.exercise,
    outcome: item.outcome,
    scenarioId: legacy ? "legacy-random" : expectedScenario,
    scenarioVersion: legacy ? 0 : scenarioVersion as number,
    elapsedTicks: safeInteger(item.elapsedTicks, MAX_TICKS),
    finishedAt: safeInteger(item.finishedAt, MAX_TIMESTAMP),
  };
}

/** Read bounded, non-sensitive local exercise history. Invalid records are ignored. */
export function parsePracticeProgress(raw: string | null): PracticeProgress {
  if (!raw) return { attempts: [] };
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value !== "object" || value === null || Array.isArray(value)) return { attempts: [] };
    const attempts = (value as Record<string, unknown>).attempts;
    if (!Array.isArray(attempts)) return { attempts: [] };
    return { attempts: attempts.map(parseAttempt).filter((item): item is PracticeAttempt => item !== null).slice(0, MAX_ATTEMPTS) };
  } catch {
    return { attempts: [] };
  }
}

export function recordPracticeAttempt(
  progress: PracticeProgress,
  attempt: PracticeAttempt,
): PracticeProgress {
  const parsed = parseAttempt(attempt);
  if (!parsed) return progress;
  return { attempts: [parsed, ...progress.attempts.map(parseAttempt).filter((item): item is PracticeAttempt => item !== null)].slice(0, MAX_ATTEMPTS) };
}

export function serializePracticeProgress(progress: PracticeProgress): string {
  return JSON.stringify({
    attempts: progress.attempts.map(parseAttempt).filter((item): item is PracticeAttempt => item !== null).slice(0, MAX_ATTEMPTS),
  });
}

export type PracticeExerciseSummary = {
  attempts: number;
  passes: number;
  lastOutcome: PracticeAttemptOutcome | null;
  lastPractisedAt: number | null;
};

/** Counts practice evidence only; deliberately does not calculate a skill rating. */
export function summarisePracticeExercise(
  progress: PracticeProgress,
  exercise: PracticeExerciseId,
): PracticeExerciseSummary {
  const attempts = progress.attempts.filter((attempt) => attempt.exercise === exercise);
  return {
    attempts: attempts.length,
    passes: attempts.filter((attempt) => attempt.outcome === "passed").length,
    lastOutcome: attempts[0]?.outcome ?? null,
    lastPractisedAt: attempts[0]?.finishedAt ?? null,
  };
}


export type ComparablePracticeSummary = {
  /** Passed and failed attempts for one exact scenario version; abandoned attempts are excluded. */
  completedAttempts: number;
  passes: number;
  failures: number;
  abandoned: number;
  unverified: number;
  passRatePercent: number | null;
  averagePassTicks: number | null;
  bestPassTicks: number | null;
  bestPassPlacements?: number | null;
};

/**
 * Summarise repeatability only within the same exercise and scenario version.
 * This is practice evidence, not a calibrated skill rating.
 */
export function summariseComparablePracticeAttempts(
  progress: PracticeProgress,
  exercise: PracticeExerciseId,
  scenarioId: PracticeScenarioId,
  scenarioVersion: number,
  scenarioKey?: string,
): ComparablePracticeSummary {
  const comparable = progress.attempts.filter((attempt) =>
    attempt.exercise === exercise &&
    attempt.scenarioId === scenarioId &&
    attempt.scenarioVersion === scenarioVersion &&
    (exercise === "downstack"
      ? typeof scenarioKey === "string" && attempt.scenarioKey === scenarioKey
      : scenarioKey === undefined || attempt.scenarioKey === scenarioKey)
  );
  const passes = comparable.filter((attempt) => attempt.outcome === "passed");
  const failures = comparable.filter((attempt) => attempt.outcome === "failed");
  const completedAttempts = passes.length + failures.length;
  const passTicks = passes.map((attempt) => attempt.elapsedTicks);
  return {
    completedAttempts,
    passes: passes.length,
    failures: failures.length,
    abandoned: comparable.filter((attempt) => attempt.outcome === "abandoned").length,
    unverified: comparable.filter((attempt) => attempt.outcome === "unverified").length,
    passRatePercent: completedAttempts > 0 ? (passes.length / completedAttempts) * 100 : null,
    averagePassTicks: passTicks.length > 0
      ? Math.round(passTicks.reduce((total, ticks) => total + ticks, 0) / passTicks.length)
      : null,
    bestPassTicks: passTicks.length > 0 ? Math.min(...passTicks) : null,
    ...(exercise === "downstack" ? {
      bestPassPlacements: passes.length > 0
        ? Math.min(...passes.map((attempt) => attempt.placementsUsed ?? 3))
        : null,
    } : {}),
  };
}


export type DownstackPracticeWindowContext = {
  rulesetId: string;
  rulesetVersion: string;
  randomiserVersion: string;
  garbageGeneratorVersion: string;
  garbageRowsTarget: number;
};

type ReplayDownstackIdentity = {
  seedKey: string;
  witnessWindow: 1 | 2 | 3;
  rulesetId: string;
  rulesetVersion: string;
  randomiserVersion: string;
  garbageGeneratorVersion: string;
  garbageRowsTarget: number;
};

const PIECE_IDS = new Set(["I", "O", "T", "S", "Z", "J", "L"]);

/** Parse only complete, versioned replay identities; localStorage is untrusted. */
function parseReplayDownstackIdentity(scenarioKey: string): ReplayDownstackIdentity | null {
  try {
    const value: unknown = JSON.parse(scenarioKey);
    if (typeof value !== "object" || value === null || Array.isArray(value)) return null;
    const identity = value as Record<string, unknown>;
    const seed = identity.seed;
    const board = identity.board;
    const garbageMask = identity.garbageMask;
    const activePiece = identity.activePiece;
    const queue = identity.queue;
    const witnessWindow = identity.maxPlacements;
    const minimumPendingPieces = witnessWindow === 1 || witnessWindow === 2 || witnessWindow === 3 ? witnessWindow - 1 : 0;
    const rulesetId = identity.rulesetId;
    const rulesetVersion = identity.rulesetVersion;
    const randomiserVersion = identity.randomiserVersion;
    const garbageGeneratorVersion = identity.garbageGeneratorVersion;
    const garbageRowsTarget = identity.garbageRowsTarget;
    if (
      identity.version !== 2 ||
      typeof rulesetId !== "string" || rulesetId.length === 0 || rulesetId.length > 128 ||
      typeof rulesetVersion !== "string" || rulesetVersion.length === 0 || rulesetVersion.length > 128 ||
      typeof randomiserVersion !== "string" || randomiserVersion.length === 0 || randomiserVersion.length > 128 ||
      typeof garbageGeneratorVersion !== "string" || garbageGeneratorVersion.length === 0 || garbageGeneratorVersion.length > 128 ||
      typeof garbageRowsTarget !== "number" || !Number.isSafeInteger(garbageRowsTarget) || garbageRowsTarget < 1 || garbageRowsTarget > 1000 ||
      !Array.isArray(seed) || seed.length !== 4 ||
      !seed.every((word) => typeof word === "string" && /^[0-9a-f]{8}$/i.test(word)) ||
      !Array.isArray(board) || board.length !== 400 ||
      !board.every((cell) => typeof cell === "number" && Number.isSafeInteger(cell) && cell >= 0 && cell <= 255) ||
      !Array.isArray(garbageMask) || garbageMask.length !== 400 ||
      !garbageMask.every((cell) => cell === 0 || cell === 1) ||
      typeof activePiece !== "object" || activePiece === null || Array.isArray(activePiece) ||
      !PIECE_IDS.has(String((activePiece as Record<string, unknown>).type)) ||
      !Number.isSafeInteger((activePiece as Record<string, unknown>).orientation) ||
      Number((activePiece as Record<string, unknown>).orientation) < 0 ||
      Number((activePiece as Record<string, unknown>).orientation) > 3 ||
      !Number.isSafeInteger((activePiece as Record<string, unknown>).x) ||
      !Number.isSafeInteger((activePiece as Record<string, unknown>).y) ||
      typeof queue !== "object" || queue === null || Array.isArray(queue) ||
      !Array.isArray((queue as Record<string, unknown>).pending) ||
      ((queue as Record<string, unknown>).pending as unknown[]).length < minimumPendingPieces ||
      ((queue as Record<string, unknown>).pending as unknown[]).length > 64 ||
      !((queue as Record<string, unknown>).pending as unknown[]).every((piece) => typeof piece === "string" && PIECE_IDS.has(piece)) ||
      !Array.isArray((queue as Record<string, unknown>).randomState) ||
      ((queue as Record<string, unknown>).randomState as unknown[]).length !== 4 ||
      !((queue as Record<string, unknown>).randomState as unknown[]).every((word) => typeof word === "string" && /^[0-9a-f]{8}$/i.test(word)) ||
      (identity.heldPiece != null && !PIECE_IDS.has(String(identity.heldPiece))) ||
      (witnessWindow !== 1 && witnessWindow !== 2 && witnessWindow !== 3)
    ) return null;
    return {
      seedKey: seed.join(""),
      witnessWindow,
      rulesetId,
      rulesetVersion,
      randomiserVersion,
      garbageGeneratorVersion,
      garbageRowsTarget,
    };
  } catch {
    return null;
  }
}

export type DownstackWindowSummary = {
  witnessWindow: 1 | 2 | 3;
  attempts: number;
  completedAttempts: number;
  passes: number;
  failures: number;
  abandoned: number;
  unverified: number;
  distinctSeeds: number;
  distinctPositions: number;
  passRatePercent: number | null;
  /** Earliest retained completed outcome for each exact position, excluding retries. */
  positionFirstCompletedAttempts: number;
  positionFirstPasses: number;
  positionFirstFailures: number;
  positionFirstPassRatePercent: number | null;
};

/**
 * Summarise attempts across replay positions only when their task window,
 * ruleset, randomiser and Cheese garbage generator all match. This is sample
 * evidence, not a skill rating; repeat attempts remain visible in the totals.
 */
export function summariseDownstackPracticeWindow(
  progress: PracticeProgress,
  witnessWindow: 1 | 2 | 3,
  context: DownstackPracticeWindowContext,
): DownstackWindowSummary {
  const attempts = progress.attempts.flatMap((attempt) => {
    if (
      attempt.exercise !== "downstack" ||
      attempt.scenarioId !== "replay-downstack" ||
      attempt.scenarioVersion !== 1 ||
      !attempt.scenarioKey
    ) return [];
    const identity = parseReplayDownstackIdentity(attempt.scenarioKey);
    if (
      !identity ||
      identity.witnessWindow !== witnessWindow ||
      identity.rulesetId !== context.rulesetId ||
      identity.rulesetVersion !== context.rulesetVersion ||
      identity.randomiserVersion !== context.randomiserVersion ||
      identity.garbageGeneratorVersion !== context.garbageGeneratorVersion ||
      identity.garbageRowsTarget !== context.garbageRowsTarget
    ) return [];
    return [{ attempt, identity }];
  });
  const completed = attempts.filter(({ attempt }) => attempt.outcome === "passed" || attempt.outcome === "failed");
  const passes = completed.filter(({ attempt }) => attempt.outcome === "passed").length;
  const failures = completed.length - passes;

  // History is stored newest-first and capped. Select the earliest retained
  // completed attempt per exact position so retries cannot dominate this view.
  const earliestCompletedByPosition = new Map<string, { attempt: PracticeAttempt; index: number }>();
  for (let index = 0; index < attempts.length; index += 1) {
    const entry = attempts[index];
    if (!entry) continue;
    const { attempt } = entry;
    if (attempt.outcome !== "passed" && attempt.outcome !== "failed") continue;
    const key = attempt.scenarioKey!;
    const existing = earliestCompletedByPosition.get(key);
    if (
      !existing ||
      attempt.finishedAt < existing.attempt.finishedAt ||
      (attempt.finishedAt === existing.attempt.finishedAt && index > existing.index)
    ) {
      earliestCompletedByPosition.set(key, { attempt, index });
    }
  }
  const positionFirstCompleted = [...earliestCompletedByPosition.values()];
  const positionFirstPasses = positionFirstCompleted.filter(({ attempt }) => attempt.outcome === "passed").length;
  const positionFirstFailures = positionFirstCompleted.length - positionFirstPasses;
  return {
    witnessWindow,
    attempts: attempts.length,
    completedAttempts: completed.length,
    passes,
    failures,
    abandoned: attempts.filter(({ attempt }) => attempt.outcome === "abandoned").length,
    unverified: attempts.filter(({ attempt }) => attempt.outcome === "unverified").length,
    distinctSeeds: new Set(completed.map(({ identity }) => identity.seedKey)).size,
    distinctPositions: new Set(completed.map(({ attempt }) => attempt.scenarioKey)).size,
    passRatePercent: completed.length > 0 ? (passes / completed.length) * 100 : null,
    positionFirstCompletedAttempts: positionFirstCompleted.length,
    positionFirstPasses,
    positionFirstFailures,
    positionFirstPassRatePercent: positionFirstCompleted.length > 0
      ? (positionFirstPasses / positionFirstCompleted.length) * 100
      : null,
  };
}

export type PracticeRepeatRecommendation = {
  status: "insufficient-evidence" | "repeat-exercise" | "no-repeat-suggested";
  completedAttempts: number;
  passes: number;
  failures: number;
};

/** Minimum comparable sample used by the deliberately narrow practice prompt. */
export const PRACTICE_RECOMMENDATION_SAMPLE_SIZE = 3;
export const PRACTICE_RECOMMENDATION_FAILURE_THRESHOLD = 2;

/**
 * Suggest repeating this exact exercise only when at least two of the three
 * most recent comparable completed attempts failed its verified objective.
 * This is a practice prompt, not a skill rating or diagnosis.
 */
export function recommendPracticeRepeat(
  progress: PracticeProgress,
  exercise: PracticeExerciseId,
  scenarioId: PracticeScenarioId,
  scenarioVersion: number,
  scenarioKey?: string,
): PracticeRepeatRecommendation {
  const recent = progress.attempts.filter((attempt) =>
    attempt.exercise === exercise &&
    attempt.scenarioId === scenarioId &&
    attempt.scenarioVersion === scenarioVersion &&
    (exercise === "downstack"
      ? typeof scenarioKey === "string" && attempt.scenarioKey === scenarioKey
      : scenarioKey === undefined || attempt.scenarioKey === scenarioKey) &&
    attempt.outcome !== "abandoned" &&
    attempt.outcome !== "unverified"
  ).slice(0, PRACTICE_RECOMMENDATION_SAMPLE_SIZE);
  const passes = recent.filter((attempt) => attempt.outcome === "passed").length;
  const failures = recent.filter((attempt) => attempt.outcome === "failed").length;
  const status = recent.length < PRACTICE_RECOMMENDATION_SAMPLE_SIZE
    ? "insufficient-evidence"
    : failures >= PRACTICE_RECOMMENDATION_FAILURE_THRESHOLD
      ? "repeat-exercise"
      : "no-repeat-suggested";
  return { status, completedAttempts: recent.length, passes, failures };
}
