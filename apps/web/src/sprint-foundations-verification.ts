import { executeReplay, type ReplayExecutionOptions, type ReplayRecord } from "../../../packages/sim-core/src/replay.ts";
import { deriveReplayAnalytics } from "../../../packages/sim-core/src/replay-analytics.ts";
import {
  recordVerifiedSprint,
  type SprintFoundationsProgress,
} from "./sprint-foundations.ts";

/**
 * Verify a finished Sprint replay before deriving or recording its lesson result.
 * This is the shared production path used after live-run replay capture.
 */
export function verifySprintFoundationsReplay(
  progress: SprintFoundationsProgress,
  replay: ReplayRecord,
  options: ReplayExecutionOptions,
  recordedAt: number,
) {
  const verifiedFinal = executeReplay(replay, options);
  if (!verifiedFinal.result) {
    throw new Error("Sprint replay did not reach a verified terminal result");
  }

  const analytics = deriveReplayAnalytics(replay, {
    state: verifiedFinal.state,
    result: verifiedFinal.result,
  });
  const record = recordVerifiedSprint(progress, {
    status: verifiedFinal.result.status,
    elapsedTicks: verifiedFinal.result.elapsedTicks,
    linesCleared: verifiedFinal.result.linesCleared,
    piecesLocked: verifiedFinal.result.piecesLocked,
  }, recordedAt);

  return { verifiedFinal, analytics, record };
}
