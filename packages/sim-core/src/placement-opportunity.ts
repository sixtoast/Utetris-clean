import { collides, hardDrop, lockPiece, movePiece, type Board } from "./board.ts";
import { clearFullLines } from "./line-clear.ts";
import { pieceCells, createSpawnState, type PieceState } from "./pieces.ts";
import type { Piece } from "./randomiser.ts";
import { rotatePiece } from "./rotation.ts";
import { measureStackingBoard, type StackingBoardMetrics } from "./replay-stacking.ts";

export const PLACEMENT_OPPORTUNITY_METHOD = "untimed-input-reachability-v1" as const;

export type PlacementInputAction = "left" | "right" | "down" | "rotate_cw" | "rotate_ccw" | "hard_drop";

export type PlacementOpportunity = {
  /** Shortest untimed input sequence found by breadth-first search, including hard drop. */
  inputPath: PlacementInputAction[];
  /** State after hard drop from an input-reachable state. */
  landing: PieceState;
  /** Four occupied cells before line-clear compaction. */
  landingCells: Array<{ x: number; y: number }>;
  linesCleared: number;
  resultingBoard: Board;
  resultingMetrics: StackingBoardMetrics;
};

export type PlacementOpportunityInspection =
  | {
      status: "available";
      method: typeof PLACEMENT_OPPORTUNITY_METHOD;
      reachableStatesVisited: number;
      candidates: PlacementOpportunity[];
      limitations: readonly string[];
    }
  | {
      status: "spawn-blocked";
      method: typeof PLACEMENT_OPPORTUNITY_METHOD;
      reachableStatesVisited: 0;
      candidates: [];
      limitations: readonly string[];
    };

const LIMITATIONS = [
  "Reachability allows one-cell horizontal/downward moves and SRS rotations without elapsed-time constraints.",
  "DAS/ARR, gravity timing, lock-delay expiry and per-tick input ordering are not simulated by this search.",
  "The candidate set is therefore an untimed geometric opportunity set, not proof that every placement is executable in a real run.",
  "No candidate is ranked, and no placement is labelled good or bad.",
] as const;

function stateKey(state: PieceState): string {
  return `${state.orientation}:${state.x}:${state.y}`;
}

/**
 * Enumerate board-valid hard-drop outcomes reachable through the simulation's
 * one-cell movement and SRS rotation primitives. This deliberately does not
 * claim timed-control or lock-delay reachability and does not score candidates.
 */
export function enumeratePlacementOpportunities(
  board: Board,
  piece: Piece,
  initialState: PieceState = createSpawnState(piece),
): PlacementOpportunityInspection {
  if (initialState.type !== piece) throw new TypeError("Initial state piece must match the requested piece");
  const spawn = { ...initialState };
  if (collides(board, spawn)) {
    return {
      status: "spawn-blocked",
      method: PLACEMENT_OPPORTUNITY_METHOD,
      reachableStatesVisited: 0,
      candidates: [],
      limitations: LIMITATIONS,
    };
  }

  const pending: PieceState[] = [spawn];
  const paths = new Map<string, PlacementInputAction[]>([[stateKey(spawn), []]]);
  const visited = new Set<string>([stateKey(spawn)]);
  const candidates = new Map<string, PlacementOpportunity>();

  for (let cursor = 0; cursor < pending.length; cursor += 1) {
    const state = pending[cursor];
    const landing = hardDrop(board, state);
    const landingKey = stateKey(landing);

    if (!candidates.has(landingKey)) {
      const lockedBoard = lockPiece(board, landing);
      const cleared = clearFullLines(lockedBoard);
      candidates.set(landingKey, {
        inputPath: [...(paths.get(stateKey(state)) ?? []), "hard_drop"],
        landing: { ...landing },
        landingCells: pieceCells(landing),
        linesCleared: cleared.linesCleared,
        resultingBoard: cleared.board,
        resultingMetrics: measureStackingBoard(cleared.board),
      });
    }

    const nextStates: Array<{ state: PieceState | null; action: PlacementInputAction }> = [
      { state: movePiece(board, state, -1, 0), action: "left" },
      { state: movePiece(board, state, 1, 0), action: "right" },
      { state: movePiece(board, state, 0, 1), action: "down" },
      { state: rotatePiece(board, state, "cw")?.state ?? null, action: "rotate_cw" },
      { state: rotatePiece(board, state, "ccw")?.state ?? null, action: "rotate_ccw" },
    ];

    for (const next of nextStates) {
      if (!next.state) continue;
      const key = stateKey(next.state);
      if (visited.has(key)) continue;
      visited.add(key);
      paths.set(key, [...(paths.get(stateKey(state)) ?? []), next.action]);
      pending.push(next.state);
    }
  }

  return {
    status: "available",
    method: PLACEMENT_OPPORTUNITY_METHOD,
    reachableStatesVisited: visited.size,
    candidates: [...candidates.values()],
    limitations: LIMITATIONS,
  };
}
