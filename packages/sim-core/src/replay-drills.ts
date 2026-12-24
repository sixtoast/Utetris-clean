import type { ReplayPlaybackSession, ReplayPlaybackSnapshot, ReplayRecord } from "./replay.ts";
import type { SimulationEvent, SimulationState } from "./simulation.ts";
import { createSpawnState } from "./pieces.ts";
import { drawNextPiece } from "./queue.ts";
import { measureStackingBoard } from "./replay-stacking.ts";

export type ReplayHoldSwapEvidence = {
  /** Zero-based simulation tick containing the hold input. */
  tick: number;
  fromPiece: SimulationState["activePiece"]["type"];
  toPiece: SimulationState["activePiece"]["type"];
  storedPiece: NonNullable<SimulationState["heldPiece"]>;
};

export type ReplayHoldDrillInspection = {
  finalSnapshot: ReplayPlaybackSnapshot;
  successfulSwaps: ReplayHoldSwapEvidence[];
};

/**
 * Execute a replay once and identify hold inputs that actually changed state.
 * A key/input count alone is not evidence that HOLD succeeded.
 * The playback session is left at its end for the caller to inspect or reset.
 */
export function inspectReplayHoldSwaps(
  replay: Pick<ReplayRecord, "duration_ticks" | "events">,
  playback: ReplayPlaybackSession,
): ReplayHoldDrillInspection {
  const holdTicks = new Set(
    replay.events
      .filter((event) => event.type === "press" && event.action === "hold")
      .map((event) => event.tick),
  );
  const successfulSwaps: ReplayHoldSwapEvidence[] = [];
  let before = playback.reset();

  for (let tick = 0; tick < replay.duration_ticks; tick += 1) {
    const after = playback.step();
    if (
      holdTicks.has(tick) &&
      !before.state.holdUsedThisPiece &&
      after.state.holdUsedThisPiece &&
      after.state.status === "active" &&
      after.state.heldPiece === before.state.activePiece.type
    ) {
      successfulSwaps.push({
        tick,
        fromPiece: before.state.activePiece.type,
        toPiece: after.state.activePiece.type,
        storedPiece: after.state.heldPiece,
      });
    }
    before = after;
  }

  return { finalSnapshot: before, successfulSwaps };
}


export type ReplayRotationEvidence = {
  /** Zero-based simulation tick containing the single rotation input. */
  tick: number;
  piece: SimulationState["activePiece"]["type"];
  direction: "clockwise" | "counter-clockwise";
  fromOrientation: SimulationState["activePiece"]["orientation"];
  toOrientation: SimulationState["activePiece"]["orientation"];
};

export type ReplayRotationDrillInspection = {
  finalSnapshot: ReplayPlaybackSnapshot;
  successfulRotations: ReplayRotationEvidence[];
};

/**
 * Execute a replay and identify rotation inputs that changed the active
 * piece's orientation. Ambiguous multiple-rotation ticks and O-piece turns
 * are not counted; a recorded input alone is not evidence of success.
 */
export function inspectReplayRotations(
  replay: Pick<ReplayRecord, "duration_ticks" | "events">,
  playback: ReplayPlaybackSession,
): ReplayRotationDrillInspection {
  const rotationsByTick = new Map<number, Extract<SimulationEvent, { type: "press" }>[]>();
  for (const event of replay.events) {
    if (
      event.type === "press" &&
      (event.action === "rotate_clockwise" || event.action === "rotate_counter_clockwise")
    ) {
      const tickEvents = rotationsByTick.get(event.tick) ?? [];
      tickEvents.push(event);
      rotationsByTick.set(event.tick, tickEvents);
    }
  }

  const successfulRotations: ReplayRotationEvidence[] = [];
  let before = playback.reset();
  for (let tick = 0; tick < replay.duration_ticks; tick += 1) {
    const after = playback.step();
    const tickRotations = rotationsByTick.get(tick) ?? [];
    if (
      tickRotations.length === 1 &&
      before.state.activePiece.type === after.state.activePiece.type &&
      before.state.activePiece.orientation !== after.state.activePiece.orientation
    ) {
      successfulRotations.push({
        tick,
        piece: after.state.activePiece.type,
        direction: tickRotations[0].action === "rotate_clockwise" ? "clockwise" : "counter-clockwise",
        fromOrientation: before.state.activePiece.orientation,
        toOrientation: after.state.activePiece.orientation,
      });
    }
    before = after;
  }

  return { finalSnapshot: before, successfulRotations };
}


export type ReplayRotationPlacementEvidence = {
  rotation: ReplayRotationEvidence;
  /** Zero-based tick on which the rotated piece was locked. */
  lockTick: number;
};

export type ReplayRotationPlacementInspection = {
  finalSnapshot: ReplayPlaybackSnapshot;
  successfulPlacements: ReplayRotationPlacementEvidence[];
};

/**
 * Confirm that a successfully rotated piece is subsequently locked.
 * A rotation press alone is insufficient: the orientation must change, and
 * the same active piece must remain in play until the lock is observed.
 */
export function inspectReplayRotationPlacements(
  replay: Pick<ReplayRecord, "duration_ticks" | "events">,
  playback: ReplayPlaybackSession,
): ReplayRotationPlacementInspection {
  const rotationsByTick = new Map<number, Extract<SimulationEvent, { type: "press" }>[]>();
  for (const event of replay.events) {
    if (
      event.type === "press" &&
      (event.action === "rotate_clockwise" || event.action === "rotate_counter_clockwise")
    ) {
      const tickEvents = rotationsByTick.get(event.tick) ?? [];
      tickEvents.push(event);
      rotationsByTick.set(event.tick, tickEvents);
    }
  }

  const successfulPlacements: ReplayRotationPlacementEvidence[] = [];
  let candidate: (ReplayRotationEvidence & { piecesLockedBefore: number; holdUsedBefore: boolean }) | null = null;
  let before = playback.reset();

  for (let tick = 0; tick < replay.duration_ticks; tick += 1) {
    const after = playback.step();

    if (candidate) {
      if (after.state.piecesLocked > candidate.piecesLockedBefore) {
        successfulPlacements.push({
          rotation: {
            tick: candidate.tick,
            piece: candidate.piece,
            direction: candidate.direction,
            fromOrientation: candidate.fromOrientation,
            toOrientation: candidate.toOrientation,
          },
          lockTick: tick,
        });
        candidate = null;
      } else if (
        after.state.status !== "active" ||
        after.state.activePiece.type !== candidate.piece ||
        after.state.holdUsedThisPiece !== candidate.holdUsedBefore
      ) {
        candidate = null;
      }
    }

    const tickRotations = rotationsByTick.get(tick) ?? [];
    if (
      tickRotations.length === 1 &&
      before.state.activePiece.type === after.state.activePiece.type &&
      before.state.activePiece.orientation !== after.state.activePiece.orientation
    ) {
      candidate = {
        tick,
        piece: after.state.activePiece.type,
        direction: tickRotations[0].action === "rotate_clockwise" ? "clockwise" : "counter-clockwise",
        fromOrientation: before.state.activePiece.orientation,
        toOrientation: after.state.activePiece.orientation,
        piecesLockedBefore: before.state.piecesLocked,
        holdUsedBefore: after.state.holdUsedThisPiece,
      };
      if (after.state.piecesLocked > before.state.piecesLocked) {
        successfulPlacements.push({
          rotation: {
            tick,
            piece: after.state.activePiece.type,
            direction: tickRotations[0].action === "rotate_clockwise" ? "clockwise" : "counter-clockwise",
            fromOrientation: before.state.activePiece.orientation,
            toOrientation: after.state.activePiece.orientation,
          },
          lockTick: tick,
        });
        candidate = null;
      }
    }
    before = after;
  }

  return { finalSnapshot: before, successfulPlacements };
}


export type ReplayLineClearEvidence = {
  /** Zero-based simulation tick on which the clearing piece locked. */
  tick: number;
  piece: SimulationState["activePiece"]["type"];
  linesCleared: number;
  linesAdded: number;
};

export type ReplayLineClearInspection = {
  finalSnapshot: ReplayPlaybackSnapshot;
  successfulClears: ReplayLineClearEvidence[];
};

/** Identify line clears caused by a piece lock in deterministic replay state. */
export function inspectReplayLineClears(
  replay: Pick<ReplayRecord, "duration_ticks">,
  playback: ReplayPlaybackSession,
): ReplayLineClearInspection {
  const successfulClears: ReplayLineClearEvidence[] = [];
  let before = playback.reset();
  for (let tick = 0; tick < replay.duration_ticks; tick += 1) {
    const after = playback.step();
    const linesAdded = after.state.linesCleared - before.state.linesCleared;
    if (after.state.piecesLocked > before.state.piecesLocked && linesAdded > 0) {
      successfulClears.push({
        tick,
        piece: before.state.activePiece.type,
        linesCleared: after.state.linesCleared,
        linesAdded,
      });
    }
    before = after;
  }
  return { finalSnapshot: before, successfulClears };
}


export type ReplayMultiLineClearInspection = {
  finalSnapshot: ReplayPlaybackSnapshot;
  successfulClears: ReplayLineClearEvidence[];
};

/** Identify single placements that clear at least two rows in one lock. */
export function inspectReplayMultiLineClears(
  replay: Pick<ReplayRecord, "duration_ticks">,
  playback: ReplayPlaybackSession,
): ReplayMultiLineClearInspection {
  const inspection = inspectReplayLineClears(replay, playback);
  return {
    finalSnapshot: inspection.finalSnapshot,
    successfulClears: inspection.successfulClears.filter((clear) => clear.linesAdded >= 2),
  };
}


export type ReplayHardDropEvidence = {
  /** Zero-based simulation tick containing the hard-drop input. */
  tick: number;
  piece: SimulationState["activePiece"]["type"];
};

/** A hard-drop input counts only when it locks the active piece on that tick. */
export type ReplayHardDropInspection = {
  finalSnapshot: ReplayPlaybackSnapshot;
  successfulDrops: ReplayHardDropEvidence[];
};

export function inspectReplayHardDrops(
  replay: Pick<ReplayRecord, "duration_ticks" | "events">,
  playback: ReplayPlaybackSession,
): ReplayHardDropInspection {
  const hardDropTicks = new Set(
    replay.events
      .filter((event) => event.type === "press" && event.action === "hard_drop")
      .map((event) => event.tick),
  );
  const successfulDrops: ReplayHardDropEvidence[] = [];
  let before = playback.reset();

  for (let tick = 0; tick < replay.duration_ticks; tick += 1) {
    const after = playback.step();
    if (hardDropTicks.has(tick) && after.state.piecesLocked > before.state.piecesLocked) {
      successfulDrops.push({ tick, piece: before.state.activePiece.type });
    }
    before = after;
  }

  return { finalSnapshot: before, successfulDrops };
}


export type ReplaySoftDropEvidence = {
  /** Zero-based simulation tick on which soft drop moved the active piece. */
  tick: number;
  piece: SimulationState["activePiece"]["type"];
  fromY: number;
  toY: number;
};

export type ReplaySoftDropInspection = {
  finalSnapshot: ReplayPlaybackSnapshot;
  successfulSteps: ReplaySoftDropEvidence[];
};

/**
 * Confirm controlled descent from canonical state. While soft drop is held,
 * normal gravity is paused; a one-row active-piece descent without a lock is
 * therefore evidence of a scheduled soft-drop step, not merely a key press.
 */
export function inspectReplaySoftDrops(
  replay: Pick<ReplayRecord, "duration_ticks">,
  playback: ReplayPlaybackSession,
): ReplaySoftDropInspection {
  const successfulSteps: ReplaySoftDropEvidence[] = [];
  let before = playback.reset();

  for (let tick = 0; tick < replay.duration_ticks; tick += 1) {
    const after = playback.step();
    if (
      after.state.dropTiming.softDropHeld &&
      after.state.status === "active" &&
      after.state.piecesLocked === before.state.piecesLocked &&
      after.state.activePiece.type === before.state.activePiece.type &&
      after.state.activePiece.y === before.state.activePiece.y + 1
    ) {
      successfulSteps.push({
        tick,
        piece: after.state.activePiece.type,
        fromY: before.state.activePiece.y,
        toY: after.state.activePiece.y,
      });
    }
    before = after;
  }

  return { finalSnapshot: before, successfulSteps };
}


export type ReplayHorizontalRepeatEvidence = {
  /** Zero-based simulation tick on which a scheduled DAS/ARR move occurred. */
  tick: number;
  direction: "left" | "right";
  fromX: number;
  toX: number;
};

export type ReplayHorizontalRepeatInspection = {
  finalSnapshot: ReplayPlaybackSnapshot;
  successfulRepeats: ReplayHorizontalRepeatEvidence[];
};

/**
 * Confirm a due horizontal repeat actually moved the active piece one cell.
 * A held key or key-down count alone is not evidence of DAS/ARR movement.
 */
export function inspectReplayHorizontalRepeats(
  replay: Pick<ReplayRecord, "duration_ticks">,
  playback: ReplayPlaybackSession,
): ReplayHorizontalRepeatInspection {
  const successfulRepeats: ReplayHorizontalRepeatEvidence[] = [];
  let before = playback.reset();

  for (let tick = 0; tick < replay.duration_ticks; tick += 1) {
    const after = playback.step();
    const direction = before.state.horizontal.activeDirection;
    const due = before.state.horizontal.nextRepeatTick === tick;
    const expectedX = before.state.activePiece.x + (direction === "left" ? -1 : 1);

    if (
      due &&
      direction !== null &&
      after.state.status === "active" &&
      after.state.piecesLocked === before.state.piecesLocked &&
      after.state.activePiece.type === before.state.activePiece.type &&
      after.state.activePiece.x === expectedX
    ) {
      successfulRepeats.push({
        tick,
        direction,
        fromX: before.state.activePiece.x,
        toX: after.state.activePiece.x,
      });
    }
    before = after;
  }

  return { finalSnapshot: before, successfulRepeats };
}


export type ReplayCleanStackEvidence = {
  /** Zero-based simulation tick on which the piece was locked. */
  tick: number;
  piece: SimulationState["activePiece"]["type"];
  holesBefore: number;
  holesAfter: number;
  aggregateHeightBefore: number;
  aggregateHeightAfter: number;
  maxHeightBefore: number;
  maxHeightAfter: number;
  bumpinessBefore: number;
  bumpinessAfter: number;
};

export type ReplayCleanStackInspection = {
  finalSnapshot: ReplayPlaybackSnapshot;
  /** Every confirmed, non-line-clearing lock with comparable hole geometry. */
  eligiblePlacements: ReplayCleanStackEvidence[];
  /** Line-clearing locks are excluded because row compaction changes hole geometry. */
  excludedLineClearPlacements: number;
  successfulPlacements: ReplayCleanStackEvidence[];
};

/**
 * Find placements that do not add holes. A placement must lock exactly one
 * piece and must not clear a line on that tick, so row removal cannot disguise
 * a hole-producing placement. Input counts alone are never accepted.
 */
export function inspectReplayCleanStackPlacements(
  replay: Pick<ReplayRecord, "duration_ticks">,
  playback: ReplayPlaybackSession,
): ReplayCleanStackInspection {
  const eligiblePlacements: ReplayCleanStackEvidence[] = [];
  const successfulPlacements: ReplayCleanStackEvidence[] = [];
  let excludedLineClearPlacements = 0;
  let before = playback.reset();

  for (let tick = 0; tick < replay.duration_ticks; tick += 1) {
    const after = playback.step();
    const locked = after.state.piecesLocked - before.state.piecesLocked;
    const linesAdded = after.state.linesCleared - before.state.linesCleared;

    if (locked === 1 && linesAdded > 0) excludedLineClearPlacements += 1;
    if (locked === 1 && linesAdded === 0) {
      const beforeMetrics = measureStackingBoard(before.state.board);
      const afterMetrics = measureStackingBoard(after.state.board);
      const evidence = {
        tick,
        piece: before.state.activePiece.type,
        holesBefore: beforeMetrics.holes,
        holesAfter: afterMetrics.holes,
        aggregateHeightBefore: beforeMetrics.aggregateHeight,
        aggregateHeightAfter: afterMetrics.aggregateHeight,
        maxHeightBefore: beforeMetrics.maxHeight,
        maxHeightAfter: afterMetrics.maxHeight,
        bumpinessBefore: beforeMetrics.bumpiness,
        bumpinessAfter: afterMetrics.bumpiness,
      };
      eligiblePlacements.push(evidence);
      if (evidence.holesAfter <= evidence.holesBefore) successfulPlacements.push(evidence);
    }
    before = after;
  }

  return { finalSnapshot: before, eligiblePlacements, excludedLineClearPlacements, successfulPlacements };
}


export type ReplayPiecePlacementSegment = {
  /** Tick on which this active piece entered play. */
  startTick: number;
  /** First event sequence belonging to this segment on its start tick; null for initial spawn. */
  startEventSeq: number | null;
  /** Tick on which this segment ended; inclusive. */
  endTick: number;
  piece: SimulationState["activePiece"]["type"];
  startKind: "initial_spawn" | "hold_replacement";
  outcome: "locked" | "held" | "unresolved";
  /** Canonical spawn state and board immediately before the segment's first tick. */
  startPiece: SimulationState["activePiece"];
  startBoard: number[];
  /** Ordered external events from startTick through endTick, inclusive. */
  events: SimulationEvent[];
  lockTick: number | null;
  /** Exact four newly occupied cells, only when no line clear/compaction occurred. */
  lockedCells: Array<{ x: number; y: number }> | null;
  unavailableReason: "line_clear_compaction" | "cell_delta_mismatch" | "same_tick_hold_and_lock" | null;
};

export type ReplayPiecePlacementInspection = {
  finalSnapshot: ReplayPlaybackSnapshot;
  segments: ReplayPiecePlacementSegment[];
};

function copyPieceSegment(
  startTick: number,
  startEventSeq: number | null,
  piece: SimulationState["activePiece"]["type"],
  startKind: ReplayPiecePlacementSegment["startKind"],
  startPiece: SimulationState["activePiece"],
  startBoard: SimulationState["board"],
): Omit<ReplayPiecePlacementSegment, "endTick" | "outcome" | "events" | "lockTick" | "lockedCells" | "unavailableReason"> {
  return {
    startTick,
    startEventSeq,
    piece,
    startKind,
    startPiece: { ...startPiece },
    startBoard: Array.from(startBoard),
  };
}

/**
 * Segment canonical replay playback into per-piece lifecycles. A segment is
 * only labelled locked when the simulation's locked-piece counter advances.
 * Exact locked cells are exposed only for non-line-clearing locks where the
 * board delta contains exactly four newly occupied cells. This is evidence,
 * not a finesse grade or an optimality claim.
 */
export function inspectReplayPiecePlacements(
  replay: Pick<ReplayRecord, "duration_ticks" | "events">,
  playback: ReplayPlaybackSession,
): ReplayPiecePlacementInspection {
  const eventsByTick = new Map<number, SimulationEvent[]>();
  for (const event of replay.events) {
    const atTick = eventsByTick.get(event.tick) ?? [];
    atTick.push(event);
    eventsByTick.set(event.tick, atTick);
  }

  const segments: ReplayPiecePlacementSegment[] = [];
  let before = playback.reset();
  let currentHasEnded = false;
  let current = copyPieceSegment(
    0,
    null,
    before.state.activePiece.type,
    "initial_spawn",
    before.state.activePiece,
    before.state.board,
  );

  for (let tick = 0; tick < replay.duration_ticks; tick += 1) {
    const after = playback.step();
    const tickEvents = eventsByTick.get(tick) ?? [];
    const locked = after.state.piecesLocked - before.state.piecesLocked;
    const linesAdded = after.state.linesCleared - before.state.linesCleared;
    const holdEvent = tickEvents.find((event) => event.type === "press" && event.action === "hold");
    const holdPressed = holdEvent !== undefined;
    const holdSucceeded =
      holdPressed &&
      !before.state.holdUsedThisPiece &&
      (after.state.holdUsedThisPiece ||
        (locked === 1 && after.state.heldPiece === before.state.activePiece.type)) &&
      (after.state.status === "active" || locked === 1);

    if (locked === 1) {
      // HOLD and lock can occur in one simulation tick. Split the lifecycle at
      // the HOLD event so the replacement piece, not the held piece, owns the
      // lock evidence. Geometry remains unavailable because the intermediate
      // replacement spawn/lock state is not observable at tick granularity.
      if (holdSucceeded) {
        segments.push({
          ...current,
          endTick: tick,
          outcome: "held",
          events: replay.events.filter((event) =>
            event.tick >= current.startTick && event.tick <= tick &&
            (event.tick > current.startTick || current.startEventSeq === null || event.seq >= current.startEventSeq) &&
            event.seq < (holdEvent?.seq ?? Number.MAX_SAFE_INTEGER)
          ),
          lockTick: null,
          lockedCells: null,
          unavailableReason: null,
        });
        const replacementType = before.state.heldPiece ?? drawNextPiece(before.state.queue).piece;
        current = copyPieceSegment(
          tick,
          holdEvent?.seq ?? null,
          replacementType,
          "hold_replacement",
          createSpawnState(replacementType),
          before.state.board,
        );
      }
      const addedCells: Array<{ x: number; y: number }> = [];
      for (let index = 0; index < after.state.board.length; index += 1) {
        if (before.state.board[index] === 0 && after.state.board[index] === 1) {
          addedCells.push({ x: index % 10, y: Math.floor(index / 10) });
        }
      }
      const unavailableReason: ReplayPiecePlacementSegment["unavailableReason"] =
        holdSucceeded
          ? "same_tick_hold_and_lock"
          : linesAdded > 0
            ? "line_clear_compaction"
            : addedCells.length !== 4
              ? "cell_delta_mismatch"
              : null;
      segments.push({
        ...current,
        endTick: tick,
        outcome: "locked",
        events: replay.events.filter((event) =>
          event.tick <= tick && (event.tick > current.startTick ||
            (event.tick === current.startTick && (current.startEventSeq === null || event.seq >= current.startEventSeq)))
        ),
        lockTick: tick,
        lockedCells: unavailableReason === null ? addedCells : null,
        unavailableReason,
      });
      currentHasEnded = true;

      if (after.state.status === "active") {
        current = copyPieceSegment(
          tick + 1,
          null,
          after.state.activePiece.type,
          "initial_spawn",
          after.state.activePiece,
          after.state.board,
        );
        currentHasEnded = false;
      }
    } else if (holdSucceeded) {
      segments.push({
        ...current,
        endTick: tick,
        outcome: "held",
        events: replay.events.filter((event) =>
          event.tick >= current.startTick && event.tick <= tick &&
          (event.tick > current.startTick || current.startEventSeq === null || event.seq >= current.startEventSeq) &&
          (event.tick < tick || event.seq < (holdEvent?.seq ?? Number.MAX_SAFE_INTEGER))
        ),
        lockTick: null,
        lockedCells: null,
        unavailableReason: null,
      });
      currentHasEnded = true;
      const replacement = after.state.activePiece;
      current = copyPieceSegment(
        tick,
        holdEvent?.seq ?? null,
        replacement.type,
        "hold_replacement",
        createSpawnState(replacement.type),
        before.state.board,
      );
      currentHasEnded = false;
    } else if (after.state.status !== "active") {
      segments.push({
        ...current,
        endTick: tick,
        outcome: "unresolved",
        events: replay.events.filter((event) =>
          event.tick <= tick && (event.tick > current.startTick ||
            (event.tick === current.startTick && (current.startEventSeq === null || event.seq >= current.startEventSeq)))
        ),
        lockTick: null,
        lockedCells: null,
        unavailableReason: null,
      });
      currentHasEnded = true;
    }

    before = after;
    if (after.state.status !== "active") break;
  }

  if (!currentHasEnded && current.startTick < replay.duration_ticks) {
    segments.push({
      ...current,
      endTick: replay.duration_ticks - 1,
      outcome: "unresolved",
      events: replay.events.filter((event) =>
        event.tick >= current.startTick && event.tick < replay.duration_ticks &&
        (event.tick > current.startTick || current.startEventSeq === null || event.seq >= current.startEventSeq)
      ),
      lockTick: null,
      lockedCells: null,
      unavailableReason: null,
    });
  }

  return { finalSnapshot: before, segments };
}
