import type { ReplayRecord, ReplayPlaybackSnapshot } from "./replay.ts";
import { TICK_RATE } from "./simulation.ts";

export type ReplayAnalytics = {
  durationTicks: number;
  durationSeconds: number;
  status: ReplayPlaybackSnapshot["state"]["status"];
  linesCleared: number;
  piecesLocked: number;
  linesPerPiece: number | null;
  inputs: {
    leftPresses: number;
    rightPresses: number;
    softDropPresses: number;
    rotationPresses: number;
    hardDropPresses: number;
    holdPresses: number;
    keyDownEvents: number;
    keyUpEvents: number;
    totalActionInputs: number;
  };
};

/**
 * Derive transparent, replay-backed session metrics.
 * Key-down counts represent activations, not DAS/ARR movement repeats.
 * Rotation/drop/hold counts represent inputs, not necessarily successful effects.
 */
export function deriveReplayAnalytics(
  replay: Pick<ReplayRecord, "duration_ticks" | "events">,
  snapshot: Pick<ReplayPlaybackSnapshot, "state" | "result">,
): ReplayAnalytics {
  if (!Number.isSafeInteger(replay.duration_ticks) || replay.duration_ticks < 1) {
    throw new RangeError("Replay duration must be a positive safe integer");
  }
  if (snapshot.state.elapsedTicks !== replay.duration_ticks) {
    throw new RangeError("Analytics require a playback snapshot at the recorded end tick");
  }

  const inputs = {
    leftPresses: 0,
    rightPresses: 0,
    softDropPresses: 0,
    rotationPresses: 0,
    hardDropPresses: 0,
    holdPresses: 0,
    keyDownEvents: 0,
    keyUpEvents: 0,
    totalActionInputs: 0,
  };

  for (const event of replay.events) {
    if (event.type === "key_down") {
      inputs.keyDownEvents += 1;
      inputs.totalActionInputs += 1;
      if (event.control === "left") inputs.leftPresses += 1;
      if (event.control === "right") inputs.rightPresses += 1;
      if (event.control === "soft_drop") inputs.softDropPresses += 1;
    } else if (event.type === "key_up") {
      inputs.keyUpEvents += 1;
    } else {
      inputs.totalActionInputs += 1;
      if (event.action === "rotate_clockwise" || event.action === "rotate_counter_clockwise") {
        inputs.rotationPresses += 1;
      } else if (event.action === "hard_drop") {
        inputs.hardDropPresses += 1;
      } else if (event.action === "hold") {
        inputs.holdPresses += 1;
      }
    }
  }

  const piecesLocked = snapshot.state.piecesLocked;
  const linesCleared = snapshot.state.linesCleared;

  return {
    durationTicks: replay.duration_ticks,
    durationSeconds: replay.duration_ticks / TICK_RATE,
    status: snapshot.state.status,
    linesCleared,
    piecesLocked,
    linesPerPiece: piecesLocked > 0 ? linesCleared / piecesLocked : null,
    inputs,
  };
}
