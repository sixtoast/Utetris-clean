import {
  executeReplay,
  type ReplayExecution,
  type ReplayExecutionOptions,
} from "../../../packages/sim-core/src/replay.ts";

export const MAX_REPLAY_FILE_BYTES = 2 * 1024 * 1024;

/** Parse a bounded UTF-8 replay JSON document. The returned value remains untrusted. */
export function parseReplayText(text: string): unknown {
  if (typeof text !== "string" || text.length === 0) {
    throw new Error("Replay file is empty");
  }
  if (new TextEncoder().encode(text).byteLength > MAX_REPLAY_FILE_BYTES) {
    throw new Error("Replay file exceeds the 2 MB import limit");
  }

  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new Error("Replay file is not valid JSON");
  }
}

/** Parse and deterministically validate an untrusted replay JSON document. */
export function parseAndExecuteReplayText(
  text: string,
  options: ReplayExecutionOptions,
): ReplayExecution {
  return executeReplay(parseReplayText(text), options);
}
