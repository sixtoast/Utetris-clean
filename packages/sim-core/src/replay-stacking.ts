import type { ReplayPlaybackSession, ReplayPlaybackSnapshot, ReplayRecord } from "./replay.ts";
import type { Piece } from "./randomiser.ts";
import { getPreviewPieces } from "./queue.ts";
import type { Orientation } from "./pieces.ts";
import type { LockedPieceTransition, SimulationEvent, SimulationState } from "./simulation.ts";

export type StackingBoardMetrics = {
  /** Occupied height in each column, measured upward from the floor. */
  columnHeights: number[];
  /** Sum of all ten column heights. */
  aggregateHeight: number;
  /** Tallest column. */
  maxHeight: number;
  /** Empty cells below the first occupied cell in each column. */
  holes: number;
  /** Sum of absolute height differences between adjacent columns. */
  bumpiness: number;
};

/** State and inputs at the start of the tick in which a piece locks. */
export type ReplayPlacementTickContext = {
  piece: Piece;
  orientation: Orientation;
  x: number;
  y: number;
  previewPieces: Piece[];
  heldPiece: Piece | null;
  /** All canonical inputs processed on this tick, in sequence order. */
  events: SimulationEvent[];
};

export type ReplayStackingObservation = {
  /** Zero-based tick on which exactly one piece locked. */
  tick: number;
  linesCleared: number;
  /** Board before this tick, retained for replay opportunity comparison. */
  boardBefore: Uint8Array;
  /** Exact post-input piece pose captured by the canonical lock transition. */
  lockedPiece: LockedPieceTransition["piece"];
  /** Tick-start state plus same-tick inputs; not a post-input landing pose. */
  tickStartContext: ReplayPlacementTickContext;
  before: StackingBoardMetrics;
  after: StackingBoardMetrics;
  aggregateHeightDelta: number;
  maxHeightDelta: number;
  holesDelta: number;
  bumpinessDelta: number;
  /**
   * False when line compaction occurred. The post-lock board remains a valid
   * observation, but before/after geometry changes cannot be attributed only
   * to the placement because rows were also removed.
   */
  geometryComparable: boolean;
};

export type ReplayStackingInspection = {
  finalSnapshot: ReplayPlaybackSnapshot;
  observations: ReplayStackingObservation[];
};

/**
 * Derive transparent geometry facts from a canonical 10x40 simulation board.
 * These metrics describe a position; they do not judge whether it is good.
 */
export function measureStackingBoard(board: SimulationState["board"]): StackingBoardMetrics {
  if (!(board instanceof Uint8Array) || board.length !== 400) {
    throw new TypeError("Board must be a 10×40 Uint8Array");
  }

  const columnHeights: number[] = [];
  let holes = 0;
  for (let x = 0; x < 10; x += 1) {
    let firstOccupiedY = -1;
    for (let y = 0; y < 40; y += 1) {
      const cell = board[y * 10 + x];
      if (cell !== 0 && cell !== 1) throw new RangeError("Board cells must be 0 or 1");
      if (cell === 1 && firstOccupiedY === -1) firstOccupiedY = y;
      else if (cell === 0 && firstOccupiedY !== -1) holes += 1;
    }
    columnHeights.push(firstOccupiedY === -1 ? 0 : 40 - firstOccupiedY);
  }

  let aggregateHeight = 0;
  let maxHeight = 0;
  let bumpiness = 0;
  for (let x = 0; x < columnHeights.length; x += 1) {
    const height = columnHeights[x];
    aggregateHeight += height;
    maxHeight = Math.max(maxHeight, height);
    if (x > 0) bumpiness += Math.abs(height - columnHeights[x - 1]);
  }

  return { columnHeights, aggregateHeight, maxHeight, holes, bumpiness };
}

/**
 * Capture board geometry and tick-start decision context for every confirmed
 * lock. The tick-start pose is not treated as the post-input landing pose.
 */
export function inspectReplayStacking(
  replay: Pick<ReplayRecord, "duration_ticks" | "events">,
  playback: ReplayPlaybackSession,
): ReplayStackingInspection {
  const eventsByTick = new Map<number, SimulationEvent[]>();
  for (const event of replay.events) {
    const tickEvents = eventsByTick.get(event.tick) ?? [];
    tickEvents.push(event);
    eventsByTick.set(event.tick, tickEvents);
  }

  const observations: ReplayStackingObservation[] = [];
  let beforeSnapshot = playback.reset();

  for (let tick = 0; tick < replay.duration_ticks; tick += 1) {
    const afterSnapshot = playback.step();
    const piecesLocked = afterSnapshot.state.piecesLocked - beforeSnapshot.state.piecesLocked;
    if (piecesLocked === 1 && afterSnapshot.lockTransition) {
      const linesCleared = afterSnapshot.state.linesCleared - beforeSnapshot.state.linesCleared;
      const before = measureStackingBoard(beforeSnapshot.state.board);
      const after = measureStackingBoard(afterSnapshot.state.board);
      const activePiece = beforeSnapshot.state.activePiece;
      observations.push({
        tick,
        linesCleared,
        boardBefore: beforeSnapshot.state.board.slice(),
        lockedPiece: { ...afterSnapshot.lockTransition.piece },
        tickStartContext: {
          piece: activePiece.type,
          orientation: activePiece.orientation,
          x: activePiece.x,
          y: activePiece.y,
          previewPieces: getPreviewPieces(beforeSnapshot.state.queue),
          heldPiece: beforeSnapshot.state.heldPiece,
          events: (eventsByTick.get(tick) ?? []).map((event) => ({ ...event })),
        },
        before,
        after,
        aggregateHeightDelta: after.aggregateHeight - before.aggregateHeight,
        maxHeightDelta: after.maxHeight - before.maxHeight,
        holesDelta: after.holes - before.holes,
        bumpinessDelta: after.bumpiness - before.bumpiness,
        geometryComparable: linesCleared === 0,
      });
    }
    beforeSnapshot = afterSnapshot;
    if (afterSnapshot.state.status !== "active") break;
  }

  return { finalSnapshot: beforeSnapshot, observations };
}
