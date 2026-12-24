import { advanceSimulationTick, type SimulationEvent, type SimulationState } from "../../../packages/sim-core/src/simulation.ts";

export type InputControl = "left" | "right" | "soft_drop";
export type InputAction = "hard_drop" | "hold" | "rotate_clockwise" | "rotate_counter_clockwise";
export type PendingInput =
  | { type: "key_down"; control: InputControl }
  | { type: "key_up"; control: InputControl }
  | { type: "press"; action: InputAction };

export function shouldPreventDefaultKeyboardCode(code: string): boolean {
  return [
    "ArrowLeft", "ArrowRight", "ArrowDown", "ArrowUp", "Space",
    "KeyZ", "KeyX", "KeyC", "Escape", "Enter", "ShiftLeft", "ShiftRight",
  ].includes(code);
}

export function keyboardDownInput(code: string): PendingInput | null {
  switch (code) {
    case "ArrowLeft": return { type: "key_down", control: "left" };
    case "ArrowRight": return { type: "key_down", control: "right" };
    case "ArrowDown": return { type: "key_down", control: "soft_drop" };
    case "Space": return { type: "press", action: "hard_drop" };
    case "KeyC":
    case "ShiftLeft":
    case "ShiftRight": return { type: "press", action: "hold" };
    case "KeyX":
    case "ArrowUp": return { type: "press", action: "rotate_clockwise" };
    case "KeyZ": return { type: "press", action: "rotate_counter_clockwise" };
    default: return null;
  }
}

export function keyboardUpInput(code: string): PendingInput | null {
  switch (code) {
    case "ArrowLeft": return { type: "key_up", control: "left" };
    case "ArrowRight": return { type: "key_up", control: "right" };
    case "ArrowDown": return { type: "key_up", control: "soft_drop" };
    default: return null;
  }
}

export function controlTapReleaseTick(tick: number, control: InputControl): number {
  return tick + (control === "soft_drop" ? 13 : 1);
}

export function shouldIgnoreGameKeyboardTarget(
  target: { tagName?: string; isContentEditable?: boolean } | null,
): boolean {
  const tagName = target?.tagName?.toUpperCase();
  return tagName === "INPUT" ||
    tagName === "TEXTAREA" ||
    tagName === "SELECT" ||
    target?.isContentEditable === true;
}


/**
 * Prevents the UI from submitting events after a same-tick hold or hard drop
 * has already made the run terminal. Non-terminal hard drops still preserve
 * the engine's same-tick key-up and replacement-piece semantics.
 */
export function advanceTickWithTerminalCutoff(
  previous: SimulationState,
  events: readonly SimulationEvent[],
): { state: SimulationState; processedEvents: readonly SimulationEvent[] } {
  for (let index = 0; index < events.length; index += 1) {
    const event = events[index];
    if (event.type !== "press" || (event.action !== "hard_drop" && event.action !== "hold")) continue;
    const prefix = events.slice(0, index + 1);
    const candidate = advanceSimulationTick(previous, prefix);
    if (candidate.status !== "active") {
      return { state: candidate, processedEvents: prefix };
    }
  }
  return {
    state: advanceSimulationTick(previous, events),
    processedEvents: events,
  };
}


/** Assign global sequence numbers when a tick is consumed, not when a future event is scheduled. */
export function stampPendingEvents(
  tick: number,
  events: readonly PendingInput[],
  firstSequence: number,
): SimulationEvent[] {
  return events.map((event, index) => ({
    ...event,
    tick,
    seq: firstSequence + index,
  }) as SimulationEvent);
}
