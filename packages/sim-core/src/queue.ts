import {
  makeBag,
  parseSeedWordsHex,
  PIECES,
  Xoshiro128StarStar,
  type Piece,
  type SeedWordsHex,
} from "./randomiser.ts";

export const PREVIEW_COUNT = 5;

export type PieceQueueState = {
  /** Pending pieces, in exact future spawn order. The active piece is excluded. */
  pending: readonly Piece[];
  /** PRNG state immediately after the last complete bag was generated. */
  randomState: SeedWordsHex;
};

export type DrawPieceResult = {
  piece: Piece;
  queue: PieceQueueState;
};

function isPiece(value: unknown): value is Piece {
  return typeof value === "string" && (PIECES as readonly string[]).includes(value);
}

/** Validate and clone a serialised queue snapshot before it enters the simulation. */
export function restorePieceQueue(snapshot: PieceQueueState): PieceQueueState {
  if (!snapshot || typeof snapshot !== "object") {
    throw new TypeError("Piece queue snapshot is required");
  }
  if (!Array.isArray(snapshot.pending) || !snapshot.pending.every(isPiece)) {
    throw new TypeError("Pending queue must contain valid piece types");
  }
  if (snapshot.pending.length < PREVIEW_COUNT) {
    throw new RangeError("An active run must retain at least five upcoming pieces");
  }
  const randomState = parseSeedWordsHex(snapshot.randomState);
  return {
    pending: [...snapshot.pending],
    randomState: [
      randomState[0].toString(16).padStart(8, "0"),
      randomState[1].toString(16).padStart(8, "0"),
      randomState[2].toString(16).padStart(8, "0"),
      randomState[3].toString(16).padStart(8, "0"),
    ],
  };
}

/** Create the initial pending queue from one complete seeded seven-piece bag. */
export function createPieceQueue(seed: SeedWordsHex): PieceQueueState {
  const random = new Xoshiro128StarStar(parseSeedWordsHex(seed));
  return restorePieceQueue({
    pending: makeBag(random),
    randomState: random.snapshot(),
  });
}

/** Return the first five previews without changing queue or PRNG state. */
export function getPreviewPieces(queue: PieceQueueState): Piece[] {
  const valid = restorePieceQueue(queue);
  return valid.pending.slice(0, PREVIEW_COUNT);
}

/**
 * Consume the pending queue head as the next active piece.
 * Refill with whole seven-piece bags until at least five previews remain.
 */
export function drawNextPiece(queue: PieceQueueState): DrawPieceResult {
  const valid = restorePieceQueue(queue);
  const [piece, ...remaining] = valid.pending;
  if (!piece) {
    throw new RangeError("Cannot draw from an empty piece queue");
  }

  const random = new Xoshiro128StarStar(parseSeedWordsHex(valid.randomState));
  while (remaining.length < PREVIEW_COUNT) {
    remaining.push(...makeBag(random));
  }

  return {
    piece,
    queue: {
      pending: remaining,
      randomState: random.snapshot(),
    },
  };
}
